// মালিকের হিসাবের পাতা। সব সংখ্যা /api/stats থেকে আসে, আর সেটা শুধু মালিকের অ্যাকাউন্টে খোলে
{
  const page = document.getElementById('page'), when = document.getElementById('when'), bn = n => String(n), esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const SKY = ['Morning', 'Midday', 'Rain', 'Storm', 'Night'], LAND = ['Village', 'Market', 'River', 'Hill', 'City'], pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const box = (cls, t, inner) => `<section class="${cls}"><h2>${t}</h2>${inner}</section>`, nums = a => `<div class="nums" style="--n:${a.length}">${a.map(([v, t]) => `<div><b>${bn(v)}</b><span>${t}</span></div>`).join('')}</div>`, none = t => `<p class="mute">${t}</p>`;
  const ago = s => s < 60 ? 'now' : s < 3600 ? bn(Math.floor(s / 60)) + ' min' : s < 86400 ? bn(Math.floor(s / 3600)) + ' h' : bn(Math.floor(s / 86400)) + ' d';
  const split = (a, x, b, y) => { const p = pct(x, x + y); return x + y ? `<div class="split"><div><span>${a} <b>${bn(p)}%</b></span><span>${b} <b>${bn(100 - p)}%</b></span></div><p>${p ? `<i style="flex:${p}"></i>` : '<i style="display:none"></i>'}${p < 100 ? `<i style="flex:${100 - p}"></i>` : ''}</p></div>` : `<div class="split"><div><span>${a} / ${b}</span><span>None yet</span></div></div>`; };
  function chart(days) {
    const most = Math.max(...days.map(d => d.n)), step = [4, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(s => s >= most) || Math.ceil(most / 10000) * 10000, lab = i => i === 13 ? 'Today' : 13 - i === 1 ? 'Yesterday' : bn(13 - i) + ' days ago';
    return `<div class="chart"><div class="axis" aria-hidden="true">${[step, step / 2, 0].map((v, i) => `<span style="top:${i * 50}%">${bn(v)}</span>`).join('')}</div><div class="plot" role="group" aria-label="Unique players in the last 14 days">${days.map((d, i) => { const h = d.n / step * 100; return `<div class="bar ${i > 6 ? 'end' : ''}" tabindex="0" role="img" aria-label="${lab(i)}: ${bn(d.n)} player${d.n === 1 ? '' : 's'}"><i style="height:${h}%"></i>${i === 13 ? `<b style="bottom:calc(${h}% + 4px)">${bn(d.n)}</b>` : ''}<span style="bottom:min(calc(${h}% + 6px),118px)">${lab(i)}: ${bn(d.n)} player${d.n === 1 ? '' : 's'}</span></div>`; }).join('')}</div></div><div class="ends"><span>13 days ago</span><span>Today</span></div>`;
  }
  const did = e => e.kind === 'new' ? 'First visit' : e.kind === 'team' ? `${e.result === 'win' ? 'Won' : 'Lost'} in a team of ${bn(e.size)}` : `${{ win: 'Won', lose: 'Lost', quit: 'Left' }[e.result]} level ${bn(e.level + 1)}`;
  function draw(s) {
    const P = s.people, H = s.how, F = s.back;
    page.innerHTML = box('now', 'Right now', nums([[s.live.site, 'on the site'], [s.live.playing, 'playing'], [s.live.rooms, 'rooms open']]))
      + box('uniq', 'Unique players', nums([[P.today, 'today'], [P.week, '7 days'], [P.month, '30 days'], [P.total, 'all time']]))
      + box('days', 'Players per day', chart(s.days))
      + box('back', 'Coming back?', F.fresh ? `<b class="big">${bn(pct(F.back, F.fresh))}%</b><p>${bn(F.back)} of yesterday’s ${bn(F.fresh)} new players came back today</p>` : none('No new players yesterday'))
      + box('how', 'How people played, last 7 days', split('Solo', H.solo, 'Team', H.team) + split('Phone', H.phone, 'Computer', H.pc) + split('Guest', H.guest, 'Google', H.google))
      + box('lv', 'Hardest levels', s.levels.length ? `<table><thead><tr><th scope="col">Level</th><th scope="col" class="r">Played</th><th scope="col" class="r">Lost</th><th scope="col" class="r">Left</th></tr></thead><tbody>${s.levels.map(l => `<tr><th scope="row">${bn(l.level + 1)} (${LAND[Math.floor(l.level / 20)]}, ${SKY[Math.floor(l.level / 4) % 5]})</th><td class="r">${bn(l.n)}</td><td class="r">${bn(pct(l.lose, l.n))}%</td><td class="r">${bn(pct(l.quit, l.n))}%</td></tr>`).join('')}</tbody></table><p class="mute">Last 30 days</p>` : none('A level shows up here once it has been played 5 times.'))
      + box('log', 'Latest', s.log.length ? `<table><thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">What</th></tr></thead><tbody>${s.log.map(e => `<tr><td>${ago(e.ago)}</td><th scope="row">${e.name ? esc(e.name) : 'Guest ' + bn(e.n)}</th><td>${did(e)}${e.device === 'phone' ? ', on phone' : ''}</td></tr>`).join('')}</tbody></table>` : none('Nothing yet'));
    when.textContent = P.since ? 'Counting since ' + new Date(P.since + 'T00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
  }
  const stop = (t, link) => { page.innerHTML = `<div class="msg"><p>${t}</p>${link ? `<a class="btn" href="./">${link}</a>` : ''}</div>`; when.textContent = ''; };
  let shut = false, had = false;
  async function load() {
    if (shut || document.hidden) return;
    try { const r = await fetch('/api/stats', { credentials: 'same-origin' }); if (r.status === 401 || r.status === 404) { shut = true; return stop('Sign in with Google in the game first.', 'Go to the game'); } if (r.status === 403) { shut = true; return stop('This page is only for the game’s owner.', 'Back to the game'); } if (!r.ok) throw 0; draw(await r.json()); had = true; }
    catch (e) { if (had) when.textContent = 'Could not refresh the stats'; else stop('Could not load the stats. Trying again shortly.'); }
  }
  load(); setInterval(load, 30000); document.addEventListener('visibilitychange', load);
}
