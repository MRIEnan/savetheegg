// লগইন, অগ্রগতি জমা, সেরা তালিকা আর নিরাপত্তা, শুরু থেকে শেষ
const assert = require('assert'), { Client } = require('@colyseus/sdk'), { start, wait, until } = require('./local.js'); console.info = () => {};
(async () => {
  const L = await start(5461); try {
    assert((await L.run('server/migrate.js')).includes('002_players.sql')); assert((await L.run('server/migrate.js')).includes('already up to date')); const s = await L.server(2595);
    // একটা ব্রাউজার: নিজের কুকি রাখে
    const web = () => { const w = { cookie: '', raw: '' }; w.call = async (p, body, h = {}) => { const r = await fetch(s.at + '/api' + p, { method: body ? 'POST' : 'GET', headers: { cookie: w.cookie, ...(body ? { 'content-type': 'application/json', origin: s.at } : {}), ...h }, body: body && JSON.stringify(body) }), c = r.headers.get('set-cookie'); if (c) { w.raw = c; w.cookie = c.split(';')[0]; } return { code: r.status, ...await r.json() }; }; return w; };
    const a = web(), b = web(), c = web(), me = async w => (await w.call('/me')).me;
    assert.equal(await me(a), null); assert.equal((await a.call('/sync', { id: 'xxxxxxxx' })).code, 401); console.log('  ok অতিথি কিছু জমা দিতে পারে না');

    for (const [what, t] of [['নকল সই', await L.token('g1', { fake: 1 })], ['অন্য অ্যাপের', await L.token('g1', { aud: 'other' })], ['অন্য কারও দেওয়া', await L.token('g1', { iss: 'https://evil.example' })], ['মেয়াদ শেষ', await L.token('g1', { exp: 1000 })], ['আজেবাজে', 'x.y.z']]) { const r = await a.call('/login', { credential: t }); assert.equal(r.code, 401, what); assert.equal(a.cookie, ''); }
    assert.equal((await a.call('/login', { credential: await L.token('g1') }, { origin: 'https://evil.example' })).code, 403); console.log('  ok ভুল টোকেন বা অন্য সাইট থেকে ঢোকা যায় না');

    const guest = { id: 'guest-0001', coins: 40, stars: { 0: 3, 1: 1, 999: 3, 2: 7 } }; let r = await a.call('/login', { credential: await L.token('g1'), keep: true, name: 'মিতু<b>', who: 'shapla', guest }); assert.equal(r.code, 200); assert.equal(r.fresh, true); assert.deepEqual([r.me.name, r.me.who, r.me.coins, r.me.stars], ['মিতুb', 'shapla', 40, { 0: 3, 1: 1 }]); assert(/HttpOnly/i.test(a.raw) && /SameSite=Lax/i.test(a.raw) && /Max-Age=7776000/.test(a.raw));
    r = await a.call('/login', { credential: await L.token('g1'), keep: false, guest }); assert.equal(r.fresh, false); assert.equal(r.me.coins, 40); assert(!/Max-Age|Expires/i.test(a.raw)); r = await a.call('/sync', { id: 'guest-0002', coins: 5, stars: { 0: 1, 1: 2 } }); assert.deepEqual([r.me.coins, r.me.stars], [45, { 0: 3, 1: 2 }]); console.log('  ok ঢুকলে অতিথি অবস্থার কয়েন আর তারা একবারই যোগ হয়, তারা কমে না');
    const dump = JSON.stringify([(await L.db.query('select * from players')).rows, (await L.db.query('select * from sessions')).rows], (k, v) => typeof v === 'bigint' ? String(v) : v); assert(!dump.includes('@example.com') && !dump.includes('Real Name') && !dump.includes(a.cookie.slice(4))); console.log('  ok ইমেইল, আসল নাম বা কুকির মান ডেটাবেসে নেই');

    // একা খেলা
    await b.call('/login', { credential: await L.token('g2'), name: 'রনি', who: 'montu' }); await c.call('/login', { credential: await L.token('g3'), name: 'সুমি', who: 'tuni' });
    const end = async (w, o, ms = 2600) => { const { run } = await w.call('/run', { level: 0 }); await wait(ms); return w.call('/run/end', { run, win: false, eggs: 0, gold: 0, stars: 0, ...o }); };
    const got = await Promise.all([end(a, { eggs: 4 }), end(b, { eggs: 2 })]); assert(got.every(x => x.code === 200)); assert.equal(got[0].me.coins, 45);
    for (const o of [{ eggs: 60 }, { eggs: 10, win: true, stars: 3 }, { eggs: 1, win: true, stars: 3 }, { eggs: 1, stars: 2 }, { eggs: -1 }, { eggs: 2, gold: 2 }, { eggs: 'x' }]) assert.equal((await end(c, o, 300)).code, 422, JSON.stringify(o));
    assert.equal((await b.call('/run/end', { run: 'nai', eggs: 1 })).code, 410); const { run } = await a.call('/run', { level: 0 }); assert.equal((await b.call('/run/end', { run, eggs: 1, win: false, gold: 0, stars: 0 })).code, 410); console.log('  ok অসম্ভব ফল, অন্যের খেলা বা পুরোনো খেলা জমা হয় না');
    // আগের সপ্তাহের ফল শুধু "সব সময়"-এ থাকে
    await L.db.query(`insert into runs (player_id, level, win, eggs, stars, seconds, ended_at) select id, 0, false, 500, 0, 9, now() - interval '8 days' from players where google_sub = 'g2'`);
    const wk = await a.call('/board?kind=solo&when=week'), all = await a.call('/board?kind=solo&when=all'); assert.deepEqual(wk.top.map(x => [x.n, x.v, x.name, x.me]), [[1, 4, 'মিতুb', true], [2, 2, 'রনি', false]]); assert.deepEqual(all.top.map(x => x.v), [502, 4]); assert.equal(wk.me.n, 1); const anon = await web().call('/board'); assert.equal(anon.top.length, 2); assert.equal(anon.me, null); assert(!anon.top.some(x => x.me) && !JSON.stringify(anon).match(/google|sub|"id"/)); console.log('  ok সপ্তাহের আর সব সময়ের তালিকা');
    assert.equal((await a.call('/board?when=friends')).top.length, 1);

    // দল: a আর b ঢুকে খেলে, একজন অতিথি
    const at = w => { const k = new Client(s.at); if (w) k.http.options.headers = { cookie: w.cookie }; return k; }, o = n => ({ max: 3, name: n }), A = await at(a).create('yard', o('মিতু')), B = await at(b).joinById(A.roomId, o('রনি')), C = await at().joinById(A.roomId, o('অতিথি')), seen = {};
    for (const x of [A, B, C]) x.onMessage('*', (t, m) => { if (x === A) seen[t] = m; }); await wait(300); A.send('start'); await until(() => seen.rank, 60000, 'দলের ফল'); assert.deepEqual([seen.rank.place, seen.rank.of], [1, 1]);
    const t = await a.call('/board?kind=team&size=3'), f = await a.call('/board?when=friends'); assert.equal(t.top.length, seen.end.saved >= 0 ? 1 : 0); assert.equal(t.top[0].me, true); assert.deepEqual(t.top[0].men.map(p => p.name).sort(), ['অতিথি', 'মিতু', 'রনি'].sort()); assert.equal((await c.call('/board?kind=team&size=3')).me, null); assert.equal((await a.call('/board?kind=team&size=2')).top.length, 0); assert.equal(f.top.length, 2); assert.equal((await me(a)).coins, 45 + seen.end.coins); console.log('  ok দলের তালিকা, বন্ধুদের তালিকা, আর সার্ভার নিজেই দলের কয়েন দেয়');
    // শুধু অতিথিদের দল তালিকায় ওঠে না
    const G1 = await at().create('yard', { max: 2 }), G2 = await at().joinById(G1.roomId, {}), g = {}; for (const x of [G1, G2]) x.onMessage('*', (k, m) => { g[k] = m; }); await wait(200); G1.send('start'); await until(() => g.rank, 60000, 'অতিথিদের ফল'); assert.equal((await a.call('/board?kind=team&size=2')).top.length, 0); console.log('  ok শুধু অতিথিদের দল তালিকায় ওঠে না');

    assert.equal((await a.call('/me', { name: '  নতুন নাম অনেক বড় লেখা ', who: 'nana' })).me.name.length <= 12, true); const old = a.cookie; await a.call('/logout', {}); a.cookie = old; assert.equal(await me(a), null); console.log('  ok বের হলে পুরোনো কুকি আর চলে না');
    let n = 0; for (let i = 0; i < 20; i++) if ((await c.call('/login', { credential: 'x' })).code === 429) n++; assert(n > 0); console.log('  ok বারবার চেষ্টা আটকায়');
    const off = await L.server(2594, { GOOGLE_CLIENT_ID: '' }), j = await (await fetch(off.at + '/api/me')).json(); assert.deepEqual(j, { google: null, me: null }); assert.equal((await fetch(off.at + '/api/board')).status, 404); console.log('  ok Client ID না থাকলে লগইন বন্ধ, বাকি সব চলে'); console.log('ok');
  } finally { await L.stop(); }
})().then(() => process.exit(0), e => { console.error('FAIL', e); process.exit(1); });
