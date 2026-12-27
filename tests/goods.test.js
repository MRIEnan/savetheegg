// মিশন আর দোকান: হিসাব, তারপর সার্ভারে কেনা, পরা, পুরস্কার আর লগইনে অতিথির জিনিস আসা
const assert = require('assert'), Goods = require('../game/js/goods.js'), Levels = require('../game/js/levels.js'), Engine = require('../game/js/engine.js'), { Client } = require('@colyseus/sdk'), { start, wait, until } = require('./local.js'); console.info = () => {};
const at = s => Date.parse(s + '+06:00');
{ // নিয়ম
  const ids = Goods.ITEMS.map(Goods.code); assert.equal(new Set(ids).size, ids.length); assert.equal(new Set(Goods.ALL.map(q => q.id)).size, Goods.ALL.length); for (const [k] of Goods.KINDS) assert.equal(Goods.ITEMS.filter(i => i.kind === k).length, 6);
  const sun = at('2026-12-27T23:59:00'), mon = at('2026-12-28T00:01:00'); assert.equal(new Date(sun).getUTCDay(), 0); assert.equal(Goods.weekOf(mon), Goods.weekOf(sun) + 1); assert.equal(Goods.dayOf(mon), Goods.dayOf(sun) + 1); assert.equal(Goods.left('day', sun), 60000); assert.equal(Goods.left('week', sun), 60000); assert(Goods.left('week', mon) > 6.9 * 864e5);
  const storm = { win: true, tone: 'storm', eggs: 9, stars: 3, back: 2 }; let t = Goods.tally({}, storm, sun); assert.equal(t.n.storm, 1); assert.equal(t.n.crow3, 2); t = Goods.tally(t, storm, sun); assert.equal(t.n.crow3, 3); assert.equal(Goods.claim(t, 'storm', sun).coins, 100); t = Goods.claim(t, 'storm', sun).t; assert.equal(Goods.claim(t, 'storm', sun), null); assert.deepEqual(Goods.fresh(t, mon).n, {}); assert.equal(Goods.claim(t, 'crow3', mon), null);
  t = Goods.tally({}, { size: 3, saved: 53, sheet: 4 }, mon); t = Goods.tally(t, { size: 3, saved: 60, sheet: 2 }, mon); assert.equal(t.n.trio, 100); assert.equal(t.n.cloth5, 4); assert(!t.n.five);
  for (const bad of [null, 5, 'x', [], { n: 5, got: 3 }, { d: Goods.dayOf(mon), w: Goods.weekOf(mon), n: { trio: 1e9, storm: 'NaN' }, got: { storm: 1 } }]) { const f = Goods.fresh(bad, mon); assert(!f.got.storm); assert((f.n.trio || 0) <= 100); }
  assert.deepEqual(Goods.cleanOwn(['net:bet', 'net:bet', 'x', 4, 'net:']), ['net:bet']); assert.deepEqual(Goods.cleanWear({ net: 'bet', dress: 'raja', hen: '<b>' }, ['net:bet']), { net: 'bet' });
  // খেলার ভেতরের হিসাব: কোনোটা ধরা ডিমের চেয়ে বেশি নয়
  let back = 0; for (const n of [6, 11, 14, 19, 26, 34]) for (let s = 0; s < 6; s++) { const S = Engine.create(Levels.list[n], Engine.geo(true, 1440, 810, false, Levels.list[n].place || ''), s + 1); for (let i = 0; i < 9000 && !S.over; i++) { Engine.bot(S); S.tick(1 / 60); S.drain(); } assert(S.over); assert(S.fast <= S.white && S.clean <= S.white && S.back <= S.white, `${n} ${s}`); if (!S.broken) assert.equal(S.clean, S.white); back += S.back; } assert(back > 0, 'কাকের ডিম গোনা হয়নি');
  console.log('  ok হিসাব: দিন-সপ্তাহ, যোগ, পুরস্কার, আজেবাজে তথ্য');
}
(async () => {
  const L = await start(5481); try {
    await L.run('server/migrate.js'); const s = await L.server(2584), web = () => { const w = { cookie: '' }; w.call = async (p, body, h = {}) => { const r = await fetch(s.at + '/api' + p, { method: body ? 'POST' : 'GET', headers: { cookie: w.cookie, ...(body ? { 'content-type': 'application/json', origin: s.at } : {}), ...h }, body: body && JSON.stringify(body) }), c = r.headers.get('set-cookie'); if (c) w.cookie = c.split(';')[0]; return { code: r.status, ...await r.json() }; }; return w; };
    const a = web(), b = web(), set = (c, t) => L.db.query('update players set coins = $1, tasks = $2 where google_sub = $3', [c, JSON.stringify(t || {}), 'g1']), now = Date.now();
    for (const p of ['/buy', '/wear', '/claim']) assert.equal((await a.call(p, {})).code, 401); console.log('  ok অতিথি সার্ভারে কিনতে পারে না');

    const guest = { id: 'guest-0001', coins: 170, stars: { 0: 3 }, own: ['net:bet', 'net:chor'], wear: { net: 'bet', yard: 'sona' }, tasks: Goods.tally({}, { size: 3, saved: 40 }, now) }; let r = await a.call('/login', { credential: await L.token('g1'), name: 'মিতু', who: 'tuni', guest });
    assert.deepEqual([r.me.coins, r.me.own, r.me.wear, r.me.tasks.n.trio], [170, ['net:bet'], { net: 'bet' }, 40]); r = await a.call('/login', { credential: await L.token('g1'), guest }); assert.deepEqual([r.me.coins, r.me.own, r.me.tasks.n.trio], [170, ['net:bet'], 40]); console.log('  ok ঢুকলে কেনা জিনিস আর মিশন সাথে আসে, একবারই');

    // একসাথে অনেকবার চাপলেও একবারই কাটে
    const many = await Promise.all([1, 2, 3, 4].map(() => a.call('/buy', { item: 'net:golap' }))); assert(many.every(x => x.code === 200)); r = await a.call('/me'); assert.deepEqual([r.me.coins, r.me.own, r.me.wear.net], [20, ['net:bet', 'net:golap'], 'golap']);
    r = await a.call('/buy', { item: 'yard:sona' }); assert.deepEqual([r.code, r.error], [409, 'poor']); for (const item of ['net:', 'net:nai', '', null, 7]) assert.equal((await a.call('/buy', { item })).code, 400); assert.equal((await a.call('/me')).me.coins, 20); console.log('  ok কেনা: একবারই কয়েন কাটে, কম থাকলে হয় না');
    assert.equal((await a.call('/wear', { kind: 'yard', id: 'sona' })).code, 400); assert.equal((await a.call('/wear', { kind: 'own', id: '' })).code, 400); assert.equal((await a.call('/wear', { kind: 'net', id: 'bet' })).me.wear.net, 'bet'); assert.equal((await a.call('/wear', { kind: 'net', id: '' })).me.wear.net, undefined); assert.equal((await a.call('/buy', { item: 'net:bet' }, { origin: 'https://evil.example' })).code, 403); console.log('  ok শুধু নিজের কেনা জিনিস পরা যায়');

    await set(5, Goods.tally({}, { tone: 'storm', win: true, eggs: 1 }, now)); assert.equal((await a.call('/claim', { task: 'crow3' })).code, 409); const c = await Promise.all([1, 2, 3].map(() => a.call('/claim', { task: 'storm' }))); assert.deepEqual(c.map(x => x.code).sort(), [200, 409, 409]); assert.equal((await a.call('/me')).me.coins, 105); console.log('  ok পুরস্কার একবারই মেলে');

    // একা খেলার ফল মিশনে যায়, বাড়িয়ে বললে কাজ হয় না
    await set(0); const { run } = await a.call('/run', { level: 0 }); await wait(2600); r = await a.call('/run/end', { run, win: false, eggs: 3, gold: 0, stars: 0, fast: 999, clean: 999, back: 999 }); assert.equal(r.code, 200); assert.equal(r.me.tasks.n.crow3, undefined); for (const v of Object.values(r.me.tasks.n)) assert(v <= 3); console.log('  ok একা খেলা মিশনে গোনা হয়, বাড়তি দাবি বাদ');

    // দল: সাজ সবাই দেখে, ফল শুধু ঢুকে থাকা খেলোয়াড়ের মিশনে
    await b.call('/login', { credential: await L.token('g2') }); const k = w => { const c = new Client(s.at); if (w) c.http.options.headers = { cookie: w.cookie }; return c; }, seen = {}, A = await k(a).create('yard', { max: 3, name: 'মিতু', who: 'tuni', net: 'golap', dress: '<x>' }), B = await k(b).joinById(A.roomId, { name: 'রনি' }), C = await k().joinById(A.roomId, {});
    for (const x of [A, B, C]) x.onMessage('*', (t, m) => { if (x === B) seen[t] = m; }); A.send('look', { who: 'tuni', name: 'মিতু', net: 'golap' }); await until(() => seen.room, 5000, 'ঘর'); const m = seen.room.men.find(p => p.name === 'মিতু'); assert.deepEqual([m.net, m.dress], ['golap', '']); A.send('look', { who: 'tuni', name: 'মিতু' }); await until(() => !seen.room.men.find(p => p.name === 'মিতু').net, 5000, 'সাজ খোলা'); A.send('look', { who: 'tuni', name: 'মিতু', net: 'raat' }); await wait(200);
    let S; const steer = setInterval(() => { [A, B, C].forEach((x, i) => x.send('m', [400 + i * 320, 0])); }, 100); A.send('start'); await until(() => seen.rank, 90000, 'দলের ফল'); clearInterval(steer); assert.equal(seen.go.men.find(p => p.name === 'মিতু').net, 'raat'); assert.equal(seen.end.size, 3); assert(seen.end.list.every(p => 'net' in p)); r = await b.call('/me'); assert.equal(r.me.tasks.n.trio || 0, Math.min(100, seen.end.saved)); assert(seen.end.saved > 0, 'কেউ ডিম ধরেনি');
    const crew = (await L.db.query('select crew from matches')).rows[0].crew; assert(crew.every(p => !('net' in p) && !('id' in p))); console.log('  ok দলের খেলা মিশনে গোনা হয়, সাজ সবাই দেখে'); console.log('ok');
  } finally { await L.stop(); }
})().then(() => process.exit(0), e => { console.error('FAIL', e); process.exit(1); });
