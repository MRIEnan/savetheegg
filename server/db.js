// Postgres (Neon): খেলোয়াড়, অগ্রগতি, খেলার ফল আর সেরা তালিকা। ডেটাবেস না থাকলে বা আটকালেও খেলা চলতে থাকে
const { Pool } = require('pg'), url = require('./env.js'), at = process.env.NO_DB ? '' : url(process.env.DATABASE_URL);
// অলস সংযোগ ১০ সেকেন্ডে ছেড়ে দেয়, যেন Neon ঘুমাতে পারে
const pool = at ? new Pool({ connectionString: at, max: +process.env.DB_MAX || 5, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000, query_timeout: 10000 }) : null;
if (pool) pool.on('error', e => console.error('database connection:', e.message)); // Neon ঘুমালে অলস সংযোগ কেটে যায়
const q = async (sql, v) => (await pool.query(sql, v)).rows, ME = 'id::int, name, who, coins, stars, own, wear, tasks', Goods = require('../game/js/goods.js');
const WEEK = `ended_at >= date_trunc('week', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'`;
async function tx(fn) {
  const c = await pool.connect(); try { await c.query('begin'); const r = await fn(async (sql, v) => (await c.query(sql, v)).rows); await c.query('commit'); return r; }
  catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
}

// তারা: প্রতি লেভেলে আগেরটা আর নতুনটার ($3) মধ্যে বড়টা থাকে
const STARS = `(select coalesce(jsonb_object_agg(k, v), '{}') from (select k, max(v::int) v from (select * from jsonb_each_text(players.stars) a(k, v) union all select * from jsonb_each_text($3::jsonb) b(k, v)) u group by k) m)`;
const get = async (run, id) => (await run(`select ${ME} from players where id = $1`, [id]))[0];
// অতিথি অবস্থার বা নেট না থাকার সময়ের জমা যোগ করে। একই জমা দুবার এলেও একবারই গোনা হয়
const sync = async (run, id, g) => (await run(`update players set coins = coins + $2, stars = ${STARS}, last_sync = $4 where id = $1 and last_sync is distinct from $4 returning ${ME}`, [id, g.coins, JSON.stringify(g.stars), g.id]))[0] || get(run, id);

// অতিথি অবস্থায় কেনা জিনিস আর মিশন অ্যাকাউন্টে আসে। দুবার এলেও একই থাকে
async function merge(run, id, g) {
  const p = (await run('select own, wear, tasks from players where id = $1 for update', [id]))[0], own = Goods.cleanOwn([...p.own, ...g.own]);
  await run('update players set own = $2, wear = $3, tasks = $4 where id = $1', [id, JSON.stringify(own), JSON.stringify(Object.keys(p.wear).length ? p.wear : Goods.cleanWear(g.wear, own)), JSON.stringify(Goods.mix(p.tasks, g.tasks, Date.now()))]);
}
// একটা খেলার ফল মিশনে যোগ করে
const count = async (run, id, facts) => { const p = (await run('select tasks from players where id = $1 for update', [id]))[0]; if (p) await run('update players set tasks = $2 where id = $1', [id, JSON.stringify(Goods.tally(p.tasks, facts, Date.now()))]); };
// কেনা: কয়েন কাটা আর জিনিস দেওয়া একই লাইনে, তাই দুবার চাপলেও একবারই কাটে
async function buy(id, i) {
  const c = Goods.code(i), r = (await q(`update players set coins = coins - $2, own = own || jsonb_build_array($3::text), wear = wear || jsonb_build_object($4::text, $5::text) where id = $1 and coins >= $2 and not own @> jsonb_build_array($3::text) returning ${ME}`, [id, i.price, c, i.kind, i.id]))[0];
  if (r) return { me: r }; const me = await get(q, id); return { me, error: me.own.includes(c) ? null : 'poor' };
}
const wear = (id, kind, item) => tx(async run => { const p = (await run('select own, wear from players where id = $1 for update', [id]))[0]; return (await run(`update players set wear = $2 where id = $1 returning ${ME}`, [id, JSON.stringify(Goods.cleanWear({ ...p.wear, [kind]: item }, p.own))]))[0]; });
const claim = (id, task) => tx(async run => { const p = (await run('select tasks from players where id = $1 for update', [id]))[0], c = Goods.claim(p.tasks, task, Date.now()); return c ? (await run(`update players set tasks = $2, coins = coins + $3 where id = $1 returning ${ME}`, [id, JSON.stringify(c.t), c.coins]))[0] : null; });

// invite: আমন্ত্রণের লিংক। নতুন খেলোয়াড় মালিকের বাছা নাম আর চরিত্র পায়, পুরোনো কেউ শুধু কয়েন
const INVITED = 'used_at is null and expires_at > now()', invited = async hash => (await q(`select name, who, coins from invites where hash = $1 and ${INVITED}`, [hash]))[0] || null;
const login = (sub, o, hash, days) => tx(async run => {
  const old = (await run('update players set seen_at = now() where google_sub = $1 returning id::int', [sub]))[0];
  const id = old ? old.id : (await run('insert into players (google_sub, name, who) values ($1, $2, $3) on conflict (google_sub) do update set seen_at = now() returning id::int', [sub, o.name, o.who]))[0].id;
  await run('delete from sessions where player_id = $1 and expires_at < now()', [id]);
  await run(`insert into sessions (hash, player_id, expires_at) values ($1, $2, now() + $3 * interval '1 day')`, [hash, id, days]);
  if (o.guest) { await sync(run, id, o.guest); await merge(run, id, o.guest); }
  const gift = o.invite && (await run(`update invites set used_at = now(), player_id = $2 where hash = $1 and ${INVITED} returning name, who, coins`, [o.invite, id]))[0];
  if (gift) await run(`update players set coins = coins + $2 ${old ? '' : ', name = $3, who = $4'} where id = $1`, old ? [id, gift.coins] : [id, gift.coins, gift.name, gift.who]);
  return { me: await get(run, id), fresh: !old, gift: !!gift };
});
const byHash = async hash => (await q('select p.id::int, p.name, p.who, p.coins, p.stars, p.own, p.wear, p.tasks from sessions s join players p on p.id = s.player_id where s.hash = $1 and s.expires_at > now()', [hash]))[0] || null;
const logout = hash => q('delete from sessions where hash = $1', [hash]);
const rename = async (id, o) => (await q(`update players set name = $2, who = $3 where id = $1 returning ${ME}`, [id, o.name, o.who]))[0];
const saveRun = (id, r) => tx(async run => {
  await run('insert into runs (player_id, level, win, eggs, stars, seconds) values ($1, $2, $3, $4, $5, $6)', [id, r.level, r.win, r.eggs, r.stars, r.seconds]); await count(run, id, r.facts);
  return (await run(`update players set coins = coins + $2, stars = ${STARS}, seen_at = now() where id = $1 returning ${ME}`, [id, r.coins, JSON.stringify(r.win ? { [r.level]: r.stars } : {})]))[0];
});

// দলের ফল জমা দিয়ে এই সপ্তাহে একই মাপের দলের মধ্যে স্থান ফেরত দেয়: { place, of }। team: ঢুকে খেলেছে এমনদের আইডি
async function saveMatch(m) {
  if (!pool) return null; const team = [...new Set(m.team || [])].sort((a, b) => a - b);
  const id = await tx(async run => {
    const [r] = await run('insert into matches (size, round, win, saved, goal, broken, seconds, crew, team) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id', [m.size, m.round, m.win, m.saved, m.goal, m.broken, m.seconds, JSON.stringify(m.crew), team.length ? team : null]);
    if (team.length) await run('update players set coins = coins + $2, seen_at = now() where id = any($1::bigint[])', [team, m.coins]); for (const p of team) if (m.facts && m.facts[p]) await count(run, p, m.facts[p]); return r.id;
  });
  cache.clear();
  const [r] = await q(`select 1 + count(*) filter (where o.saved > m.saved or (o.saved = m.saved and (o.broken, o.seconds) < (m.broken, m.seconds)))::int as place, count(*)::int as of from matches m join matches o on o.size = m.size where m.id = $1 and o.${WEEK}`, [id]);
  return { place: r.place, of: r.of, id };
}

// বন্ধু: যার সাথে অন্তত একবার একই দলে খেলা হয়েছে
const FRIENDS = `(select $1::bigint union select unnest(team) from matches where team @> array[$1::bigint])`;
const SQL = {
  solo: when => `with t as (select player_id, sum(eggs)::int v from runs where ${when === 'all' ? 'true' : WEEK} ${when === 'friends' ? `and player_id in ${FRIENDS}` : ''} group by 1 having sum(eggs) > 0),
    k as (select *, rank() over (order by v desc)::int n, row_number() over (order by v desc, player_id) i from t)
    select n, v, p.name, p.who, coalesce(player_id = $1::bigint, false) me from k join players p on p.id = player_id where i <= 9 or player_id = $1::bigint order by i`,
  // একই দলের শুধু সেরা খেলাটা থাকে। ডিম সমান হলে কম ভাঙা, তারপর কম সময়
  team: when => `with t as (select distinct on (team) team, saved, broken, seconds, crew from matches where team is not null and size = $2 and ${when === 'all' ? 'true' : WEEK} ${when === 'friends' ? `and team && array${FRIENDS}` : ''} order by team, saved desc, broken, seconds),
    k as (select *, rank() over (order by saved desc, broken, seconds)::int n, row_number() over (order by saved desc, broken, seconds, team) i, coalesce(team @> array[$1::bigint], false) me from t)
    select n, saved v, broken, round(seconds)::int seconds, crew, me from k where i <= 6 or i = (select min(i) from k where me) order by i`,
};
const cache = new Map();
// { top: [...], me: নিজের সারি বা null }। ১০ সেকেন্ড মনে রাখে, যেন একই প্রশ্ন বারবার ডেটাবেসে না যায়
async function board(kind, when, size, id) {
  const team = kind === 'team', key = [kind, when, team ? size : 0, id].join(), old = cache.get(key); if (old && Date.now() - old.at < 10000) return old.v; if (cache.size > 500) cache.clear();
  const rows = await q(SQL[kind](when), team ? [id, size] : [id]);
  const row = r => team ? { n: r.n, v: r.v, broken: r.broken, seconds: r.seconds, men: r.crew.map(p => ({ name: p.name, who: p.who })), me: r.me } : { n: r.n, v: r.v, name: r.name, who: r.who, me: r.me };
  const v = { top: rows.slice(0, team ? 6 : 9).map(row), me: rows.filter(r => r.me).map(row)[0] || null }; cache.set(key, { at: Date.now(), v }); return v;
}

// ---- মালিকের হিসাব ----
const TODAY = `(now() at time zone 'Asia/Dhaka')::date`, SEEN = `v as (select *, coalesce('p' || player_id, id) person from visitors)`; let swept = 0;
const saveSeen = (people, visits, events) => tx(async run => {
  const all = async (sql, rows) => rows.length ? run(sql, [JSON.stringify(rows)]) : [];
  const fresh = (await all(`insert into visitors (id, player_id, first_at, name, who, coins, stars, level) select * from jsonb_to_recordset($1::jsonb) x(id text, player_id bigint, first_at timestamptz, name text, who text, coins integer, stars smallint, level smallint) on conflict (id) do update set seen_at = now(), player_id = coalesce(excluded.player_id, visitors.player_id), ${['name', 'who', 'coins', 'stars', 'level'].map(c => `${c} = coalesce(excluded.${c}, visitors.${c})`).join(', ')} returning id, xmax = 0 as fresh`, people)).filter(r => r.fresh);
  await all(`insert into visits (day, visitor, device) select * from jsonb_to_recordset($1::jsonb) x(day date, visitor text, device text) where visitor in (select id from visitors) on conflict do nothing`, visits);
  await all(`insert into events (at, visitor, kind) select first_at, id, 'new' from visitors where id in (select id from jsonb_to_recordset($1::jsonb) x(id text))`, fresh);
  await all(`insert into events (at, visitor, kind, level, size, result, eggs, broken, stars, seconds, acc) select * from jsonb_to_recordset($1::jsonb) x(at timestamptz, visitor text, kind text, level smallint, size smallint, result text, eggs integer, broken integer, stars smallint, seconds real, acc boolean) where visitor in (select id from visitors)`, events);
  if (events.length) await run('update visitors set seen_at = now() where id = any($1::text[])', [[...new Set(events.map(e => e.visitor))]]);
  if (Date.now() - swept > 864e5) { await run(`delete from events where at < now() - interval '60 days'`); await run(`delete from backups where at < now() - interval '7 days'`); swept = Date.now(); }
});
let sheet = { at: 0 };
// একজন মানুষ: ঢুকে থাকলে তার অ্যাকাউন্ট, নইলে ব্রাউজার
async function stats() {
  if (Date.now() - sheet.at < 15000) return sheet.v;
  const v = await tx(async run => ({
    people: (await run(`with ${SEEN} select count(distinct person) filter (where day = ${TODAY})::int as today, count(distinct person) filter (where day > ${TODAY} - 7)::int as week, count(distinct person) filter (where day > ${TODAY} - 30)::int as month, count(distinct person)::int as total, min(day)::text since from visits join v on v.id = visitor`))[0],
    days: await run(`with ${SEEN} select d::date::text as day, count(distinct person)::int n from generate_series(${TODAY} - 13, ${TODAY}, interval '1 day') d left join visits on day = d::date left join v on v.id = visitor group by d order by d`),
    // গত ৭ দিনে প্রথম আসা মানুষেরা কে কত দূর গেল
    steps: (await run(`with ${SEEN}, f as (select person, min(first_at) first, bool_or(name is not null or player_id is not null) named, bool_or(player_id is not null) signed, bool_or(exists (select 1 from events e where e.visitor = v.id and e.kind <> 'new' and e.result <> 'quit')) played, (select count(distinct day) from visits join visitors w on w.id = visitor where coalesce('p' || w.player_id, w.id) = person) days from v group by person) select count(*)::int opened, count(*) filter (where named)::int named, count(*) filter (where played)::int played, count(*) filter (where days > 1)::int back, count(*) filter (where signed)::int signed from f where first > now() - interval '7 days'`))[0],
    sum: (await run(`select (coalesce(r.eggs, 0) + coalesce(e.eggs, 0) + coalesce(m.eggs, 0))::int eggs, (r.n + e.n + m.n)::int games, (coalesce(r.s, 0) + coalesce(e.s, 0) + coalesce(m.s, 0))::int secs, ((select coalesce(sum(coins), 0) from players) + (select coalesce(sum(coins), 0) from visitors where player_id is null))::int coins from (select sum(eggs) eggs, count(*) n, sum(seconds) s from runs) r, (select sum(eggs) eggs, count(*) n, sum(seconds) s from events where kind = 'solo' and result <> 'quit' and not acc) e, (select sum(saved) eggs, count(*) n, sum(seconds) s from matches) m`))[0],
    how: (await run(`with ${SEEN}, w as (select person, device, visitor, player_id from visits join v on v.id = visitor where day > ${TODAY} - 7) select (select count(*) from events where kind = 'solo' and at > now() - interval '7 days')::int solo, (select count(*) from events where kind = 'team' and at > now() - interval '7 days')::int team, count(distinct visitor) filter (where device = 'phone')::int phone, count(distinct visitor) filter (where device = 'pc')::int pc, count(distinct person) filter (where player_id is null)::int guest, count(distinct person) filter (where player_id is not null)::int google from w`))[0],
    levels: await run(`select level::int, count(*)::int n, count(*) filter (where result = 'lose')::int lose, count(*) filter (where result = 'quit')::int quit from events where kind = 'solo' and at > now() - interval '30 days' group by 1 having count(*) >= 5 order by count(*) filter (where result = 'lose')::real / count(*) desc, n desc limit 5`),
  }));
  sheet = { at: Date.now(), v }; return v;
}
// শেষ কবে সবার অগ্রগতি মোছা হয়েছে (ms)। একবার পড়ে মনে রাখে
let wiped = null; const wipe = async () => wiped ?? (wiped = +((await q(`select value from settings where key = 'wipe'`))[0] || { value: 0 }).value);
const forget = () => { cache.clear(); sheet = { at: 0 }; wiped = null; };
module.exports = { on: !!pool, q, tx, wipe, forget, invited, saveSeen, stats, saveMatch, login, byHash, logout, rename, saveRun, buy, wear, claim, sync: (id, g) => sync(q, id, g), board, fresh: () => cache.clear() };
