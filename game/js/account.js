// Google দিয়ে ঢোকা, অগ্রগতি অ্যাকাউন্টে রাখা আর সেরা তালিকা আনা। সার্ভার না থাকলে চুপ থাকে, খেলা আগের মতোই চলে
const Account = (() => {
  const A = { invite: '', google: null, me: null, boss: false, hint: '', onChange() {} }; let D = null, save = () => {}, gsi = null, run = null, ready = false;
  const newId = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
  async function call(path, body) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
    try { const r = await fetch('/api' + path, { method: body ? 'POST' : 'GET', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body), signal: c.signal, credentials: 'same-origin' }), j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.error || 'net'), { code: r.status }); return j; }
    finally { clearTimeout(t); }
  }
  // অ্যাকাউন্টের হিসাবই আসল। যেটুকু এখনো পাঠানো যায়নি (owed) সেটা তার উপরে যোগ হয়
  function take(me) {
    A.me = me; D.acc = me.id; D.who = me.who; D.name = me.name; D.coins = me.coins; D.stars = { ...me.stars }; D.own = me.own; D.wear = me.wear; D.tasks = me.tasks;
    for (const o of D.owed) { D.coins += o.coins; for (const k in o.stars) D.stars[k] = Math.max(D.stars[k] || 0, o.stars[k]); } save(); A.onChange();
  }
  // একটা একটা করে পাঠায়। উত্তর হারিয়ে গেলে একই id আবার যায়, সার্ভার সেটা দুবার গোনে না
  let busy = null;
  const flush = () => busy = busy || (async () => { while (A.me && D.owed.length) { const o = D.owed[0], { me } = await call('/sync', { ...o, born: D.born || 0 }); D.owed = D.owed.filter(x => x.id !== o.id); take(me); } })().finally(() => { busy = null; });

  A.init = (data, keep) => { D = data; save = keep; if (!Array.isArray(D.owed)) D.owed = []; };
  // মালিক সবার অগ্রগতি মুছে থাকলে (wipe) তার আগের জমা এখানেও মোছে। নাম আর চরিত্র থাকে
  const clear = wipe => { if (!(wipe > (D.born || 0))) return; Object.assign(D, { coins: 0, stars: {}, own: [], wear: {}, tasks: {}, owed: [], guest: null, born: Math.max(Date.now(), wipe) }); save(); };
  A.load = async () => { const j = await call('/me'); A.google = j.google; A.boss = !!j.boss; ready = true; clear(j.wipe); if (j.me) { take(j.me); await flush().catch(() => {}); } else A.onChange(); };
  // Google-এর টোকেনে থাকা ডাকনাম, শুধু নাম লেখার ঘরে আগে থেকে বসাতে। খেলোয়াড় নিজে "Start playing" না চাপলে কোথাও যায় না
  const called = t => { try { const j = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return [...String(j.given_name || j.name || '').trim()].slice(0, 12).join('').trim(); } catch (e) { return ''; } };
  // Google-এর নিজের বোতাম el-এর ভেতরে বসায়
  A.button = async (el, done, fail) => {
    try {
      await (gsi = gsi || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client?hl=en'; s.async = true; s.onload = ok; s.onerror = () => { gsi = null; no(new Error('net')); }; document.head.append(s); }));
      google.accounts.id.initialize({ client_id: A.google, callback: r => A.login(r.credential).then(done, fail) });
      if (el.isConnected) google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', shape: 'rectangular', text: 'signin_with', locale: 'en', width: Math.max(200, Math.min(400, Math.round(el.clientWidth))) });
    } catch (e) { fail(e); }
  };
  // আগে কেউ ঢুকে থাকলে শুধু না-পাঠানো অংশটুকু যায়, যেন কয়েন দুবার যোগ না হয়
  A.login = async credential => {
    A.hint = called(credential);
    if (!D.guest) { D.guest = newId(); save(); } const was = D.acc, guest = was ? null : { id: D.guest, born: D.born || 0, coins: Math.min(D.coins, 100000), stars: D.stars, own: D.own, wear: D.wear, tasks: D.tasks };
    const j = await call('/login', { credential, keep: D.keep !== false, name: D.name, who: D.who, guest, invite: A.invite || undefined }); A.invite = ''; if (was !== j.me.id) D.owed = []; D.guest = null; D.born = Date.now(); A.boss = !!j.boss; take(j.me); Seen.again(); flush().catch(() => {}); return j;
  };
  A.logout = async () => { await flush(); await call('/logout', {}); try { google.accounts.id.disableAutoSelect(); } catch (e) { /* Google-এর ফাইল আসেনি */ } A.me = null; A.boss = false; Object.assign(D, { acc: null, owed: [], guest: null, coins: 0, stars: {}, name: '', named: false, own: [], wear: {}, tasks: {} }); save(); A.onChange(); };
  A.rename = async o => { if (A.me && (o.name !== A.me.name || o.who !== A.me.who)) take((await call('/me', o)).me); };
  // দোকান আর মিশন। অতিথির হিসাব ব্রাউজারেই, অ্যাকাউন্টের হিসাব সার্ভারে। না হলে কারণসহ ভুল ছোড়ে: poor, early, net
  const local = fn => { if (!fn()) throw new Error('poor'); save(); };
  A.buy = async i => { const c = Goods.code(i); if (!D.acc) return local(() => D.coins >= i.price && !D.own.includes(c) && (D.coins -= i.price, D.own = [...D.own, c], D.wear = { ...D.wear, [i.kind]: i.id })); await flush(); take((await call('/buy', { item: c })).me); };
  A.wear = async (kind, id) => { if (!D.acc) return local(() => D.wear = Goods.cleanWear({ ...D.wear, [kind]: id }, D.own)); take((await call('/wear', { kind, id })).me); };
  A.claim = async id => { if (!D.acc) return local(() => { const c = Goods.claim(D.tasks, id, Date.now()); return c && (D.tasks = c.t, D.coins += c.coins, true); }); take((await call('/claim', { task: id })).me); };
  // একা খেলা: শুরুতে জানায়, শেষে ফল পাঠায়। D-তে জমা আগেই হয়ে গেছে, এখানে শুধু অ্যাকাউন্টে তোলা
  A.start = level => { run = A.me ? call('/run', { level }).then(j => j.run, () => null) : null; };
  A.finish = async (r, coins, stars) => {
    const my = run; run = null; if (!D.acc) return null;
    try { const id = my && await my; if (!id) throw new Error('none'); take((await call('/run/end', { run: id, ...r })).me); }
    catch (e) { if (e.code === 401) A.me = null; if (coins || Object.keys(stars).length) { D.owed.push({ id: newId(), coins, stars }); save(); } flush().catch(() => {}); return null; }
    return A.board('solo', 'week').then(b => b.me, () => null);
  };
  // আমন্ত্রণের লিংকে কী আছে: { name, who, coins }
  A.gift = code => call('/invite', { code });
  A.board = (kind, when, size) => call(`/board?kind=${kind}&when=${when}&size=${size || 3}`);
  Object.defineProperty(A, 'on', { get: () => ready && !!A.google });
  return A;
})();
