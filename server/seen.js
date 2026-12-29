// কে সাইটে আছে, কে খেলছে। সব স্মৃতিতে গোনে, আর নতুন কিছু থাকলে তবেই মিনিটে একবার ডেটাবেসে তোলে, যেন Neon ঘুমাতে পারে
const DB = require('./db.js'), Levels = require('../game/js/levels.js');
const HERE = 100e3, GONE = 10 * 60e3, FLUSH = +process.env.SEEN_FLUSH || 60e3, MAX = 5000;
const men = new Map(); let known = new Set(), today = '', people = new Map(), visits = new Map(), events = [];
const dayOf = t => new Date(t + 6 * 36e5).toISOString().slice(0, 10), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b ? v : null;
const add = (visitor, kind, o) => { if (events.length < MAX) events.push({ at: new Date().toISOString(), visitor, kind, level: null, size: null, result: null, eggs: null, broken: null, stars: null, seconds: null, acc: false, ...o }); };
const quit = (v, m) => { if (m.play != null) { add(v, 'solo', { level: m.play, result: 'quit', acc: !!m.acc }); m.play = null; } };

// অতিথির গেমের নাম আর অগ্রগতি, শুধু মালিকের তালিকায় দেখাতে। ব্রাউজারের কথা, তাই অন্য কিছুতে এর উপর ভরসা করা হয় না
const card = (o, tidy) => { if (!o || typeof o !== 'object' || typeof o.name !== 'string' || !o.name.trim()) return null; const { name, who } = tidy(o); return { name, who, coins: int(o.coins, 0, 1e6) || 0, stars: int(o.stars, 0, 300) || 0, level: int(o.level, 0, Levels.list.length) || 0 }; };
const result = b => ({ eggs: int(b.eggs, 0, 1000), broken: int(b.broken, 0, 100), stars: int(b.stars, 0, 3), seconds: Number.isFinite(b.sec) && b.sec >= 0 ? Math.min(b.sec, 3600) : null });
// b: ব্রাউজারের খবর, player: ঢুকে থাকলে তার আইডি
function note(b, player, tidy) {
  const v = b && b.v; if (typeof v !== 'string' || !/^[0-9a-f]{24}$/.test(v)) return false;
  let m = men.get(v); if (!m) { if (men.size >= MAX) return false; men.set(v, m = { play: null }); }
  const now = Date.now(), day = dayOf(now), device = b.d === 'phone' ? 'phone' : 'pc'; m.at = now; m.s = ['solo', 'team'].includes(b.s) ? b.s : 'home';
  if (day !== today) { today = day; known = new Set(); }
  if (!known.has(v)) { known.add(v); people.set(v, { player: player || null, at: new Date(now).toISOString() }); visits.set(day + v, { day, visitor: v, device }); } else if (player) people.set(v, { at: new Date(now).toISOString(), ...people.get(v), player });
  const me = !player && b.a !== true && card(b.me, tidy), key = me && JSON.stringify(me); if (me && key !== m.me) { m.me = key; people.set(v, { player: null, at: new Date(now).toISOString(), ...people.get(v), me }); }
  m.acc = b.a === true; if (b.k === 'bye') m.at = now - HERE; // সাথে সাথে "সাইটে আছে" থেকে বাদ
  else if (b.k === 'start') { quit(v, m); m.play = int(b.level, 0, Levels.list.length - 1); }
  else if (b.k === 'end' && m.play != null) { add(v, 'solo', { level: m.play, result: b.win === true ? 'win' : 'lose', acc: m.acc, ...result(b) }); m.play = null; }
  else if (b.k === 'team' && int(b.size, 2, 5)) add(v, 'team', { size: b.size, result: b.win === true ? 'win' : 'lose', acc: m.acc });
  return true;
}
let busy = null;
// জমা না হলে ফেরত রাখে, পরেরবার আবার চেষ্টা করে
const flush = () => busy = busy || (async () => {
  const now = Date.now(); for (const [v, m] of men) if (now - m.at > GONE) { quit(v, m); men.delete(v); }
  if (!DB.on || !(people.size || events.length)) return; const p = people, s = visits, e = events; people = new Map(); visits = new Map(); events = [];
  try { await DB.saveSeen([...p].map(([id, o]) => ({ id, player_id: o.player, first_at: o.at, ...o.me })), [...s.values()], e); }
  catch (x) { console.error('stats not saved:', x.message); people = new Map([...p, ...people]); visits = new Map([...s, ...visits]); events = [...e, ...events].slice(0, MAX); }
})().finally(() => { busy = null; });
if (DB.on) setInterval(flush, FLUSH).unref();
const live = () => { const t = Date.now() - HERE, on = [...men.values()].filter(m => m.at > t); return { site: on.length, playing: on.filter(m => m.s !== 'home').length }; };
// মালিক কিছু মুছলে: জমা থাকা খবর বাদ, আর যারা এখনো সাইটে তারা নতুন করে গোনা হবে
const forget = () => { known = new Set(); people = new Map(); visits = new Map(); events = []; for (const m of men.values()) m.me = ''; };
module.exports = { note, flush, live, forget };
