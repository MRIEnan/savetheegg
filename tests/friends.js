// একা বসে live খেলা দেখার জন্য বট বন্ধু: node tests/friends.js কোড কয়জন [কত সেকেন্ড] [ঠিকানা]
const { Client } = require('@colyseus/sdk'), Wire = require('../game/js/wire.js'), Engine = require('../game/js/engine.js'), Levels = require('../game/js/levels.js'), G = Engine.geo(true, 1440, 810);
const [code, n = 2, sec = 300, url = 'http://localhost:2567'] = process.argv.slice(2), WHO = [['tuni', 'Tuni'], ['nana', 'Nana'], ['shapla', 'Shapla'], ['montu', 'Montu']]; console.info = () => {};
(async () => {
  const men = []; let S = null, s = null;
  for (let i = 0; i < +n; i++) { const room = await new Client(url).joinById(code, { who: WHO[i][0], name: WHO[i][1], net: ['golap', '', 'raat', 'pat'][i], dress: ['chashi', 'jersey', '', 'panjabi'][i] }), m = { room, x: 400 + i * 200, to: 400 + i * 200 }; men.push(m); room.onMessage('room', () => {}); room.onMessage('end', () => { if (!i) S = null; });
    room.onMessage('go', g => { if (!i) { s = null; S = Engine.create(Levels.team(g.size, g.round), G, g.seed, ['a', 'b']); } }); room.onMessage('s', q => { if (!i) s = Wire.open(q); }); room.onMessage('d', q => { if (!i && s && S) Wire.apply(s, q, S); }); room.onLeave(() => process.exit(0)); }
  console.log(n + ' জন ঢুকেছে');
  setInterval(() => { if (!S || !s) return; const me = m => s.ps.find(p => p.id === m.room.sessionId), free = new Set(men.filter(me)), human = s.ps.filter(p => p.on && !men.some(m => m.room.sessionId === p.id));
    for (const m of free) { const k = me(m).n; if (k >= 8 || (m.dump && k)) { m.dump = 1; m.to = G.crate; free.delete(m); } else m.dump = 0; }
    if (s.call && !s.sheet && s.rest <= 0) { const c = s.ps.find(p => p.id === s.call.id), m = [...free].sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0]; if (m && c) { free.delete(m); m.to = c.x + (m.x < c.x ? -300 : 300); if (Math.abs(m.x - c.x) < 400) m.room.send('tug'); } }
    for (const e of s.eggs.filter(e => e.kind !== 'bad' && ['roll', 'edge', 'fall'].includes(e.st)).map(e => { let t = s.t; const c = { ...e, id: 0 }; for (let i = 0; i < 700 && c.y < G.rim; i++) { S.move(c, t, 1 / 120); t += 1 / 120; } return { t, x: c.x }; }).sort((a, b) => a.t - b.t)) { if (human.some(h => Math.abs(h.x - e.x) < 130)) continue; const m = [...free].sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (!m) break; m.to = e.x; free.delete(m); }
    for (const m of men) { const d = Math.max(-34, Math.min(34, m.to - m.x)); m.x = Math.max(G.min, Math.min(G.max, m.x + d)); m.room.send('m', [m.x, d * 25]); } }, 40);
  setTimeout(() => process.exit(0), +sec * 1000);
})().catch(e => { console.error('ঢোকা গেল না:', e.message); process.exit(1); });
