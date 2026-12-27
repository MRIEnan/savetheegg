// পরীক্ষার জন্য: স্মৃতিতে চলা অস্থায়ী Postgres আর নকল Google। আসল Neon বা Google ছোঁয়া হয় না
const { spawn, spawnSync } = require('child_process'), http = require('http'), path = require('path'), pg = require('pg'), CLIENT = 'test.apps.googleusercontent.com', root = path.join(__dirname, '..');
const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms, what) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('দেরি: ' + what); await wait(25); } };
async function start(base) {
  const { PGlite } = await import('@electric-sql/pglite'), { PGLiteSocketServer } = await import('@electric-sql/pglite-socket'), jose = await import('jose'), db = await PGlite.create(), sock = new PGLiteSocketServer({ db, port: base, host: '127.0.0.1', maxConnections: 10 }); await sock.start();
  const at = `postgresql://postgres:postgres@127.0.0.1:${base}/postgres`, { publicKey, privateKey } = await jose.generateKeyPair('RS256'), bad = await jose.generateKeyPair('RS256'), jwk = { ...await jose.exportJWK(publicKey), kid: 'k1', alg: 'RS256', use: 'sig' };
  const keys = http.createServer((q, r) => r.setHeader('content-type', 'application/json').end(JSON.stringify({ keys: [jwk] }))); await new Promise(r => keys.listen(base + 1, '127.0.0.1', r));
  // Google যেমন টোকেন দেয়, তেমনই। o দিয়ে ভুল টোকেনও বানানো যায়
  const token = (sub, o = {}) => new jose.SignJWT({ email: sub + '@example.com', name: 'Real Name', ...o.more }).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setSubject(sub).setIssuer(o.iss || 'https://accounts.google.com').setAudience(o.aud || CLIENT).setIssuedAt().setExpirationTime(o.exp || '1h').sign(o.fake ? bad.privateKey : privateKey);
  const env = { ...process.env, DATABASE_URL: at, DATABASE_URL_UNPOOLED: at, DB_MAX: '1', GOOGLE_CLIENT_ID: CLIENT, TEST_GOOGLE_KEYS: `http://127.0.0.1:${base + 1}/` }, kids = [];
  const run = f => new Promise((ok, no) => { let log = ''; const p = spawn(process.execPath, [path.join(root, f)], { env }); p.stdout.on('data', d => { log += d; }); p.stderr.on('data', d => { log += d; }); p.on('exit', c => c ? no(new Error(log)) : ok(log)); });
  async function server(port, more = {}) { const s = { log: '' }, p = spawn(process.execPath, [path.join(root, 'server/index.js')], { env: { ...env, PORT: port, ...more } }); kids.push(p); p.stdout.on('data', d => { s.log += d; }); p.stderr.on('data', d => { s.log += d; }); await until(() => s.log.includes('is running'), 90000, 'সার্ভার ' + s.log); s.at = 'http://localhost:' + port; s.stop = () => p.kill(); return s; }
  return { db, at, token, run, server, stop: async () => { for (const p of kids) p.kill(); keys.close(); await sock.stop().catch(() => {}); } };
}
module.exports = { start, wait, until, CLIENT, pg, spawnSync };
