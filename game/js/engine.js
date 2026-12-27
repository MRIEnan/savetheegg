// খেলার নিয়ম। এখানে কোনো ছবি বা পর্দার কাজ নেই, তাই পরে একই কোড live সার্ভারেও চালানো যাবে।
const Engine = (() => {
  const NAILS = [[.12, .4], [.34, .56], [.55, .38], [.78, .58], [.2, .84], [.48, .82], [.9, .84]];
  const nails = wide => wide ? [...NAILS.map(n => [n[0] / 2, n[1]]), ...NAILS.map(n => [.5 + n[0] / 2, n[1]])] : NAILS;
  const FALL = .95, WOBBLE = .24, CAP = 10, LIVES = 3, BOW = .55, SPAN = 440, HOLD = 9, HOP = .24, REST = 18, STEP = 1 / 120;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // পর্দার মাপ থেকে মাঠের মাপ। wide: কম্পিউটার বা কাত করা ফোন
  // team: সোজা ফোনে দলের খেলা, চওড়া মাঠটাই ছোট করে দেখায়
  // place: জায়গা। পাহাড়ে দুই তলা চাল, শহরের ছাদে ডান পাশে পানির ট্যাংক
  function geo(wide, w, h, team, place = '') {
    const G = wide
      ? { wide, w, h, ridge: 176, eave: 384, ground: h - 218, inset: 54, n: 34, hx: (w - 1100) / 2, hw: 1100, feet: h - 94, ps: 1.3, hs: .95, es: 1.2, run: 820, fast: 1250, fair: 640, half: 66, nailR: 24, edge: .06, sep: 128 }
      : { wide, w, h, ridge: 196, eave: 196 + h * .232, ground: h - 180, inset: 30, n: 13, hx: 0, hw: w, feet: h - 66, ps: 1.05, hs: .84, es: 1, run: 560, fast: 700, fair: 400, half: 50, nailR: 15, edge: .12, sep: 72 };
    G.x0 = G.hx - 14; G.span = G.hw + 28; G.rim = G.feet - 76 * G.ps; G.crate = G.hx + (wide ? 66 : 54); G.min = G.hx + 44; G.max = G.hx + G.hw - 44;
    G.g = 2 * (G.rim - G.eave) / (FALL * FALL); G.nails = nails(wide || team); if (team && !wide) { G.team = 1; G.hs = .47; G.ps = .6; G.es = .62; G.rim = G.feet - 76 * G.ps; G.crate = G.hx + 26; } G.k = G.span / 418; G.place = place; G.top = G.ridge; G.far = G.max;
    if (place === 'pahar') { const m = G.ridge + (G.eave - G.ridge) * .5; G.up = { x0: G.hx + G.hw * .2, span: G.hw * .6, inset: G.inset * .6, ridge: G.ridge - 10, eave: m - 16 }; G.ridge = m; G.hs *= .84; }
    if (place === 'chhad') { const s = wide ? 1.2 : .74; G.tank = { x: G.hx + G.hw - 56 * s - (wide ? 8 : 0), s, l: G.hx + G.hw - 108 * s - (wide ? 8 : 0), y: G.feet - 158 * s }; G.max = G.tank.l - (wide ? 34 : 24); }
    G.np = G.nails.map(n => [roofX(G, n[0], n[1]), roofY(G, n[1])]); // প্রতি ধাপে লাগে, তাই একবারেই হিসাব
    return G;
  }
  const roofX = (G, u, v, up) => { const r = up ? G.up : G, i = r.inset * (1 - v); return r.x0 + i + (r.span - i * 2) * u; };
  const roofY = (G, v, up) => { const r = up ? G.up : G; return r.ridge + (r.eave - r.ridge) * v; };

  // হাঁটা: একা খেলা, সার্ভার আর live খেলোয়াড়ের নিজের পর্দা, তিন জায়গাতেই এটাই চলে। lo, hi: কতদূর যাওয়া যাবে
  function walk(p, G, slip, dt, lo = G.min, hi = G.max) {
    const slow = p.stun > 0 ? .3 : p.drag || 1; let max = (p.fast ? G.fast : G.run) * slow, want = p.dir * max;
    if (!p.dir && p.target != null) { max = G.fast * slow; want = clamp((p.target - p.x) * 13, -max, max); }
    p.v += (want - p.v) * Math.min(1, (slip ? 6.5 : 16) * dt); p.x += p.v * dt;
    if (p.x < lo) { p.x = lo; p.v = 0; } if (p.x > hi) { p.x = hi; p.v = 0; } if (Math.abs(p.v) > 30) p.face = Math.sign(p.v);
  }

  // team: live খেলায় খেলোয়াড়দের আইডি। না দিলে একা খেলা
  function create(level, G, seed = Date.now(), team = null) {
    const R = rng(seed), phase = R() * 7;
    const S = { level, G, t: 0, over: null, saved: 0, white: 0, gold: 0, broken: 0, combo: 0, best: 0, fast: 0, clean: 0, unbroken: 0, back: 0, linen: 0, eggs: [], pend: [], ps: [], sheet: null, call: null, rest: 0, lives: level.lives || LIVES, par: level.par || 1, chick: 0, crated: 0, events: [], crow: null, cat: null, shoo: 0, next: .5,
      crowT: level.crow * .6, catT: level.cat * .5, van: null, vanT: (level.van || 0) * .45, pigeon: null, pigT: (level.pigeon || 0) * .5 };
    let n = 0, sinceGold = 0; const ids = () => ++n;
    const person = (id, x) => ({ id, x, v: 0, dir: 0, fast: false, target: null, face: 1, on: true, nx: null, nv: 0, basket: [], stun: 0, putT: 0, got: 0, put: 0, miss: 0, hush: 0, duo: 0, ran: 0 });
    S.ps = (team || [0]).map((id, i, a) => person(id, G.hx + G.hw * (i + 1) / (a.length + 1))); S.p = S.ps[0];
    Object.defineProperties(S, { basket: { get: () => S.p.basket }, stun: { get: () => S.p.stun } });
    const hensN = Math.min(level.hens, team ? 6 : G.wide ? 5 : 4);
    S.hens = [...Array(hensN)].map((_, i) => ({ u: hensN === 1 ? .5 : (hensN === 2 ? .3 + i * .4 : .16 + i * .68 / (hensN - 1)), kind: ['white', 'russet', 'black', 'speck', 'gold'][(i + level.goal) % 5], v: i % 2 ? .22 : .16, lay: -9, dir: R() < .5 ? -1 : 1, st: 'idle', left: R() * .8, pace: 0, lo: G.wide ? .07 : .13, hi: G.wide ? .93 : .87 }));
    // দুই তলা চালে দুটো মুরগি নিচের চালের দুই পাশে, বাকিরা উপরে
    if (G.up) S.hens.forEach((h, i) => { if (i < 2) { h.lo = i ? .8 : .05; h.hi = i ? .95 : .2; h.u = i ? .88 : .12; } else { h.up = 1; h.v = .3; h.lo = .1; h.hi = .9; h.u = hensN === 3 ? .5 : .18 + (i - 2) * .64 / (hensN - 3); } });
    const ev = (type, o = {}) => S.events.push({ type, ...o });
    // বাতাস: ধীরে বাড়ে, থামে, উল্টো দিকে বয়
    S.wind = t => { if (!level.wind) return 0; const s = Math.sin((t + phase) * Math.PI * 2 / 8.5); return level.wind * Math.sign(s) * Math.pow(Math.max(0, Math.abs(s) - .25) / .75, .7); };

    // নৌকার দুলুনি: চাল কোন দিকে কাত, -1 থেকে 1
    S.tilt = t => level.tilt ? level.tilt * Math.sin((t + phase) * Math.PI * 2 / 7) : 0;

    // একটা ডিমের এক ধাপ; ভবিষ্যৎ আন্দাজ করতেও এটাই চলে
    function move(e, t, dt) {
      const G = S.G, W = S.wind(t);
      if (e.st === 'roll') {
        e.vv = Math.min(e.vv + .62 * level.roll * level.roll * dt, 1.5 * level.roll); e.v += e.vv * dt;
        e.lu += (W * .5 + S.tilt(t) * .55) * dt; e.lu *= Math.exp(-(level.slip ? 1.3 : 2.2) * dt); e.u += e.lu * dt;
        if (e.u < G.edge) { e.u = G.edge; e.lu = Math.abs(e.lu) * .6; } if (e.u > 1 - G.edge) { e.u = 1 - G.edge; e.lu = -Math.abs(e.lu) * .6; }
        e.x = roofX(G, e.u, e.v, e.up); e.y = roofY(G, e.v, e.up); e.rot += (e.vv * 7 + e.lu * 6) * dt;
        if (!e.up) for (let i = 0; i < G.nails.length; i++) if (!(e.hit & 1 << i)) { const dx = e.x - G.np[i][0], dy = e.y - G.np[i][1]; if (dx * dx + dy * dy < G.nailR * G.nailR) { e.hit |= 1 << i; e.lu = (dx < 0 ? -1 : 1) * (level.slip ? .34 : .27) / (G.wide ? 1.8 : 1); e.vv *= .4; if (e.id) ev('nail', { x: e.x, y: e.y }); } }
        if (e.v >= 1) { e.v = 1; if (e.up) { e.st = 'hop'; e.wait = HOP; } else { e.st = 'edge'; e.wait = WOBBLE; } }
      } else if (e.st === 'hop') { // উপরের চাল থেকে নিচের চালে: একটু লাফায়, তারপর অন্য দিকে গড়ায়
        e.wait -= dt; const q = 1 - Math.max(0, e.wait) / HOP; e.y = G.up.eave + (roofY(G, .12) - G.up.eave) * q - Math.sin(q * Math.PI) * 16 * G.es; e.rot += 6 * dt;
        if (e.wait <= 0) { const i = G.inset * .88; e.up = 0; e.st = 'roll'; e.v = .12; e.vv = .1; e.u = clamp((e.x - G.x0 - i) / (G.span - i * 2), G.edge, 1 - G.edge); e.lu = e.kick * (G.wide ? .2 : .3); if (e.id) ev('hop', { x: e.x, y: e.y }); }
      } else if (e.st === 'edge') { e.wait -= dt; e.rot = Math.sin(e.wait * 40) * .3; if (e.wait <= 0) { e.st = 'fall'; e.vx = e.lu * G.span * .35; e.vy = 0; } }
      else if (e.st === 'fall') { if (!e.tk) e.vx += W * .42 * G.span * dt; e.vy += G.g * dt; e.x = clamp(e.x + e.vx * dt, G.min - 6, G.far + 6); e.y += e.vy * dt; e.rot += (2 + e.vx / G.span * 5) * dt;
        const T = G.tank; if (T && !e.tk && e.y >= T.y && e.x > T.l) { // ট্যাংকে লেগে উঠানের দিকে লাফায়
          e.tk = 1; e.vy = -G.g * .34; const fall = (-e.vy + Math.sqrt(e.vy * e.vy + 2 * G.g * Math.max(0, G.rim - e.y))) / G.g; e.vx = (T.l - G.half * .9 - (e.x - T.l) * .6 - e.x) / fall; if (e.id) ev('tank', { x: e.x, y: e.y }); } }
    }
    const make = (kind, u, v) => ({ kind, u, v, vv: .1, lu: 0, x: 0, y: 0, rot: 0, hit: 0, st: 'roll', wait: 0, vx: 0, vy: 0 });
    function land(e, t) { const c = { ...e, id: 0 }; for (let i = 0; i < 3000; i++) { move(c, t, STEP); t += STEP; if (c.st === 'fall' && c.y >= S.G.rim) break; } return { t, x: c.x }; }
    // দুটো ডিম এমন জায়গায় পড়বে না যে একটা ধরলে অন্যটা ধরা অসম্ভব
    function fair(kind, L) {
      const G = S.G; let clash = 0; // দলে par জন পর্যন্ত একসাথে আলাদা জায়গায় দৌড়াতে পারে
      return S.eggs.concat(S.pend.map(q => q.e)).every(o => { if (!o.land) return true; const dt = Math.abs(o.land.t - L.t), dx = Math.abs(o.land.x - L.x);
        if (kind === 'bad' || o.kind === 'bad') return kind === o.kind || dt > .45 || dx > G.half * 2.3;
        return dx - G.half * 1.1 <= G.fair * (level.van ? .8 : 1) * dt || ++clash < S.par; });
    }
    function lay() {
      const k = clamp(S.t / level.time, 0, 1), gap = level.gap[0] + (level.gap[1] - level.gap[0]) * k; let r = R(), kind = 'white';
      sinceGold++; let at = S.t; while (at < S.t + BOW) at += STEP; // আসল খেলার ঘড়ির সাথে হুবহু মেলে, তাই আগাম হিসাবও মেলে
      if (level.gold && sinceGold > .75 / level.gold && R() < .4) kind = 'gold';
      else if ((r -= level.bad) < 0) kind = 'bad'; else if ((r -= level.hatch) < 0 && !S.chick) kind = 'hatch';
      for (let i = 0; i < 16; i++) {
        const h = S.hens[Math.floor(R() * S.hens.length)]; if (h.st === 'bow' || S.t - h.lay < .8) continue;
        // ডিম বেরোয় মুরগির পেছন দিয়ে, নিচু হওয়ার BOW সেকেন্ড পরে
        const dir = R() < .5 ? -1 : 1, e = make(kind, clamp(h.u - dir * 40 * S.G.hs / (h.up ? S.G.up : S.G).span, S.G.edge, 1 - S.G.edge), h.v + .14); if (h.up) { e.up = 1; e.kick = R() < .5 ? -1 : 1; } const L = land(e, at);
        if (!fair(kind, L)) continue;
        e.land = L; h.dir = dir; h.st = 'bow'; h.left = BOW; S.pend.push({ e, h, at }); if (kind === 'gold') sinceGold = 0; S.next = S.t + gap * (.85 + R() * .3); return;
      }
      S.next = S.t + .12;
    }
    function release() {
      S.pend = S.pend.filter(({ e, h, at }) => { if (S.t < at - 1e-9) return true;
        e.id = ids(); e.x = roofX(S.G, e.u, e.v, e.up); e.y = roofY(S.G, e.v, e.up); S.eggs.push(e); h.lay = S.t; h.st = 'up'; h.left = .45; ev('lay', { x: e.x, y: e.y, kind: e.kind }); return false; });
    }
    // মুরগি: হাঁটে, দাঁড়ায়, ঠোকর দেয়, নিচু হয়ে ডিম পাড়ে, গা ঝাড়া দেয়। কাছাকাছি এলে ঘুরে যায়
    const henPace = () => (S.G.wide ? 62 : 27) * (.75 + level.roll * .35) * (level.wind ? .55 : level.tone === 'night' ? .7 : 1) / S.G.span;
    function hens(dt) {
      const G = S.G, sp0 = henPace(), sep0 = G.sep / G.span;
      for (const h of S.hens) {
        h.left -= dt; const wide = h.up ? G.span / G.up.span : 1, sp = sp0 * wide, sep = sep0 * wide * (h.up ? .8 : 1);
        if (h.st === 'walk') {
          const n = h.u + h.dir * sp * dt, block = n < h.lo || n > h.hi || S.hens.some(o => o !== h && o.up === h.up && (o.u - h.u) * h.dir > 0 && Math.abs(o.u - n) < sep);
          if (block) { h.dir = -h.dir; h.st = 'idle'; h.left = .3 + R() * .5; } else { h.u = n; h.pace += sp0 * dt * G.span / G.hs; }
        }
        if (h.left <= 0 && h.st !== 'bow') { const r = R(); if (h.st === 'walk') { h.st = r < .45 ? 'peck' : r < .6 && level.tone === 'night' ? 'doze' : 'idle'; h.left = h.st === 'doze' ? 1.6 : .5 + R() * .7; } else { h.st = 'walk'; h.left = 1.2 + R() * 2.4; if (r < .35) h.dir = -h.dir; } }
      }
    }
    function gain(e, by, p) {
      const v = { white: 1, hatch: 1, gold: 5, bad: -3 }[e.kind] * (by === 'sheet' ? 2 : 1); S.saved = Math.max(0, S.saved + v);
      if (e.kind === 'bad') S.combo = 0; else { if (p) p.got++; S.white++; S.combo++; S.best = Math.max(S.best, S.combo); if (e.kind === 'gold') S.gold++;
        // মিশনের হিসাব: প্রথম ৬০ সেকেন্ডে, না ভেঙে টানা, কাকের কাছ থেকে, এক চাদরে
        if (S.t <= 60) S.fast++; S.clean = Math.max(S.clean, ++S.unbroken); if (e.back) S.back++; if (by === 'sheet' && S.sheet) S.linen = Math.max(S.linen, S.sheet.n = (S.sheet.n || 0) + 1); }
      ev('catch', { x: e.x, y: S.G.rim, kind: e.kind, v, combo: S.combo, by, p: p ? p.id : null });
      if (S.saved >= level.goal) end('win');
    }
    function crack(e) {
      e.st = 'gone';
      if (e.kind === 'bad') return ev('rot', { x: e.x, y: S.G.feet });
      if (S.chick) { S.chick = 0; ev('chickSave', { x: e.x, y: S.G.feet }); return gain(e, 'chick'); }
      const near = S.ps.filter(p => p.on).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (near) near.miss++;
      S.broken++; S.combo = S.unbroken = 0; ev('break', { x: e.x, y: S.G.feet }); if (S.broken >= S.lives) end('broken');
    }
    function end(why) { if (S.over) return; S.over = why; S.stars = why === 'win' ? Math.max(1, 3 - Math.floor(S.broken * 3 / S.lives)) : 0; ev('over', { why }); }

    const holds = p => S.sheet && (S.sheet.a === p || S.sheet.b === p);
    function player(p, dt) {
      const G = S.G, x0 = p.x; if (p.stun > 0) p.stun -= dt; let lo = G.min, hi = G.max;
      if (holds(p)) { const q = S.sheet.a === p ? S.sheet.b : S.sheet.a; lo = Math.max(lo, q.x - SPAN); hi = Math.min(hi, q.x + SPAN); }
      if (p.nx == null) walk(p, G, level.slip, dt, lo, hi);
      else { const m = G.fast * 1.3 * (p.stun > 0 ? .3 : 1) * dt; p.x = clamp(p.x + clamp(p.nx - p.x, -m, m), lo, hi); p.v = p.nv; } // live: জায়গা আসে নেট থেকে, গতির সীমা সার্ভার দেখে
      p.ran += Math.abs(p.x - x0);
      if (p.basket.length && !holds(p) && p.x < G.crate + (G.wide ? 96 : 46)) { p.putT -= dt; if (p.putT <= 0) { p.putT = .06; p.basket.pop(); p.put++; S.crated++; ev('put', { x: G.crate, y: G.feet - 60 }); } } else p.putT = .1;
    }
    // চাদর: একজন ডাকে, কাছের আরেকজন সাড়া দেয়। দুজনের মাঝখানের সব ডিম বাঁচে, পয়েন্ট দ্বিগুণ
    function sheet(dt) {
      if (S.rest > 0) S.rest -= dt; if (S.call && ((S.call.t -= dt) <= 0 || !S.call.p.on)) S.call = null;
      const h = S.sheet; if (h && ((h.t -= dt) <= 0 || !h.a.on || !h.b.on)) { S.sheet = null; S.rest = REST; ev('sheetEnd'); }
    }
    S.tug = p => {
      if (S.over || S.sheet || S.rest > 0 || S.ps.filter(q => q.on).length < 2) return false; const c = S.call;
      if (!c || c.p === p) { S.call = { p, t: 6 }; ev('call', { p: p.id, x: p.x, y: S.G.feet - 200 * S.G.ps }); return true; }
      if (Math.abs(c.p.x - p.x) > SPAN) { ev('far', { p: p.id, x: p.x, y: S.G.feet - 200 * S.G.ps }); return false; }
      S.sheet = { a: c.p, b: p, t: HOLD }; S.call = null; ev('sheet', { x: (c.p.x + p.x) / 2, y: S.G.rim - 40 }); return true;
    };
    // কে ধরল: ঝুড়িতে জায়গা আছে এমন সবচেয়ে কাছের জন, না থাকলে ভরা ঝুড়ির জন
    function under(e) {
      const G = S.G, near = S.ps.filter(p => p.on && !holds(p) && Math.abs(e.x - p.x) < G.half).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x));
      return near.find(p => p.basket.length < CAP) || near[0];
    }
    function crow(dt) {
      const G = S.G; if (!level.crow) return;
      if (!S.crow) { if ((S.crowT -= dt) <= 0) { const s = R() < .5 ? -1 : 1; S.crow = { x: s < 0 ? -60 : G.w + 60, y: G.top - 60, dir: -s, st: 'come', t: 0, egg: null }; ev('caw'); } return; }
      const c = S.crow, sp = 190 * Math.sqrt(G.k) * 1.15; c.t += dt; let tx, ty;
      if (c.st === 'come') {
        const e = c.t > 1.5 && S.eggs.find(e => e.st === 'roll' && e.kind !== 'bad' && e.v > .3 && e.v < .85);
        if (e) { tx = e.x; ty = e.y - 26; if (Math.hypot(tx - c.x, ty - c.y) < 26 * Math.sqrt(G.k)) { e.st = 'carried'; e.land = null; c.egg = e; c.st = 'leave'; ev('steal', { x: c.x, y: c.y }); } }
        else { tx = G.hx + G.hw * (.5 + Math.sin(c.t * 1.1) * .32); ty = G.top - 24; if (c.t > 8) c.st = 'leave'; }
      }
      if (c.st === 'leave' || c.st === 'flee') { tx = c.x + c.dir * 200; ty = c.y - 90; }
      const d = Math.hypot(tx - c.x, ty - c.y) || 1, v = sp * (c.st === 'flee' ? 2 : 1); c.x += (tx - c.x) / d * v * dt; c.y += (ty - c.y) / d * v * dt; if (Math.abs(tx - c.x) > 4) c.dir = Math.sign(tx - c.x);
      if (c.egg) { c.egg.x = c.x; c.egg.y = c.y + 30; }
      if ((c.st === 'leave' || c.st === 'flee') && (c.y < -50 || c.x < -90 || c.x > G.w + 90)) { if (c.egg) c.egg.st = 'gone'; S.crow = null; S.crowT = level.crow * (.8 + R() * .4); }
    }
    function cat(dt) {
      const G = S.G; if (!level.cat) return;
      if (!S.cat) { if ((S.catT -= dt) <= 0) { const s = R() < .5 ? -1 : 1; S.cat = { x: s < 0 ? -60 : G.w + 60, dir: -s, st: 'walk', t: 0, rest: G.hx + G.hw * (.35 + R() * .3), sat: 0 }; ev('meow'); } return; }
      const c = S.cat; c.t += dt; const v = 85 * Math.sqrt(G.k) * 1.2;
      if (c.st === 'walk') { c.x += c.dir * v * dt; if (!c.sat && (c.rest - c.x) * c.dir < 0) { c.st = 'sit'; c.sat = c.t; } } else if (c.st === 'sit') { if (c.t - c.sat > 2.2) c.st = 'walk'; } else c.x += c.dir * v * 4 * dt;
      if (c.st !== 'run') for (const p of S.ps) if (p.on && Math.abs(c.x - p.x) < 40 * Math.sqrt(G.k) && p.stun <= 0) { p.stun = .7; ev('trip', { x: p.x, y: G.feet - 150, p: p.id }); }
      if (c.x < -90 || c.x > G.w + 90) { S.cat = null; S.catT = level.cat * (.8 + R() * .4); }
    }
    // হাটের ভ্যান: ঢোকে, মাঝপথে থামে, চলে যায়। পাশ দিয়ে পেরোনো যায়, তবে ধীরে
    function van(dt) {
      const G = S.G, p = S.p; p.drag = 1; if (!level.van) return; const w = (G.wide ? 118 : 60);
      if (!S.van) { if ((S.vanT -= dt) <= 0) { const s = R() < .5 ? -1 : 1; S.van = { x: s < 0 ? -w - 10 : G.w + w + 10, dir: -s, st: 'come', t: 0, rest: G.hx + G.hw * (.38 + R() * .4) }; ev('bell'); } return; }
      const c = S.van, v = (G.wide ? 210 : 88) * dt; c.t += dt;
      if (c.st === 'come') { c.x += c.dir * v; if ((c.rest - c.x) * c.dir < 0) { c.st = 'stop'; c.t = 0; } } else if (c.st === 'stop') { if (c.t > 1.9) { c.st = 'go'; ev('bell'); } } else c.x += c.dir * v * 1.25;
      if (Math.abs(p.x - c.x) < w * .8) { p.drag = .42; if (!c.said) { c.said = 1; ev('squeeze', { x: p.x, y: G.feet - 190 * G.ps }); } }
      if (c.x < -w - 20 || c.x > G.w + w + 20) { S.van = null; S.vanT = level.van * (.8 + R() * .4); }
    }
    // কবুতর: পড়ন্ত ডিমে ধাক্কা দিলে ডিম লাফিয়ে পাশে সরে
    function pigeon(dt) {
      const G = S.G; if (!level.pigeon) return;
      if (!S.pigeon) { if ((S.pigT -= dt) <= 0) { const s = R() < .5 ? -1 : 1; S.pigeon = { x: s < 0 ? -50 : G.w + 50, y: 0, h: .3 + R() * .22, dir: -s, st: 'fly', t: 0, hit: 0 }; ev('coo'); } return; }
      const c = S.pigeon, out = c.st === 'flee'; c.t += dt; c.x += c.dir * (G.wide ? 250 : 112) * (out ? 2.2 : 1) * dt; c.up = (c.up || 0) + (out ? 260 * dt : 0); c.y = G.eave + (G.rim - G.eave) * c.h + Math.sin(c.t * 4) * 12 * G.es - c.up;
      if (!out && c.hit < 2) for (const e of S.eggs) if (e.st === 'fall' && !e.bounced && !e.pig && e.kind !== 'bad' && Math.hypot(e.x - c.x, e.y - c.y) < 34 * G.es) {
        e.pig = 1; c.hit++; e.vy = -G.g * .36; const to = clamp(e.x + c.dir * G.half * 1.7, G.min + 10, G.max - 10); e.vx = (to - e.x) / .95; e.land = land(e, S.t); ev('bump', { x: e.x, y: e.y }); break; }
      if (c.x < -70 || c.x > G.w + 70) { S.pigeon = null; S.pigT = level.pigeon * (.8 + R() * .4); }
    }
    S.canShoo = () => S.shoo <= 0 && !!((S.crow && S.crow.st !== 'flee') || (S.cat && S.cat.st !== 'run') || (S.pigeon && S.pigeon.st !== 'flee'));
    S.hush = (p = S.p) => {
      if (!S.canShoo() || S.over) return false; S.shoo = 1.5; p.hush++; ev('hush', { x: p.x, y: S.G.feet - 190 * S.G.ps });
      const c = S.crow; if (c && c.st !== 'flee') { if (c.egg) { const e = c.egg; e.back = 1; e.st = 'fall'; e.vx = 0; e.vy = 0; e.x = clamp(e.x, S.G.min, S.G.max); e.land = land(e, S.t); c.egg = null; } c.st = 'flee'; }
      if (S.cat && S.cat.st !== 'run') S.cat.st = 'run'; if (S.pigeon) S.pigeon.st = 'flee'; return true;
    };
    function step(dt) {
      if (S.over) return; S.t += dt; if (S.shoo > 0) S.shoo -= dt;
      van(dt); for (const p of S.ps) if (p.on) player(p, dt); pigeon(dt); sheet(dt); crow(dt); cat(dt); hens(dt); if (S.t >= S.next && S.t < level.time - 2.7) lay(); release();
      const G = S.G;
      for (const e of S.eggs) {
        if (e.st === 'gone' || e.st === 'carried') continue; const y0 = e.y; move(e, S.t, dt);
        if (e.st !== 'fall') continue;
        const h = S.sheet, p = !e.bounced && e.y >= G.rim && y0 < G.rim + 26 && under(e);
        if (h && e.kind !== 'bad' && e.y >= G.rim && y0 < G.rim + 26 && e.x > Math.min(h.a.x, h.b.x) - 20 && e.x < Math.max(h.a.x, h.b.x) + 20) { e.st = 'gone'; if (e.kind === 'hatch') { S.chick = 1; ev('hatch', { x: e.x, y: G.rim }); } h.a.duo++; h.b.duo++; S.crated++; gain(e, 'sheet', Math.abs(e.x - h.a.x) < Math.abs(e.x - h.b.x) ? h.a : h.b); }
        else if (p) {
          if (p.basket.length >= CAP && e.kind !== 'bad') { e.bounced = 1; e.vy = -G.g * .28; e.vx = (e.x < p.x ? -1 : 1) * 120; ev('full', { x: p.x, y: G.rim - 80, p: p.id }); }
          else { e.st = 'gone'; if (e.kind === 'hatch') { S.chick = 1; ev('hatch', { x: e.x, y: G.rim }); } if (e.kind !== 'bad') p.basket.push(e.kind); gain(e, null, p); if (p.basket.length === CAP) ev('full', { x: p.x, y: G.rim - 80, p: p.id }); }
        } else if (e.y >= G.feet) crack(e);
        if (S.over) return;
      }
      S.eggs = S.eggs.filter(e => e.st !== 'gone');
      if (S.t >= level.time) end('time');
    }
    S.move = move; let acc = 0;
    Object.defineProperty(S, 'henPace', { get: henPace });
    S.tick = dt => { acc += Math.min(dt, .1); while (acc >= STEP) { acc -= STEP; step(STEP); } };
    S.drain = () => { const e = S.events; S.events = []; return e; };
    // পর্দার মাপ বদলালে সব কিছু নতুন মাপে সরে
    S.setGeo = N => { const O = S.G, m = x => N.hx + (x - O.hx) / O.hw * N.hw, my = y => N.eave + (y - O.eave) / (O.feet - O.eave) * (N.feet - N.eave);
      S.G = N; for (const p of S.ps) { p.x = m(p.x); p.target = null; p.v = 0; }
      for (const e of S.eggs) { if (e.st === 'fall') { e.x = m(e.x); e.y = my(e.y); e.vx *= N.hw / O.hw; e.vy *= N.g / O.g; } else if (e.st === 'hop') e.x = m(e.x); else if (e.st !== 'carried') { e.x = roofX(N, e.u, e.v, e.up); e.y = roofY(N, e.v, e.up); } if (e.land) e.land = { ...e.land, x: m(e.land.x) }; }
      for (const { e } of S.pend) e.land = { ...e.land, x: m(e.land.x) };
      if (S.crow) S.crow.x = m(S.crow.x); if (S.cat) { S.cat.x = m(S.cat.x); S.cat.rest = m(S.cat.rest); } if (S.van) { S.van.x = m(S.van.x); S.van.rest = m(S.van.rest); } if (S.pigeon) S.pigeon.x = m(S.pigeon.x); };
    return S;
  }

  // নিজে খেলা: হোমের পেছনে চলে, আর লেভেল পরীক্ষায় লাগে। err: হাতের ভুল (পিক্সেল), late: দেরি (সেকেন্ড)
  function bot(S, o = {}) {
    const { err = 0, late = 0, r = Math.random } = o, m = S.bot || (S.bot = { id: 0, off: 0 }), G = S.G, p = S.p; p.dir = 0;
    if (S.canShoo() && ((S.crow && S.crow.egg) || (S.cat && Math.abs(S.cat.x - p.x) < 150 * G.k) || (S.pigeon && S.eggs.some(e => e.st === 'fall' && Math.abs(e.x - S.pigeon.x) < 90 * G.es)))) S.hush();
    const good = S.eggs.filter(e => e.land && e.kind !== 'bad' && !e.bounced && e.land.t > S.t && S.t - (e.seen || (e.seen = S.t)) > late).sort((a, b) => a.land.t - b.land.t), e = good[0], far = Math.abs(p.x - G.crate) / G.fair;
    if (S.basket.length >= CAP || (S.basket.length >= 5 && (!e || e.land.t - S.t > far * 1.3 + Math.abs(e.land.x - G.crate) / G.fair + .3))) { p.target = G.crate + 20; return; }
    if (!e) { p.target = G.hx + G.hw * .5; return; }
    if (m.id !== e.id) { m.id = e.id; m.off = (r() + r() - 1) * err; } p.target = e.land.x + m.off;
  }
  return { geo, create, bot, walk, nails, roofX, roofY, CAP, LIVES, BOW, SPAN, HOLD, STEP };
})();
if (typeof module !== 'undefined') module.exports = Engine;
