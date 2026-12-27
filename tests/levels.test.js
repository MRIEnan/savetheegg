// প্রতিটা লেভেল বট দিয়ে অনেকবার খেলে দেখে: জেতা যায় কিনা, আর কঠিন হওয়াটা ঠিক কিনা
const E = require('../game/js/engine.js'), { list } = require('../game/js/levels.js');
const N = +process.argv[2] || 60; let bad = 0;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const ALL = [['ফোন', E.geo(false, 390, 844)], ['কম্পিউটার', E.geo(true, 1440, 810)]];
// দ্বিতীয় শব্দ phone বা pc দিলে শুধু সেটাই চলে
for (const [nm, G] of ALL.filter((_, i) => !process.argv[3] || (process.argv[3] === 'pc') === !!i)) {
  console.log(nm);
  list.forEach((L, i) => {
    const out = [[0, 0], [G.half * 1.25, .5]].map(([err, late]) => { let w = 0, st = 0, t = 0, brk = 0, tm = 0;
      for (let s = 1; s <= N; s++) { const S = E.create(L, G, s * 7919), r = rnd(s * 31); while (!S.over) { E.bot(S, { err, late, r }); S.tick(1 / 60); S.drain(); } if (S.over === 'win') { w++; st += S.stars; t += S.t; } else S.over === 'time' ? tm++ : brk++; }
      return { win: Math.round(w / N * 100), stars: +(st / (w || 1)).toFixed(1), sec: Math.round(t / (w || 1)), brk, tm }; });
    if (out[0].win < 95) bad++;
    console.log(String(i + 1).padStart(2), L.tone.padEnd(5), 'perfect', JSON.stringify(out[0]), ' human-ish', JSON.stringify(out[1]), 'limit', L.time);
  });
}
console.log(bad ? bad + ' level(s) a perfect player cannot win' : 'all levels winnable'); process.exit(bad ? 1 : 0);
