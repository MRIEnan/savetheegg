// মালিকের পাতার কাজ: খেলোয়াড়ের তালিকা, খেলার তালিকা, আমন্ত্রণ, মোছা আর ফেরানো
const DB = require('./db.js'), { q, tx } = DB, PAGE = 50, KEEP = `interval '7 days'`;
const note = (run, what) => run('insert into admin_log (what) values ($1)', [what]);
const bad = (error, code = 400) => Object.assign(new Error(error), { bad: error, code });

// একজন মানুষ এক সারি: 'p' + খেলোয়াড় নম্বর, বা অতিথি হলে 'g' + আসার ক্রম
const PEOPLE = `ev as (select visitor, count(*) filter (where kind = 'solo' and result <> 'quit') solo, count(*) filter (where kind = 'solo' and result = 'win') wins, count(*) filter (where kind = 'team') team, sum(eggs) eggs, sum(seconds) secs from events where not acc group by 1),
  dv as (select distinct on (visitor) visitor, device from visits order by visitor, day desc),
  vs as (select v.player_id, sum(solo) solo, sum(wins) wins, sum(team) team, sum(eggs) eggs, sum(secs) secs, min(v.first_at) first_at, max(v.seen_at) seen_at, (array_agg(device order by v.seen_at desc))[1] device from visitors v left join ev on ev.visitor = v.id left join dv on dv.visitor = v.id where v.player_id is not null group by 1),
  rn as (select player_id, count(*) solo, count(*) filter (where win) wins, sum(eggs) eggs, sum(seconds) secs from runs group by 1),
  tm as (select pid, count(*) team, sum(seconds) secs from matches, unnest(team) pid group by 1),
  people as (
    select 'p' || p.id id, p.name, true google, p.who, p.coins, (select coalesce(sum(value::int), 0) from jsonb_each_text(p.stars)) stars, (select coalesce(max(k::int) + 1, 0) from jsonb_object_keys(p.stars) k) level, coalesce(rn.eggs, 0) + coalesce(vs.eggs, 0) eggs, coalesce(rn.solo, 0) + coalesce(vs.solo, 0) solo, coalesce(rn.wins, 0) + coalesce(vs.wins, 0) wins, coalesce(tm.team, 0) + coalesce(vs.team, 0) team,
      coalesce(rn.secs, 0) + coalesce(vs.secs, 0) + coalesce(tm.secs, 0) secs, jsonb_array_length(p.own) items, vs.device, least(p.created_at, vs.first_at) first_at, greatest(p.seen_at, vs.seen_at) seen_at
      from players p left join vs on vs.player_id = p.id left join rn on rn.player_id = p.id left join tm on tm.pid = p.id
    union all select 'g' || v.n, coalesce(v.name, 'Guest ' || v.n), false, v.who, v.coins, v.stars, v.level, coalesce(ev.eggs, 0), coalesce(ev.solo, 0), coalesce(ev.wins, 0), coalesce(ev.team, 0), coalesce(ev.secs, 0), null, dv.device, v.first_at, v.seen_at
      from visitors v left join ev on ev.visitor = v.id left join dv on dv.visitor = v.id where v.player_id is null)`;
const SORT = { last: 'seen_at', eggs: 'eggs', coins: 'coins', level: 'level' };
async function players({ find = '', kind = 'all', sort = 'last', page = 0 }) {
  const rows = await q(`with ${PEOPLE} select id, name, google, who, coins::int, stars::int, level::int, eggs::int, solo::int, wins::int, team::int, round(secs)::int secs, items, device, first_at, extract(epoch from now() - seen_at)::int ago, count(*) over ()::int total from people
    where ($1 = '' or position(lower($1) in lower(name)) > 0) and ($2 = 'all' or google = ($2 = 'google')) order by ${SORT[sort] || SORT.last} desc nulls last, id limit ${PAGE} offset $3`, [find, kind, page * PAGE]);
  return { total: rows[0] ? rows[0].total : 0, rows: rows.map(({ total, ...r }) => r), more: !!rows[0] && rows[0].total > (page + 1) * PAGE };
}
const games = async ({ kind = 'all', when = 'week', page = 0 }) => {
  const since = { today: `date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'`, week: `now() - interval '7 days'`, all: `'-infinity'` }[when] || `now() - interval '7 days'`;
  const rows = await q(`with g as (
      select e.at, coalesce(p.name, v.name, 'Guest ' || v.n) who, e.level, null::smallint size, e.result, e.stars, e.eggs, e.broken, e.seconds from events e join visitors v on v.id = e.visitor left join players p on p.id = v.player_id where e.kind = 'solo' and $1 <> 'team' and e.at >= ${since}
      union all select ended_at, (select string_agg(c->>'name', ', ') from jsonb_array_elements(crew) c), null, size, case when win then 'win' else 'lose' end, null, saved, broken, seconds from matches where $1 <> 'solo' and ended_at >= ${since})
    select extract(epoch from now() - at)::int ago, who, level::int, size::int, result, stars::int, eggs, broken, round(seconds)::int secs from g order by at desc limit ${PAGE + 1} offset $2`, [kind, page * PAGE]);
  return { rows: rows.slice(0, PAGE), more: rows.length > PAGE };
};

// ---- এক খেলোয়াড় ----
const idOf = id => { const m = /^([pg])(\d{1,15})$/.exec(id); if (!m) throw bad('bad'); return { google: m[1] === 'p', n: +m[2] }; };
const nameOf = async (run, o) => { const [r] = await run(o.google ? 'select name from players where id = $1' : `select coalesce(name, 'Guest ' || n) as name from visitors where n = $1 and player_id is null`, [o.n]); if (!r) throw bad('gone', 404); return r.name; };
const edit = (id, { name, coins }) => tx(async run => {
  const o = idOf(id); if (!o.google) throw bad('bad'); const [p] = await run('select name, coins from players where id = $1 for update', [o.n]); if (!p) throw bad('gone', 404);
  await run('update players set name = $2, coins = $3 where id = $1', [o.n, name, coins]);
  if (p.name !== name) await note(run, `Renamed ${p.name} to ${name}`); if (p.coins !== coins) await note(run, `Changed ${name}’s coins from ${p.coins} to ${coins}`);
});
const signOut = id => tx(async run => { const o = idOf(id); if (!o.google) throw bad('bad'); const name = await nameOf(run, o); await run('delete from sessions where player_id = $1', [o.n]); await note(run, `Signed ${name} out everywhere`); });

// ---- আমন্ত্রণ ----
const invites = () => q(`select id::int, name, who, coins, case when used_at is not null then 'joined' when expires_at < now() then 'expired' else 'waiting' end st, coalesce(used_at, expires_at) at from invites order by id desc limit 50`);
const invite = (hash, o) => tx(async run => { await run(`insert into invites (hash, name, who, coins, expires_at) values ($1, $2, $3, $4, now() + interval '7 days')`, [hash, o.name, o.who, o.coins]); await note(run, `Invited ${o.name} with ${o.coins} coins`); });
const cancel = id => tx(async run => { const [r] = await run('delete from invites where id = $1 and used_at is null returning name', [id]); if (!r) throw bad('gone', 404); await note(run, `Cancelled the invite for ${r.name}`); });

// ---- মোছা ---- আগে কপি, তারপর মোছা, দুটোই এক লেনদেনে: কপি না হলে কিছুই মোছে না
// P: যে অ্যাকাউন্ট মোছা হবে, V: যে ব্রাউজার, C: যাদের অগ্রগতি শূন্য হবে, board: সব ফল, inv: সব আমন্ত্রণ, wipe: অতিথিদের অগ্রগতিও
const LOCK = 'lock table runs, matches, players, sessions, visitors, visits, events, invites in exclusive mode';
async function erase(run, what, { P = [], V = [], C = [], board = false, inv = false, wipe = 0 }) {
  await run(`delete from backups where at < now() - ${KEEP}`);
  const all = (t, cond) => `'${t}', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from ${t} x where ${cond})`;
  const [old] = await run(`select value from settings where key = 'wipe'`);
  await run(`insert into backups (what, data) select $1::text, jsonb_build_object(${[all('players', 'x.id = any($2::bigint[]) or x.id = any($4::bigint[])'), all('sessions', 'x.player_id = any($2::bigint[])'), all('runs', '$5::boolean or x.player_id = any($2::bigint[])'), all('matches', '$5::boolean'), all('visitors', 'x.id = any($3::text[])'), all('visits', 'x.visitor = any($3::text[])'), all('events', 'x.visitor = any($3::text[])'), all('invites', '$6::boolean')].join(', ')}, 'gone', to_jsonb($2::bigint[]), 'zero', to_jsonb($4::bigint[]), 'wipe', $7::jsonb)`,
    [what, P, V, C, board, inv, JSON.stringify(wipe ? { now: String(wipe), old: old ? old.value : '0' } : null)]);
  if (board) { await run('delete from runs'); await run('delete from matches'); }
  await run('delete from visitors where id = any($1::text[])', [V]); await run('delete from players where id = any($1::bigint[])', [P]); if (inv) await run('delete from invites');
  await run(`update players set coins = 0, stars = '{}', own = '[]', wear = '{}', tasks = '{}' where id = any($1::bigint[])`, [C]);
  if (wipe) { await run(`insert into settings (key, value) values ('wipe', $1) on conflict (key) do update set value = excluded.value`, [String(wipe)]); await run('update visitors set coins = 0, stars = 0, level = 0 where player_id is null'); }
}
const ids = async (run, sql, v) => (await run(sql, v)).map(r => r.id);
const PARTS = { v: 'visits and stats', b: 'leaderboards', c: 'progress', a: 'accounts' };
// boss: মালিকের খেলোয়াড় নম্বর, এগুলো কখনো মোছে না
const reset = (parts, boss) => tx(async run => {
  await run(LOCK); const has = k => parts.includes(k), what = parts.length === 4 ? 'everything' : Object.keys(PARTS).filter(has).map(k => PARTS[k]).join(', ');
  const P = has('a') ? await ids(run, 'select id::text from players where id <> all($1::bigint[])', [boss]) : [], C = has('c') ? await ids(run, 'select id::text from players where id <> all($1::bigint[])', [P]) : [];
  const V = has('v') ? await ids(run, 'select id from visitors') : P.length ? await ids(run, 'select id from visitors where player_id = any($1::bigint[])', [P]) : [];
  await erase(run, what[0].toUpperCase() + what.slice(1), { P, V, C, board: has('b'), inv: has('a'), wipe: has('c') ? Date.now() : 0 }); await note(run, 'Reset ' + what);
});
const remove = (id, boss) => tx(async run => {
  await run(LOCK); const o = idOf(id); if (o.google && boss.includes(o.n)) throw bad('self'); const name = await nameOf(run, o);
  await erase(run, `Player ${name}`, { P: o.google ? [o.n] : [], V: await ids(run, o.google ? 'select id from visitors where player_id = $1' : 'select id from visitors where n = $1', [o.n]) }); await note(run, `Removed ${name}`);
});
const zero = id => tx(async run => { await run(LOCK); const o = idOf(id); if (!o.google) throw bad('bad'); const name = await nameOf(run, o); await erase(run, `${name}’s progress`, { C: [o.n] }); await note(run, `Reset ${name}’s progress`); });

// ---- ফেরানো ---- মোছার পরে যা জমেছে তা থাকে, পুরোনোটা তার সাথে যোগ হয়
const STARS = (a, b) => `(select coalesce(jsonb_object_agg(k, v), '{}') from (select k, max(v::int) v from (select * from jsonb_each_text(${a}) x(k, v) union all select * from jsonb_each_text(${b}) y(k, v)) u group by k) m)`;
const ADD = `coins = p.coins + o.coins, stars = ${STARS('p.stars', 'o.stars')}, own = (select coalesce(jsonb_agg(distinct e), '[]') from jsonb_array_elements(p.own || o.own) e), wear = o.wear || p.wear, tasks = case when p.tasks = '{}' then o.tasks else p.tasks end`;
const restore = id => tx(async run => {
  await run(LOCK); const [b] = await run(`update backups set restored_at = now() where id = $1 and restored_at is null and at > now() - ${KEEP} returning what, data->'wipe' as wipe`, [id]); if (!b) throw bad('gone', 404);
  const from = t => `jsonb_populate_recordset(null::${t}, (select data->'${t}' from backups where id = $1)) x`, list = k => `(select value::bigint from backups, jsonb_array_elements_text(data->'${k}') where id = $1)`;
  await run(`update players p set ${ADD} from (select * from ${from('players')}) o where p.id = o.id and o.id in ${list('zero')}`, [id]);
  // মোছার পর যে আবার নতুন করে ঢুকেছে, তার নতুন অ্যাকাউন্ট পুরোনোটার সাথে মিশে যায়
  const twins = await run(`select p.id::text fresh, x.id::text old from players p join ${from('players')} on x.google_sub = p.google_sub and x.id <> p.id and x.id in ${list('gone')}`, [id]);
  for (const t of twins) await run(`update players set google_sub = 'moved:' || id where id = $1`, [t.fresh]);
  await run(`insert into players overriding system value select * from ${from('players')} where x.id in ${list('gone')} on conflict do nothing`, [id]);
  for (const t of twins) {
    for (const f of ['runs', 'sessions', 'visitors', 'invites']) await run(`update ${f} set player_id = $2 where player_id = $1`, [t.fresh, t.old]);
    await run('update matches set team = (select array_agg(distinct m order by m) from unnest(array_replace(team, $1::bigint, $2::bigint)) m) where team @> array[$1::bigint]', [t.fresh, t.old]);
    await run(`update players p set ${ADD} from players o where p.id = $2 and o.id = $1`, [t.fresh, t.old]); await run('delete from players where id = $1', [t.fresh]);
  }
  const live = `exists (select 1 from players p where p.id = x.player_id)`, seen = 'exists (select 1 from visitors v where v.id = x.visitor)';
  await run(`insert into sessions select * from ${from('sessions')} where ${live} on conflict do nothing`, [id]);
  await run(`insert into runs overriding system value select * from ${from('runs')} where ${live} on conflict do nothing`, [id]);
  await run(`insert into matches overriding system value select * from ${from('matches')} on conflict do nothing`, [id]);
  await run(`insert into visitors overriding system value select * from ${from('visitors')} on conflict (id) do update set first_at = least(visitors.first_at, excluded.first_at), name = coalesce(visitors.name, excluded.name), who = coalesce(visitors.who, excluded.who)`, [id]);
  await run(`insert into visits select * from ${from('visits')} where ${seen} on conflict do nothing`, [id]);
  await run(`insert into events overriding system value select * from ${from('events')} where ${seen} on conflict do nothing`, [id]);
  await run(`insert into invites overriding system value select * from ${from('invites')} where x.player_id is null or ${live} on conflict do nothing`, [id]);
  if (b.wipe) await run(`update settings set value = $2 where key = 'wipe' and value = $1`, [b.wipe.now, b.wipe.old]);
  await note(run, 'Restored ' + b.what[0].toLowerCase() + b.what.slice(1));
});
const sheet = async boss => ({
  size: (await q(`select (select count(*) from (select distinct coalesce('p' || player_id, id) from visitors) x)::int v, ((select count(*) from runs) + (select count(*) from matches))::int b, (select count(*) from players)::int c, (select count(*) from players where id <> all($1::bigint[]))::int a`, [boss]))[0],
  copies: await q(`select id::int, at, what, restored_at is not null done from backups where at > now() - ${KEEP} order by id desc limit 30`), log: await q('select at, what from admin_log order by id desc limit 30')
});
module.exports = { players, games, edit, signOut, invites, invite, cancel, reset, remove, zero, restore, sheet, PARTS, bad };
