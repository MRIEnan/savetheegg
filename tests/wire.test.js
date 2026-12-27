// অল্প ডেটায় পাঠালেও ব্রাউজার হুবহু একই খেলা দেখে কিনা: দুই দিক আলাদা চালিয়ে প্রতিটা খবর মেলায়, আর মাপ দেখায়
const assert = require('assert'), { pack } = require('msgpackr'), Engine = require('../game/js/engine.js'), Levels = require('../game/js/levels.js'), Wire = require('../game/js/wire.js'), G = Engine.geo(true, 1440, 810), Old = process.argv[2] ? require(process.argv[2]) : null;
const worst = { egg: 0, hen: 0, man: 0 }, max = (k, v, max, what) => { worst[k] = Math.max(worst[k], v); assert(v <= max, what + ' ' + v); }; let now = 0, full = 0, old = 0, snaps = 0, secs = 0, ev = 0;
for (let seed = 1; seed <= 12; seed++) for (let round = 0; round < 5; round++) {
  const n = 2 + (seed + round) % 4, ids = ['s22JGAuRL', 'UlmV9xmW9', 'aB3dE5gH7', 'zZ9yY8xX7', 'qW2eR4tY6'].slice(0, n), S = Engine.create(Levels.team(n, round), G, seed * 77 + round, ids), R = Engine.create(Levels.team(n, round), G, seed * 77 + round, ids), out = Wire.sender(); let B = null, wait = 1, at = 0, evs = [], next = 0; const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(seed * 999 + round), to = ids.map(() => 720);
  while (!S.over) {
    const dt = 1 / 60 * (.8 + rnd() * .4); at += dt; if (wait > 0) wait -= dt; else { S.tick(dt); evs.push(...S.drain()); }
    // খেলোয়াড়: ডিমের নিচে যায়, নেটের মতো দেরিতে আর লাফিয়ে খবর আসে
    const L = S.eggs.filter(e => e.land && e.kind !== 'bad' && e.st !== 'carried').sort((a, b) => a.land.t - b.land.t); S.ps.forEach((p, i) => { to[i] = p.basket.length > 7 ? G.crate : L[i] ? L[i].land.x : to[i]; if (rnd() < .4) { const g = Math.max(-34, Math.min(34, to[i] - p.x)); p.nx = p.x + g; p.nv = g * 25; } });
    if (rnd() < .004) S.tug(S.ps[0]); if (S.call && rnd() < .02) S.tug(S.ps[1]); if (S.canShoo() && rnd() < .01) S.hush(S.ps[0]); if (rnd() < .0006) S.ps[n - 1].on = !S.ps[n - 1].on; if (rnd() < .0004) out.fresh();
    if (at < next && !S.over) continue; next = at + 1 / 15; const t = wait > 0 ? -wait : S.t, [type, m] = out.next(S, t, evs), bytes = pack(m), got = require('msgpackr').unpack(bytes);
    B = type === 's' ? Wire.open(got) : Wire.apply(B, got, R); now += bytes.length; if (type === 's') full++; if (Old) old += pack(Old.pack(S, t, evs)).length; snaps++; ev += evs.length;
    assert.deepEqual(JSON.parse(JSON.stringify(B)), JSON.parse(JSON.stringify(out.base()))); // দুই দিক কখনো আলাদা হয় না
    assert.equal(B.ev.length, evs.length); evs.forEach((e, i) => { assert.equal(B.ev[i].type, e.type); if (e.type === 'catch') { assert.equal(B.ev[i].v, e.v); assert.equal(B.ev[i].kind, e.kind); assert.equal(B.ev[i].by, e.by || null); } }); evs = [];
    const live = S.eggs.filter(e => e.st !== 'carried' && e.st !== 'gone'); assert.equal(B.eggs.length, live.length);
    for (const e of live) { const b = B.eggs.find(q => q.id === e.id); assert.equal(b.st, e.st); assert.equal(b.kind, e.kind); const x = e.st === 'fall' ? e.x : Engine.roofX(G, e.u, e.v), y = e.st === 'fall' ? e.y : Engine.roofY(G, e.v), bx = b.st === 'fall' ? b.x : Engine.roofX(G, b.u, b.v), by = b.st === 'fall' ? b.y : Engine.roofY(G, b.v); max('egg', Math.hypot(x - bx, y - by), 4, 'ডিম সরে গেছে'); }
    S.hens.forEach((h, i) => { assert.equal(B.hens[i].st, h.st); max('hen', Math.abs(h.u - B.hens[i].u) * G.span, 6, 'মুরগি সরে গেছে'); });
    S.ps.forEach((p, i) => { const b = B.ps[i]; max('man', Math.abs(p.x - b.x), 6, 'মানুষ সরে গেছে'); assert.equal(b.n, p.basket.length); assert.equal(b.got, p.got); assert.equal(b.on, p.on); });
    for (const q of ['saved', 'broken', 'lives', 'crated']) assert.equal(B[q], S[q]); assert.equal(!!B.sheet, !!S.sheet); assert.equal(!!B.call, !!S.call); assert.equal(!!B.crow, !!S.crow); assert.equal(!!B.cat, !!S.cat);
  } secs += at;
}
console.log(snaps, 'খবর মিলেছে,', full, 'টা পুরো। সবচেয়ে বড় তফাত (পিক্সেল): ডিম', worst.egg.toFixed(1), 'মুরগি', worst.hen.toFixed(1), 'মানুষ', worst.man.toFixed(1));
console.log('গড়ে', (now / snaps).toFixed(0), 'byte', Old ? '(আগে ' + (old / snaps).toFixed(0) + ')' : ''); assert(now / snaps < 70); console.log('ok');
