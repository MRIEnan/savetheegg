// Postgres (Neon): খেলোয়াড়, অগ্রগতি, খেলার ফল আর সেরা তালিকা। ডেটাবেস না থাকলে বা আটকালেও খেলা চলতে থাকে
const { Pool } = require('pg'), url = require('./env.js'), at = process.env.NO_DB ? '' : url(process.env.DATABASE_URL);
// অলস সংযোগ ১০ সেকেন্ডে ছেড়ে দেয়, যেন Neon ঘুমাতে পারে
const pool = at ? new Pool({ connectionString: at, max: +process.env.DB_MAX || 5, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000, query_timeout: 10000 }) : null;
if (pool) pool.on('error', e => console.error('ডেটাবেস সংযোগ:', e.message)); // Neon ঘুমালে অলস সংযোগ কেটে যায়
const q = async (sql, v) => (await pool.query(sql, v)).rows, ME = 'id::int, name, who, coins, stars';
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

const login = (sub, o, hash, days) => tx(async run => {
  const old = (await run('update players set seen_at = now() where google_sub = $1 returning id::int', [sub]))[0];
  const id = old ? old.id : (await run('insert into players (google_sub, name, who) values ($1, $2, $3) on conflict (google_sub) do update set seen_at = now() returning id::int', [sub, o.name, o.who]))[0].id;
  await run('delete from sessions where player_id = $1 and expires_at < now()', [id]);
  await run(`insert into sessions (hash, player_id, expires_at) values ($1, $2, now() + $3 * interval '1 day')`, [hash, id, days]);
  return { me: o.guest ? await sync(run, id, o.guest) : await get(run, id), fresh: !old };
});
const byHash = async hash => (await q('select p.id::int, p.name, p.who, p.coins, p.stars from sessions s join players p on p.id = s.player_id where s.hash = $1 and s.expires_at > now()', [hash]))[0] || null;
const logout = hash => q('delete from sessions where hash = $1', [hash]);
const rename = async (id, o) => (await q(`update players set name = $2, who = $3 where id = $1 returning ${ME}`, [id, o.name, o.who]))[0];
const saveRun = (id, r) => tx(async run => {
  await run('insert into runs (player_id, level, win, eggs, stars, seconds) values ($1, $2, $3, $4, $5, $6)', [id, r.level, r.win, r.eggs, r.stars, r.seconds]);
  return (await run(`update players set coins = coins + $2, stars = ${STARS}, seen_at = now() where id = $1 returning ${ME}`, [id, r.coins, JSON.stringify(r.win ? { [r.level]: r.stars } : {})]))[0];
});

// দলের ফল জমা দিয়ে এই সপ্তাহে একই মাপের দলের মধ্যে স্থান ফেরত দেয়: { place, of }। team: ঢুকে খেলেছে এমনদের আইডি
async function saveMatch(m) {
  if (!pool) return null; const team = [...new Set(m.team || [])].sort((a, b) => a - b);
  const id = await tx(async run => {
    const [r] = await run('insert into matches (size, round, win, saved, goal, broken, seconds, crew, team) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id', [m.size, m.round, m.win, m.saved, m.goal, m.broken, m.seconds, JSON.stringify(m.crew), team.length ? team : null]);
    if (team.length) await run('update players set coins = coins + $2, seen_at = now() where id = any($1::bigint[])', [team, m.coins]); return r.id;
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
module.exports = { on: !!pool, saveMatch, login, byHash, logout, rename, saveRun, sync: (id, g) => sync(q, id, g), board, fresh: () => cache.clear() };
