// দলের খেলা: ২ থেকে ৫ জনের বট মিলে জিততে পারে কিনা, চাদর কাজ করে কিনা, একজন চলে গেলে কী হয়
const E = require('../game/js/engine.js'), { team } = require('../game/js/levels.js'), G = E.geo(true, 1440, 810), N = +process.argv[2] || 16; let bad = 0;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// কে কোন ডিম ধরবে ভাগ করে নেয়। err: হাতের ভুল, late: দেরি
function bots(S, r, err, late, cloth) {
  const free = new Set(S.ps.filter(p => p.on)); if (S.canShoo() && (S.crow || S.cat)) S.hush(S.ps[0]);
  if (cloth && !S.sheet && S.rest <= 0) { const q = [...free]; for (let i = 1; i < q.length; i++) if (Math.abs(q[i].x - q[i - 1].x) < E.SPAN) { S.tug(q[i - 1]); S.tug(q[i]); break; } }
  for (const p of free) if (p.basket.length >= E.CAP - 1 || (p.dump && p.basket.length)) { p.dump = 1; p.target = G.crate + 20; free.delete(p); } else p.dump = 0;
  for (const e of S.eggs.filter(e => e.land && e.kind !== 'bad' && !e.bounced && e.land.t > S.t && S.t - (e.seen ??= S.t) >= late).sort((a, b) => a.land.t - b.land.t)) {
    let p = [...free].find(q => q.job === e.id) || [...free].sort((a, b) => Math.abs(a.x - e.land.x) - Math.abs(b.x - e.land.x))[0]; if (!p) break;
    if (p.job !== e.id) { p.job = e.id; p.off = (r() + r() - 1) * err; } p.target = e.land.x + p.off; free.delete(p);
  }
}
const run = (n, round, seed, err, late, o = {}) => { const S = E.create(team(n, round), G, seed, [...Array(n)].map((_, i) => 'p' + i)), r = rnd(seed); while (!S.over) { bots(S, r, err, late, o.cloth); if (o.quit && S.t > 40) S.ps[1].on = false; S.tick(1 / 60); S.drain(); } return S; };
for (let n = 1; n <= 5; n++) {
  const row = [[0, 0], [G.half * 1.2, .45]].map(([err, late]) => { let w = 0, t = 0, brk = 0, sv = 0, k = 0; for (let round = 0; round < 5; round++) for (let s = 1; s <= N; s++) { const S = run(n, round, s * 7919 + round, err, late); k++; sv += S.saved; brk += S.broken; if (S.over === 'win') { w++; t += S.t; } } return `win ${Math.round(w / k * 100)}% in ${Math.round(t / (w || 1))}s, broken ${(brk / k).toFixed(1)}, saved ${Math.round(sv / k)}`; });
  console.log(n, 'players, goal', team(n, 0).goal, '| perfect:', row[0], '| human-ish:', row[1]); if (parseInt(row[0].slice(4)) < 90) bad++;
}
{ const S = run(3, 0, 5, 0, 0, { cloth: 1 }); const duo = S.ps.reduce((a, p) => a + p.duo, 0); console.log('sheet saves', duo / 2, 'over', S.over, 'at', Math.round(S.t)); if (!duo) bad++; }
{ const S = run(3, 0, 5, 0, 0, { quit: 1 }); console.log('one of three away: saved', S.saved, S.over, 'at', Math.round(S.t)); }
console.log(bad ? 'FAIL' : 'ok'); process.exit(bad ? 1 : 0);
