// একটা ঘর: অপেক্ষার উঠান, খেলা, ফল। ডিমের হিসাব সার্ভারই রাখে, খেলোয়াড় শুধু নিজের জায়গা জানায়
const { Room, ServerError, matchMaker } = require('@colyseus/core');
const Engine = require('../game/js/engine.js'), Levels = require('../game/js/levels.js'), Wire = require('../game/js/wire.js'), DB = require('./db.js'), { whoIs, tidy } = require('./api.js');
const FIELD = Engine.geo(true, 1440, 810);
const COUNT_IN = 3, SNAP = 1 / 15, KEEP = 20, IDLE = 20 * 60, MAX_ROOMS = +process.env.MAX_ROOMS || 40;
const used = new Set(), num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : null;

class Yard extends Room {
  // ঢুকে থাকা খেলোয়াড় চেনা। ডেটাবেস আটকালে অতিথি হিসেবেই ঢোকে, খেলা থামে না
  static async onAuth(token, o, c) {
    let t; const h = c && c.headers, k = h && (h.get ? h.get('cookie') : h.cookie), p = await Promise.race([whoIs(k).catch(() => null), new Promise(r => { t = setTimeout(r, 4000); })]);
    clearTimeout(t); return { player: p ? p.id : 0 };
  }
  onCreate(o) {
    if (used.size >= MAX_ROOMS) throw new ServerError(4503, 'busy');
    let code; do code = String(1000 + Math.floor(Math.random() * 9000)); while (used.has(code)); used.add(code); this.code = code;
    this.roomId = code; this.setPrivate(true); this.maxClients = num(o && o.max, 2, 5) || 3; this.maxMessagesPerSecond = 80; this.patchRate = null;
    this.men = new Map(); this.ids = new Map(); this.host = null; this.phase = 'lobby'; this.round = 0; this.S = null; this.idle = 0; this.evs = []; this.snap = 0;
    const on = (type, fn) => this.onMessage(type, (c, m) => { const p = this.men.get(c.sessionId); if (p) { this.idle = 0; fn(p, m); } });
    on('m', (p, m) => { const q = this.body(p); if (!q || !Array.isArray(m)) return; const x = num(m[0], FIELD.min, FIELD.max), v = num(m[1], -FIELD.fast, FIELD.fast); if (x != null && v != null) { q.nx = x; q.nv = v; } });
    on('hush', p => { const q = this.body(p); if (q && this.wait <= 0) this.S.hush(q); });
    on('tug', p => { const q = this.body(p); if (q && this.wait <= 0) this.S.tug(q); });
    on('look', (p, m) => { if (this.phase === 'lobby') { Object.assign(p, tidy(m || {})); this.tell(); } });
    on('start', p => { if (p.id === this.host && this.phase === 'lobby' && this.here().length >= 2) this.begin(); });
    this.onMessage('*', () => {}); // অচেনা বার্তা উপেক্ষা
    let at = performance.now(); // নিজের ঘড়ি: লাইব্রেরির ঘড়ি আরেক জায়গাতেও চলে, তাই সময় হারায়
    this.loop = setInterval(() => { const now = performance.now(), dt = (now - at) / 1000; at = now; try { this.beat(dt); } catch (e) { console.error('room', this.code, e); this.disconnect(); } }, 1000 / 60);
  }
  here() { return [...this.men.values()].filter(p => !p.away); }
  body(p) { return this.phase === 'play' && this.S && this.S.ps.find(q => q.id === p.id && q.on); }
  tell() { this.broadcast('room', { code: this.code, host: this.host, max: this.maxClients, phase: this.phase, round: this.round, tone: Levels.team(2, this.round).tone, men: [...this.men.values()], plan: [2, 3, 4, 5].map(n => { const L = Levels.team(n, this.round); return [L.goal, L.lives]; }) }); }

  onJoin(c, o) { if (c.auth && c.auth.player) this.ids.set(c.sessionId, c.auth.player); this.men.set(c.sessionId, { id: c.sessionId, away: false, ...tidy(o || {}) }); if (!this.host) this.host = c.sessionId; this.idle = 0; this.tell(); }
  onDrop(c) { this.gone(c.sessionId, false); this.allowReconnection(c, KEEP).catch(() => {}); } // জায়গা ২০ সেকেন্ড রাখা থাকে
  onReconnect(c) { const p = this.men.get(c.sessionId); if (!p) return; p.away = false; const q = this.S && this.S.ps.find(q => q.id === p.id); if (q) q.on = true; this.tell(); if (this.phase === 'play' && q) { c.send('go', this.brief()); this.wire.fresh(); } }
  onLeave(c) { this.gone(c.sessionId, true); }
  onDispose() { clearInterval(this.loop); used.delete(this.code); }
  gone(id, forGood) {
    const p = this.men.get(id); if (!p) return; p.away = true; const q = this.S && this.S.ps.find(q => q.id === id); if (q) q.on = false;
    if (forGood) { this.men.delete(id); if (q && this.phase === 'play') this.lighten(); }
    if (this.host === id || !this.men.has(this.host)) { const h = this.here()[0]; if (h) this.host = h.id; } this.tell();
  }
  // কেউ একেবারে চলে গেলে বাকিদের কাজ কমে
  lighten() {
    const S = this.S, n = S.ps.filter(q => this.men.has(q.id)).length; if (!n || n >= this.size) return; const A = Levels.team(this.size, this.round), B = Levels.team(n, this.round); this.size = n;
    S.level.goal = S.saved + Math.max(1, Math.ceil((S.level.goal - S.saved) * B.goal / A.goal)); S.level.gap = B.gap; S.par = B.par;
  }
  brief() { return { seed: this.seed, round: this.round, size: this.first, men: this.crew }; }
  begin() {
    const men = this.here(); this.seed = Math.floor(Math.random() * 1e9); this.size = this.first = men.length; this.crew = men.map(({ away, ...p }) => p); // id, নাম, চরিত্র আর সাজ
    this.S = Engine.create(Levels.team(men.length, this.round), FIELD, this.seed, men.map(p => p.id)); this.wait = COUNT_IN; this.wire = Wire.sender(); this.phase = 'play'; this.evs = []; this.snap = 0; this.tell(); this.broadcast('go', this.brief());
  }
  beat(dt) {
    if (this.phase !== 'play') { if ((this.idle += dt) > IDLE) { this.idle = -1e9; this.disconnect(); } return; }
    const S = this.S; dt = Math.min(dt, .1);
    if (this.wait > 0) { this.wait -= dt; for (const p of S.ps) if (p.nx != null) { p.x = p.nx; p.v = p.nv; } } else { S.tick(dt); this.evs.push(...S.drain()); }
    if ((this.snap -= dt) <= 0 || S.over) { this.snap = Math.max(0, this.snap + SNAP); this.broadcast(...this.wire.next(S, this.wait > 0 ? -this.wait : S.t, this.evs)); this.evs = []; }
    if (S.over) this.finish();
  }
  finish() {
    const S = this.S, win = S.over === 'win', coins = win ? 30 + Math.round(S.saved * .3) : Math.round(S.saved * .2), left = S.ps.filter(p => this.men.has(p.id)), titles = new Map();
    // প্রত্যেকে একটা করে খেতাব: যে যেটায় সবার আগে
    for (const [key, name, low] of [['got', 'Top Catcher', 1], ['put', 'Crate Master', 5], ['duo', 'Sheet Wizard', 3], ['hush', 'Shoo Captain', 1], ['miss', 'Egg Smasher', 1], ['ran', 'Speedster', 1]]) {
      const p = left.filter(p => !titles.has(p.id) && p[key] >= low).sort((a, b) => b[key] - a[key])[0]; if (p) titles.set(p.id, name);
    }
    const info = id => this.crew.find(q => q.id === id), list = left.map(p => ({ ...info(p.id), got: p.got, title: titles.get(p.id) || 'Team Player' })).sort((a, b) => b.got - a.got);
    this.broadcast('end', { size: this.first, tone: S.level.tone, sheet: S.linen, back: S.back, win, why: S.over, saved: S.saved, goal: S.level.goal, broken: S.broken, stars: S.stars, coins, list }, { afterNextPatch: false });
    // পেছনে জমা হয়, খেলা কখনো ডেটাবেসের জন্য থামে না
    const size = this.first, facts = {}; for (const p of left) if (this.ids.get(p.id)) facts[this.ids.get(p.id)] = { size, win, tone: S.level.tone, eggs: p.got, saved: S.saved, sheet: S.linen, back: S.back };
    DB.saveMatch({ facts, team: left.map(p => this.ids.get(p.id)).filter(Boolean), coins, size, round: this.round, win, saved: S.saved, goal: S.level.goal, broken: S.broken, seconds: S.t, crew: list.map(({ id, net, dress, ...p }) => p) }).then(r => { if (r) this.broadcast('rank', { place: r.place, of: r.of, size }); }).catch(e => console.error('result not saved:', e.message));
    this.phase = 'lobby'; this.round++; this.S = null; this.idle = 0; this.tell();
  }
}
module.exports = { Yard, stats: () => ({ rooms: used.size, players: matchMaker.stats.local.ccu }) };
