// লগইন, অগ্রগতি আর সেরা তালিকার ঠিকানাগুলো: /api/...
const crypto = require('crypto'), express = require('express'), { createRemoteJWKSet, jwtVerify } = require('jose'), DB = require('./db.js'), Levels = require('../game/js/levels.js'), Seen = require('./seen.js'), Goods = require('../game/js/goods.js'), Admin = require('./admin.js');
const CLIENT = process.env.GOOGLE_CLIENT_ID || '', ON = DB.on && !!CLIENT, live = !!process.env.RENDER, COOKIE = 'dim', WHO = ['bablu', 'tuni', 'nana', 'shapla', 'montu'], NAME = ['Bablu', 'Tuni', 'Nana', 'Shapla', 'Montu'];
// মালিকের খেলোয়াড় নম্বর (players.id)। শুধু এরা হিসাবের পাতা দেখতে পারে
const BOSS = new Set((process.env.ADMIN_IDS || '').split(',').map(Number).filter(Boolean)), boss = p => !!p && BOSS.has(p.id);
// পরীক্ষায় নকল Google বসানো যায়, তবে শুধু নিজের কম্পিউটারে
const KEYS = createRemoteJWKSet(new URL((!live && process.env.TEST_GOOGLE_KEYS) || 'https://www.googleapis.com/oauth2/v3/certs'));
const hashOf = t => crypto.createHash('sha256').update(t).digest('hex'), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b ? v : null;
const tidy = (o = {}) => { const who = WHO.includes(o.who) ? o.who : WHO[0]; return { who, name: [...String(o.name || '').replace(/[\p{C}<>&"'`]/gu, '').trim()].slice(0, 12).join('').trim() || NAME[WHO.indexOf(who)], net: '', dress: '', ...Goods.cleanWear({ net: o.net, dress: o.dress }) }; };
const tokenIn = h => { const m = /(?:^|;\s*)dim=([\w-]{43})(?:;|$)/.exec(h || ''); return m && m[1]; };
// কুকি থেকে খেলোয়াড়। না থাকলে null, মানে অতিথি
const whoIs = async cookie => { const t = ON && tokenIn(cookie); return t ? DB.byHash(hashOf(t)) : null; };
// ব্রাউজারে জমা কয়েন আর তারা, যেগুলো অ্যাকাউন্টে যোগ হবে
// wipe-এর আগের জমা (born) আর নেওয়া হয় না
const stale = (g, wipe) => !((g && +g.born || 0) >= wipe);
const bag = g => {
  if (!g || typeof g !== 'object' || !/^[\w-]{8,40}$/.test(g.id)) return null;
  const stars = {}; for (const [k, v] of Object.entries(g.stars || {})) if (/^\d{1,3}$/.test(k) && +k < Levels.list.length && int(v, 1, 3)) stars[+k] = v;
  return { id: g.id, coins: int(g.coins, 0, 100000) || 0, stars, own: Goods.cleanOwn(g.own), wear: Goods.cleanWear(g.wear), tasks: g.tasks };
};

// একই জায়গা থেকে অল্প সময়ে অনেক অনুরোধ আটকায়
const hits = new Map(); setInterval(() => hits.clear(), 60000).unref();
const limit = n => (q, r, next) => { const k = q.method + q.path + q.ip, c = (hits.get(k) || 0) + 1; hits.set(k, c); return c > n ? r.status(429).json({ error: 'slow' }) : next(); };
const safe = fn => (q, r) => fn(q, r).catch(e => { console.error('api', q.path, e.message); if (!r.headersSent) r.status(503).json({ error: 'db' }); });
const mine = fn => safe(async (q, r) => { const p = await whoIs(q.headers.cookie); return p ? fn(q, r, p) : r.status(401).json({ error: 'guest' }); });
const put = (r, t, age) => r.cookie(COOKIE, t, { httpOnly: true, secure: live, sameSite: 'lax', path: '/', ...(age == null ? {} : { maxAge: age }) });

// একা খেলা ব্রাউজারে চলে, তাই সার্ভার শুরুর সময় মনে রাখে আর দেখে এত সময়ে এত ডিম সম্ভব কিনা
const runs = new Map(); setInterval(() => { for (const [k, v] of runs) if (Date.now() - v.at > 36e5) runs.delete(k); }, 300000).unref();
function judge(run, b) {
  const L = Levels.list[run.level], sec = (Date.now() - run.at) / 1000, eggs = int(b.eggs, 0, 1000), gold = int(b.gold, 0, 1000), stars = int(b.stars, 0, 3), win = b.win === true;
  if (eggs == null || gold == null || stars == null) return null;
  const most = Math.min(sec, L.time) / (Math.min(...L.gap) * .85) + 3, points = eggs + gold * 4; // সোনালি ডিম ৫ পয়েন্ট
  if (eggs > most || gold > eggs || (gold && !L.gold) || (win ? points < L.goal || !stars : stars)) return null;
  // মিশনের বাড়তি হিসাব খেলার ফলের চেয়ে বেশি হতে পারে না
  const most2 = (v, max) => Math.min(int(v, 0, 1000) || 0, max), facts = { size: 1, win, tone: L.tone, eggs, gold, stars, fast: most2(b.fast, eggs), clean: most2(b.clean, eggs), back: L.crow ? most2(b.back, Math.min(eggs, Math.ceil(sec / L.crow) + 1)) : 0 };
  return { facts, level: run.level, win, eggs, stars, seconds: Math.min(sec, 3600), coins: win ? points + stars * 5 : 0 };
}

const api = express.Router(); api.use(express.json({ limit: '8kb' }));
// অন্য সাইট থেকে কেউ খেলোয়াড়ের হয়ে কিছু পাঠাতে পারে না
api.use((q, r, next) => {
  r.set('Cache-Control', 'no-store'); if (q.method === 'GET') return next();
  let same = false; try { same = new URL(q.headers.origin).host === q.headers.host; } catch (e) { /* origin নেই */ }
  return same ? next() : r.status(403).json({ error: 'origin' });
});
api.get('/me', limit(60), safe(async (q, r) => { if (!ON) return r.json({ google: null, me: null }); const me = await whoIs(q.headers.cookie); return r.json({ google: CLIENT, me, wipe: await DB.wipe(), ...(boss(me) ? { boss: true } : {}) }); }));
// কে এল, কে খেলল। শুধু পাতা খোলার সময় ('in') কুকি দেখে, বাকি সময় ডেটাবেস ছোঁয় না
api.post('/seen', limit(240), safe(async (q, r) => { const b = q.body || {}, p = b.k === 'in' ? await whoIs(q.headers.cookie).catch(() => null) : null; r.status(DB.on && Seen.note(b, p && p.id, tidy) ? 204 : 400).end(); }));
api.use((q, r, next) => ON ? next() : r.status(404).json({ error: 'off' }));
// আমন্ত্রণের লিংক খুললে কার জন্য সেটা দেখায়। এতে লিংক খরচ হয় না
const codeOk = c => typeof c === 'string' && /^[\w-]{22}$/.test(c);
api.post('/invite', limit(20), safe(async (q, r) => { const c = (q.body || {}).code, i = codeOk(c) && await DB.invited(hashOf(c)); return i ? r.json(i) : r.status(404).json({ error: 'gone' }); }));
api.post('/login', limit(15), safe(async (q, r) => {
  const b = q.body || {}; let sub;
  try { sub = (await jwtVerify(String(b.credential || ''), KEYS, { issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: CLIENT, algorithms: ['RS256'], requiredClaims: ['sub', 'exp'] })).payload.sub; }
  catch (e) { console.error('login:', e.code || e.message); return r.status(401).json({ error: 'google' }); }
  const t = crypto.randomBytes(32).toString('base64url'), days = b.keep ? 90 : 2, out = await DB.login(sub, { ...tidy(b), guest: stale(b.guest, await DB.wipe()) ? null : bag(b.guest), invite: codeOk(b.invite) ? hashOf(b.invite) : null }, hashOf(t), days);
  put(r, t, b.keep ? days * 864e5 : null); return r.json({ ...out, ...(boss(out.me) ? { boss: true } : {}) });
}));
api.post('/logout', limit(30), safe(async (q, r) => { const t = tokenIn(q.headers.cookie); if (t) await DB.logout(hashOf(t)); put(r, '', 0); r.json({ ok: true }); }));
api.post('/me', limit(40), mine(async (q, r, p) => { const me = await DB.rename(p.id, tidy(q.body)); DB.fresh(); r.json({ me }); }));
api.post('/sync', limit(30), mine(async (q, r, p) => { const g = bag(q.body); return g ? r.json({ me: stale(q.body, await DB.wipe()) ? p : await DB.sync(p.id, g) }) : r.status(400).json({ error: 'bad' }); }));
// দোকান আর মিশন
api.post('/buy', limit(60), mine(async (q, r, p) => { const i = Goods.find((q.body || {}).item); if (!i) return r.status(400).json({ error: 'bad' }); const o = await DB.buy(p.id, i); return o.error ? r.status(409).json({ error: o.error }) : r.json({ me: o.me }); }));
api.post('/wear', limit(120), mine(async (q, r, p) => { const { kind, id } = q.body || {}; return Goods.KINDS.some(k => k[0] === kind) && typeof id === 'string' && (!id || p.own.includes(kind + ':' + id)) ? r.json({ me: await DB.wear(p.id, kind, id) }) : r.status(400).json({ error: 'bad' }); }));
api.post('/claim', limit(60), mine(async (q, r, p) => { const me = await DB.claim(p.id, String((q.body || {}).task)); return me ? r.json({ me }) : r.status(409).json({ error: 'early' }); }));
// একজনের একবারে একটাই খেলা
api.post('/run', limit(60), mine(async (q, r, p) => {
  const level = int((q.body || {}).level, 0, Levels.list.length - 1); if (level == null) return r.status(400).json({ error: 'bad' });
  for (const [k, v] of runs) if (v.player === p.id) runs.delete(k); const id = crypto.randomUUID(); runs.set(id, { player: p.id, level, at: Date.now() }); return r.json({ run: id });
}));
api.post('/run/end', limit(60), mine(async (q, r, p) => {
  const b = q.body || {}, run = runs.get(b.run); if (!run || run.player !== p.id) return r.status(410).json({ error: 'gone' });
  runs.delete(b.run); const v = judge(run, b); if (!v) return r.status(422).json({ error: 'odd' });
  const me = await DB.saveRun(p.id, v); DB.fresh(); return r.json({ me });
}));
api.get('/board', limit(90), safe(async (q, r) => {
  const kind = q.query.kind === 'team' ? 'team' : 'solo', when = ['week', 'all', 'friends'].includes(q.query.when) ? q.query.when : 'week', size = int(+q.query.size, 2, 5) || 3, p = await whoIs(q.headers.cookie);
  return r.json(when === 'friends' && !p ? { top: [], me: null } : await DB.board(kind, when, size, p ? p.id : null));
}));
// ঘর কয়টা খোলা, সেটা index.js জানিয়ে দেয়
let rooms = () => 0; const useRooms = f => { rooms = f; };
api.get('/stats', limit(30), mine(async (q, r, p) => boss(p) ? r.json({ live: { ...Seen.live(), rooms: rooms() }, ...await DB.stats() }) : r.status(403).json({ error: 'boss' })));
// ---- মালিকের পাতা ---- সব ঠিকানা শুধু মালিকের জন্য
const admin = fn => mine(async (q, r, p) => { if (!boss(p)) return r.status(403).json({ error: 'boss' }); try { return r.json(await fn(q.method === 'GET' ? q.query : q.body || {}, p) || { ok: true }); } catch (e) { if (!e.bad) throw e; return r.status(e.code).json({ error: e.bad }); } });
const pageOf = o => int(+o.page, 0, 10000) || 0, B = [...BOSS], word = v => typeof v === 'string' ? v : '';
// মোছার আগে জমা খবর তুলে নেয়, পরে স্মৃতির হিসাব ভোলে, নইলে মোছা জিনিস ফিরে আসত
const wiping = async fn => { await Seen.flush(); await fn(); Seen.forget(); DB.forget(); };
api.get('/admin/players', limit(120), admin(o => Admin.players({ find: word(o.find).slice(0, 20), kind: word(o.kind) || 'all', sort: word(o.sort), page: pageOf(o) })));
api.get('/admin/games', limit(120), admin(o => Admin.games({ kind: word(o.kind) || 'all', when: word(o.when), page: pageOf(o) })));
api.get('/admin/invites', limit(60), admin(async () => ({ rows: await Admin.invites() })));
api.get('/admin/reset', limit(60), admin(async () => ({ ...await Admin.sheet(B), playing: Seen.live().playing })));
const named = o => { const name = tidy({ name: o.name, who: o.who }); if (!word(o.name).trim() || !/\S/.test(name.name)) throw Admin.bad('name'); return name; };
api.post('/admin/player', limit(60), admin(async o => { const coins = int(o.coins, 0, 1e6); if (coins == null) throw Admin.bad('coins'); await Admin.edit(word(o.id), { name: named(o).name, coins }); DB.forget(); }));
api.post('/admin/signout', limit(60), admin(o => Admin.signOut(word(o.id))));
api.post('/admin/invite', limit(60), admin(async o => { const { name, who } = named(o), coins = int(o.coins, 0, 10000); if (coins == null) throw Admin.bad('coins'); const code = crypto.randomBytes(16).toString('base64url'); await Admin.invite(hashOf(code), { name, who, coins }); return { code }; }));
api.post('/admin/cancel', limit(60), admin(async o => { if (int(o.id, 1, 1e12) == null) throw Admin.bad('bad'); await Admin.cancel(o.id); }));
api.post('/admin/remove', limit(60), admin(async o => { if (o.word !== 'REMOVE') throw Admin.bad('word'); await wiping(() => Admin.remove(word(o.id), B)); }));
api.post('/admin/zero', limit(60), admin(async o => { if (o.word !== 'RESET') throw Admin.bad('word'); await wiping(() => Admin.zero(word(o.id))); }));
api.post('/admin/reset', limit(20), admin(async o => { const parts = [...new Set(Array.isArray(o.parts) ? o.parts : [])]; if (o.word !== 'RESET') throw Admin.bad('word'); if (!parts.length || parts.some(k => typeof k !== 'string' || !Object.hasOwn(Admin.PARTS, k))) throw Admin.bad('bad'); await wiping(() => Admin.reset(parts, B)); }));
api.post('/admin/restore', limit(20), admin(async o => { if (int(o.id, 1, 1e12) == null) throw Admin.bad('bad'); await wiping(() => Admin.restore(o.id)); }));
module.exports = { api, whoIs, tidy, useRooms };
