// মালিকের পাতা। সব তথ্য /api/stats আর /api/admin/... থেকে আসে, সেগুলো শুধু মালিকের অ্যাকাউন্টে খোলে
{
  const $ = i => document.getElementById(i), page = $('page'), when = $('when'), dlg = $('dlg'), esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const SKY = ['Morning', 'Midday', 'Rain', 'Storm', 'Night'], LAND = ['Village', 'Market', 'River', 'Hill', 'City'], WHO = [['bablu', 'Bablu'], ['tuni', 'Tuni'], ['nana', 'Nana'], ['shapla', 'Shapla'], ['montu', 'Montu']], pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const num = n => n == null ? '–' : Number(n).toLocaleString('en-US'), people = n => `${num(n)} ${n === 1 ? 'player' : 'players'}`, whoIs = w => (WHO.find(p => p[0] === w) || ['', '–'])[1];
  const ago = s => s < 60 ? 'Now' : s < 3600 ? Math.floor(s / 60) + ' min' : s < 86400 ? Math.floor(s / 3600) + ' h' : Math.floor(s / 86400) + ' d', long = s => s < 5400 ? Math.round(s / 60) + ' min' : (s / 3600).toFixed(1) + ' h', clock = s => s == null ? '–' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Dhaka' }), stamp = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Dhaka' });
  const box = (cls, t, inner) => `<section class="${cls}"><h2>${t}</h2>${inner}</section>`, nums = a => `<div class="nums" style="--n:${a.length}">${a.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>`, none = t => `<p class="mute">${t}</p>`;
  // head: [[নাম, class]], rows: [[ঘর]] (ঘরগুলো আগেই নিরাপদ করা HTML)
  const table = (head, rows) => `<table><thead><tr>${head.map(([t, c]) => `<th scope="col" class="${c || ''}">${t}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => `<td class="${head[i][1] || ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const picks = (id, label, list, now) => `<select id="${id}" aria-label="${label}">${list.map(([v, t]) => `<option value="${v}" ${v === now ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  const WRONG = { gone: 'That is no longer there. Refresh and try again.', self: 'The owner’s account can’t be removed.', name: 'Write a name first.', coins: 'Coins must be a whole number that is not too large.', slow: 'Too many tries. Wait a minute.' }, why = e => WRONG[e.message] || 'That didn’t work. Check your internet and try again.';
  let tab = 'over', shut = false, had = false, turn = 0, F = { find: '', kind: 'all', sort: 'last' }, W = { kind: 'all', when: 'week' }, list = [], made = null, said = '';

  const stop = (t, link) => { shut = true; $('nav').hidden = true; if (dlg.open) dlg.close(); page.innerHTML = `<div class="msg"><p>${t}</p>${link ? `<a class="btn" href="./">${link}</a>` : ''}</div>`; when.textContent = ''; };
  async function call(path, body) {
    const r = await fetch('/api' + path, { credentials: 'same-origin', ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) }), j = await r.json().catch(() => ({}));
    if (r.status === 401 || (r.status === 404 && j.error === 'off')) { stop('Sign in with Google in the game first.', 'Go to the game'); throw new Error('shut'); }
    if (r.status === 403) { stop('This page is only for the game’s owner.', 'Back to the game'); throw new Error('shut'); }
    if (!r.ok) throw new Error(j.error || 'net'); return j;
  }

  // ---- এক নজরে ----
  function chart(days) {
    const most = Math.max(...days.map(d => d.n)), step = [4, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(s => s >= most) || Math.ceil(most / 10000) * 10000, lab = i => i === 13 ? 'Today' : 13 - i === 1 ? 'Yesterday' : 13 - i + ' days ago';
    return `<div class="chart"><div class="axis" aria-hidden="true">${[step, step / 2, 0].map((v, i) => `<span style="top:${i * 50}%">${v}</span>`).join('')}</div><div class="plot" role="group" aria-label="Unique players in the last 14 days">${days.map((d, i) => { const h = d.n / step * 100; return `<div class="bar ${i > 6 ? 'end' : ''}" tabindex="0" role="img" aria-label="${lab(i)}: ${people(d.n)}"><i style="height:${h}%"></i>${i === 13 ? `<b style="bottom:calc(${h}% + 4px)">${d.n}</b>` : ''}<span style="bottom:min(calc(${h}% + 6px),118px)">${lab(i)}: ${people(d.n)}</span></div>`; }).join('')}</div></div><div class="ends"><span>13 days ago</span><span>Today</span></div>`;
  }
  const split = (a, x, b, y) => { const p = pct(x, x + y); return x + y ? `<div class="split"><div><span>${a} <b>${p}%</b></span><span>${b} <b>${100 - p}%</b></span></div><p>${p ? `<i style="flex:${p}"></i>` : '<i style="display:none"></i>'}${p < 100 ? `<i style="flex:${100 - p}"></i>` : ''}</p></div>` : `<div class="split"><div><span>${a} / ${b}</span><span>None yet</span></div></div>`; };
  function over(s) {
    const P = s.people, H = s.how, T = s.steps, X = s.sum; when.textContent = P.since ? 'Counting since ' + new Date(P.since + 'T00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
    page.innerHTML = box('now c5', 'Right now', nums([[s.live.site, 'on the site'], [s.live.playing, 'playing'], [s.live.rooms, 'rooms open']])) + box('uniq c7', 'Unique players', nums([[num(P.today), 'today'], [num(P.week), '7 days'], [num(P.month), '30 days'], [num(P.total), 'all time']]))
      + box('c7', 'Players per day', chart(s.days))
      + box('c5', 'How new players join, last 7 days', T.opened ? `<ol class="steps">${[['Opened the game', T.opened], ['Wrote a name', T.named], ['Finished a game', T.played], ['Came back', T.back], ['Signed in', T.signed]].map(([t, n]) => `<li><span>${t}</span><i style="width:${n / T.opened * 100}%"></i><span><b>${num(n)}</b> (${pct(n, T.opened)}%)</span></li>`).join('')}</ol>` : none('No new players in the last 7 days'))
      + box('c4', 'How people played, last 7 days', split('Solo', H.solo, 'Team', H.team) + split('Phone', H.phone, 'Computer', H.pc) + split('Guest', H.guest, 'Google', H.google))
      + box('c4', 'Totals', nums([[num(X.eggs), 'eggs saved'], [num(X.games), 'games']]) + nums([[long(X.secs), 'time played'], [num(X.coins), 'coins held']]))
      + box('c4', 'Hardest levels', s.levels.length ? table([['Level'], ['Played', 'r'], ['Lost', 'r'], ['Left', 'r']], s.levels.map(l => [`${l.level + 1} (${LAND[Math.floor(l.level / 20)]}, ${SKY[Math.floor(l.level / 4) % 5]})`, l.n, pct(l.lose, l.n) + '%', pct(l.quit, l.n) + '%'])) + none('Last 30 days') : none('A level shows up here once it has been played 5 times.'));
  }

  // ---- খেলোয়াড় ----
  const how = p => `<span class="tag ${p.google ? 'g' : ''}">${p.google ? 'Google' : 'Guest'}</span>`, dev = p => p.device === 'phone' ? 'Phone' : p.device ? 'Computer' : '–';
  async function rows(more) {
    const my = ++turn, at = more ? Math.ceil(list.length / 50) : 0, r = await call('/admin/players?' + new URLSearchParams({ ...F, page: at })); if (my !== turn || tab !== 'players') return; list = more ? [...list, ...r.rows] : r.rows;
    if (r.total || !more) $('many').textContent = F.find || F.kind !== 'all' ? `Players found (${num(r.total)})` : `All players (${num(r.total)})`;
    $('plist').innerHTML = list.length ? `<table><thead><tr><th scope="col">Name</th><th scope="col">Sign-in</th><th scope="col" class="opt">Device</th><th scope="col" class="r">Level</th><th scope="col" class="r opt">Stars</th><th scope="col" class="r opt">Coins</th><th scope="col" class="r">Eggs</th><th scope="col" class="r opt">Games</th><th scope="col" class="r opt">First came</th><th scope="col" class="r">Last seen</th></tr></thead><tbody>${list.map(p => `<tr data-p="${p.id}"><th scope="row"><button type="button">${esc(p.name)}</button></th><td>${how(p)}</td><td class="opt">${dev(p)}</td><td class="r">${num(p.level)}</td><td class="r opt">${num(p.stars)}</td><td class="r opt">${num(p.coins)}</td><td class="r">${num(p.eggs)}</td><td class="r opt">${num(p.solo + p.team)}</td><td class="r opt">${day(p.first_at)}</td><td class="r">${ago(p.ago)}</td></tr>`).join('')}</tbody></table>${r.more ? '<button type="button" class="b more" data-more>Show more</button>' : ''}` : none(F.find ? 'No player matches.' : 'No players yet.');
  }
  function players() {
    page.innerHTML = `<section><div class="head2"><h2 id="many">All players</h2><button type="button" class="b t" data-go="add">Add player</button></div><div class="tools"><input id="find" type="search" maxlength="20" placeholder="Search a name" aria-label="Search a name" value="${esc(F.find)}">${picks('kind', 'Show', [['all', 'Everyone'], ['google', 'Signed in with Google'], ['guest', 'Guests']], F.kind)}${picks('sort', 'Sort by', [['last', 'Last seen'], ['eggs', 'Most eggs'], ['coins', 'Most coins'], ['level', 'Highest level']], F.sort)}</div><div id="plist">${none('Loading…')}</div><p class="mute">Tap a player to see everything and make changes.</p></section>`; return rows();
  }
  const show = html => { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
  function open(p) {
    show(`<div class="head2"><h2>${esc(p.name)} ${how(p)}</h2><button type="button" class="b" data-x>Close</button></div>${nums([[num(p.level), 'level'], [num(p.stars), 'stars'], [num(p.eggs), 'eggs'], [num(p.coins), 'coins']])}${table([['Detail'], ['', 'r']], [['Player number', p.id.slice(1)], ['Character', whoIs(p.who)], ['Solo games', `${num(p.solo)} (${num(p.wins)} won)`], ['Team games', num(p.team)], ['Time played', long(p.secs)], ...(p.google ? [['Shop items', num(p.items)]] : []), ['Device', dev(p)], ['First came', day(p.first_at)], ['Last seen', ago(p.ago)]])}
      ${p.google ? `<form id="editf" data-id="${p.id}"><div class="two"><label class="f">Name<input id="en" maxlength="12" autocomplete="off" value="${esc(p.name)}"></label><label class="f">Coins<input id="ec" type="number" min="0" max="1000000" value="${p.coins}"></label></div><div class="acts"><button class="b t">Save changes</button><button type="button" class="b" data-out="${p.id}">Sign out everywhere</button></div></form>` : none('A guest’s coins and stars live in their own browser, so they can’t be edited here.')}<p class="err" id="say" role="alert"></p><div class="acts">${p.google ? `<button type="button" class="b" data-zero="${p.id}">Reset progress</button>` : ''}<button type="button" class="b d" data-del="${p.id}">Remove player</button></div>`);
  }
  // মোছার আগে শব্দটা লিখে নিশ্চিত করতে হয়
  function ask(title, body, word, btn, keep, go) {
    show(`<h2>${title}</h2>${body}<form id="askf"><label class="f">Type ${word} to confirm<input id="cw" autocomplete="off" autocapitalize="characters"></label><p class="err" id="say" role="alert"></p><div class="acts"><button class="b d" id="yes" disabled>${btn}</button><button type="button" class="b" data-x>${keep}</button></div></form>`);
    $('cw').oninput = e => { $('yes').disabled = e.target.value.trim() !== word; }; $('cw').focus();
    $('askf').onsubmit = async e => { e.preventDefault(); const y = $('yes'); if (y.disabled) return; y.disabled = true; try { await go(); dlg.close(); await draw(); } catch (x) { if (!shut) { $('say').textContent = why(x); y.disabled = false; } } };
  }

  // ---- খেলা ----
  let plays = [];
  async function gameRows(more) {
    const my = ++turn, r = await call('/admin/games?' + new URLSearchParams({ ...W, page: more ? Math.ceil(plays.length / 50) : 0 })); if (my !== turn || tab !== 'games') return; plays = more ? [...plays, ...r.rows] : r.rows;
    $('glist').innerHTML = plays.length ? table([['When'], ['Who'], ['Game'], ['Result'], ['Eggs', 'r'], ['Broken', 'r opt'], ['Time', 'r opt']], plays.map(g => [ago(g.ago), `<b>${esc(g.who)}</b>`, g.size ? 'Team of ' + g.size : 'Level ' + (g.level + 1), g.result === 'win' ? 'Won' + (g.stars ? `, ${g.stars} star${g.stars === 1 ? '' : 's'}` : '') : g.result === 'quit' ? 'Left' : 'Lost', num(g.eggs), num(g.broken), clock(g.secs)])) + (r.more ? '<button type="button" class="b more" data-more>Show more</button>' : '') : none('No games in this time.');
  }
  const games = () => { page.innerHTML = box('', 'Every game', `<div class="tools">${picks('gk', 'Show', [['all', 'All games'], ['solo', 'Solo'], ['team', 'Team']], W.kind)}${picks('gw', 'When', [['week', 'Last 7 days'], ['today', 'Today'], ['all', 'All time']], W.when)}</div><div id="glist">${none('Loading…')}</div><p class="mute">Solo games are listed for 60 days.</p>`); return gameRows(); };

  // ---- নতুন খেলোয়াড় ----
  async function add() {
    const my = ++turn, r = await call('/admin/invites'); if (my !== turn || tab !== 'add') return; const ST = { waiting: ['w', 'Waiting', 'Until '], joined: ['g', 'Joined', ''], expired: ['', 'Expired', ''] };
    page.innerHTML = box('c5', 'Add a player', made ? `<p class="ok">${esc(made.name)} is ready. Send this link to them.</p><div class="link"><input id="lk" readonly aria-label="Invite link" value="${esc(made.link)}"><button type="button" class="b t" data-copy>Copy link</button></div><p class="mute">Copy it now, it won’t be shown again. It works once, for 7 days. They open it, sign in with Google, and start with the name, character and coins you chose.</p><div class="acts"><button type="button" class="b" data-again>Add another</button></div>`
      : `<form id="addf"><label class="f">Name<input id="an" maxlength="12" autocomplete="off" placeholder="Up to 12 letters"></label><div class="two"><label class="f">Character${picks('aw', 'Character', WHO, 'bablu')}</label><label class="f">Starting coins<input id="ac" type="number" min="0" max="10000" value="50"></label></div><p class="err" id="say" role="alert"></p><div class="acts"><button class="b t">Make invite link</button></div></form>`)
      + box('c7', 'Invited players', (said ? `<p class="err" role="alert">${said}</p>` : '') + (r.rows.length ? table([['Name'], ['Character', 'opt'], ['Coins', 'r'], ['Status'], ['', 'r']], r.rows.map(v => [`<b>${esc(v.name)}</b>`, whoIs(v.who), num(v.coins), `<span class="tag ${ST[v.st][0]}">${ST[v.st][1]}</span> <span class="opt">${ST[v.st][2]}${day(v.at)}</span>`, v.st === 'joined' ? '' : `<button type="button" class="b" data-cancel="${v.id}">${v.st === 'waiting' ? 'Cancel' : 'Clear'}</button>`])) : none('No invites yet.')))
      + box('', 'Players also join on their own', none('Anyone who opens the game writes a name and shows up under Players as a guest. When they sign in with Google, the same row becomes a Google player and keeps its coins and stars.')); said = '';
  }

  // ---- মোছা আর ফেরানো ----
  let R = null; const PART = [['v', 'Visits and stats', 'Guests, daily visitors, solo game list, hardest levels', people], ['b', 'Leaderboards', 'Solo and team results, all weeks', n => `${num(n)} ${n === 1 ? 'game' : 'games'}`], ['c', 'Coins, stars, levels, items and missions', 'Everyone starts again from level 1 with 0 coins, you too', people], ['a', 'Google accounts', 'Removes every signed-in player and invite. They can join again as new', people]];
  async function reset() {
    const my = ++turn, r = await call('/admin/reset'); if (my !== turn || tab !== 'reset') return; R = r;
    page.innerHTML = box('c7', 'Reset', `${said ? `<p class="ok" role="status">${said}</p>` : ''}<div class="pick">${PART.map(([k, t, d, n]) => `<label><input type="checkbox" value="${k}"><span><b>${t}</b><small>${d}</small></span><span>${n(r.size[k])}</span></label>`).join('')}</div><div class="acts"><button type="button" class="b" data-all>Choose everything</button><button type="button" class="b d" id="go" data-reset disabled>Reset…</button></div><p class="mute">Your own sign-in and owner access are never removed.</p>`)
      + box('c5', 'Undo', (r.copies.length ? table([['When'], ['What'], ['', 'r']], r.copies.map(c => [stamp(c.at), esc(c.what), c.done ? 'Restored' : `<button type="button" class="b" data-back="${c.id}">Restore</button>`])) : '') + none('A copy is saved before every reset or removal and kept for 7 days. Guests’ coins and stars are only in their browsers, so those can’t be brought back.'))
      + box('', 'Owner actions', r.log.length ? table([['When'], ['What']], r.log.map(l => [stamp(l.at), esc(l.what)])) : none('Nothing yet')); said = '';
  }

  const TABS = { over: async () => { const my = ++turn, s = await call('/stats'); if (my === turn && tab === 'over') over(s); }, players, games, add, reset };
  async function draw() {
    if (shut) return; const now = tab; document.querySelectorAll('#nav button').forEach(b => b.setAttribute('aria-current', b.dataset.go === tab ? 'page' : 'false'));
    try { await TABS[tab](); had = true; $('nav').hidden = false; } catch (e) { if (shut || tab !== now) return; page.innerHTML = `<div class="msg"><p>Could not load this. Check your internet.</p><button type="button" class="btn" data-go="${tab}">Try again</button></div>`; }
  }
  const act = async (b, fn) => { b.disabled = true; try { await fn(); } catch (e) { if (shut) return; b.disabled = false; const s = $('say'); if (s && dlg.open) s.textContent = why(e); else { said = why(e); await draw(); } } };

  document.addEventListener('click', e => {
    const q = s => e.target.closest(s), one = id => list.find(p => p.id === id); let x;
    if (x = q('[data-go]')) { made = null; tab = x.dataset.go; said = ''; page.innerHTML = '<p class="msg">Loading…</p>'; draw(); }
    else if (q('[data-x]')) dlg.close(); else if (x = q('[data-p]')) open(one(x.dataset.p));
    else if (x = q('[data-more]')) act(x, () => tab === 'games' ? gameRows(true) : rows(true));
    else if (x = q('[data-out]')) act(x, async () => { await call('/admin/signout', { id: x.dataset.out }); x.textContent = 'Signed out'; });
    else if (x = q('[data-zero]')) { const p = one(x.dataset.zero); ask(`Reset ${esc(p.name)}’s progress?`, '<p class="warn">Coins, stars, levels, items and missions go back to the start. The name and leaderboard results stay.</p>', 'RESET', 'Reset progress', 'Keep progress', () => call('/admin/zero', { id: p.id, word: 'RESET' })); }
    else if (x = q('[data-del]')) { const p = one(x.dataset.del); ask(`Remove ${esc(p.name)}?`, `<p class="warn">${p.google ? 'Their account and solo results go away. Team results stay for their teammates.' : 'Their visits and games go away.'} They can join again as a new player.</p>`, 'REMOVE', 'Remove player', 'Keep player', () => call('/admin/remove', { id: p.id, word: 'REMOVE' })); }
    else if (x = q('[data-cancel]')) act(x, async () => { await call('/admin/cancel', { id: +x.dataset.cancel }); await draw(); });
    else if (q('[data-again]')) { made = null; draw(); } else if (x = q('[data-copy]')) { const i = $('lk'); i.select(); navigator.clipboard.writeText(i.value).then(() => { x.textContent = 'Copied'; }, () => { x.textContent = 'Press Ctrl+C'; }); }
    else if (q('[data-all]')) { document.querySelectorAll('.pick input').forEach(i => { i.checked = true; }); $('go').disabled = false; }
    else if (q('[data-reset]')) { const parts = [...document.querySelectorAll('.pick input:checked')].map(i => i.value); ask('Reset now?', `<ul>${PART.filter(p => parts.includes(p[0])).map(p => `<li>${p[1]}</li>`).join('')}</ul>${R.playing ? `<p class="warn">${R.playing === 1 ? '1 person is' : R.playing + ' people are'} playing right now. A game in progress keeps going, and its result counts after the reset.</p>` : ''}`, 'RESET', 'Reset now', 'Keep everything', async () => { await call('/admin/reset', { parts, word: 'RESET' }); said = 'Done. A copy was saved, you can restore it for 7 days.'; }); }
    else if (x = q('[data-back]')) act(x, async () => { await call('/admin/restore', { id: +x.dataset.back }); said = 'Restored.'; await draw(); });
  });
  let typing = 0; const again = () => rows().catch(() => { if (!shut && tab === 'players') $('plist').innerHTML = none('Could not load players. Try again.'); });
  document.addEventListener('input', e => {
    const t = e.target; if (t.id === 'find') { F.find = t.value.trim(); clearTimeout(typing); typing = setTimeout(again, 300); } else if (t.id === 'kind' || t.id === 'sort') { F[t.id] = t.value; again(); }
    else if (t.id === 'gk' || t.id === 'gw') { W[t.id === 'gk' ? 'kind' : 'when'] = t.value; gameRows().catch(() => { if (!shut && tab === 'games') $('glist').innerHTML = none('Could not load games. Try again.'); }); } else if (t.closest('.pick')) $('go').disabled = !document.querySelector('.pick input:checked');
  });
  document.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector('.b.t'), fail = x => { if (!shut) { $('say').textContent = why(x); b.disabled = false; } }; if (!b || b.disabled) return;
    if (f.id === 'addf') { const o = { name: $('an').value.trim(), who: $('aw').value, coins: Number($('ac').value || 0) }; if (!o.name) return fail(new Error('name')); b.disabled = true; try { const r = await call('/admin/invite', o); made = { name: o.name, link: location.origin + '/?join=' + r.code }; await draw(); } catch (x) { fail(x); } }
    else if (f.id === 'editf') { const o = { id: f.dataset.id, name: $('en').value.trim(), coins: $('ec').value === '' ? null : Number($('ec').value) }; if (!o.name) return fail(new Error('name')); b.disabled = true; try { await call('/admin/player', o); dlg.close(); await rows(); } catch (x) { fail(x); } }
  });
  draw(); const tick = () => { if (tab !== 'over' || shut || document.hidden) return; if (had) TABS.over().catch(() => { if (!shut) when.textContent = 'Could not refresh the stats'; }); else draw(); }; setInterval(tick, 30000); document.addEventListener('visibilitychange', tick);
}
