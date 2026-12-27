// live খেলার অবস্থা অল্প ডেটায় পাঠানো। সার্ভার আর ব্রাউজার দুজনেই এই একই ফাইল চালায়।
// দুই দিকেই আগের খবর থেকে একই নিয়মে এখনকার আন্দাজ বানানো হয় (guess), সার্ভার পাঠায় শুধু যেখানে আন্দাজ মেলে না (diff)।
const Wire = (() => {
  const KIND = ['white', 'gold', 'bad', 'hatch'], EGG = ['roll', 'edge', 'fall', 'carried', 'gone'], HEN = ['idle', 'walk', 'peck', 'doze', 'bow', 'up'], CROW = ['come', 'leave', 'flee'], CAT = ['walk', 'sit', 'run'], STEP = 1 / 120;
  const EV = ['nail', 'lay', 'catch', 'rot', 'chickSave', 'break', 'over', 'put', 'sheetEnd', 'call', 'far', 'sheet', 'caw', 'steal', 'meow', 'trip', 'hush', 'hatch', 'full'], BY = [null, 'sheet', 'chick'];
  const k = n => Math.round(n * 1e4), d = n => Math.round(n * 10), far = (a, b, by) => Math.abs(a - b) > by, eggKey = ['u', 'v', 'vv', 'lu', 'wait'], eggPx = ['x', 'y', 'vx', 'vy'], HEAD = ['saved', 'broken', 'crated', 'chick', 'goal', 'lives'];
  // একেকটা জিনিস সংখ্যায় ভাঁজ আর খোলা
  const foldEgg = e => [e.id, KIND.indexOf(e.kind), EGG.indexOf(e.st), e.hit, e.bounced ? 1 : 0, k(e.rot), ...eggKey.map(q => k(e[q])), ...eggPx.map(q => d(e[q]))];
  const openEgg = q => { const e = { id: q[0], kind: KIND[q[1]], st: EGG[q[2]], hit: q[3], bounced: q[4], rot: q[5] / 1e4 }; eggKey.forEach((n, i) => { e[n] = q[6 + i] / 1e4; }); eggPx.forEach((n, i) => { e[n] = q[11 + i] / 10; }); return e; };
  const foldHen = h => [k(h.u), HEN.indexOf(h.st), h.dir, k(Math.max(0, h.left)), d(h.pace)], openHen = q => ({ u: q[0] / 1e4, st: HEN[q[1]], dir: q[2], left: q[3] / 1e4, pace: q[4] / 10 });
  const foldCrow = c => c && [Math.round(c.x), Math.round(c.y), c.dir, CROW.indexOf(c.st), c.egg ? KIND.indexOf(c.egg.kind || c.egg) : -1], openCrow = q => q && { x: q[0], y: q[1], dir: q[2], st: CROW[q[3]], egg: q[4] < 0 ? null : KIND[q[4]] };
  const foldCat = c => c && [Math.round(c.x), c.dir, CAT.indexOf(c.st)], openCat = q => q && { x: q[0], dir: q[1], st: CAT[q[2]] };
  const foldTime = B => [B.sheet && [B.sheet.a, B.sheet.b, d(B.sheet.t)], B.call && [B.call.id, d(B.call.t)], d(B.rest), d(B.shoo)];
  const setTime = (B, q) => { B.sheet = q[0] && { a: q[0][0], b: q[0][1], t: q[0][2] / 10 }; B.call = q[1] && { id: q[1][0], t: q[1][1] / 10 }; B.rest = q[2] / 10; B.shoo = q[3] / 10; };
  const foldEv = e => { const o = [EV.indexOf(e.type)]; if (e.x != null) o.push(Math.round(e.x), Math.round(e.y)); if (e.kind) o.push(KIND.indexOf(e.kind)); if (e.type === 'catch') o.push(e.v, e.combo, BY.indexOf(e.by)); return o; };
  const openEv = q => { const e = { type: EV[q[0]] }; if (q.length > 1) { e.x = q[1]; e.y = q[2]; } if (q.length > 3) e.kind = KIND[q[3]]; if (e.type === 'catch') { e.v = q[4]; e.combo = q[5]; e.by = BY[q[6]]; } return e; };

  // পুরো খবর: খেলার শুরুতে আর কেউ নেট কেটে ফিরলে
  const pack = (S, t, ev) => [Math.round(t * 1000), HEAD.map(q => q === 'goal' ? S.level.goal : +S[q]), S.eggs.filter(e => e.st !== 'carried' && e.st !== 'gone').map(foldEgg), S.hens.map(foldHen),
    S.ps.map(p => [p.id, Math.round(p.x), Math.round(p.v / 10), p.on ? 1 : 0, p.basket.length, d(Math.max(0, p.stun)), p.got]), foldCrow(S.crow), foldCat(S.cat),
    foldTime({ sheet: S.sheet && { a: S.sheet.a.id, b: S.sheet.b.id, t: S.sheet.t }, call: S.call && { id: S.call.p.id, t: S.call.t }, rest: Math.max(0, S.rest), shoo: Math.max(0, S.shoo) }), ev.map(foldEv)];
  function open(a) {
    const B = { t: a[0] / 1000, eggs: a[2].map(openEgg), hens: a[3].map(openHen), ps: a[4].map(q => ({ id: q[0], x: q[1], v: q[2] * 10, on: !!q[3], n: q[4], stun: q[5] / 10, got: q[6] })), crow: openCrow(a[5]), cat: openCat(a[6]), ev: a[8].map(openEv) };
    HEAD.forEach((q, i) => { B[q] = a[1][i]; }); setTime(B, a[7]); return B;
  }
  // আগের খবর B-কে t সময়ে এগিয়ে নেওয়া। S শুধু নিয়ম জানতে লাগে (move, বাতাস, মুরগির গতি)
  function guess(B, t, S) {
    let at = Math.max(0, B.t); const dt = Math.max(0, t) - at, n = Math.round(dt / STEP), G = S.G, less = x => Math.max(0, x - dt); B.t = t; if (n <= 0) return;
    for (let i = 0; i < n; i++) { at += STEP; for (const e of B.eggs) { const id = e.id; e.id = 0; S.move(e, at, STEP); e.id = id; } }
    for (const h of B.hens) { h.left = less(h.left); if (h.st === 'walk') { h.u += h.dir * S.henPace * dt; h.pace += S.henPace * dt * G.span / G.hs; } }
    for (const p of B.ps) { p.x = Math.max(G.min, Math.min(G.max, p.x + p.v * dt)); p.stun = less(p.stun); }
    if (B.sheet) B.sheet.t = less(B.sheet.t); if (B.call) B.call.t = less(B.call.t); B.rest = less(B.rest); B.shoo = less(B.shoo);
  }
  const eggOff = (a, b) => a.st !== b.st || a.bounced !== b.bounced || (a.st === 'fall' ? far(a.x, b.x, 1.5) || far(a.y, b.y, 3) || far(a.vx, b.vx, 6) : far(a.u, b.u, .0015) || far(a.v, b.v, .006) || far(a.lu, b.lu, .01) || a.hit !== b.hit);
  const timeOff = (a, b) => !a !== !b || (a && ((a.a || a.id) !== (b.a || b.id) || a.b !== b.b || far(a.t, b.t, .3)));
  // আন্দাজ B আর আসল C-র তফাত: [সময়, কোন কোন অংশ আছে, অংশগুলো...]
  function diff(B, C, ev) {
    const m = [Math.round(C.t * 1000), 0], add = (bit, v) => { m[1] |= bit; m.push(v); }, some = (bit, a) => { if (a.length) add(bit, a); };
    if (HEAD.some(q => B[q] !== C[q])) add(1, HEAD.map(q => C[q]));
    const old = new Map(B.eggs.map(e => [e.id, e])), now = new Set(C.eggs.map(e => e.id));
    some(2, C.eggs.filter(e => !old.has(e.id) || eggOff(old.get(e.id), e)).map(foldEgg)); some(4, B.eggs.filter(e => !now.has(e.id)).map(e => e.id));
    some(8, C.hens.flatMap((h, i) => { const o = B.hens[i]; return o.st !== h.st || o.dir !== h.dir || far(o.u, h.u, .004) || far(o.left, h.left, .15) ? [[i, ...foldHen(h)]] : []; }));
    some(16, C.ps.flatMap((p, i) => { const o = B.ps[i]; return far(o.x, p.x, p.v || o.v ? 5 : .6) || far(o.v, p.v, p.v ? 45 : 0) ? [i, Math.round(p.x), Math.round(p.v / 10)] : []; }));
    some(32, C.ps.flatMap((p, i) => { const o = B.ps[i]; return o.on !== p.on || o.n !== p.n || o.got !== p.got || far(o.stun, p.stun, .15) ? [i, p.on ? 1 : 0, p.n, d(p.stun), p.got] : []; }));
    if (B.crow || C.crow) { const o = B.crow, c = C.crow; if (!o || !c || o.x !== c.x || o.y !== c.y || o.st !== c.st || o.egg !== c.egg) add(64, foldCrow(c)); }
    if (B.cat || C.cat) { const o = B.cat, c = C.cat; if (!o || !c || o.x !== c.x || o.st !== c.st) add(128, foldCat(c)); }
    if (timeOff(B.sheet, C.sheet) || timeOff(B.call, C.call) || far(B.rest, C.rest, .3) || far(B.shoo, C.shoo, .3) || (!B.shoo !== !C.shoo)) add(256, foldTime(C));
    some(512, ev.map(foldEv)); return m;
  }
  function patch(B, m) {
    let i = 2; const has = bit => m[1] & bit ? m[i++] : null, a = {}; let q; B.ev = [];
    if ((q = has(1))) HEAD.forEach((n, j) => { B[n] = q[j]; });
    if ((q = has(2))) for (const f of q) { const e = openEgg(f), j = B.eggs.findIndex(o => o.id === e.id); if (j < 0) B.eggs.push(e); else B.eggs[j] = e; }
    if ((q = has(4))) { const out = q; B.eggs = B.eggs.filter(e => !out.includes(e.id)); }
    if ((q = has(8))) for (const f of q) B.hens[f[0]] = openHen(f.slice(1));
    if ((q = has(16))) for (let j = 0; j < q.length; j += 3) { const p = B.ps[q[j]]; p.x = q[j + 1]; p.v = q[j + 2] * 10; }
    if ((q = has(32))) for (let j = 0; j < q.length; j += 5) { const p = B.ps[q[j]]; p.on = !!q[j + 1]; p.n = q[j + 2]; p.stun = q[j + 3] / 10; p.got = q[j + 4]; }
    if (m[1] & 64) B.crow = openCrow(m[i++]); if (m[1] & 128) B.cat = openCat(m[i++]); if (m[1] & 256) setTime(B, m[i++]); if ((q = has(512))) B.ev = q.map(openEv); return B;
  }
  // ব্রাউজারের দিক: আগের খবর B-তে নতুন বদল বসানো
  const apply = (B, m, S) => { guess(B, m[0] / 1000, S); return patch(B, m); };
  // সার্ভারের দিক: next() দেয় ['s', পুরো খবর] বা ['d', শুধু বদল]। fresh() ডাকলে পরেরটা পুরো যায়
  function sender() {
    let B = null; return { fresh() { B = null; }, base: () => B, next(S, t, ev) { const a = pack(S, t, ev); if (!B) { B = open(a); return ['s', a]; } guess(B, a[0] / 1000, S); const m = diff(B, open(a), ev); patch(B, m); return ['d', m]; } };
  }
  return { pack, open, apply, sender };
})();
if (typeof module !== 'undefined') module.exports = Wire;
