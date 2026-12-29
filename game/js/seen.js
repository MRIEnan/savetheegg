// কে এল আর কে খেলল গোনার জন্য ছোট খবর পাঠায়। সাথে যায় এই ব্রাউজারের এলোমেলো নম্বর, আর অতিথি হলে গেমের নাম ও অগ্রগতি (card)
const Seen = (() => {
  const KEY = 'dimbachao.vid'; let on = false, id = '', card = () => null, where = () => 'home', was = 'home';
  try { id = localStorage.getItem(KEY) || ''; } catch (e) { /* জমা রাখা যায় না */ }
  if (!/^[0-9a-f]{24}$/.test(id)) { id = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem(KEY, id); } catch (e) { /* একই */ } }
  const send = (k, o) => { if (!on) return; was = where(); fetch('/api/seen', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: id, d: matchMedia('(pointer:coarse)').matches ? 'phone' : 'pc', s: was, k, ...(card() ? { me: card() } : { a: true }), ...o }) }).catch(() => {}); };
  return {
    init(f, c) { if (on) return; on = true; where = f; card = c; send('in'); setInterval(() => { if (!document.hidden) send('ping'); }, 45000); setInterval(() => { if (!document.hidden && where() !== was) send('ping'); }, 3000); document.addEventListener('visibilitychange', () => send(document.hidden ? 'bye' : 'ping')); },
    again: () => send('in'), start: level => send('start', { level }), tell: () => send('me'), end: r => send('end', r), team: (size, win) => send('team', { size, win }),
  };
})();
