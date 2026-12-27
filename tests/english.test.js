// গেম পুরো ইংরেজি আছে কিনা, পুরোনো নাম বদলায় কিনা, পুরোনো ঠিকানা নতুনটায় পাঠায় কিনা
const assert = require('assert'), fs = require('fs'), path = require('path'), { start } = require('./local.js'), root = path.join(__dirname, '..'), BN = /[\u0980-\u09ff\u0964\u0965]/;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.name === 'vendor' ? [] : f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]);
(async () => {
  const left = []; for (const f of ['game', 'server'].flatMap(d => walk(path.join(root, d))).filter(f => /\.(js|html|css)$/.test(f)))
    fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').split(/\r?\n/).forEach((l, i) => { l = l.replace(/(^|[\s;{}),])\/\/ .*$/, '').replace("/[০-৯]/g, c => '০১২৩৪৫৬৭৮৯'", ''); if (BN.test(l)) left.push(path.basename(f) + ':' + (i + 1)); });
  assert.deepEqual(left, []); console.log('  ok পাতায় আর সার্ভারে বাংলা লেখা নেই');
  const L = await start(5491); try {
    await L.run('server/migrate.js'); const q = (s, v) => L.db.query(s, v), crew = [{ name: 'টুনি', who: 'tuni', got: 9 }, { name: 'রনি', who: 'nana', got: 4 }];
    await q(`insert into players (google_sub, name, who) values ('a','বাবলু','bablu'), ('b','মন্টু মিয়া','montu'), ('c','শাপলা','shapla')`);
    await q(`insert into matches (size, round, win, saved, goal, broken, seconds, crew) values (2,0,true,70,70,1,60,$1)`, [JSON.stringify(crew)]);
    await q(`delete from migrations where name = '005_english_names.sql'`); await L.run('server/migrate.js');
    assert.deepEqual((await q('select name from players order by id')).rows.map(r => r.name), ['Bablu', 'মন্টু মিয়া', 'Shapla']);
    assert.deepEqual((await q('select crew from matches')).rows[0].crew, [{ name: 'Tuni', who: 'tuni', got: 9 }, { name: 'রনি', who: 'nana', got: 4 }]); console.log('  ok চরিত্রের নাম বদলায়, নিজের লেখা নাম থাকে');
    await L.server(2582, { MOVED_TO: 'https://save-the-egg.onrender.com/' }); const at = p => fetch('http://localhost:2582' + p, { redirect: 'manual' });
    const a = await at('/?ghor=1234'); assert.equal(a.status, 302); assert.equal(a.headers.get('location'), 'https://save-the-egg.onrender.com/?ghor=1234');
    assert.equal((await at('//evil.example/x')).headers.get('location'), 'https://save-the-egg.onrender.com/evil.example/x'); assert.equal((await at('/health')).status, 200); console.log('  ok পুরোনো লিংক ঘরের কোডসহ নতুন ঠিকানায় যায়');
  } finally { await L.stop(); }
  console.log('ok');
})().then(() => process.exit(0), e => { console.error('FAIL', e); process.exit(1); });
