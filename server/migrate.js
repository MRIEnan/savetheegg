// migrations/ ফোল্ডারের নতুন ফাইলগুলো একবার করে চালায়: npm run migrate। সরাসরি (non-pooled) সংযোগ লাগে
const fs = require('fs'), path = require('path'), { Client } = require('pg'), url = require('./env.js');
(async () => {
  const at = url(process.env.DATABASE_URL_UNPOOLED); if (!at) { console.log('DATABASE_URL_UNPOOLED is not set, running without a database'); return; }
  const c = new Client({ connectionString: at, connectionTimeoutMillis: 15000 }), dir = path.join(__dirname, '..', 'migrations'); await c.connect();
  try {
    await c.query('select pg_advisory_lock(727001)'); await c.query('create table if not exists migrations (name text primary key, ran_at timestamptz not null default now())');
    const done = new Set((await c.query('select name from migrations')).rows.map(r => r.name)); let n = 0;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) if (!done.has(f)) {
      await c.query('begin'); try { await c.query(fs.readFileSync(path.join(dir, f), 'utf8')); await c.query('insert into migrations (name) values ($1)', [f]); await c.query('commit'); } catch (e) { await c.query('rollback'); throw e; } console.log('applied', f); n++;
    }
    console.log(n ? n + ' new migrations' : 'already up to date');
  } finally { await c.end(); }
})().catch(e => { console.error('migration failed:', e.message); process.exit(1); });
