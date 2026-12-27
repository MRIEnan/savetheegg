// মুরগি গায়ে গায়ে ওঠে না, আর ডিম যেখানে পড়ার কথা সেখানেই পড়ে
const E = require('../game/js/engine.js'), { list } = require('../game/js/levels.js'); let bad = 0;
for (const [nm, G] of [['ফোন', E.geo(false, 390, 844)], ['কম্পিউটার', E.geo(true, 1440, 810)]]) {
  let gap = 1e9, err = 0, n = 0, walk = 1e9;
  list.forEach((L, i) => { for (let s = 1; s <= 6; s++) { const S = E.create(L, G, s * 97 + i), lo = S.hens.map(h => h.u), hi = [...lo];
    while (!S.over) { E.bot(S); S.tick(1 / 120); S.drain();
      S.hens.forEach((h, k) => { lo[k] = Math.min(lo[k], h.u); hi[k] = Math.max(hi[k], h.u); S.hens.forEach((o, q) => { if (q > k) gap = Math.min(gap, Math.abs(o.u - h.u) * G.span); }); });
      for (const e of S.eggs) if (e.st === 'fall' && e.land && !e.chk && !e.bounced && e.y >= G.rim) { e.chk = 1; n++; err = Math.max(err, Math.abs(e.x - e.land.x)); } }
    walk = Math.min(walk, Math.max(...hi.map((h, k) => (h - lo[k]) * G.span))); } });
  console.log(nm, 'closest hens', gap.toFixed(0), 'eggs', n, 'worst landing error', err.toFixed(2), 'least walking', walk.toFixed(0));
  if (gap < G.sep - 1 || err > 2 || walk < 20 || !n) bad++;
}
console.log(bad ? 'FAIL' : 'ok'); process.exit(bad ? 1 : 0);
