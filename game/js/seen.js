// কে এল আর কে খেলল গোনার জন্য ছোট খবর পাঠায়। সাথে যায় শুধু এই ব্রাউজারের একটা এলোমেলো নম্বর
const Seen = (() => {
  const KEY = 'dimbachao.vid'; let on = false, id = '', where = () => 'home', was = 'home';
  try { id = localStorage.getItem(KEY) || ''; } catch (e) { /* জমা রাখা যায় না */ }
  if (!/^[0-9a-f]{24}$/.test(id)) { id = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem(KEY, id); } catch (e) { /* একই */ } }
  const send = (k, o) => { if (!on) return; was = where(); fetch('/api/seen', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ v: id, d: matchMedia('(pointer:coarse)').matches ? 'phone' : 'pc', s: was, k, ...o }) }).catch(() => {}); };
  return {
    init(f) { if (on) return; on = true; where = f; send('in'); setInterval(() => { if (!document.hidden) send('ping'); }, 45000); setInterval(() => { if (!document.hidden && where() !== was) send('ping'); }, 3000); document.addEventListener('visibilitychange', () => send(document.hidden ? 'bye' : 'ping')); },
    again: () => send('in'), start: level => send('start', { level }), end: win => send('end', { win }), team: (size, win) => send('team', { size, win }),
  };
})();
