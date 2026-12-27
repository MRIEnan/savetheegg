// live খেলার অবস্থা ছোট সংখ্যায় ভাঁজ করা আর খোলা। সার্ভার আর ব্রাউজার দুজনেই এই একই ফাইল চালায়
const Wire = (() => {
  const KIND = ['white', 'gold', 'bad', 'hatch'], EGG = ['roll', 'edge', 'fall', 'carried', 'gone'], HEN = ['idle', 'walk', 'peck', 'doze', 'bow', 'up'], CROW = ['come', 'leave', 'flee'], CAT = ['walk', 'sit', 'run'];
  const k = n => Math.round(n * 1e4), d = n => Math.round(n * 10), eggKey = ['u', 'v', 'vv', 'lu', 'wait'], eggPx = ['x', 'y', 'vx', 'vy'];
  const pack = (S, t, ev) => [Math.round(t * 1000), S.saved, S.broken, S.crated, S.chick, S.level.goal, S.lives,
    S.eggs.map(e => [e.id, KIND.indexOf(e.kind), EGG.indexOf(e.st), e.hit, e.bounced ? 1 : 0, k(e.rot), ...eggKey.map(q => k(e[q])), ...eggPx.map(q => d(e[q]))]),
    S.hens.map(h => [k(h.u), HEN.indexOf(h.st), h.dir, k(Math.max(0, h.left)), d(h.pace)]),
    S.ps.map(p => [p.id, d(p.x), Math.round(p.v), p.on ? 1 : 0, p.basket.length, d(Math.max(0, p.stun)), p.got]),
    S.crow && [d(S.crow.x), d(S.crow.y), S.crow.dir, CROW.indexOf(S.crow.st), S.crow.egg ? KIND.indexOf(S.crow.egg.kind) : -1],
    S.cat && [d(S.cat.x), S.cat.dir, CAT.indexOf(S.cat.st)],
    S.sheet && [S.sheet.a.id, S.sheet.b.id, d(S.sheet.t)], S.call && [S.call.p.id, d(S.call.t)], d(Math.max(0, S.rest)), d(Math.max(0, S.shoo)),
    ev.map(e => { const o = { ...e }; for (const q in o) if (typeof o[q] === 'number') o[q] = Math.round(o[q]); return o; })];
  function open(a) {
    const [t, saved, broken, crated, chick, goal, lives, eggs, hens, ps, crow, cat, sheet, call, rest, shoo, ev] = a;
    return { t: t / 1000, saved, broken, crated, chick, goal, lives, rest: rest / 10, shoo: shoo / 10, ev,
      eggs: eggs.map(q => { const e = { id: q[0], kind: KIND[q[1]], st: EGG[q[2]], hit: q[3], bounced: q[4], rot: q[5] / 1e4 }; eggKey.forEach((n, i) => { e[n] = q[6 + i] / 1e4; }); eggPx.forEach((n, i) => { e[n] = q[11 + i] / 10; }); return e; }),
      hens: hens.map(q => ({ u: q[0] / 1e4, st: HEN[q[1]], dir: q[2], left: q[3] / 1e4, pace: q[4] / 10 })),
      ps: ps.map(q => ({ id: q[0], x: q[1] / 10, v: q[2], on: !!q[3], n: q[4], stun: q[5] / 10, got: q[6] })),
      crow: crow && { x: crow[0] / 10, y: crow[1] / 10, dir: crow[2], st: CROW[crow[3]], egg: crow[4] < 0 ? null : KIND[crow[4]] },
      cat: cat && { x: cat[0] / 10, dir: cat[1], st: CAT[cat[2]] }, sheet: sheet && { a: sheet[0], b: sheet[1], t: sheet[2] / 10 }, call: call && { id: call[0], t: call[1] / 10 } };
  }
  return { pack, open };
})();
if (typeof module !== 'undefined') module.exports = Wire;
