// ছবি আঁকা: Art-এর SVG একবার ক্যানভাসে তুলে রাখে, তারপর প্রতি ফ্রেমে শুধু বসায়
const Render = (() => {
  const cv = document.getElementById('view'), cx = cv.getContext('2d'), K = Art.K, calm = matchMedia('(prefers-reduced-motion:reduce)');
  let G = null, hut = null, lean = 0, tone = 'day', who = ['bablu'], skin = { hen: '', yard: '' }, sc = 1, back = null, bank = {}, fx = [], shake = 0, T = 0, flash = 0, dark = null, gen = 0;
  const bn = n => String(n).replace(/\d/g, c => '০১২৩৪৫৬৭৮৯'[c]);
  // SVG -> ক্যানভাস; bx: ছবির বাক্স [বাম, উপর, চওড়া, উঁচু]
  function raster(inner, bx, scale, put) {
    const my = gen, w = Math.ceil(bx[2] * scale), h = Math.ceil(bx[3] * scale), im = new Image();
    im.onload = () => { if (my !== gen) return; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); put({ c, bx }); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${bx.join(' ')}">${inner}</svg>`);
  }
  const need = (key, inner, bx, s) => raster(inner, bx, sc * s, o => { bank[key] = o; });
  function load() {
    gen++; bank = {}; back = null; hut = null; dark = null;
    const { wide, w, h, hx, hw, hs, ps, es, place } = G, t = Art.TONE[tone];
    let over = place === 'chhad' ? Art.PL.tint(Art.PL.kite(wide ? 96 : 46, wide ? 190 : 150, wide ? 1.2 : .8, '#d81e63', '#ffc21a') + Art.PL.tank(G.tank.x, G.feet + 4, G.tank.s), tone) : wide && !place ? Art.banana(hx - 96, h - 170, 1.25, t.leaf, t.near) + Art.banana(hx + hw + 114, h - 160, 1.35, t.leaf, t.near, 1) : '';
    if (tone === 'night') over += (wide ? [.28, .72] : [.5]).map(u => `<path d="M${hx + hw * u} ${G.eave}v20" stroke="${K}" stroke-width="3"/>` + Art.lantern(hx + hw * u, G.eave + 32, wide ? 1.3 : 1)).join('');
    if (tone === 'rain') over += `<g fill="#a9d3e6" stroke="${K}" stroke-width="3"><ellipse cx="${hx + hw * .74}" cy="${G.feet + 22}" rx="${wide ? 110 : 52}" ry="${wide ? 15 : 9}"/><ellipse cx="${hx + hw * .36}" cy="${G.feet + 40}" rx="${wide ? 70 : 34}" ry="${wide ? 10 : 7}"/></g>`;
    const sc0 = { w, h, tone, place, roof: skin.yard, still: true, ridge: G.top, eave: G.eave, ground: G.ground, inset: G.inset, n: G.n, many: G.team, hut: { x: hx, w: hw } }, boat = place === 'ghat';
    raster(Art.scene({ ...sc0, part: boat ? 'back' : '' }, boat ? '' : over), [0, 0, w, h], sc, o => { back = o.c; }); if (boat) raster(Art.scene({ ...sc0, part: 'hut' }) + over, [-60, 0, w + 120, h], sc, o => { hut = o; });
    if (place === 'haat') need('van', Art.PL.tint(Art.PL.van(0, 0, 1), tone), [-114, -114, 228, 126], wide ? 1.2 : .62); if (place === 'chhad') need('pigeon', Art.PL.pigeon(0, 0, 1), [-66, -56, 132, 84], es * 1.25);
    for (const k of ['white', 'russet', 'black', 'gold', 'speck']) { need('hen' + k, Art.hen(0, 0, 1, k, { legs: false, skin: skin.hen }), [-72, -136, 144, 144], hs); need('hens' + k, Art.hen(0, 0, 1, k, { shut: 1, legs: false, skin: skin.hen }), [-72, -136, 144, 144], hs); }
    for (const k of ['white', 'gold', 'bad', 'hatch']) need('egg' + k, Art.egg(0, 0, 1, k), [-34, -42, 68, 68], es * 1.1);
    const mix = ['white', 'white', 'white', 'gold', 'white', 'white', 'white'];
    for (const p of who) { for (let i = 0; i <= 7; i++) need('p' + p + i, Art.person(0, 0, 1, p, { eggs: mix.slice(0, i) }), [-60, -182, 120, 194], ps); if (who.length > 1) need('h' + p, Art.person(0, 0, 1, p, { basket: false }), [-60, -182, 120, 194], ps); }
    for (let i = 0; i <= 10; i += 2) need('crate' + i, Art.crate(0, 0, 1, i), [-60, -90, 120, 104], ps);
    need('splat', Art.splat(0, 0), [-50, -34, 100, 50], es); need('chick', Art.chick(0, 0), [-34, -50, 68, 58], es);
    need('crow', Art.crow(0, 0), [-76, -66, 152, 110], es); need('cat', Art.cat(0, 0), [-74, -92, 148, 104], ps);
  }
  function blit(key, x, y, s = 1, o = {}) {
    const b = bank[key]; if (!b) return; const [l, t, w, h] = b.bx;
    cx.save(); cx.translate(x, y); if (o.rot) cx.rotate(o.rot); cx.scale(s * (o.flip ? -1 : 1) * (o.sx || 1), s * (o.sy || 1)); if (o.a != null) cx.globalAlpha = o.a; cx.drawImage(b.c, l, t, w, h); cx.restore();
  }
  // মুরগি: পা আলাদা আঁকা হয়, শরীর কোমরের উপর ভর করে নড়ে
  function hen(S, h) {
    const x = Engine.roofX(G, h.u, h.v, h.up), y = Engine.roofY(G, h.v, h.up), w = h.pace / 9, walk = h.st === 'walk';
    let drop = 0, tilt = 0, puff = 0, shut = (T + h.u * 5) % 3.4 < .14;
    if (walk) { drop = -Math.abs(Math.sin(w)) * 3; tilt = Math.sin(w * 2) * .035; }
    else if (h.st === 'peck') tilt = Math.max(0, Math.sin(h.left * 11)) * .62;
    else if (h.st === 'doze') { drop = 8; shut = true; }
    else if (h.st === 'bow') { const q = Math.min(1, (Engine.BOW - h.left) / .2); drop = 15 * q; tilt = .3 * q; puff = .12 * q + (calm.matches ? 0 : Math.sin(T * 38) * .02 * q); shut = true; }
    else if (h.st === 'up') { drop = 15 * Math.max(0, h.left / .45 - .6); tilt = calm.matches ? 0 : Math.sin(h.left * 45) * .09; }
    if (S.wind(S.t) && h.st !== 'bow') { drop += 6; tilt += .05; }
    cx.save(); cx.translate(x, y); cx.scale(G.hs * h.dir, G.hs); cx.lineCap = cx.lineJoin = 'round';
    for (const [hip, ph] of [[-6, 0], [12, Math.PI]]) {
      const fx = hip - 1 + (walk ? Math.cos(w + ph) * 11 : 0), fy = -2 - (walk ? Math.max(0, -Math.sin(w + ph)) * 8 : 0);
      for (const [c, a, b] of [[K, 8, 7], ['#e79a1b', 4, 3.4]]) { cx.strokeStyle = c; cx.lineWidth = a; cx.beginPath(); cx.moveTo(hip, -22 + drop); cx.lineTo(fx, fy); cx.stroke(); cx.lineWidth = b; cx.beginPath(); cx.moveTo(fx - 9, fy + 3); cx.lineTo(fx, fy - 2); cx.lineTo(fx + 11, fy + 3); cx.stroke(); }
    }
    cx.translate(3, -22 + drop); cx.rotate(tilt); cx.scale(1 + puff, 1 - puff * .4); cx.translate(-3, 22);
    const b = bank[(shut ? 'hens' : 'hen') + h.kind]; if (b) cx.drawImage(b.c, ...b.bx); cx.restore();
  }
  function text(t, x, y, size, col, a = 1) { cx.save(); cx.globalAlpha = a; cx.font = `800 ${size}px 'Baloo Da 2','Hind Siliguri',sans-serif`; cx.textAlign = 'center'; cx.lineJoin = 'round'; cx.lineWidth = size * .26; cx.strokeStyle = K; cx.strokeText(t, x, y); cx.fillStyle = col; cx.fillText(t, x, y); cx.restore(); }
  function shade(S) { // রাতের অন্ধকার, আলোর জায়গায় ফুটো
    if (!dark) { dark = document.createElement('canvas'); dark.width = Math.ceil(G.w / 2); dark.height = Math.ceil(G.h / 2); }
    const d = dark.getContext('2d'); d.setTransform(.5, 0, 0, .5, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, G.w, G.h); d.fillStyle = 'rgba(12,10,44,.7)'; d.fillRect(0, 0, G.w, G.h); d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const q = d.createRadialGradient(x, y, r * .25, x, y, r); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); };
    const f = calm.matches ? 1 : 1 + Math.sin(T * 7) * .02;
    for (const u of G.wide ? [.28, .72] : [.5]) hole(G.hx + G.hw * u, G.eave + 40, (G.wide ? 330 : 215) * f);
    for (const p of S.ps) hole(p.x, G.feet - 80 * G.ps, G.wide ? 210 : G.team ? 80 : 140); for (const e of S.eggs) if (e.kind === 'gold') hole(e.x, e.y, 60);
    if (S.cat) hole(S.cat.x, G.feet - 40, 34); if (S.van) hole(S.van.x + S.van.dir * (G.wide ? 90 : 46), G.feet - 40, G.wide ? 130 : 74); if (S.pigeon) hole(S.pigeon.x, S.pigeon.y, G.wide ? 60 : 40);
    cx.drawImage(dark, 0, 0, G.w, G.h);
  }
  function sky(S) {
    const W = S.wind(S.t);
    if (tone === 'rain' || tone === 'storm') { const n = Math.round(G.w * G.h / 7000), sl = tone === 'storm' ? W * 26 : -5; cx.beginPath(); for (let i = 0; i < n; i++) { const sp = 560 + i * 37 % 260, y = (i * 113 + (calm.matches ? 0 : T * sp)) % (G.h + 40) - 30, x = ((i * 61.7 + y * sl / 24) % (G.w + 60) + G.w + 60) % (G.w + 60) - 30; cx.moveTo(x, y); cx.lineTo(x + sl, y + 24); } cx.strokeStyle = 'rgba(232,246,255,.5)'; cx.lineWidth = 2.2; cx.lineCap = 'round'; cx.stroke(); }
    if (Math.abs(W) > .04) { // বাতাসের দাগ আর উড়ন্ত পাতা দেখে দিক বোঝা যায়
      cx.save(); cx.globalAlpha = Math.min(1, Math.abs(W) * 1.8); cx.lineCap = 'round'; const n = G.wide ? 9 : 6;
      for (let i = 0; i < n; i++) { const L = G.w + 200, x = (((i * 197 + S.t * 420 * Math.sign(W) * (.7 + i % 3 * .2)) % L) + L) % L - 100, y = G.eave - 20 + i * (G.feet - G.eave - 40) / n + Math.sin(S.t * 3 + i) * 10; cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x - 34 * Math.sign(W), y - 12, x - 74 * Math.sign(W), y); cx.stroke();
        if (i % 2) { cx.save(); cx.translate(x + 20 * Math.sign(W), y + 26); cx.rotate(S.t * 5 + i); cx.fillStyle = '#6cbb58'; cx.strokeStyle = K; cx.lineWidth = 2.4; cx.beginPath(); cx.ellipse(0, 0, 15, 7, 0, 0, 7); cx.fill(); cx.stroke(); cx.restore(); } }
      cx.restore();
    }
  }
  // নৌকা কাত হলে চাল, মুরগি আর গড়ানো ডিম একসাথে ঘোরে; পড়ন্ত ডিম নামতে নামতে আসল জায়গায় ফেরে
  const pose = (a, fn) => { if (!a) return fn(); const x = G.hx + G.hw / 2; cx.save(); cx.translate(x, G.ground); cx.rotate(a); cx.translate(-x, -G.ground); fn(); cx.restore(); };
  const egg = e => pose(lean && e.st !== 'carried' ? lean * (e.st === 'fall' ? Math.max(0, 1 - Math.max(0, e.y - G.eave) / (G.rim - 46 * G.es - G.eave)) : 1) : 0, () => egg0(e));
  const egg0 = e => blit('egg' + e.kind, e.x, e.y, G.es, { rot: e.kind === 'gold' ? Math.sin(e.rot) * .3 : e.rot });
  // মুখের সামনে দিয়ে এসে ঝুড়ির ভেতরে: ঝুড়ির কিনারার নিচের অংশ আঁকা হয় না
  function dive(e, S) {
    const into = !e.bounced && (S.ps.some(p => p.on !== false && !p.hold && Math.abs(p.x - e.x) < G.half * (G.team ? .5 : 1.05)) || (S.sheet && (e.x - S.sheet.a.x) * (e.x - S.sheet.b.x) < 0)), line = G.rim + 5 * G.ps;
    if (!into || e.y < line - 40 * G.es) return egg(e); cx.save(); cx.beginPath(); cx.rect(0, 0, G.w, line); cx.clip(); egg(e); cx.restore();
  }
  function person(p, S) {
    const run = Math.min(1, Math.abs(p.v) / 300), b = Math.ceil(p.basket.length * .7);
    blit(p.hold ? 'h' + p.look : 'p' + (p.look || who[0]) + b, p.x, G.feet - Math.abs(Math.sin(T * 15 + (p.me === false ? p.x * .01 : 0))) * 7 * run * G.ps, G.ps, { a: p.on === false ? .35 : 1, rot: p.v / 1400 * .16 + (p.stun > 0 ? Math.sin(T * 30) * .06 : 0) });
  }
  // দুজনের হাতে টানটান চাদর
  function cloth(S) {
    const a = S.sheet.a.x < S.sheet.b.x ? S.sheet.a : S.sheet.b, b = a === S.sheet.a ? S.sheet.b : S.sheet.a, s = G.ps, x0 = a.x + 34 * s, x1 = b.x - 34 * s, y = G.feet - 78 * s, m = (x0 + x1) / 2, d = (30 + Math.sin(T * 9) * 4) * s; if (x1 - x0 < 8) return;
    cx.save(); cx.lineJoin = 'round'; cx.lineWidth = 3; cx.strokeStyle = K; cx.fillStyle = '#d81e63'; if (S.sheet.t < 2 && Math.sin(T * 16) > 0) cx.globalAlpha = .6;
    cx.beginPath(); cx.moveTo(x0, y); cx.quadraticCurveTo(m, y + d, x1, y); cx.lineTo(x1 - 6 * s, y + 34 * s); cx.quadraticCurveTo(m, y + d + 52 * s, x0 + 6 * s, y + 34 * s); cx.closePath(); cx.fill(); cx.stroke();
    cx.strokeStyle = '#ffc21a'; cx.lineWidth = 4 * s; for (const q of [12, 24]) { cx.beginPath(); cx.moveTo(x0 + 3 * s, y + q * s); cx.quadraticCurveTo(m, y + d + q * 1.5 * s, x1 - 3 * s, y + q * s); cx.stroke(); } cx.restore();
  }
  function tag(p) {
    const f = G.wide ? 21 : 12, t = (p.me ? 'তুমি ' : p.name + ' ') + bn(p.got || 0); cx.save(); cx.font = `700 ${f}px 'Baloo Da 2','Hind Siliguri',sans-serif`; const w = cx.measureText(t).width + f, h = f * 1.5, x = Math.max(w / 2 + 3, Math.min(G.w - w / 2 - 3, p.x));
    let row = 0; while (row < 2 && taken.some(q => q[2] === row && Math.abs(q[0] - x) < (q[1] + w) / 2 + 3)) row++; taken.push([x, w, row]); const y = row === 2 ? G.feet - 205 * G.ps - h : G.feet + (G.wide ? 12 : 8) + row * (h + 3);
    cx.globalAlpha = p.on === false ? .55 : 1; cx.fillStyle = p.me ? '#ffc21a' : '#fff'; cx.strokeStyle = K; cx.lineWidth = G.wide ? 3 : 2; cx.beginPath(); cx.roundRect(x - w / 2, y, w, h, h / 2); cx.fill(); cx.stroke(); cx.fillStyle = K; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, x, y + h * .56); cx.restore();
  }
  let taken = []; // কাছাকাছি দাঁড়ালে নামগুলো নিচের সারিতে বা মাথার উপরে যায়, যেন একটার উপর আরেকটা না পড়ে
  function draw(S, dt, menu) {
    T += dt; cx.setTransform(sc, 0, 0, sc, 0, 0); if (back) cx.drawImage(back, 0, 0, G.w, G.h); else { cx.fillStyle = '#8fd6f0'; cx.fillRect(0, 0, G.w, G.h); }
    if (shake > 0) { shake -= dt; if (!calm.matches) cx.translate(Math.sin(T * 70) * shake * 14, 0); }
    lean = S.tilt ? S.tilt(S.t) * (G.wide ? .036 : .062) : 0; if (hut) pose(lean, () => cx.drawImage(hut.c, ...hut.bx));
    pose(lean, () => { for (const h of S.hens) if (!h.up) hen(S, h); for (const h of S.hens) if (h.up) hen(S, h); });
    for (const e of S.eggs) if (e.st !== 'carried') { if (e.st === 'fall') { // পড়ন্ত ডিম মানুষের সামনে, তাই পরে আঁকা হয়; এখানে শুধু ছায়া
      cx.fillStyle = 'rgba(42,18,48,' + .3 * (1 - Math.max(0, G.feet - e.y) / (G.feet - G.eave)) + ')'; cx.beginPath(); cx.ellipse(e.x, G.feet + 2, 16 * G.es, 5, 0, 0, 7); cx.fill(); } else egg(e); }
    for (const f of fx) if (f.k === 'splat') blit('splat', f.x, G.feet + 2, G.es, { a: Math.min(1, (f.end - T) * 2) });
    blit('crate' + (S.crated ? Math.min(10, 2 * Math.ceil(S.crated / 5)) : 0), G.crate, G.feet - 4, G.ps * .92);
    if (S.chick) blit('chick', G.crate + (G.wide ? 110 : G.team ? 36 : 64), G.feet + 4 - Math.abs(Math.sin(T * 7)) * 6, G.es);
    if (S.cat) { const c = S.cat; blit('cat', c.x, G.feet + 6 - (c.st === 'sit' ? 0 : Math.abs(Math.sin(T * (c.st === 'run' ? 22 : 9))) * 5), G.ps * .9, { flip: c.dir < 0 }); }
    if (S.van) { const c = S.van; blit('van', c.x, G.feet + 5 + (c.st === 'stop' ? 0 : Math.sin(T * 22) * 1.2), G.wide ? 1.2 : .62, { flip: c.dir < 0 }); }
    for (const p of S.ps) if (!p.me) person(p, S); for (const p of S.ps) if (p.me) person(p, S); if (S.sheet) cloth(S);
    for (const e of S.eggs) if (e.st === 'fall') dive(e, S);
    for (const f of fx) if (f.k === 'sink') dive({ kind: f.kind, x: f.x, y: G.rim + (.12 - (f.end - T)) * G.g * .75, rot: 0 }, { ps: [{ x: f.x }] });
    if (S.live) { taken = []; for (const p of S.ps) if (p.me) tag(p); for (const p of S.ps) if (!p.me) tag(p); }
    if (S.call) text('চাদর চাই!', Math.max(G.team ? 60 : 110, Math.min(G.w - (G.team ? 60 : 110), S.call.p.x)), G.feet - 190 * G.ps - Math.abs(Math.sin(T * 5)) * 8, G.wide ? 30 : 19, '#fff');
    if (S.basket.length >= Engine.CAP && !S.over && !menu) { const o = Math.sin(T * 8) * 8, y = G.feet - (G.wide ? 150 : 120), x = G.crate + 14; text('এখানে রাখো', Math.max(x, 70), y - 6, G.wide ? 28 : 21, '#ffc21a'); cx.save(); cx.translate(x, y + 16 + o); cx.beginPath(); cx.moveTo(-15, 0); cx.lineTo(15, 0); cx.lineTo(0, 20); cx.closePath(); cx.fillStyle = '#ffc21a'; cx.strokeStyle = K; cx.lineWidth = 4; cx.lineJoin = 'round'; cx.stroke(); cx.fill(); cx.restore(); }
    if (S.crow) { const c = S.crow; if (c.egg) blit('egg' + c.egg.kind, c.egg.x, c.egg.y, G.es); blit('crow', c.x, c.y, G.es, { flip: c.dir < 0, sy: 1 + Math.sin(T * 18) * .1 }); }
    if (S.pigeon) { const c = S.pigeon; blit('pigeon', c.x, c.y, G.es * 1.25, { flip: c.dir < 0, sy: 1 + Math.sin(T * 22) * .16 }); }
    if (tone === 'night') shade(S); sky(S);
    fx = fx.filter(f => f.end > T); if (!menu) for (const f of fx) if (f.k === 'pop') { const q = 1 - (f.end - T) / .8; text(f.t, f.x, f.y - q * 46, f.s, f.c, 1 - q * q); }
    if (tone === 'storm' && !calm.matches && !menu) { if (T > flash) flash = T + 7 + Math.random() * 7; const r = flash - T; if (r < .18) { cx.fillStyle = `rgba(255,255,255,${r * 1.4})`; cx.fillRect(0, 0, G.w, G.h); } }
  }
  const pop = (t, x, y, c = '#ffc21a', s = 1) => fx.push({ k: 'pop', t, x: Math.max(60, Math.min(G.w - 60, x)), y, c, s: s * (G.wide ? 36 : 27), end: T + .8 });
  function event(e) {
    if (e.type === 'catch' && e.by !== 'chick') fx.push({ k: 'sink', kind: e.kind, x: e.x, end: T + .12 });
    if (e.type === 'sheet') pop('চাদর! ×২', e.x, e.y - 40, '#ffc21a', 1.4); if (e.type === 'far') pop('আরেকটু কাছে এসো!', e.x, e.y, '#fff');
    if (e.type === 'catch') pop((e.v > 0 ? '+' : '−') + bn(Math.abs(e.v)), e.x, e.y - 90 * G.ps, e.v < 0 ? '#b7d057' : '#ffc21a', e.v > 1 ? 1.4 : 1);
    if (e.type === 'catch' && e.combo && e.combo % 12 === 0) pop('টানা ' + bn(e.combo) + 'টা!', G.w / 2, G.h * .42, '#fff', 1.7);
    if (e.type === 'break') { fx.push({ k: 'splat', x: e.x, end: T + 2.2 }); shake = .25; pop('ইশ!', e.x, e.y - 60, '#fff'); }
    if (e.type === 'full') pop('ঝুড়ি ভরা!', e.x, e.y - 90, '#fff', 1.1); if (e.type === 'hatch') pop('ছানা!', e.x, e.y - 130, '#fff'); if (e.type === 'chickSave') pop('ছানা বাঁচাল!', e.x, e.y - 60, '#fff', 1.1);
    if (e.type === 'squeeze') pop('সরো সরো!', e.x, e.y, '#fff', 1.1); if (e.type === 'bump') pop('ধাক্কা!', e.x, e.y - 30, '#fff', 1.1); if (e.type === 'tank') pop('ঠং!', e.x, e.y - 24, '#fff'); if (e.type === 'steal') pop('ডিমচোর!', e.x, e.y + 20, '#fff'); if (e.type === 'hush') pop('হুশ!', e.x, e.y, '#fff', 1.7); if (e.type === 'trip') pop('আরে বিড়াল!', e.x, e.y, '#fff');
  }
  return { bn, draw, event, big: t => { cx.setTransform(sc, 0, 0, sc, 0, 0); text(t, G.w / 2, G.h * .5, G.wide ? 170 : 120, '#ffc21a'); }, get scale() { return sc; }, clear: () => { fx = []; shake = 0; },
    size(g, css, dpr) { G = g; sc = css * dpr; cv.width = Math.round(g.w * sc); cv.height = Math.round(g.h * sc); load(); },
    // p: Goods.look-এর লেখা, w: নিজের পরা মুরগির সাজ আর চাল
    look(t, p, w = {}) { p = [].concat(p); const k = { hen: w.hen || '', yard: w.yard || '' }; if (t === tone && p.join() === who.join() && k.hen === skin.hen && k.yard === skin.yard) return; tone = t; who = p; skin = k; load(); } };
})();
