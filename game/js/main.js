// স্ক্রিন, বোতাম, নিয়ন্ত্রণ আর অগ্রগতি জমা রাখা
{
  const $ = i => document.getElementById(i), stage = $('stage'), ui = $('ui'), hud = $('hud'), note = $('note'), hushB = $('hush'), tugB = $('tug'), { bn } = Render, { list, WEATHER, PLACES, EACH } = Levels, { K } = Art;
  const PEOPLE = [['bablu', 'বাবলু'], ['tuni', 'টুনি'], ['nana', 'নানা'], ['shapla', 'শাপলা'], ['montu', 'মন্টু']], KEY = 'dimbachao.v1';
  // জমা রাখা অগ্রগতি
  const D = { stars: {}, coins: 0, who: 'bablu', name: '', sound: true, all: false, keep: true, acc: null, owed: [], guest: null, own: [], wear: {}, tasks: {} };
  try { Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* জমা রাখা না গেলেও খেলা চলে */ }
  if (!PEOPLE.some(p => p[0] === D.who)) D.who = 'bablu';
  D.own = Goods.cleanOwn(D.own); D.wear = Goods.cleanWear(D.wear, D.own);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { /* একই */ } };
  Sound.set(D.sound); Account.init(D, save);

  const ic = (w, h, s, vb) => `<svg aria-hidden="true" width="${w}" height="${h}" viewBox="${vb}" style="flex:none;overflow:visible">${s}</svg>`;
  const eggI = (k = 'white', s = 26) => ic(s, s, Art.egg(0, 0, k === 'gold' ? .8 : 1, k), '-20 -20 40 40'), coinI = (s = 26) => ic(s, s, Art.coin(0, 0), '-14 -14 28 28');
  const star = (on, s = 18, off = '#d9cfe0', col = '#ffc21a') => ic(s, s, `<path d="M0 -13L4 -4.4L13.4 -3.4L6.4 3L8.4 12.4L0 7.6L-8.4 12.4L-6.4 3L-13.4 -3.4L-4 -4.4Z" fill="${on ? col : off}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`, '-15 -15 30 30');
  const lockI = ic(18, 18, `<path d="M6 11V7C6 0 18 0 18 7V11" fill="none" stroke="${K}" stroke-width="3"/><rect x="3" y="11" width="18" height="12" rx="3" fill="#c9bdd0" stroke="${K}" stroke-width="2.6"/>`, '0 0 24 24');
  const pauseI = ic(18, 20, `<path d="M4 1V19M14 1V19" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`, '0 0 18 20'), backI = ic(20, 20, `<path d="M13 2L4 10L13 18" fill="none" stroke="${K}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 20 20');
  const soundI = on => ic(26, 24, `<path d="M2 8H8L15 2V22L8 16H2Z" fill="${K}"/>` + (on ? `<path d="M19 7Q23 12 19 17M23 3Q30 12 23 21" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` : `<path d="M19 8L27 16M27 8L19 16" stroke="#d81e63" stroke-width="3.6" stroke-linecap="round"/>`), '0 0 30 24');
  const cupI = (s = 34) => ic(s, s, `<g stroke="${K}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"><path d="M8 7H2.5C2.5 14 5 17 10 17M24 7H29.5C29.5 14 27 17 22 17" fill="none"/><path d="M8 3H24V12C24 18 20.5 21 16 21C11.5 21 8 18 8 12Z" fill="#ffc21a"/><path d="M14 21H18V25H14Z" fill="#d98e0b"/><path d="M9 25H23V30H9Z" fill="#d81e63"/></g>`, '0 0 32 32');
  const brokenI = `<path d="M-14 0C-14 12 -8 17 0 17C8 17 14 12 14 0L7 -5L2 2L-5 -5L-9 1Z" fill="#d9cfe0" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/>`;
  const face = (w, s) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="-36 -172 72 72" style="flex:none;border-radius:50%;background:#ffe08a;border:3px solid ${K};box-sizing:border-box">${Art.person(0, 0, 1, w, { look: 'fwd', basket: false })}</svg>`;
  const looks = w => Goods.look(w, D.wear), mine = () => looks(D.who); // নিজের পরা সাজসহ
  const pic = (h, s, vb) => `<svg aria-hidden="true" viewBox="${vb}" style="height:${typeof h === 'number' ? h + 'px' : h};display:block;margin:auto;max-width:100%">${s}</svg>`;

  let G, S, cur = 0, mode = 'home', demo = true, touch = matchMedia('(pointer:coarse)').matches, noteT = 0, hudKey = '';
  let live = false, server = false, size = 3, code = '', result2 = null, count = 9, ended = null, lostT = 0, where = ''; // live: বন্ধুদের সাথে খেলা চলছে
  const keys = {}, peek = () => !!window.PREVIEW && D.all, open = i => peek() || i === 0 || !!D.stars[i - 1], nameOf = w => PEOPLE.find(p => p[0] === w)[1], total = () => Object.values(D.stars).reduce((a, b) => a + b, 0);
  const wx = i => WEATHER[Math.floor(i % EACH / 4)][0], landOf = i => Math.floor(i / EACH), starsIn = p => { let n = 0; for (let i = p * EACH; i < (p + 1) * EACH; i++) n += D.stars[i] || 0; return n; }, frontier = () => { for (let i = 0; i < list.length; i++) if (!D.stars[i]) return i; return list.length - 1; };

  // পর্দার মাপ অনুযায়ী ফোন বা চওড়া মাঠ
  function fit() { document.body.classList.toggle('live', live);
    const { clientWidth: W, clientHeight: H } = document.documentElement; if (!W || !H) return; const a = W / H, wide = a >= 1, w = wide ? Math.round(Math.max(1180, Math.min(1900, 810 * a))) : 390, h = wide ? 810 : Math.round(Math.max(620, Math.min(900, 390 / a))), css = Math.min(W / w, H / h);
    stage.style.width = Math.round(w * css) + 'px'; stage.style.height = Math.round(h * css) + 'px';
    G = Engine.geo(wide, w, h, live, live ? '' : where); if (S) S.setGeo(G); Render.size(G, css, Math.min(devicePixelRatio || 1, 2));
  }

  const show = (html, cls = '') => { ui.className = 'on ' + cls; ui.innerHTML = html; ui.scrollTop = 0; snug(); };
  // পাতা পর্দার চেয়ে বড় হলে একটু ছোট করে আঁটায়, যেন স্ক্রল না লাগে
  function snug() {
    const p = ui.firstElementChild; if (!p) return; const big = p.classList.contains('box') && ui.clientWidth > ui.clientHeight ? Math.max(1, Math.min(1.35, ui.clientHeight / 700, ui.clientWidth / 1300)) : 1;
    p.style.zoom = big; for (let z = big - .03; ui.scrollHeight > ui.clientHeight + 1 && z > .5; z -= .03) p.style.zoom = z;
  }
  document.fonts?.ready.then(snug);
  const act = (a, label, cls = '', extra = '') => `<button type="button" class="btn ${cls}" data-act="${a}" ${extra}>${label}</button>`;
  function begin(i, isDemo) { const pl = list[i].place || ''; if (live || pl !== where) { live = false; tugB.hidden = true; where = pl; S = null; fit(); } cur = i; demo = isDemo; S = Engine.create(list[i], G, (Math.random() * 1e9) | 0); Render.clear(); Render.look(list[i].tone, mine(), D.wear); hudKey = ''; hud.hidden = isDemo; if (isDemo) S.hens.forEach((h, k) => { if (G.wide) { h.u = k ? .87 : .13; h.lo = k ? .8 : .07; h.hi = k ? .93 : .2; } else h.v = .36; }); hushB.hidden = true; }
  const say = (t, sec) => { note.innerHTML = t ? `<span>${t}</span>` : ''; noteT = sec || 0; };

  // ঢুকেছে, কিন্তু নিজের নাম এখনো দেয়নি: অ্যাকাউন্টে চরিত্রের নামটাই বসে আছে
  const unnamed = () => !!Account.me && !D.named && PEOPLE.some(p => p[1] === D.name);
  function home() {
    mode = 'home'; begin(0, true); say('');
    show(`<div class="home"><div class="top"><button type="button" class="pill who" data-act="who" aria-label="ক্যারেক্টার বদলাই">${face(mine(), 44)}<span>${unnamed() ? 'নাম লেখো' : esc(myName())}</span></button><div style="display:flex;flex:none;gap:8px;align-items:center">${Account.on ? `<button type="button" class="round" data-act="board" aria-label="সেরা তালিকা">${cupI(28)}</button>` : ''}<span class="pill">${coinI(24)}${bn(D.coins)}</span><button type="button" class="round" data-act="sound" aria-label="শব্দ ${D.sound ? 'বন্ধ' : 'চালু'}">${soundI(D.sound)}</button></div></div><h1 class="logo">ডিম বাঁচাও!</h1><div class="mid"></div><div class="nav"><button type="button" data-act="tasks">${flagI(30)}মিশন${due() ? `<i aria-label="${bn(due())}টা পুরস্কার নেওয়া বাকি">${bn(due())}</i>` : ''}</button><button type="button" data-act="shop">${shopI(30)}দোকান</button></div><div class="go">${server ? act('places', 'একা খেলি', 'pink') + act('friends', 'বন্ধুদের সাথে', 'teal') + `<div class="links"><button type="button" class="link" data-act="how">কীভাবে খেলে</button>${Account.on && !Account.me ? '<button type="button" class="link" data-act="login">Google দিয়ে ঢুকি</button>' : ''}${Account.boss && Account.me ? '<button type="button" class="link" data-act="hisab">হিসাব দেখি</button>' : ''}</div>` : act('places', 'খেলি', 'pink') + act('how', 'কীভাবে খেলে', 'teal')}</div></div>`);
  }
  // ছোট ছবি: জায়গাটা দেখতে কেমন
  const thumb = (p, tone) => { const pl = PLACES[p][0], two = pl === 'pahar', H = two ? [[146, 128, .6], [262, 128, .6], [58, 182, .6]] : [[80, 158, .74], [198, 166, .74], [316, 158, .74]], C = [['white', 'russet', 'black'], ['russet', 'speck', 'white'], ['white', 'gold', 'black'], ['black', 'white', 'russet'], ['speck', 'russet', 'white']][p];
    const ex = pl === 'haat' ? Art.PL.tint(Art.PL.van(300, 322, .62, 1), tone) : pl === 'chhad' ? Art.PL.tint(Art.PL.tank(346, 306, .7) + Art.PL.pigeon(80, 262, .8), tone) : '', hens = H.map((h, i) => Art.hen(...h, C[i], { flip: i === 2 && !two })).join('') + Art.egg(146, two ? 196 : 198, .9, 'white', 40) + Art.egg(262, two ? 200 : 206, .9, 'gold', 10);
    return `<svg aria-hidden="true" viewBox="0 0 394 ${pl === 'haat' || pl === 'chhad' ? 326 : 250}" preserveAspectRatio="xMidYMid slice">${Art.scene({ tone, place: pl, w: 394, h: 340, ridge: 112, eave: 218, ground: 300 }, (pl === 'ghat' ? `<g transform="rotate(-3 197 300)">${hens}</g>` : hens) + ex)}</svg>`; };
  function places() {
    if (!demo || S.over || where) begin(0, true); mode = 'places'; say(''); hushB.hidden = true; const at = landOf(frontier());
    show(`<div class="page"><div class="trim">${Art.trim(2200)}</div><div class="head"><button type="button" class="round" data-act="home" aria-label="ফিরে যাও">${backI}</button><h1>কোথায় খেলবে?</h1><span class="pill">${star(1, 22)}${bn(total())}/${bn(list.length * 3)}</span></div>
<div class="lands">${PLACES.map((q, p) => { const ok = open(p * EACH), n = starsIn(p); return `<button type="button" class="land ${ok ? '' : 'lock'} ${ok && p === at ? 'now' : ''}" style="background:${q[3]}" data-act="place" data-i="${p}" ${ok ? '' : 'disabled'}>${thumb(p, 'day')}<span><b>${q[1]}</b><small>লেভেল ${bn(p * EACH + 1)}–${bn((p + 1) * EACH)}</small><em>${q[2]}</em><i>${ok ? star(n > 0, 20) + bn(n) + '/' + bn(EACH * 3) : lockI + 'লেভেল ' + bn(p * EACH) + ' জিতলে খুলবে'}</i></span></button>`; }).join('')}</div>${allBox()}</div>`);
  }
  const allBox = () => !window.PREVIEW ? '' : `<label class="all" for="all"><input id="all" type="checkbox" ${D.all ? 'checked' : ''}>দেখার জন্য সব লেভেল খোলা রাখো</label>`;
  const inLand = p => { for (let i = p * EACH; i < (p + 1) * EACH; i++) if (!D.stars[i] && open(i)) return i; return p * EACH; };
  function map(sel = open(cur) ? cur : frontier()) {
    if (!demo || S.over || where) begin(0, true); mode = 'map'; cur = sel; const P = landOf(sel), first = P * EACH; say(''); hushB.hidden = true; const L = list[sel], st = D.stars[sel];
    const node = i => `<button type="button" class="node ${list[i].boss ? 'boss' : ''} ${open(i) ? '' : 'lock'} ${i === sel ? 'sel' : ''}" data-act="lv" data-i="${i}" ${open(i) ? '' : 'disabled'} aria-label="লেভেল ${bn(i + 1)}${open(i) ? '' : ', তালা'}"><b>${bn(i + 1)}</b><i>${D.stars[i] ? [1, 2, 3].map(q => star(q <= D.stars[i], 17)).join('') : open(i) ? star(0, 17) + star(0, 17) + star(0, 17) : lockI}</i></button>`;
    show(`<div class="page"><div class="trim">${Art.trim(2200)}</div><div class="head"><button type="button" class="round" data-act="places" aria-label="সব জায়গা">${backI}</button><h1>${PLACES[P][1]}</h1><span class="pill">${star(1, 22)}${bn(starsIn(P))}/${bn(EACH * 3)}</span></div>
<div class="map"><div class="rows">${WEATHER.map((w, r) => `<div class="wx" style="background:${w[1]}"><span>${w[0]}</span>${[0, 1, 2, 3].map(c => node(first + r * 4 + c)).join('')}</div>`).join('')}</div>
<div><div class="panel info"><div class="thumb">${thumb(P, L.tone)}</div><h2>লেভেল ${bn(sel + 1)}<small>${wx(sel)}, ধাপ ${bn(sel % 4 + 1)}${L.boss ? ', বড় চ্যালেঞ্জ' : ''}</small></h2><div class="facts"><span>${eggI('white', 22)}${bn(L.goal)}টা ডিম</span><span>${bn(L.time)} সেকেন্ড</span><span>${bn(Math.min(L.hens, G.wide ? 5 : 4))}টা মুরগি</span></div><p>${L.tip}</p>${act('play', st ? 'আবার খেলি' : 'খেলি', 'pink', `data-i="${sel}"`)}</div>
${allBox()}</div></div></div>`);
  }
  function play(i) {
    mode = 'play'; ui.className = ''; ui.innerHTML = ''; begin(i, false); Account.start(i); Seen.start(i); for (const k in keys) delete keys[k];
    say(i === 0 && !D.stars[0] ? (touch ? 'আঙুল টেনে ডানে-বামে দৌড়াও' : 'মাউস নাড়াও, বা ← → চেপে দৌড়াও') : list[i].tip, 4.5); if (document.activeElement) document.activeElement.blur();
  }
  // ---- বন্ধুদের সাথে ----
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), en = t => String(t).replace(/[০-৯]/g, c => '০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/\D/g, '').slice(0, 4), myName = () => D.name || nameOf(D.who), meNow = () => ({ who: D.who, name: myName(), net: D.wear.net || '', dress: D.wear.dress || '' });
  const SKYN = { day: 'সকাল', noon: 'দুপুর', rain: 'বৃষ্টি', storm: 'কালবৈশাখী', night: 'রাত' }, CNT = ['', 'একজনে', 'দুজনে', 'তিনজনে', 'চারজনে', 'পাঁচজনে'];
  const topBar = (t, a) => `<div class="trim">${Art.trim(2200)}</div><div class="head"><button type="button" class="round" data-act="${a}" aria-label="ফিরে যাও">${backI}</button><h1>${t}</h1></div>`;
  const youPanel = more => `<div class="panel you"><label class="lb" for="nm">তোমার নাম</label><input id="nm" type="text" maxlength="12" autocomplete="off" placeholder="${nameOf(D.who)}" value="${esc(D.name)}"><div class="pick">${PEOPLE.map(p => `<button type="button" data-act="mine" data-i="${p[0]}" aria-label="${p[1]}" aria-pressed="${p[0] === D.who}">${face(looks(p[0]), 50)}</button>`).join('')}</div>${more || ''}</div>`;
  const meOut = () => Account.rename(meNow()).catch(() => {}); // নাম বা চেহারা বদলালে অ্যাকাউন্টেও যায়
  const quiet = () => { if (!demo || S.over || live) begin(0, true); say(''); hushB.hidden = tugB.hidden = true; };
  function friends(err) {
    quiet(); mode = 'friends'; show(`<div class="page gold">${topBar('বন্ধুদের সাথে', 'home')}<div class="duo">${youPanel()}<div class="panel"><h2>নতুন ঘর</h2><p>কয়জন খেলবে?</p><div class="nums">${[2, 3, 4, 5].map(n => `<button type="button" data-act="size" data-i="${n}" aria-pressed="${n === size}">${bn(n)}</button>`).join('')}</div>${act('make', 'ঘর খুলি', 'teal')}</div><div class="panel"><h2>কোড আছে?</h2><label for="code">বন্ধুর দেওয়া ৪ অঙ্কের কোড</label><div class="codein"><input id="code" type="text" inputmode="numeric" autocomplete="off" maxlength="4" value="${bn(code)}">${act('enter', 'ঢুকি', 'pink')}</div>${err ? `<p class="err" role="alert">${err}</p>` : ''}</div></div></div>`);
  }
  function invite(c) { quiet(); code = c; mode = 'invite'; show(`<div class="box two dawat"><div class="art"><h1>বন্ধু ডাকছে,<br>ডিম বাঁচাতে এসো!</h1>${pic('var(--pic)', Art.hen(-112, 0, .8, 'white') + Art.person(0, 0, 1, 'bablu', { look: 'fwd', eggs: ['white', 'gold', 'white', 'white'] }) + Art.hen(112, 0, .8, 'russet', { flip: 1 }), '-175 -180 350 192')}</div><div class="side">${youPanel(act('enter', `ঘর ${bn(c)}-এ ঢুকি`, 'pink') + '<p class="mini">কিছু ইনস্টল করতে হবে না, লগইনও না।</p>')}<button type="button" class="link" data-act="friends">অন্য ঘরে যাই</button></div></div>`); }
  const WHY = { full: 'ঘরটা ভরে গেছে। অন্য ঘর খোলো।', none: 'এই কোডে কোনো ঘর নেই। কোডটা আবার দেখো।', busy: 'এখন অনেক ঘর খোলা। একটু পরে চেষ্টা করো।', net: 'সার্ভারে পৌঁছানো গেল না। নেট দেখে আবার চেষ্টা করো।' };
  async function knock(go) {
    mode = 'knock'; show(`<div class="box"><h1>উঠান তৈরি হচ্ছে…</h1><div class="panel mid2">${pic(110, Art.hen(0, 0, .9, 'white') + Art.egg(-58, -14, 1, 'white', 20), '-90 -130 170 140')}<p id="wait">একটু দাঁড়াও</p></div><div class="acts">${act('stop', 'থাক, ফিরে যাই')}</div></div>`, 'shade');
    const slow = setTimeout(() => { const w = $('wait'); if (w) w.textContent = 'সার্ভার ঘুম থেকে উঠছে, এক মিনিটের মতো লাগতে পারে।'; }, 4000);
    try { await go(); } catch (e) { if (e.message !== 'cancel') friends(WHY[e.message] || WHY.net); } finally { clearTimeout(slow); }
  }
  const link = () => { const b = /^(localhost|127\.)/.test(location.hostname) && Net.lan ? Net.lan + '/' : location.origin + location.pathname; return b + '?ghor=' + Net.info.code; };
  function lobby() {
    const I = Net.info; if (!I || !Net.room) return; quiet(); mode = 'lobby'; const boss = I.host === Net.id, here = I.men.filter(m => !m.away).length, busy = I.phase === 'play', L = I.plan[Math.max(2, I.men.length) - 2], spots = [...I.men, ...Array(I.max - I.men.length).fill(null)];
    show(`<div class="page yard">${topBar('অপেক্ষার উঠান', 'exit')}<div class="lob"><div class="panel codebox"><div><small>ঘরের কোড</small><b>${bn(I.code)}</b></div>${act('share', touch && navigator.share ? 'লিংক পাঠাই' : 'লিংক কপি করি', 'pink')}</div>
<p class="goal">এবার ${SKYN[I.tone]}। ২ মিনিটে ${bn(L[0])}টা ডিম, ভাঙা চলবে ${bn(L[1] - 1)}টা</p>
<div class="men" style="--n:${I.max}">${spots.map(m => `<div class="${m && !m.away ? '' : 'none'}">${pic('var(--man)', Art.person(0, 0, 1, m ? Goods.look(m.who, m) : 'montu', { look: 'fwd' }), '-60 -180 120 192')}<span class="tag ${m && m.id === Net.id ? 'my' : ''}">${m ? (m.id === Net.id ? 'তুমি' : esc(m.name)) : 'খালি'}</span><small>${m ? (m.away ? 'নেট নেই' : m.id === I.host ? 'ঘরের মালিক' : 'তৈরি') : ''}</small></div>`).join('')}</div>
<div class="acts">${busy ? '<p class="goal">খেলা চলছে, শেষ হলে তুমিও খেলবে</p>' : boss ? act('start', here < 2 ? 'বন্ধুর অপেক্ষা…' : 'খেলা শুরু', 'teal', here < 2 ? 'disabled' : '') : '<p class="goal">ঘরের মালিক শুরু করলেই খেলা</p>'}</div>${I.max > 3 && !G.wide ? '<p class="mini">ফোন কাত করলে মাঠ বড় দেখাবে।</p>' : ''}</div></div>`);
  }
  function team() {
    live = true; demo = false; ended = null; count = 9; mode = 'play'; S = Net.V; fit(); Render.clear(); const men = Net.crew(); Render.look(Levels.team(2, Net.info ? Net.info.round : 0).tone, [...new Set(men.map(m => Goods.look(m.who, m)))].concat(men.length > 1 && new Set(men.map(m => Goods.look(m.who, m))).size < 2 ? [men[0].who === 'tuni' ? 'nana' : 'tuni'] : []), D.wear);
    hud.innerHTML = ''; hudKey = ''; hud.hidden = false; ui.className = ''; ui.innerHTML = ''; for (const k in keys) delete keys[k]; if (document.activeElement) document.activeElement.blur(); say(touch ? 'কাছাকাছি দুজন মিলে চাদর ধরলে পয়েন্ট দ্বিগুণ' : 'কাছাকাছি দুজন C চেপে চাদর ধরলে পয়েন্ট দ্বিগুণ', 6);
  }
  function teamEnd() {
    const E = result2; if (!E) return home(); if (live) { live = false; tugB.hidden = hushB.hidden = true; hud.hidden = true; begin(0, true); } mode = 'teamEnd'; say(''); const TINT = ['#9be3dd', '#ffe08a', '#ffc4d8', '#cdb8dc', '#c9e6b0'], n = E.list.length, three = [E.list[1], E.list[0], E.list[2]];
    show(`<div class="box two dawat"><div class="art"><h1>${E.win ? bn(E.saved) + 'টা ডিম বাঁচল!' : E.why === 'time' ? 'সময় শেষ!' : 'ইশ! অনেক ডিম ভেঙে গেল'}</h1><p class="sub">${E.win ? `${CNT[n] || ''} মিলে, ${E.broken ? `মাত্র ${bn(E.broken)}টা ভেঙে` : 'একটাও না ভেঙে'}` : `${bn(E.goal)}টার মধ্যে ${bn(E.saved)}টা বাঁচল`}</p>${E.rank ? `<p class="goal">এই সপ্তাহে ${bn(E.rank.size)} জনের ${bn(E.rank.of)}টা খেলার মধ্যে ${bn(E.rank.place)} নম্বর</p>` : ''}${pic('var(--pic)', three.map((p, i) => p ? Art.person([-104, 0, 104][i], [-6, 6, -6][i], i === 1 ? 1.1 : .92, Goods.look(p.who, p), { look: 'fwd', eggs: ['white', 'white', 'gold', 'white'] }) : '').join(''), '-165 -200 330 220')}</div><div class="side"><div class="panel">${E.list.map((p, i) => `<div class="rank">${face(Goods.look(p.who, p), 46).replace('#ffe08a', TINT[i])}<span><b>${p.title}</b>${p.id === Net.id ? 'তুমি' : esc(p.name)}</span>${eggI('white', 22)}<b>${bn(p.got)}</b></div>`).join('')}<div class="coins">${coinI(24)} সবাই পেল ${bn(E.coins)} কয়েন</div></div><div class="acts">${Net.room ? act('lobby', 'একসাথে আবার খেলি', 'pink') : act('friends', 'নতুন ঘর', 'pink')}${act('exit2', 'হোমে যাই')}</div>${prize()}</div></div>`);
  }
  function lost() { mode = 'lost'; lostT = 20; hushB.hidden = tugB.hidden = true; show(`<div class="box"><div class="panel mid2"><div id="left" class="ring">${bn(20)}</div><h1>নেট চলে গেছে</h1><p>আবার জোড়ার চেষ্টা চলছে। তোমার জায়গা ২০ সেকেন্ড রাখা থাকবে।</p></div><div class="acts">${act('retry', 'এখনই চেষ্টা করি', 'teal')}${act('exit', 'বের হয়ে যাই')}</div></div>`, 'shade'); }
  Account.onChange = () => { if (mode === 'home') home(); else if (mode === 'map') map(); else if (mode === 'tasks') tasks(); else if (mode === 'shop') shop(); };
  Net.onRoom = () => { if (['knock', 'lobby', 'home', 'invite'].includes(mode) && !(Net.info.phase === 'play' && Net.playing())) { code = ''; lobby(); } else if (mode === 'lost' && !Net.playing() && !Net.lost) lobby(); };
  Net.onGo = () => { if (live && Net.V.t > 0) { mode = 'play'; ui.className = ''; ui.innerHTML = ''; } else team(); };
  Net.onEnd = E => { result2 = E; Seen.team(Net.crew().length, E.win); D.coins += E.coins; if (!D.acc && E.size) D.tasks = Goods.tally(D.tasks, { size: E.size, win: E.win, tone: E.tone, saved: E.saved, sheet: E.sheet, back: E.back, eggs: (E.list.find(p => p.id === Net.id) || {}).got }, Date.now()); save(); if (live) { ended = 1; mode = 'over'; ui.className = ''; ui.innerHTML = ''; Sound.play({ type: 'over', why: E.win ? 'win' : E.why }); } };
  Net.onRank = r => { if (Account.me) Account.load().then(() => { if (mode === 'teamEnd') teamEnd(); }, () => {}); if (!result2) return; result2.rank = r; if (mode === 'teamEnd') teamEnd(); };
  Net.onLost = () => { if (['play', 'pause', 'lobby', 'over'].includes(mode)) lost(); };
  Net.onBack = () => { if (mode === 'lost') { if (live && Net.playing()) { mode = 'play'; ui.className = ''; ui.innerHTML = ''; } else if (Net.info) lobby(); } };
  Net.onGone = () => { if (mode === 'teamEnd') return teamEnd(); if (live || ['lobby', 'lost'].includes(mode)) friends('ঘর থেকে বের হয়ে গেছ। চাইলে আবার ঢোকো।'); };
  async function share() {
    const u = link(), t = `ডিম বাঁচাতে এসো! ঘরের কোড ${bn(Net.info.code)}`, b = ui.querySelector('[data-act=share]'); if (touch && navigator.share) { try { await navigator.share({ title: 'ডিম বাঁচাও', text: t, url: u }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    let ok = false; try { await navigator.clipboard.writeText(u); ok = true; } catch (e) { const i = document.createElement('textarea'); i.value = u; document.body.append(i); i.select(); try { ok = document.execCommand('copy'); } catch (x) { /* হাতে কপি করবে */ } i.remove(); }
    if (b) b.textContent = ok ? 'কপি হয়েছে!' : 'হলো না'; if (!ok) { const g = ui.querySelector('.goal'); if (g) { g.textContent = u; g.classList.add('sel'); } }
  }

  function pause() {
    if (live) { if (mode !== 'play') return; mode = 'pause'; show(`<div class="box"><h1>খেলা চলছে</h1><div class="acts">${act('resume', 'খেলায় ফিরি', 'pink')}${act('exit', 'ঘর ছেড়ে যাই')}${act('sound', soundI(D.sound) + (D.sound ? 'শব্দ চালু' : 'শব্দ বন্ধ'))}</div></div>`, 'shade'); return; }
    if (mode !== 'play') return; mode = 'pause';
    show(`<div class="box"><h1>একটু জিরাই</h1><div class="acts">${act('resume', 'চালিয়ে যাই', 'pink')}${act('play', 'আবার শুরু', '', `data-i="${cur}"`)}${act('map', 'ম্যাপে ফিরি')}${act('sound', soundI(D.sound) + (D.sound ? 'শব্দ চালু' : 'শব্দ বন্ধ'))}</div></div>`, 'shade');
  }
  const stat = (i, t, v) => `<div class="stat">${i}<span>${t}</span><b>${v}</b></div>`;
  function result() {
    mode = 'end'; Seen.end(S.over === 'win'); hushB.hidden = true; hud.hidden = true; say(''); const win = S.over === 'win', left = list[cur].goal - S.saved, seat = Account.on ? `<div id="seat">${Account.me ? '' : '<button type="button" class="link" data-act="board">সেরা তালিকায় নাম তুলবে?</button>'}</div>` : '', got = { win, eggs: S.white, gold: S.gold, stars: win ? S.stars : 0, fast: S.fast, clean: S.clean, back: S.back }; if (!D.acc) { D.tasks = Goods.tally(D.tasks, { ...got, tone: list[cur].tone }, Date.now()); save(); }
    if (win) {
      const old = D.stars[cur] || 0, coins = S.white + S.gold * 4 + S.stars * 5; D.stars[cur] = Math.max(old, S.stars); D.coins += coins; save(); placed(Account.finish(got, coins, { [cur]: S.stars })); const last = cur === list.length - 1, done = cur % EACH === EACH - 1, P = landOf(cur);
      show(`<div class="box two"><div class="art"><h1>${last ? '১০০ লেভেল জয়!' : done ? PLACES[P][1] + ' জয়!' : 'সব ডিম ঘরে!'}</h1><div class="stars" role="img" aria-label="${bn(S.stars)}টা তারা">${[1, 2, 3].map(q => star(q <= S.stars, q === 2 ? 88 : 66, '#fff', '#d81e63')).join('')}</div>${pic('var(--pic)', Art.hen(-112, 0, .8, 'white') + Art.person(0, 0, 1, mine(), { look: 'fwd', eggs: ['white', 'gold', 'white', 'white', 'white'] }) + Art.hen(112, 0, .8, 'russet', { flip: 1, skin: D.wear.hen }), '-175 -180 350 192')}</div><div class="side"><div class="panel">${stat(eggI(), 'বাঁচানো ডিম', bn(S.white))}${stat(eggI('gold'), 'সোনালি ডিম', bn(S.gold))}${stat(star(1, 26), 'টানা সবচেয়ে বেশি', bn(S.best))}${stat(coinI(), 'কয়েন', '+' + bn(coins))}</div><div class="acts">${last ? act('places', 'সব জায়গা দেখি', 'pink') : done ? act('place', 'চলো ' + PLACES[P + 1][1], 'pink', `data-i="${P + 1}"`) : act('play', 'পরের লেভেল', 'pink', `data-i="${cur + 1}"`)}${act('play', 'আবার খেলি', '', `data-i="${cur}"`)}${last ? '' : act('map', 'ম্যাপে ফিরি')}</div>${prize()}${seat}</div></div>`, 'win');
    } else {
      placed(Account.finish(got, 0, {})); show(`<div class="box two"><div class="art"><h1>${S.over === 'time' ? 'সময় শেষ!' : 'ইশ! ৩টা ভেঙে গেল'}</h1>${pic('var(--pic)', Art.splat(-86, 0, 1.2) + Art.splat(0, 14, 1.4) + Art.splat(92, 0, 1.1) + Art.hen(8, -20, .9, 'white', { shut: 1 }), '-150 -140 300 172')}</div><div class="side"><div class="panel"><h2 style="font-size:23px">${left <= 6 ? `আর মাত্র ${bn(left)}টা ডিম হলেই জিততে।` : `জিততে আরও ${bn(left)}টা ডিম লাগত।`}</h2><div style="height:8px"></div>${stat(eggI(), 'বাঁচানো ডিম', bn(S.white))}${stat(star(1, 26), 'টানা সবচেয়ে বেশি', bn(S.best))}<p style="margin-top:8px">${S.over === 'time' ? 'ঝুড়ি ভরার আগেই খাঁচায় রেখে এসো, তাহলে সময় বাঁচবে।' : 'ডিমের ছায়া দেখো, মাটিতে ঠিক ওখানেই পড়বে।'}</p></div><div class="acts">${act('play', 'আবার চেষ্টা', 'pink', `data-i="${cur}"`)}${act('map', 'ম্যাপে ফিরি')}</div>${prize()}${seat}</div></div>`, 'lose');
    }
  }
  // ফল জমা হলে ফলের পাতায় সপ্তাহের স্থান দেখায়
  function placed(p) { p.then(m => { const s = $('seat'), z = $('prize'); if (z && mode === 'end') { z.outerHTML = prize(); snug(); } if (m && s && mode === 'end') { s.innerHTML = `<button type="button" class="goal" data-act="board">এই সপ্তাহে ${bn(m.v)}টা ডিম, তুমি ${bn(m.n)} নম্বরে</button>`; snug(); } }); }
  // ---- Google দিয়ে ঢোকা ----
  function login() {
    quiet(); mode = 'login'; show(`<div class="box two dawat"><div class="art"><h1 class="logo">ডিম বাঁচাও!</h1>${pic('var(--pic)', Art.hen(-112, 0, .8, 'white') + Art.person(0, 0, 1, mine(), { look: 'fwd', eggs: ['white', 'gold', 'white', 'white'] }) + Art.hen(112, 0, .8, 'russet', { flip: 1 }), '-175 -180 350 192')}</div><div class="side"><div class="panel enter"><div id="gbtn"><p class="mini">Google-এর বোতাম আসছে…</p></div><label class="all" for="keep"><input id="keep" type="checkbox" ${D.keep === false ? '' : 'checked'}>পরেরবার নিজে থেকেই ঢুকব</label>${act('home', 'অতিথি হয়ে খেলি', 'teal')}<p id="oops" class="err" role="alert" hidden></p><div class="why"><b>Google দিয়ে ঢুকলে</b><span>${cupI(30)}সেরা তালিকায় নাম ওঠে</span><span>${coinI(30)}কয়েন আর তারা সব যন্ত্রে থাকে</span></div><p class="mini">আমরা তোমার ইমেইল জমা রাখি না, কাউকে দেখাইও না।</p></div></div></div>`);
    const b = $('gbtn'); Account.button(b, fresh => { if (mode === 'login') { if (fresh || unnamed()) who(); else home(); } }, e => { if (mode !== 'login') return; if (!window.google) b.innerHTML = act('login', 'আবার চেষ্টা'); oops(e && e.message === 'google' ? 'Google থেকে ঠিকমতো সাড়া আসেনি। আবার চেষ্টা করো।' : 'ঢোকা গেল না। নেট দেখে একটু পরে আবার চেষ্টা করো।'); }).then(snug);
  }
  // ---- সেরা তালিকা ----
  const B = { kind: 'solo', when: 'week', size: 3 }; let asked = 0;
  function board() {
    quiet(); mode = 'board'; const my = ++asked, team = B.kind === 'team', tab = (k, v, t) => `<button type="button" data-act="see" data-k="${k}" data-i="${v}" aria-pressed="${String(B[k]) === String(v)}">${t}</button>`;
    show(`<div class="page best ${B.kind}">${topBar('সেরা তালিকা', 'home')}<div class="bar"><div class="seg">${tab('kind', 'solo', 'একা')}${tab('kind', 'team', 'দল')}</div><div class="seg">${tab('when', 'week', 'এই সপ্তাহ')}${tab('when', 'all', 'সব সময়')}${tab('when', 'friends', 'বন্ধুরা')}</div>${team ? `<div class="seg">${[2, 3, 4, 5].map(n => tab('size', n, bn(n) + ' জন')).join('')}</div>` : ''}</div><div id="rows"><p class="mini">তালিকা আসছে…</p></div></div>`);
    Account.board(B.kind, B.when, B.size).then(r => { if (mode === 'board' && my === asked) { $('rows').innerHTML = team ? teams(r) : solos(r); $('rows').className = 'rowsin'; snug(); } }, () => { if (mode === 'board' && my === asked) { $('rows').innerHTML = `<div class="panel mid2"><p>তালিকা আনা গেল না।</p>${act('board', 'আবার চেষ্টা', 'teal')}</div>`; snug(); } });
  }
  const line = (n, art, nm, v, me, sm) => `<div class="row ${me ? 'me' : ''}"><i>${bn(n)}</i>${art}<span>${nm}${sm ? `<small>${sm}</small>` : ''}</span>${eggI('white', 22)}<b>${bn(v)}</b></div>`;
  const nobody = () => `<div class="panel mid2"><h2>এখনো কেউ নেই</h2><p>${B.when === 'friends' ? 'ঢুকে থাকা বন্ধুর সাথে একবার দলে খেললেই সে এখানে আসবে।' : 'একটা খেলা খেলে প্রথম হয়ে যাও!'}</p></div>`;
  const ask = t => `<div class="panel ask"><h2>তোমার নাম তালিকায় তুলবে?</h2><p>${t} এতদিনের কয়েন আর তারাও সাথে থাকবে।</p>${act('login', 'Google দিয়ে ঢুকি', 'pink')}<p class="mini">তালিকায় শুধু তোমার গেমের নাম দেখা যাবে।</p></div>`;
  function solos(r) {
    const nm = p => p.me ? 'তুমি' : esc(p.name), three = r.top.slice(0, 3), rest = r.top.slice(3), W = 360, P = [[180, 128, '#ffc21a'], [66, 104, '#e3e8f0'], [294, 86, '#e59a5a']];
    const pod = `<div class="pod"><svg aria-hidden="true" viewBox="0 0 ${W} 330">${three.map((p, i) => { const [x, h, c] = P[i]; return `<path d="M${x - 55} 330V${330 - h}H${x + 55}V330Z" fill="${c}" stroke="${K}" stroke-width="3"/>` + Art.person(x, 330 - h, 1.08, p.who, { look: 'fwd', eggs: ['white', 'gold', 'white', 'white'].slice(0, 4 - i) }); }).join('')}</svg>${three.map((p, i) => `<div class="on${i}"><span class="tag ${p.me ? 'my' : ''}">${nm(p)}</span><b>${bn(p.v)}</b></div>`).join('')}</div>`;
    return `${three.length ? pod : ''}<div class="list">${three.length ? '' : Account.me || B.when !== 'friends' ? nobody() : ''}${Account.me ? '' : ask('Google দিয়ে ঢুকলে এরপর থেকে বাঁচানো ডিম এখানে গোনা হবে।')}${rest.length && (Account.me || G.wide) ? `<div class="panel tab">${rest.slice(0, Account.me ? 6 : 3).map(p => line(p.n, face(p.who, 40), nm(p), p.v, p.me)).join('')}</div>` : ''}${Account.me && three.length && !rest.length ? `${G.wide ? `<div class="panel tab">${three.map(p => line(p.n, face(p.who, 40), nm(p), p.v, p.me)).join('')}</div>` : ''}${three.length < 3 ? `<div class="panel ask"><h2>${bn(three.length + 1)} নম্বর জায়গাটা ফাঁকা!</h2><p>বন্ধুকে ডাকো। সে Google দিয়ে ঢুকে একটা লেভেল খেললেই তার নাম এখানে উঠবে।</p>${act('friends', 'বন্ধুকে ডাকি', 'teal')}</div>` : ''}` : ''}${r.me && !r.top.some(p => p.me) ? `<div class="panel tab mine">${line(r.me.n, face(r.me.who, 40), 'তুমি', r.me.v, 1)}</div>` : ''}${Account.me && !r.me && three.length ? '<p class="goal">একা একটা লেভেল খেললেই তোমার নাম এখানে উঠবে</p>' : ''}</div>`;
  }
  function teams(r) {
    const names = m => m.men.map(p => esc(p.name)).join(', '), faces = m => `<span class="faces">${m.men.slice(0, 5).map(p => face(p.who, 36)).join('')}</span>`, sm = m => `${m.broken ? bn(m.broken) + 'টা ভেঙে' : 'একটাও না ভেঙে'}, ${bn(m.seconds)} সেকেন্ডে`, first = r.top[0];
    const art = first ? `<div class="crew"><h2>${{ week: 'সপ্তাহের সেরা দল', all: 'সব সময়ের সেরা দল', friends: 'বন্ধুদের সেরা দল' }[B.when]}</h2><p>এক খেলায় ${bn(first.v)}টা ডিম</p><svg aria-hidden="true" viewBox="-${first.men.length * 52} -190 ${first.men.length * 104} 204">${first.men.map((p, i, a) => Art.person((i - (a.length - 1) / 2) * 96, 0, 1, p.who, { look: 'fwd', eggs: ['white', 'white', 'gold', 'white'] })).join('')}</svg></div>` : '';
    return `${art}<div class="list">${first ? `<div class="panel tab">${r.top.map(m => line(m.n, faces(m), names(m), m.v, m.me, sm(m))).join('')}</div>` : Account.me || B.when !== 'friends' ? nobody() : ''}${r.me && !r.top.some(m => m.me) ? `<div class="panel tab mine">${line(r.me.n, faces(r.me), 'তোমার দল', r.me.v, 1, sm(r.me))}</div>` : ''}${Account.me ? '' : G.wide || !first ? ask('দলের একজন ঢুকে খেললেই পুরো দলের নাম ওঠে।') : `<div class="acts">${act('login', 'Google দিয়ে ঢুকি', 'pink')}</div>`}</div>`;
  }
  // ---- মিশন ----
  let duty = 'day', shelf = 'net', trial = {}; const due = () => Goods.ready(D.tasks, Date.now()).length;
  const flagI = s => ic(s, s, `<path d="M6 4H26V30L16 24L6 30Z" fill="#d81e63" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M11 12L15 16L22 9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 32 34'), shopI = s => ic(s * 1.2, s, Art.basket(0, -14, .42, []), '-20 -22 40 34'), tickI = ic(24, 24, `<circle cx="12" cy="12" r="10.5" fill="#2b8a4b" stroke="${K}" stroke-width="2.6"/><path d="M7 12.5L10.5 16L17 8.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24');
  const TI = { egg: [Art.egg(0, 0), '-20 -20 40 40'], gold: [Art.egg(0, 0, .82, 'gold'), '-20 -20 40 40'], star: [star(1, 40), '0 0 40 40'], splat: [Art.splat(0, 6, .85), '-35 -30 70 60'], sheet: [`<path d="M-24 -8C-14 14 14 14 24 -8C22 20 12 24 0 24C-12 24 -22 20 -24 -8Z" fill="#d81e63" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>` + Art.egg(0, -8, .8), '-26 -26 52 52'], crate: [Art.crate(0, 20, .58, 8), '-28 -30 56 56'], bolt: [`<path d="M4 -20L-14 4H-2L-6 20L14 -6H2Z" fill="#ffe36b" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`, '-22 -22 44 44'], lamp: [Art.lantern(0, -10, .62), '-24 -24 48 48'], crow: [Art.crow(0, 6, .5), '-32 -30 64 60'] };
  const leftIn = per => { const h = Goods.left(per, Date.now()) / 36e5; return h >= 48 ? bn(Math.floor(h / 24)) + ' দিন বাকি' : h >= 1 ? bn(Math.floor(h)) + ' ঘণ্টা বাকি' : bn(Math.max(1, Math.ceil(h * 60))) + ' মিনিট বাকি'; };
  const purse = () => `<span class="pill" aria-label="${bn(D.coins)} কয়েন">${coinI(24)}${bn(D.coins)}</span>`, headOf = t => topBar(t, 'home').replace('</h1>', '</h1>' + purse());
  // ফলের পাতায়: কোনো পুরস্কার নেওয়া বাকি থাকলে জানায়
  const prize = () => `<div id="prize">${due() ? `<button type="button" class="goal ripe" data-act="tasks">${flagI(24)}মিশন পূরণ! পুরস্কার নাও</button>` : ''}</div>`;
  function tasks(err) {
    if (mode !== 'tasks') quiet(); mode = 'tasks'; const now = Date.now(), t = Goods.fresh(D.tasks, now), all = Goods.active(now), G3 = [['day', 'আজকের', leftIn('day')], ['team', 'দলের', leftIn('week')], ['sky', 'আবহাওয়ার', leftIn('week')]], ripe = g => all.some(q => q.group === g && t.n[q.id] >= q.need && !t.got[q.id]);
    const row = q => { const n = t.n[q.id] || 0, ok = n >= q.need, took = t.got[q.id]; return `<div class="panel duty ${took ? 'took' : ''}"><div class="what">${q.icon === 'face' ? face(looks('tuni'), 52) : ic(52, 52, ...TI[q.icon])}<b>${q.text}</b></div><div class="how2"><div class="meter" role="progressbar" aria-label="${q.text}" aria-valuemin="0" aria-valuemax="${q.need}" aria-valuenow="${n}"><i style="width:${n / q.need * 100}%"></i></div><span>${bn(n)}/${bn(q.need)}</span>${took ? `<em>${tickI}পেয়েছ</em>` : ok ? `<button type="button" class="take" data-act="claim" data-i="${q.id}" aria-label="${q.text}, ${bn(q.coins)} কয়েন নাও">${coinI(22)}${bn(q.coins)} নাও</button>` : `<em>${coinI(24)}${bn(q.coins)}</em>`}</div></div>`; };
    show(`<div class="page gold duties">${headOf('মিশন')}<div class="seg only">${G3.map(g => `<button type="button" data-act="duty" data-i="${g[0]}" aria-pressed="${g[0] === duty}">${g[1]}${ripe(g[0]) ? '<u class="dot"></u>' : ''}</button>`).join('')}</div><div class="cols">${G3.map(g => `<section class="${g[0] === duty ? '' : 'off'}"><div class="cap"><h2>${g[1]}</h2><span>${g[2]}</span></div>${all.filter(q => q.group === g[0]).map(row).join('')}</section>`).join('')}</div>${err ? `<p class="err" role="alert">${err}</p>` : ''}<p class="mini">আজকের মিশন রাত ১২টায় বদলায়, বাকিগুলো সোমবার।${server ? '' : ' দলের মিশন বন্ধুদের সাথে খেললে এগোয়।'}</p></div>`);
  }
  const NOT = { poor: 'কয়েন কম পড়েছে।', early: 'এই মিশন এখনো পূরণ হয়নি, বা দিন বদলে গেছে।' }, whyNot = e => e.code === 401 ? 'অ্যাকাউন্ট থেকে বের হয়ে গেছ। হোম থেকে আবার Google দিয়ে ঢোকো।' : NOT[e.message] || 'হলো না। নেট দেখে আবার চেষ্টা করো।';
  const claim = (id, b) => { b.disabled = true; Account.claim(id).then(() => { Sound.play({ type: 'catch', kind: 'gold' }); if (mode === 'tasks') tasks(); }, e => { if (mode === 'tasks') tasks(e.message === 'poor' ? NOT.early : whyNot(e)); }); };
  // ---- দোকান ---- ছবিতে চাপলে পরে দেখা যায়, কিনলে তবেই থাকে
  function shop(err) {
    if (mode !== 'shop') quiet(); mode = 'shop'; const w = { ...D.wear, ...trial }, art = i => i.kind === 'net' ? [Art.basket(0, -8, .95, i.id === (w.net || '') ? ['white', 'white', 'gold'] : [], i.o), '-50 -26 100 66'] : i.kind === 'dress' ? [Art.person(0, 0, 1, Goods.look(D.who, { dress: i.id }), { look: 'fwd', basket: false }), '-62 -184 124 126'] : i.kind === 'hen' ? [Art.hen(6, 0, 1, 'white', { skin: i.id }), '-72 -138 144 142'] : [Art.roof(-70, 70, -30, 34, 14, 'day', 7, false, i.id), '-80 -42 160 92'];
    const card = i => { const own = Goods.has(D.own, i), on = (D.wear[i.kind] || '') === i.id, see = (w[i.kind] || '') === i.id, few = i.price - D.coins; return `<div class="panel ware ${see ? 'see' : ''}"><button type="button" class="peep" data-act="try" data-i="${i.id}" aria-pressed="${see}" aria-label="${i.name}, কেমন লাগে দেখি">${`<svg aria-hidden="true" viewBox="${art(i)[1]}">${art(i)[0]}</svg>`}<b>${i.name}</b></button>${on ? `<em>${tickI}${{ net: 'হাতে আছে', dress: 'পরা আছে' }[i.kind] || 'এখন এটাই'}</em>` : own ? `<button type="button" class="take plain" data-act="wear" data-i="${i.id}" aria-label="${i.name}, এটা নিই">${{ net: 'হাতে নিই', dress: 'পরি' }[i.kind] || 'লাগাই'}</button>` : `<button type="button" class="take ${few > 0 ? 'poor' : ''}" data-act="buy" data-i="${i.id}" aria-label="${i.name} কিনি, ${bn(i.price)} কয়েন">${coinI(22)}${bn(i.price)}</button>`}</div>`; };
    const tall = G.wide, view = !tall ? Art.scene({ w: 500, h: 350, ridge: 62, eave: 158, ground: 292, inset: 34, n: 15, roof: w.yard }, Art.hen(122, 122, .78, 'russet', { skin: w.hen }) + Art.hen(388, 122, .78, 'white', { skin: w.hen, flip: 1 }) + Art.egg(180, 140, .9, 'white', 30) + Art.person(250, 338, 1.4, Goods.look(D.who, w), { look: 'fwd', eggs: ['white', 'white', 'gold'] })) : Art.scene({ w: 500, h: 620, ridge: 96, eave: 250, ground: 520, inset: 34, n: 15, roof: w.yard }, Art.hen(150, 172, .8, 'russet', { skin: w.hen }) + Art.hen(352, 186, .8, 'white', { skin: w.hen, flip: 1 }) + Art.egg(262, 214, 1, 'white', 30) + Art.person(250, 590, 1.75, Goods.look(D.who, w), { look: 'fwd', eggs: ['white', 'white', 'gold'] }));
    show(`<div class="page wares">${headOf('দোকান')}<div class="store"><div class="view"><svg aria-hidden="true" viewBox="0 0 500 ${tall ? 620 : 350}" preserveAspectRatio="xMidYMax slice">${view}</svg></div><div class="shelf"><div class="seg">${Goods.KINDS.map(k => `<button type="button" data-act="shelf" data-i="${k[0]}" aria-pressed="${k[0] === shelf}">${k[1]}</button>`).join('')}</div><div class="goods">${Goods.ITEMS.filter(i => i.kind === shelf).map(card).join('')}</div><p class="mini ${err ? 'err' : ''}" role="status">${err || 'ছবিতে চাপলে কেমন লাগে দেখা যায়। সব কিছু খেলে পাওয়া কয়েনে, আসল টাকা লাগে না।'}</p></div></div></div>`);
  }
  function deal(a, id, b) {
    const i = Goods.ITEMS.find(i => i.kind === shelf && i.id === id); if (a === 'buy' && D.coins < i.price) { trial = { ...trial, [shelf]: id }; return shop(`আর ${bn(i.price - D.coins)} কয়েন লাগবে। লেভেল জিতে বা মিশন পূরণ করে জমাও।`); }
    b.disabled = true; const kind = shelf; (a === 'buy' ? Account.buy(i) : Account.wear(kind, id)).then(() => { delete trial[kind]; if (a === 'buy') Sound.play({ type: 'catch', kind: 'gold' }); if (mode === 'shop') shop(); }, e => { if (mode === 'shop') shop(whyNot(e)); });
  }
  function who() {
    if (Account.me) { if (unnamed()) D.name = Account.hint; mode = 'who'; show(`<div class="box"><h1>তুমি কে?</h1>${youPanel(`<p class="mini">সেরা তালিকায় এই নামটাই সবাই দেখবে। চাইলে বদলে নাও।</p>`)}<div class="acts">${act('done', 'এটাই আমি', 'pink')}</div><button type="button" class="link out" data-act="logout">অ্যাকাউন্ট থেকে বের হই</button><p id="oops" class="goal" role="alert" hidden></p></div>`, 'shade'); return; }
    mode = 'who'; show(`<div class="box"><h1>তুমি কে?</h1><div class="panel"><div class="pick">${PEOPLE.map(p => `<button type="button" data-act="pick" data-i="${p[0]}" aria-pressed="${p[0] === D.who}">${face(looks(p[0]), 54)}${p[1]}</button>`).join('')}</div></div><div class="acts">${act('home', 'এটাই আমি', 'pink')}${Account.on ? act('login', 'Google দিয়ে ঢুকি') : ''}</div></div>`, 'shade');
  }
  function how() {
    mode = 'how'; const row = (i, b, t) => `<div>${i}<span><b>${b}</b>${t}</span></div>`;
    show(`<div class="box wide"><h1>কীভাবে খেলে</h1><div class="panel how">${row(pic(62, Art.person(0, 0, 1, mine(), { eggs: ['white', 'white'] }), '-60 -180 120 190'), touch ? 'আঙুল টেনে দৌড়াও' : 'মাউস নাড়াও, বা ← →', touch ? 'পর্দার যেকোনো জায়গায় আঙুল রাখো' : 'Shift চাপলে জোরে দৌড়, Esc চাপলে থামে')}${row(pic(56, Art.egg(-20, 0, 1) + Art.egg(20, 0, 1, 'gold'), '-46 -26 92 48'), 'পড়ার আগে ধরো', 'সোনালি ৫টার সমান, সবুজ পচা ডিম ধরো না')}${row(pic(56, Art.crate(0, 0, 1, 6), '-60 -90 120 100'), '১০টা হলে খাঁচায় রাখো', touch ? 'বামের খাঁচার কাছে গেলেই জমা হয়' : 'বামের খাঁচার কাছে যাও, বা Space চাপো')}${row(pic(50, Art.crow(0, 0), '-76 -66 152 110'), 'কাক-বিড়ালকে হুশ!', touch ? 'হলুদ বোতাম চাপো, বা কাকের গায়ে টোকা দাও' : 'H চাপো, বা কাকের গায়ে ক্লিক করো')}</div><div class="acts">${act('home', 'বুঝেছি, চলো', 'pink')}</div></div>`, 'shade');
  }

  ui.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; Sound.wake(); const a = b.dataset.act, i = b.dataset.i;
    if (a === 'home') home(); else if (a === 'map') map(); else if (a === 'places') places(); else if (a === 'place') map(inLand(+i)); else if (a === 'lv') map(+i); else if (a === 'play') play(+i); else if (a === 'who') who(); else if (a === 'how') how();
    else if (a === 'friends') { Net.cancel(); friends(); } else if (a === 'size') { size = +i; friends(); } else if (a === 'mine') { D.who = i; save(); if (mode === 'invite') invite(code); else if (mode === 'who') { Render.look(list[cur].tone, mine(), D.wear); who(); } else friends(); }
    else if (a === 'make') knock(() => { meOut(); return Net.create({ max: size, ...meNow() }); }); else if (a === 'enter') { if ($('code')) code = en($('code').value); if (code.length !== 4) friends('৪টা অঙ্ক লেখো।'); else knock(() => { meOut(); return Net.join(code, meNow()); }); }
    else if (a === 'hisab') location.href = 'hisab.html'; else if (a === 'login') login(); else if (a === 'board') board(); else if (a === 'see') { B[b.dataset.k] = b.dataset.k === 'size' ? +i : i; board(); }
    else if (a === 'tasks') { duty = (Goods.ready(D.tasks, Date.now())[0] || { group: 'day' }).group; tasks(); } else if (a === 'duty') { duty = i; tasks(); } else if (a === 'claim') claim(i, b);
    else if (a === 'shop') { trial = {}; shop(); } else if (a === 'shelf') { shelf = i; shop(); } else if (a === 'try') { trial = { ...trial, [shelf]: i }; shop(); } else if (a === 'buy' || a === 'wear') deal(a, i, b);
    else if (a === 'done') { b.disabled = true; Account.rename(meNow()).then(() => { D.named = true; save(); home(); }, () => oops('নাম জমা হয়নি। নেট দেখে আবার চেষ্টা করো।', b)); }
    else if (a === 'logout') { b.disabled = true; Account.logout().then(home, () => oops('বের হওয়া গেল না। নেট দেখে আবার চেষ্টা করো।', b)); }
    else if (a === 'stop') { Net.cancel(); friends(); } else if (a === 'exit') { Net.leave(); friends(); } else if (a === 'exit2') { Net.leave(); home(); } else if (a === 'lobby') lobby(); else if (a === 'start') Net.send('start'); else if (a === 'share') share(); else if (a === 'retry') Net.retry();
    else if (a === 'resume') { mode = 'play'; ui.className = ''; ui.innerHTML = ''; }
    else if (a === 'pick') { D.who = i; save(); Render.look(list[cur].tone, mine(), D.wear); who(); }
    else if (a === 'sound') { D.sound = !D.sound; Sound.set(D.sound); save(); if (mode === 'pause') { mode = 'play'; pause(); } else home(); }
  });
  const oops = (t, b) => { if (b) b.disabled = false; const o = $('oops'); if (o) { o.textContent = t; o.hidden = false; snug(); } };
  ui.addEventListener('input', e => { if (e.target.id === 'nm') { D.name = [...e.target.value.trim()].slice(0, 12).join(''); save(); } });
  ui.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'code' || (e.target.id === 'nm' && mode === 'invite'))) ui.querySelector('[data-act=enter]').click(); });
  ui.addEventListener('change', e => { if (e.target.id === 'all') { D.all = e.target.checked; save(); if (mode === 'places') places(); else map(open(cur) ? cur : frontier()); } if (e.target.id === 'keep') { D.keep = e.target.checked; save(); } });
  hud.addEventListener('click', e => { if (e.target.closest('button')) pause(); });
  hushB.addEventListener('click', () => { if (mode === 'play') S.hush(); hushB.blur(); });
  tugB.addEventListener('click', () => { if (mode === 'play' && live) S.tug(); tugB.blur(); });

  // মাউস আর আঙুল
  const cv = $('view'), px = e => (e.clientX - stage.getBoundingClientRect().left) / stage.clientWidth * G.w, py = e => (e.clientY - stage.getBoundingClientRect().top) / stage.clientHeight * G.h;
  const aim = e => { if (mode === 'play') S.p.target = px(e); };
  cv.addEventListener('pointerdown', e => { Sound.wake(); touch = e.pointerType !== 'mouse'; if (mode !== 'play') return; for (const c of [S.crow, S.pigeon]) if (c && c.st !== 'flee' && Math.hypot(px(e) - c.x, py(e) - c.y) < 60 * G.es && S.hush()) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* দরকার নেই */ } aim(e); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) aim(e); });
  cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && S) S.p.target = null; });
  // কিবোর্ড
  const DIR = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
  const steer = () => { S.p.dir = Math.sign(Object.keys(keys).reduce((a, k) => a + (DIR[k] || 0), 0)); S.p.fast = !!(keys.ShiftLeft || keys.ShiftRight); };
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return; Sound.wake(); if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') { mode = 'play'; ui.className = ''; ui.innerHTML = ''; } return; }
    if (mode !== 'play') return; if (DIR[e.code] || e.code.startsWith('Shift')) { keys[e.code] = 1; if (DIR[e.code]) S.p.target = null; steer(); e.preventDefault(); }
    if (e.code === 'Space') { S.p.target = G.crate + 20; e.preventDefault(); } if (e.code === 'KeyH' || e.code === 'ArrowUp') { S.hush(); e.preventDefault(); } if (live && (e.code === 'KeyC' || e.code === 'ArrowDown')) { S.tug(); e.preventDefault(); }
  });
  addEventListener('keyup', e => { delete keys[e.code]; if (S && !demo) steer(); });
  addEventListener('blur', () => { for (const k in keys) delete keys[k]; if (S && !demo) steer(); if (!live) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !live) pause(); });

  function drawHud() {
    const left = Math.max(0, Math.ceil(S.level.time - Math.max(0, S.t))), k = [S.saved, left, S.broken, S.level.goal].join(); if (k === hudKey) return; hudKey = k;
    if (!hud.firstChild) hud.innerHTML = `<button type="button" class="round" aria-label="থামাও">${pauseI}</button><span class="pill">${eggI()}<span></span></span><span class="pill time"></span><span class="pill lives"></span>`;
    const c = hud.children; c[1].lastChild.textContent = bn(S.saved) + '/' + bn(S.level.goal); c[2].textContent = bn(Math.floor(left / 60)) + ':' + bn(String(left % 60).padStart(2, '0')); c[2].classList.toggle('low', left <= 10);
    if (live) { c[3].innerHTML = ic(24, 24, brokenI, '-17 -14 34 34') + `<span>${bn(S.broken)}/${bn(S.lives)}</span>`; c[3].setAttribute('aria-label', `${bn(S.broken)}টা ভেঙেছে, ${bn(S.lives)}টা ভাঙলে হার`); } else c[3].innerHTML = [0, 1, 2].map(i => ic(20, 24, i < 3 - S.broken ? Art.egg(0, 0) : brokenI, '-17 -20 34 40')).join(''); if (!live) c[3].setAttribute('aria-label', bn(3 - S.broken) + 'টা সুযোগ বাকি');
  }
  let last = performance.now(), endT = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (S) {
      if (demo) { Engine.bot(S, { err: G.half * .7 }); S.tick(dt); S.drain(); if (S.over) begin(0, true); }
      else if (live) {
        Net.frame(dt, G); for (const e of Net.events()) { Render.event(e); Sound.play(e); } drawHud(); const on = mode === 'play', h = !on || !S.canShoo(), g = !on || !S.canTug(); if (hushB.hidden !== h) hushB.hidden = h; if (tugB.hidden !== g) tugB.hidden = g;
        if (!g) { const c = S.call && !S.p.hold; if (tugB.classList.contains('beat') !== !!c) { tugB.classList.toggle('beat', !!c); tugB.textContent = c ? 'চাদর ধরো!' : 'চাদর'; } }
        const q = S.t < 0 ? Math.ceil(-S.t) : 0; if (q !== count) { if (q || count < 9) Sound.play({ type: q ? 'tick' : 'go' }); count = q; }
        if (mode === 'lost') { const l = $('left'), n = Math.max(0, Math.ceil(lostT -= dt)); if (l && l.textContent !== bn(n)) l.textContent = bn(n); }
        if (noteT > 0 && (noteT -= dt) <= 0) say(''); if (ended && (ended += dt) > 2.2) { ended = null; teamEnd(); }
      }
      else if (mode === 'play') {
        S.tick(dt); for (const e of S.drain()) { Render.event(e); Sound.play(e); } drawHud(); const h = !S.canShoo(); if (hushB.hidden !== h) hushB.hidden = h;
        if (noteT > 0 && (noteT -= dt) <= 0) say(''); if (S.over) { endT += dt; if (endT > .9) { endT = 0; result(); } }
      }
      if (mode === 'lost' && !live) { const l = $('left'), n = Math.max(0, Math.ceil(lostT -= dt)); if (l && l.textContent !== bn(n)) l.textContent = bn(n); }
      if (S) Render.draw(S, mode === 'pause' && !live ? 0 : dt, demo); if (live && count && count < 9) Render.big(bn(count));
    }
    requestAnimationFrame(frame);
  }
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { fit(); if (mode === 'map') map(cur); else if (mode === 'places') places(); else if (mode === 'lobby') lobby(); else if (mode === 'board') board(); else if (mode === 'tasks') tasks(); else if (mode === 'shop') shop(); else snug(); }, 120); });
  window.__game = { go: { home, places, map, pause, who, how, result, login, board, tasks, shop }, B,  get S() { return S; }, get mode() { return mode; }, play, D, Net };
  // নতুন সংস্করণ এলে যে পাতায় ছিল সেখানেই ফেরে
  const hot = window.claude?.hot, start = d => { fit(); home(); const g = en(new URLSearchParams(location.search).get('ghor') || ''); Net.ready().then(ok => { server = ok || !!window.LIVE_SERVER; if (server && mode === 'home') home(); if (ok && !window.LIVE_SERVER) Account.load().catch(() => {}).then(() => Seen.init(() => live ? 'team' : ['play', 'pause'].includes(mode) ? 'solo' : 'home')); }); Net.resume().then(() => {}, () => { if (g.length === 4 && (mode === 'home' || mode === 'knock')) invite(g); }); if (d && d.mode && ['map', 'play', 'pause', 'end'].includes(d.mode) && Number.isInteger(d.cur) && list[d.cur]) map(d.cur); requestAnimationFrame(frame); };
  hot?.snapshot?.(() => ({ mode, cur }));
  if (hot?.ready) hot.ready(start); else start(hot?.data);
}
