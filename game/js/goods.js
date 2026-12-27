// মিশন আর দোকান: দাম, লক্ষ্য আর হিসাব। ব্রাউজার (অতিথি) আর সার্ভার (অ্যাকাউন্ট) দুই জায়গাতেই এটাই চলে
const Goods = (() => {
  // ---- দোকান ---- kind: net ঝুড়ি, dress জামা, hen মুরগি, yard চাল। id ফাঁকা মানে শুরুর জিনিস, সবার আছে
  const KINDS = [['net', 'Baskets'], ['dress', 'Clothes'], ['hen', 'Hens'], ['yard', 'Roof']];
  const it = (kind, id, name, price, o = {}) => ({ kind, id, name, price, o });
  const ITEMS = [
    it('net', '', 'Blue net', 0), it('net', 'bet', 'Cane basket', 100, { fill: '#e2a24a', net: '#8a4a16', rim: '#8a4a16' }), it('net', 'golap', 'Pink net', 150, { fill: '#d81e63', net: '#ffd0e0', rim: '#ffc21a' }),
    it('net', 'pat', 'Jute net', 200, { fill: '#c9a15a', net: '#fff3d0', rim: '#2b8a4b' }), it('net', 'raat', 'Night net', 300, { fill: '#3a3f8c', net: '#b9f27a', rim: '#b9f27a' }), it('net', 'rong', 'Rainbow net', 450, { fill: '#5a3d9a', net: '#ffc21a', rim: '#d81e63' }),
    it('dress', '', 'Own clothes', 0), it('dress', 'panjabi', 'Blue panjabi', 150, { shirt: '#3b7fe0', sh2: '#2559a8', low: '#fff6e6', chk: '#e6d3bd', gam: '#ffc21a' }), it('dress', 'boishakh', 'New Year outfit', 200, { shirt: '#ffffff', sh2: '#ecd7dc', low: '#d81e2c', chk: '#ffffff', gam: '#d81e2c' }),
    it('dress', 'jersey', 'Red-green jersey', 250, { shirt: '#0c8a4a', sh2: '#07673a', low: '#12304f', chk: '#2c5a86', gam: '#e3202f', mark: '#e3202f' }), it('dress', 'chashi', 'Farmer’s hat', 350, { shirt: '#e9c46a', sh2: '#c79a35', low: '#2b8a4b', chk: '#bfe8a0', gam: '#e3202f', hat: 'mathal' }), it('dress', 'raja', 'King’s robe', 600, { shirt: '#6a3fb5', sh2: '#4b2888', low: '#ffc21a', chk: '#fff0b0', gam: '#ffd75e', hat: 'pagri' }),
    it('hen', '', 'Farm hens', 0), it('hen', 'neel', 'Blue feathers', 150, { cols: [['#7cc4f2', '#3b7fc0', '#5aa6dc'], ['#4d7fe0', '#2c4f9e', '#3d68c2'], ['#bfe6fb', '#79b4d8', '#9dd0ec']] }), it('hen', 'golapi', 'Pink feathers', 200, { cols: [['#ff9cc0', '#d8547f', '#f07ba4'], ['#ffc4d8', '#e58bab', '#f5a8c3'], ['#e85a92', '#ad2f62', '#cf447a']] }),
    it('hen', 'gamcha', 'Checked scarf', 250, { wear: 'gamcha' }), it('hen', 'phool', 'Flower', 300, { wear: 'phool' }), it('hen', 'mukut', 'Queen’s crown', 500, { wear: 'mukut' }),
    it('yard', '', 'Plain tin', 0), it('yard', 'lal', 'Red tin', 200, { roof: [['#e0604a', '#b43c2c', '#ffa48f']] }), it('yard', 'neel', 'Blue tin', 200, { roof: [['#4f9be0', '#2c6cae', '#a5d2fa']] }),
    it('yard', 'sobuj', 'Green tin', 250, { roof: [['#5cb56a', '#378746', '#a8e2ae']] }), it('yard', 'riksha', 'Rickshaw roof', 450, { roof: [['#e2487c', '#ad2453', '#ff9dbd'], ['#ffc83a', '#d2920e', '#ffeaa0'], ['#2fb3ad', '#13807b', '#92e6e0']] }), it('yard', 'sona', 'Golden roof', 700, { roof: [['#f2b72c', '#c4830c', '#ffe79a']] })
  ];
  const code = i => i.kind + ':' + i.id, find = c => ITEMS.find(i => code(i) === c && i.id) || null; // 'net:bet'
  const part = (kind, id) => { const i = id && ITEMS.find(i => i.kind === kind && i.id === id); return i ? i.o : null; };
  const has = (own, i) => !i.id || own.includes(code(i));
  const cleanOwn = a => [...new Set(Array.isArray(a) ? a.filter(c => typeof c === 'string' && find(c)) : [])];
  const cleanWear = (w, own) => { const r = {}; for (const [k] of KINDS) { const id = w && w[k], i = typeof id === 'string' && id && find(k + ':' + id); if (i && (!own || own.includes(code(i)))) r[k] = i.id; } return r; };
  // খেলোয়াড় দেখতে কেমন, এক লাইনে: 'bablu|bet|raja'
  const look = (who, w = {}) => [who, (w && w.net) || '', (w && w.dress) || ''].join('|');

  // ---- মিশন ---- per: day রোজ বদলায়, week সোমবার নতুন। top: যোগ নয়, এক খেলার সেরাটা
  const m = (id, per, group, icon, text, need, coins, of, top) => ({ id, per, group, icon, text, need, coins, of, top: !!top });
  const solo = f => f.size === 1;
  const DAILY = [
    [m('egg60', 'day', 'day', 'egg', 'Catch 60 eggs', 60, 30, f => f.eggs), m('win3', 'day', 'day', 'star', 'Win 3 levels', 3, 40, f => solo(f) && f.win ? 1 : 0), m('star6', 'day', 'day', 'star', 'Earn 6 stars', 6, 40, f => f.stars)],
    [m('gold3', 'day', 'day', 'gold', 'Catch 3 golden eggs', 3, 40, f => f.gold), m('fast20', 'day', 'day', 'egg', '20 eggs in 60 seconds in one level', 20, 40, f => f.fast, 1)],
    [m('clean20', 'day', 'day', 'splat', '20 in a row without breaking one', 20, 50, f => f.clean, 1), m('full2', 'day', 'day', 'splat', 'Win 2 levels with 3 stars', 2, 50, f => f.stars === 3 ? 1 : 0)]
  ];
  const WEEKLY = [
    m('trio', 'week', 'team', 'face', 'Save 100 eggs with 3 or more players', 100, 60, f => f.size >= 3 ? f.saved : 0), m('cloth5', 'week', 'team', 'sheet', '5 eggs in one sheet catch', 5, 60, f => f.sheet, 1), m('five', 'week', 'team', 'crate', 'Save 150 eggs with 5 players', 150, 90, f => f.size === 5 ? f.saved : 0),
    m('storm', 'week', 'sky', 'bolt', 'Win a storm level', 1, 100, f => solo(f) && f.win && f.tone === 'storm' ? 1 : 0), m('night25', 'week', 'sky', 'lamp', 'Catch 25 eggs in night levels', 25, 80, f => solo(f) && f.tone === 'night' ? f.eggs : 0), m('crow3', 'week', 'sky', 'crow', 'Shoo crows to get 3 eggs back', 3, 40, f => f.back)
  ];
  const ALL = [...DAILY.flat(), ...WEEKLY], H = 36e5, DAY = 24 * H, LOCAL = 6 * H; // বাংলাদেশের সময়
  const dayOf = now => Math.floor((now + LOCAL) / DAY), weekOf = now => Math.floor((dayOf(now) + 3) / 7); // সোমবার থেকে সপ্তাহ
  const today = now => DAILY.map((a, i) => a[(dayOf(now) + i) % a.length]), active = now => [...today(now), ...WEEKLY];
  const left = (per, now) => per === 'day' ? (dayOf(now) + 1) * DAY - LOCAL - now : ((weekOf(now) + 1) * 7 - 3) * DAY - LOCAL - now;
  const num = v => Number.isFinite(v) && v > 0 ? Math.min(1e6, Math.floor(v)) : 0;
  // জমা হিসাব { d, w, n: {মিশন: কত}, got: {মিশন: 1} }। দিন বা সপ্তাহ পেরোলে সেটার অংশ শূন্য
  function fresh(t, now) {
    const r = { d: dayOf(now), w: weekOf(now), n: {}, got: {} }; if (!t || typeof t !== 'object') return r;
    for (const q of active(now)) { if ((q.per === 'day' ? t.d : t.w) !== (q.per === 'day' ? r.d : r.w)) continue; const v = num(t.n && t.n[q.id]); if (v) r.n[q.id] = Math.min(q.need, v); if (t.got && t.got[q.id] && v >= q.need) r.got[q.id] = 1; }
    return r;
  }
  // একটা খেলার ফল যোগ করে
  function tally(t, facts, now) { const r = fresh(t, now), f = { size: 1, win: false, tone: '', eggs: 0, gold: 0, stars: 0, fast: 0, clean: 0, back: 0, saved: 0, sheet: 0, ...facts }; for (const q of active(now)) { const a = r.n[q.id] || 0, v = num(q.of(f)), b = Math.min(q.need, q.top ? Math.max(a, v) : a + v); if (b) r.n[q.id] = b; } return r; }
  const mix = (a, b, now) => { const r = fresh(a, now), s = fresh(b, now); for (const k in s.n) r.n[k] = Math.max(r.n[k] || 0, s.n[k]); Object.assign(r.got, s.got); return r; };
  const ready = (t, now) => { const r = fresh(t, now); return active(now).filter(q => r.n[q.id] >= q.need && !r.got[q.id]); };
  // পুরস্কার নেওয়া: { t, coins } বা null
  const claim = (t, id, now) => { const q = ready(t, now).find(q => q.id === id); if (!q) return null; const r = fresh(t, now); r.got[id] = 1; return { t: r, coins: q.coins }; };
  return { KINDS, ITEMS, ALL, code, find, part, has, cleanOwn, cleanWear, look, active, left, fresh, tally, mix, ready, claim, dayOf, weekOf };
})();
if (typeof module !== 'undefined') module.exports = Goods;
