// গেমে জোড়া লাগানোর (bundle) দরকার নেই, তাই build মানে যাচাই: সব JS ঠিক আছে, আর পাতায় লেখা সব ফাইল আছে
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), root = path.join(__dirname, '..'), bad = []; let n = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]);
for (const f of ['game/js', 'server', 'tests', 'tools'].flatMap(d => walk(path.join(root, d))).filter(f => f.endsWith('.js'))) { n++; const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' }); if (r.status) bad.push(f + '\n' + r.stderr); }
for (const page of ['index.html', 'hisab.html']) for (const [, u] of fs.readFileSync(path.join(root, 'game', page), 'utf8').matchAll(/(?:src|href)="([^":#]+)"/g)) { n++; if (!fs.existsSync(path.join(root, 'game', u.split('?')[0]))) bad.push('পাতায় আছে কিন্তু ফাইল নেই: ' + u); }
for (const m of ['express', 'pg', 'jose', '@colyseus/core', '@colyseus/ws-transport']) { n++; try { require(m); } catch (e) { bad.push(m + ': ' + e.message); } }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log('build ঠিক আছে,', n, 'টা যাচাই'); process.exit(0);
