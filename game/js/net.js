// বন্ধুদের সাথে live খেলা: ঘরে ঢোকা, নেট কাটলে ফেরা, আর সার্ভারের খবর থেকে মসৃণ ছবি বানানো।
// ডিম নিয়ম মেনে গড়ায়, তাই সার্ভারের পুরোনো খবর থেকেও এখন কোথায় আছে হুবহু হিসাব করা যায়। নিজের দৌড় সাথে সাথে দেখায়।
const Net = (() => {
  // গেমের পাতা আলাদা জায়গায় (Vercel) থাকলে game/js/config.js-এ সার্ভারের ঠিকানা লেখা থাকবে। ফাঁকা মানে একই ঠিকানা
  const base = String(window.LIVE_SERVER || '').replace(/\/+$/, '') || location.origin, F = Engine.geo(true, 1440, 810), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), nap = ms => new Promise(r => setTimeout(r, ms)), TOK = 'dimbachao.room';
  const N = { room: null, info: null, id: null, lost: 0, lan: '', V: null, onRoom() {}, onGo() {}, onEnd() {}, onRank() {}, onLost() {}, onBack() {}, onGone() {} };
  let go = null, R = null, snap = null, got = 0, off = null, rtt = .08, evs = [], sent = 0, lastX = null, away = 0, G = null, me = null, men = [], tries = 0, sdk = null;
  const now = () => performance.now() / 1000;

  async function health(ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const j = await (await fetch(base + '/health', { signal: c.signal, cache: 'no-store' })).json(); if (j.lan) N.lan = j.lan; return !!j.ok; } catch (e) { return false; } finally { clearTimeout(t); } }
  N.ready = () => /^https?:/.test(base) ? health(window.LIVE_SERVER ? 90000 : 4000) : Promise.resolve(false); // পাতা খুললেই সার্ভারকে জাগায়
  const load = () => sdk = sdk || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/colyseus.js'; s.onload = ok; s.onerror = () => { sdk = null; no(new Error('net')); }; document.head.append(s); });
  // ঘুমন্ত সার্ভার জাগতে প্রায় এক মিনিট লাগে, ততক্ষণ অপেক্ষা
  async function enter(how) {
    const my = ++tries, end = now() + 90; let up; while (!(up = await health(8000)) && now() < end && my === tries) await nap(1500); if (my !== tries) throw new Error('cancel'); if (!up) throw new Error('net');
    await load(); let room; try { room = await how(new Colyseus.Client(base)); } catch (e) { const m = String(e && e.message); throw new Error(/locked/.test(m) ? 'full' : /not found/.test(m) ? 'none' : /busy/.test(m) ? 'busy' : 'net'); }
    if (my !== tries) { room.leave(); throw new Error('cancel'); } wire(room); return room;
  }
  N.create = o => enter(c => c.create('yard', o)); N.join = (code, o) => enter(c => c.joinById(code, o));
  N.cancel = () => { tries++; };
  N.resume = () => { let t; try { t = JSON.parse(sessionStorage.getItem(TOK) || 'null'); } catch (e) { t = null; } return t && Date.now() - t.at < 18000 ? enter(c => c.reconnect(t.token)) : Promise.reject(new Error('cancel')); };
  const keep = () => { try { if (N.room) sessionStorage.setItem(TOK, JSON.stringify({ token: N.room.reconnectionToken, at: Date.now() })); } catch (e) { /* পাতা নতুন করে খুললে শুধু ফেরা যাবে না */ } };
  const forget = () => { try { sessionStorage.removeItem(TOK); } catch (e) { /* একই */ } };
  function wire(room) {
    N.room = room; N.id = room.sessionId; N.info = null; N.lost = 0; go = null; R = null; snap = null; off = null; got = now();
    Object.assign(room.reconnection, { minUptime: 0, delay: 300, minDelay: 300, maxDelay: 1500, maxRetries: 16, maxEnqueuedMessages: 0 });
    room.onMessage('room', i => { N.info = i; N.onRoom(i); }); room.onMessage('go', g => { begin(g); N.onGo(); }); room.onMessage('s', a => heard(Wire.open(a))); room.onMessage('d', m => { if (R && snap) heard(Wire.apply(snap, m, R)); }); room.onMessage('end', e => { go = null; N.onEnd(e); }); room.onMessage('rank', r => N.onRank(r));
    room.onDrop(() => { if (N.room === room && !N.lost) { N.lost = now(); N.onLost(); } }); room.onReconnect(() => { if (N.room !== room) return; N.lost = 0; got = now(); off = null; N.onBack(); });
    room.onLeave(() => { if (N.room !== room) return; N.room = null; go = null; forget(); N.onGone(); }); room.onError(() => {});
    keep();
  }
  N.leave = () => { tries++; const r = N.room; N.room = null; go = null; forget(); if (r) r.leave().catch(() => {}); };
  N.send = (t, m) => { if (N.room && !N.lost) try { N.room.send(t, m); } catch (e) { /* নেট কাটা */ } };
  N.retry = () => { const r = N.room; if (r && r.connection.isOpen) r.connection.close(4010); };
  N.playing = () => !!go;
  setInterval(() => { if (!N.room) return; keep(); if (!N.lost) try { N.room.ping(ms => { rtt += (clamp(ms / 1000, 0, .4) - rtt) * .3; }); } catch (e) { /* পরেরবার */ } }, 2000);

  function begin(g) {
    go = g; const L = Levels.team(g.size, g.round); R = Engine.create(L, F, g.seed, g.men.map(m => m.id)); snap = null; off = null; evs = []; away = 0; lastX = null; got = now();
    men = g.men; me = R.ps.find(p => p.id === N.id) || R.ps[0]; inp.target = null; inp.dir = 0;
  }
  function heard(b) {
    if (!R) return; const first = !snap; snap = b; got = now(); const o = snap.t - got; off = off == null ? o : off + (o - off) * (o > off ? 1 : .04); evs.push(...snap.ev);
    if (first) for (const p of R.ps) { const q = snap.ps.find(q => q.id === p.id); if (q) p.x = q.x; }
  }
  // মাঠের মাপ (F) থেকে পর্দার মাপ (G)
  const X = x => G.hx + (x - F.hx) / F.hw * G.hw, unX = x => F.hx + (x - G.hx) / G.hw * F.hw;
  const Y = y => y < F.eave ? G.eave + (y - F.eave) / (F.eave - F.ridge) * (G.eave - G.ridge) : y < F.rim ? G.eave + (y - F.eave) / (F.rim - F.eave) * (G.rim - G.eave) : G.rim + (y - F.rim) / (F.feet - F.rim) * (G.feet - G.rim);
  const inp = { target: null, dir: 0, fast: false, x: 0, v: 0, stun: 0, basket: [] };
  // একা খেলার S-এর মতোই দেখতে, তাই আঁকা আর নিয়ন্ত্রণের কোড একটাই
  const V = N.V = { live: true, p: inp, ps: [], hens: [], eggs: [], level: { goal: 0, time: 120 }, t: 0, over: null, saved: 0, broken: 0, lives: 5, crated: 0, chick: 0, crow: null, cat: null, sheet: null, call: null, rest: 0, eggsOf: 0,
    get basket() { return inp.basket; }, get stun() { return inp.stun; }, wind: t => R ? R.wind(Math.max(0, t)) : 0, setGeo() {},
    canShoo: () => !!snap && snap.shoo <= 0 && snap.t > 0 && !!((snap.crow && snap.crow.st !== 'flee') || (snap.cat && snap.cat.st !== 'run')), hush: () => { if (!V.canShoo()) return false; N.send('hush'); return true; }, tug: () => { if (V.canTug()) N.send('tug'); },
    canTug: () => !!snap && snap.t > 0 && !snap.sheet && snap.rest <= 0 && !(snap.call && snap.call.id === N.id) && snap.ps.filter(p => p.on).length > 1 };
  const many = n => { const a = []; a.length = n; return a.fill('white'); };

  N.frame = (dt, geo) => {
    G = geo; if (!R) return V; const s = snap, slip = R.level.slip; V.level = R.level; if (!s) { V.eggs = []; V.t = -3; V.hens = R.hens; }
    if (!N.lost && go && now() - got > 3.5) { N.lost = now(); N.onLost(); N.retry(); }
    // নিজের দৌড়: নেটের অপেক্ষা না করে সাথে সাথে
    me.dir = inp.dir; me.fast = inp.fast; me.target = inp.target == null ? null : unX(inp.target); let lo = F.min, hi = F.max; const mine = s && s.ps.find(p => p.id === N.id);
    if (s && s.sheet && (s.sheet.a === N.id || s.sheet.b === N.id)) { const q = R.ps.find(p => p.id === (s.sheet.a === N.id ? s.sheet.b : s.sheet.a)); if (q) { lo = Math.max(lo, q.x - Engine.SPAN); hi = Math.min(hi, q.x + Engine.SPAN); } }
    if (mine) me.stun = mine.stun; if (!N.lost) Engine.walk(me, F, slip, dt, lo, hi);
    if (mine) { away = Math.abs(mine.x - me.x) > 300 ? away + dt : 0; if (away > .8) { me.x = mine.x; away = 0; } }
    if ((sent -= dt) <= 0 && !N.lost) { const k = Math.round(me.x) + ':' + Math.round(me.v / 20); if (k !== lastX) { lastX = k; N.send('m', [Math.round(me.x * 10) / 10, Math.round(me.v)]); } sent = .04; }
    if (!s) { V.ps = R.ps.map(p => pose(p, null)); return V; }
    const lead = Math.min(.3, rtt), T = N.lost ? s.t : Math.min(now() + off + lead, s.t + .5); V.t = T;
    R.level.goal = s.goal; Object.assign(V, { saved: s.saved, broken: s.broken, lives: s.lives, crated: s.crated, chick: s.chick, rest: s.rest });
    for (const p of R.ps) { const q = s.ps.find(q => q.id === p.id); if (!q) continue; p.on = q.on; p.stun = q.stun; p.n = q.n; p.got = q.got; if (p === me) continue; const to = clamp(q.x + q.v * clamp(T - s.t, 0, .2), F.min, F.max); p.x += (to - p.x) * Math.min(1, dt * 14); p.v += (q.v - p.v) * Math.min(1, dt * 12); }
    s.hens.forEach((q, i) => { const h = R.hens[i]; if (!h) return; const m = Math.min(1, dt * 10), a = T - s.t; h.u += (q.u - h.u) * m; h.pace += (q.pace - h.pace) * m; h.dir = q.dir; h.st = q.st; h.left = Math.max(0, q.left - a); }); V.hens = R.hens;
    V.eggs = []; for (const q of s.eggs) {
      if (q.st === 'gone' || q.st === 'carried') continue; const e = { ...q, id: 0 }, y0 = q.y; let t = s.t, seen = true; for (let i = clamp(Math.round((T - s.t) / Engine.STEP), 0, 60); i > 0; i--) { R.move(e, t, Engine.STEP); t += Engine.STEP; }
      if (e.st === 'fall') { if (!e.bounced && e.y >= F.rim && y0 < F.rim + 30 && R.ps.some(p => p.on && Math.abs(p.x - e.x) < F.half && (p.n || 0) < Engine.CAP)) seen = false; if (e.y >= F.feet) seen = false; e.x = X(e.x); e.y = Y(e.y); } else { e.x = Engine.roofX(G, e.u, e.v); e.y = Engine.roofY(G, e.v); }
      if (seen) V.eggs.push(e);
    }
    const glide = (k, q) => { if (!q) { R[k] = null; return null; } const c = R[k] || (R[k] = { ...q }); const m = Math.min(1, dt * 12); c.x += (q.x - c.x) * m; if (q.y != null) c.y += (q.y - c.y) * m; return { ...q, x: X(c.x), y: q.y != null ? Y(c.y) : 0 }; };
    V.crow = glide('crow', s.crow); if (V.crow && V.crow.egg) V.crow.egg = { kind: V.crow.egg, x: V.crow.x, y: V.crow.y + 30 * G.es }; V.cat = glide('cat', s.cat);
    V.ps = R.ps.map(p => pose(p, s)); const who = id => V.ps.find(p => p.id === id); V.sheet = s.sheet && who(s.sheet.a) && who(s.sheet.b) ? { a: who(s.sheet.a), b: who(s.sheet.b), t: s.sheet.t } : null; V.call = s.call && who(s.call.id) ? { p: who(s.call.id), t: s.call.t } : null;
    return V;
  };
  function pose(p, s) {
    const m = men.find(q => q.id === p.id), self = p === me, o = { id: p.id, me: self, name: m.name, who: m.who, look: Goods.look(m.who, m), x: X(p.x), v: p.v, on: p.on, stun: p.stun, got: p.got, basket: many(p.n || 0), hold: !!(s && s.sheet && (s.sheet.a === p.id || s.sheet.b === p.id)) };
    if (self) { inp.x = o.x; inp.v = o.v; inp.stun = o.stun; inp.basket = o.basket; } return o;
  }
  N.events = () => { const a = evs; evs = []; return R ? a.map(e => e.x == null ? e : { ...e, x: X(e.x), y: Y(e.y) }) : []; };
  N.crew = () => men;
  return N;
})();
