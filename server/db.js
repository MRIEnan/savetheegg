// Neon Postgres: শেষ হওয়া দলের খেলা জমা রাখে। ডেটাবেস না থাকলে বা আটকালেও খেলা চলতে থাকে
const { Pool } = require('pg'), url = require('./env.js'), at = process.env.NO_DB ? '' : url(process.env.DATABASE_URL);
// অলস সংযোগ ১০ সেকেন্ডে ছেড়ে দেয়, যেন Neon ঘুমাতে পারে
const pool = at ? new Pool({ connectionString: at, max: 5, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000, query_timeout: 10000 }) : null;
if (pool) pool.on('error', e => console.error('ডেটাবেস সংযোগ:', e.message)); // Neon ঘুমালে অলস সংযোগ কেটে যায়
const WEEK = `ended_at >= date_trunc('week', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'`;
// ফল জমা দিয়ে এই সপ্তাহে একই মাপের দলের মধ্যে স্থান ফেরত দেয়: { place, of }
async function saveMatch(m) {
  if (!pool) return null;
  const { id } = (await pool.query('insert into matches (size, round, win, saved, goal, broken, seconds, crew) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id', [m.size, m.round, m.win, m.saved, m.goal, m.broken, m.seconds, JSON.stringify(m.crew)])).rows[0];
  const r = (await pool.query(`select 1 + count(*) filter (where saved > $2)::int as place, count(*)::int as of from matches where size = $1 and ${WEEK}`, [m.size, m.saved])).rows[0];
  return { place: r.place, of: r.of, id };
}
module.exports = { on: !!pool, saveMatch };
