// আসল সার্ভারে ২ জনের খেলা শেষ করে দেখে ফল ডেটাবেসে জমা হলো কিনা। এই কম্পিউটারের অস্থায়ী ডেটাবেসে চলে, Neon ছোঁয় না
const { spawn } = require('child_process'), assert = require('assert'), path = require('path'), { Client } = require('@colyseus/sdk'), pg = require('pg'), local = require('./local.js');
const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms, what) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('দেরি: ' + what); await wait(30); } }; console.info = () => {};
async function game(port, env, name) {
  let log = ''; const srv = spawn(process.execPath, [path.join(__dirname, '../server/index.js')], { env: { ...process.env, ...env, PORT: port } }); srv.stdout.on('data', d => { log += d; }); srv.stderr.on('data', d => { log += d; });
  try {
    await until(() => log.includes('is running'), 90000, 'সার্ভার'); const at = 'http://localhost:' + port, a = await new Client(at).create('yard', { max: 2, name, who: 'tuni' }), b = await new Client(at).joinById(a.roomId, { who: 'nana' }), got = {};
    for (const r of [a, b]) r.onMessage('*', (t, m) => { if (r === a) got[t] = m; }); await wait(300); a.send('start'); // কেউ ডিম ধরে না, তাই তাড়াতাড়ি হার
    await until(() => got.end, 60000, 'ফল'); await until(() => got.rank, env.DATABASE_URL ? 12000 : 15000, 'rank').catch(e => { if (!env.DATABASE_URL) throw e; }); await wait(200); assert.equal(got.room.phase, 'lobby'); await a.leave(); await b.leave(); return { ...got, log };
  } finally { srv.kill(); }
}
(async () => {
  const name = 'পরীক্ষা' + Math.floor(Math.random() * 1e5), L = await local.start(5451); await L.run('server/migrate.js'); const db = new pg.Client({ connectionString: L.at }); await db.connect();
  try {
    const [good, dead] = await Promise.all([game(2597, { DATABASE_URL: L.at, DB_MAX: '1' }, name), game(2596, { DATABASE_URL: 'postgresql://x:y@127.0.0.1:9/none' }, 'x')]);
    const rows = (await db.query('select * from matches where crew @> $1', [JSON.stringify([{ name }])])).rows; assert.equal(rows.length, 1); const r = rows[0]; assert.equal(r.size, 2); assert.equal(r.saved, good.end.saved); assert.equal(r.broken, good.end.broken); assert.equal(r.win, false); assert(good.rank.place >= 1 && good.rank.of >= good.rank.place);
    console.log('  ok Neon-এ সারি:', JSON.stringify(r)); console.log('  ok স্থান:', JSON.stringify(good.rank)); assert(dead.end && !dead.rank && dead.log.includes('result not saved')); console.log('  ok ডেটাবেস না পেলেও খেলা শেষ হয়, উঠানে ফেরে');
  } finally { const n = (await db.query('delete from matches where crew @> $1', [JSON.stringify([{ name }])])).rowCount; console.log('  পরীক্ষার', n, 'টা সারি মুছলাম'); await db.end(); await L.stop(); } console.log('ok');
})().then(() => process.exit(0), e => { console.error('FAIL', e); process.exit(1); });
