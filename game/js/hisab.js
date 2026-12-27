// মালিকের হিসাবের পাতা। সব সংখ্যা /api/stats থেকে আসে, আর সেটা শুধু মালিকের অ্যাকাউন্টে খোলে
{
  const page = document.getElementById('page'), when = document.getElementById('when'), bn = n => String(n).replace(/\d/g, c => '০১২৩৪৫৬৭৮৯'[c]), esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const SKY = ['সকাল', 'দুপুর', 'বৃষ্টি', 'কালবৈশাখী', 'রাত'], LAND = ['গ্রাম', 'হাট', 'ঘাট', 'পাহাড়', 'শহর'], pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const box = (cls, t, inner) => `<section class="${cls}"><h2>${t}</h2>${inner}</section>`, nums = a => `<div class="nums" style="--n:${a.length}">${a.map(([v, t]) => `<div><b>${bn(v)}</b><span>${t}</span></div>`).join('')}</div>`, none = t => `<p class="mute">${t}</p>`;
  const ago = s => s < 60 ? 'এখনই' : s < 3600 ? bn(Math.floor(s / 60)) + ' মিনিট' : s < 86400 ? bn(Math.floor(s / 3600)) + ' ঘণ্টা' : bn(Math.floor(s / 86400)) + ' দিন';
  const split = (a, x, b, y) => { const p = pct(x, x + y); return x + y ? `<div class="split"><div><span>${a} <b>${bn(p)}%</b></span><span>${b} <b>${bn(100 - p)}%</b></span></div><p>${p ? `<i style="flex:${p}"></i>` : '<i style="display:none"></i>'}${p < 100 ? `<i style="flex:${100 - p}"></i>` : ''}</p></div>` : `<div class="split"><div><span>${a} / ${b}</span><span>এখনো নেই</span></div></div>`; };
  function chart(days) {
    const most = Math.max(...days.map(d => d.n)), step = [4, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000].find(s => s >= most) || Math.ceil(most / 10000) * 10000, lab = i => i === 13 ? 'আজ' : bn(13 - i) + ' দিন আগে';
    return `<div class="chart"><div class="axis" aria-hidden="true">${[step, step / 2, 0].map((v, i) => `<span style="top:${i * 50}%">${bn(v)}</span>`).join('')}</div><div class="plot" role="group" aria-label="গত ১৪ দিনে আলাদা খেলোয়াড়">${days.map((d, i) => { const h = d.n / step * 100; return `<div class="bar ${i > 6 ? 'end' : ''}" tabindex="0" role="img" aria-label="${lab(i)}: ${bn(d.n)} জন"><i style="height:${h}%"></i>${i === 13 ? `<b style="bottom:calc(${h}% + 4px)">${bn(d.n)}</b>` : ''}<span style="bottom:min(calc(${h}% + 6px),118px)">${lab(i)}: ${bn(d.n)} জন</span></div>`; }).join('')}</div></div><div class="ends"><span>১৩ দিন আগে</span><span>আজ</span></div>`;
  }
  const did = e => e.kind === 'new' ? 'প্রথমবার এল' : e.kind === 'team' ? `${bn(e.size)} জনের দলে ${e.result === 'win' ? 'জিতল' : 'হারল'}` : `লেভেল ${bn(e.level + 1)} ${{ win: 'জিতল', lose: 'হারল', quit: 'ছেড়ে গেল' }[e.result]}`;
  function draw(s) {
    const P = s.people, H = s.how, F = s.back;
    page.innerHTML = box('now', 'এই মুহূর্তে', nums([[s.live.site, 'সাইটে আছে'], [s.live.playing, 'খেলছে'], [s.live.rooms, 'ঘর খোলা']]))
      + box('uniq', 'আলাদা খেলোয়াড়', nums([[P.today, 'আজ'], [P.week, '৭ দিনে'], [P.month, '৩০ দিনে'], [P.total, 'মোট']]))
      + box('days', 'রোজ কতজন এল', chart(s.days))
      + box('back', 'ফিরে আসছে?', F.fresh ? `<b class="big">${bn(pct(F.back, F.fresh))}%</b><p>গতকালের ${bn(F.fresh)} জন নতুনের ${bn(F.back)} জন আজ আবার এসেছে</p>` : none('গতকাল নতুন কেউ আসেনি'))
      + box('how', 'গত ৭ দিনে কীভাবে খেলে', split('একা', H.solo, 'দলে', H.team) + split('ফোন', H.phone, 'কম্পিউটার', H.pc) + split('অতিথি', H.guest, 'Google', H.google))
      + box('lv', 'কোন লেভেলে বেশি হারে', s.levels.length ? `<table><thead><tr><th scope="col">লেভেল</th><th scope="col" class="r">খেলেছে</th><th scope="col" class="r">হেরেছে</th><th scope="col" class="r">ছেড়ে গেছে</th></tr></thead><tbody>${s.levels.map(l => `<tr><th scope="row">${bn(l.level + 1)} (${LAND[Math.floor(l.level / 20)]}, ${SKY[Math.floor(l.level / 4) % 5]})</th><td class="r">${bn(l.n)}</td><td class="r">${bn(pct(l.lose, l.n))}%</td><td class="r">${bn(pct(l.quit, l.n))}%</td></tr>`).join('')}</tbody></table><p class="mute">গত ৩০ দিন</p>` : none('একটা লেভেল অন্তত ৫ বার খেলা হলে এখানে দেখাবে।'))
      + box('log', 'এইমাত্র', s.log.length ? `<table><thead><tr><th scope="col">কখন</th><th scope="col">কে</th><th scope="col">কী করল</th></tr></thead><tbody>${s.log.map(e => `<tr><td>${ago(e.ago)}</td><th scope="row">${e.name ? esc(e.name) : 'অতিথি ' + bn(e.n)}</th><td>${did(e)}${e.device === 'phone' ? ', ফোনে' : ''}</td></tr>`).join('')}</tbody></table>` : none('এখনো কিছু হয়নি'));
    when.textContent = P.since ? 'গোনা শুরু ' + bn(P.since.split('-').reverse().join('/')) : '';
  }
  const stop = (t, link) => { page.innerHTML = `<div class="msg"><p>${t}</p>${link ? `<a class="btn" href="./">${link}</a>` : ''}</div>`; when.textContent = ''; };
  let shut = false, had = false;
  async function load() {
    if (shut || document.hidden) return;
    try { const r = await fetch('/api/stats', { credentials: 'same-origin' }); if (r.status === 401 || r.status === 404) { shut = true; return stop('আগে গেমে গিয়ে Google দিয়ে ঢোকো।', 'গেমে যাই'); } if (r.status === 403) { shut = true; return stop('এই পাতা শুধু গেমের মালিকের জন্য।', 'গেমে ফিরি'); } if (!r.ok) throw 0; draw(await r.json()); had = true; }
    catch (e) { if (had) when.textContent = 'নতুন হিসাব আনা গেল না'; else stop('হিসাব আনা গেল না। একটু পরে নিজেই আবার চেষ্টা করবে।'); }
  }
  load(); setInterval(load, 30000); document.addEventListener('visibilitychange', load);
}
