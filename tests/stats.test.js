// হিসাবের পাতা: কে এল, কে খেলল ঠিক গোনা হয় কিনা, আর মালিক ছাড়া কেউ দেখতে পায় কিনা
const assert = require('assert'), { start, wait } = require('./local.js');
(async () => {
  let srv; const L = await start(5481); try {
    await L.run('server/migrate.js'); const s = await L.server(2587, { ADMIN_IDS: '1', SEEN_FLUSH: '400' }); srv = s;
    const web = () => { const w = { cookie: '' }; w.call = async (p, body, origin = s.at) => { const r = await fetch(s.at + '/api' + p, { method: body ? 'POST' : 'GET', headers: { cookie: w.cookie, ...(body ? { 'content-type': 'application/json', origin } : {}) }, body: body && JSON.stringify(body) }), c = r.headers.get('set-cookie'); if (c) w.cookie = c.split(';')[0]; return { code: r.status, ...(await r.json().catch(() => ({}))) }; }; return w; };
    const boss = web(), other = web(), guest = web(), id = n => String(n).padStart(24, '0'), seen = (w, n, k, o) => w.call('/seen', { v: id(n), d: 'pc', s: 'home', k, ...o });
    let r = await boss.call('/login', { credential: await L.token('g1'), name: 'মালিক', keep: true }); assert.equal(r.boss, true); r = await other.call('/login', { credential: await L.token('g2'), name: 'রনি' }); assert.equal(r.boss, undefined);
    assert.equal((await boss.call('/me')).boss, true); assert.equal((await other.call('/me')).boss, undefined);
    assert.equal((await guest.call('/stats')).code, 401); r = await other.call('/stats'); assert.equal(r.code, 403); assert.deepEqual(Object.keys(r).sort(), ['code', 'error']); console.log('  ok অতিথি আর অন্য খেলোয়াড় হিসাব দেখতে পায় না');

    for (const v of ['x', id(1) + '0', { a: 1 }, null]) assert.equal((await guest.call('/seen', { v, k: 'in' })).code, 400); assert.equal((await guest.call('/seen', { v: id(1), k: 'in' }, 'https://evil.example')).code, 403); console.log('  ok ভুল খবর বাদ');

    // মালিকের দুই যন্ত্র = একজন মানুষ, রনি, আর ২ জন অতিথি
    await seen(boss, 1, 'in'); await seen(boss, 2, 'in', { d: 'phone' }); await seen(other, 3, 'in'); await seen(guest, 4, 'in', { d: 'phone' }); await seen(guest, 5, 'in');
    for (let i = 0; i < 3; i++) { await seen(guest, 4, 'start', { level: 6, s: 'solo' }); await seen(guest, 4, 'end', { win: false }); }
    await seen(guest, 4, 'start', { level: 6, s: 'solo' }); await seen(guest, 4, 'start', { level: 6, s: 'solo' }); await seen(guest, 4, 'end', { win: true }); // প্রথমটা ছেড়ে দিয়ে আবার শুরু
    await seen(guest, 4, 'end', { win: true }); await seen(guest, 4, 'start', { level: 999 }); await seen(guest, 4, 'end', { win: true }); // শুরু ছাড়া শেষ আর অসম্ভব লেভেল গোনা হয় না
    await seen(other, 3, 'team', { size: 3, win: true, s: 'team' }); await seen(guest, 5, 'team', { size: 9, win: true }); await seen(guest, 5, 'bye'); await wait(1200);
    r = await boss.call('/stats'); assert.equal(r.code, 200, JSON.stringify(r)); assert.deepEqual(r.live, { site: 4, playing: 1, rooms: 0 }); assert.equal(r.people.today, 4); assert.equal(r.people.total, 4);
    assert.deepEqual(r.how, { solo: 5, team: 1, phone: 2, pc: 3, guest: 2, google: 2 }); assert.deepEqual(r.levels, [{ level: 6, n: 5, lose: 3, quit: 1 }]); assert.equal(r.days.length, 14); assert.equal(r.days[13].n, 4); assert.equal(r.days[12].n, 0);
    assert.deepEqual(r.steps, { opened: 4, named: 2, played: 2, back: 0, signed: 2 }); console.log('  ok একজন মানুষ একবারই গোনা হয়, হার-জিত-ছেড়ে যাওয়া ঠিক');

    // গতকাল নতুন ৩ জন, আজ ফিরেছে ১ জন
    await L.db.query(`insert into visitors (id) values ('y1'), ('y2')`); await L.db.query(`insert into visits (day, visitor, device) select (now() at time zone 'Asia/Dhaka')::date - 1, v, 'pc' from unnest(array['y1', 'y2', $1]) v`, [id(5)]);
    await L.db.query(`insert into visits (day, visitor, device) select (now() at time zone 'Asia/Dhaka')::date - 40, 'y2', 'pc'`); await wait(15100); r = await boss.call('/stats');
    assert.equal(r.steps.opened, 6); assert.equal(r.steps.back, 2); assert.deepEqual([r.people.today, r.people.week, r.people.month, r.people.total], [4, 6, 6, 6]); assert.equal(r.days[12].n, 3); console.log('  ok ফিরে আসা আর আগের দিনের হিসাব ঠিক');

    // অলস সার্ভার ডেটাবেসে কিছু লেখে না
    const mark = async () => (await L.db.query('select sum(n_tup_ins + n_tup_upd)::int n from pg_stat_user_tables')).rows[0].n, before = await mark(); for (let i = 0; i < 4; i++) { await seen(guest, 4, 'ping'); await fetch(s.at + '/health'); await wait(300); } assert.equal(await mark(), before);
    const dump = JSON.stringify((await L.db.query('select * from visitors')).rows, (k, v) => typeof v === 'bigint' ? String(v) : v); assert(!/127\.0\.0\.1|@/.test(dump)); console.log('  ok শুধু বসে থাকলে লেখে না, IP বা ইমেইল নেই');
    const off = await L.server(2586, { ADMIN_IDS: '' }); assert.equal((await fetch(off.at + '/api/stats', { headers: { cookie: boss.cookie } })).status, 403); console.log('  ok মালিক ঠিক করা না থাকলে কেউই দেখে না'); console.log('ok');
  } catch (e) { if (srv) console.error(srv.log); throw e; } finally { await L.stop(); }
})().then(() => process.exit(0), e => { console.error('FAIL', e); process.exit(1); });
