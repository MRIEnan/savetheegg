// ছবি: সব চরিত্র আর দৃশ্য SVG কোডে আঁকা। প্রতিটা ফাংশন SVG লেখা ফেরত দেয়।
const Art = (() => {
const K = '#2a1230', PL = Places(K); // outline ink
let uid = 0; const id = p => p + (++uid);
const f = n => Math.round(n * 10) / 10;
const g = (x, y, s, inner, flip) => `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})">${inner}</g>`;

const HENS = {
  white: ['#fffaf0', '#e3cfae', '#f3e2c6'], russet: ['#e9853a', '#b4521c', '#cf6a28'], black: ['#4b4a66', '#2f2c47', '#3b3956'],
  gold: ['#ffc93a', '#d98e0b', '#efac1f'], speck: ['#d9c3a3', '#a3805a', '#bfa27b']
};
// feet at 0,0, faces right, about 110 wide 125 tall
function hen(x, y, s = 1, kind = 'white', o = {}) {
  const sk = Goods.part('hen', o.skin) || {}, [b, d, m] = sk.cols ? sk.cols[{ russet: 1, black: 1, speck: 2 }[kind] || 0] : HENS[kind], c = id('h');
  // দোকানের সাজ: গলায় গামছা, মাথায় ফুল বা মুকুট
  const wear = { gamcha: `<g stroke="${K}" stroke-width="2.6" stroke-linejoin="round"><path d="M12 -72L2 -48L14 -52L20 -44L25 -70Z" fill="#d81e63"/><path d="M13 -88C24 -78 36 -76 46 -80L46 -67C34 -62 20 -64 9 -75Z" fill="#ff5a8f"/><path d="M20 -81L16 -70M29 -78L27 -65M38 -78L38 -65" stroke="#fff"/></g>`, phool: `<g stroke="${K}" stroke-width="2.2">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="22" cy="-124" rx="5" ry="7" fill="#ff7fb0" transform="rotate(${a} 22 -116)"/>`).join('')}<circle cx="22" cy="-116" r="4.4" fill="#ffd23a"/></g>`, mukut: `<path d="M17 -113L13 -132L23 -124L31 -135L39 -124L49 -132L46 -113Z" fill="#ffc21a" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="31.5" cy="-119" r="3" fill="#e3202f"/>` }[sk.wear] || '';
  const body = 'M-42 -58C-46 -28 -20 -15 6 -15C36 -15 50 -36 46 -62C43 -80 46 -90 46 -101C45 -118 20 -119 17 -102C13 -84 4 -74 -14 -72C-28 -71 -40 -71 -42 -58Z';
  const leg = '#e79a1b';
  return g(x, y, s, `
<g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
${o.legs === false ? '' : `<path d="M-6 -20L-8 -2M12 -20L12 -2" stroke-width="8"/><path d="M-6 -20L-8 -2M12 -20L12 -2" stroke="${leg}" stroke-width="4"/>
<path d="M-17 1L-8 -4L3 1M3 1L12 -4L23 1" fill="none" stroke-width="7"/><path d="M-17 1L-8 -4L3 1M3 1L12 -4L23 1" fill="none" stroke="${leg}" stroke-width="3.4"/>`}
<path d="M-26 -46C-54 -58 -70 -84 -60 -102C-53 -98 -50 -94 -48 -88C-49 -100 -44 -110 -36 -114C-32 -104 -32 -98 -31 -90C-27 -98 -22 -101 -16 -101C-14 -88 -14 -76 -10 -66Z" fill="${d}"/>
<path d="M20 -110C15 -124 25 -128 29 -118C30 -132 41 -130 39 -118C45 -124 51 -117 45 -106Z" fill="#e3202f"/>
<path d="${body}" fill="${b}"/></g>
<clipPath id="${c}"><path d="${body}"/></clipPath>
<g clip-path="url(#${c})"><path d="M-50 -46C-28 -24 22 -20 38 -52C44 -64 40 -84 40 -92L64 -80L54 0L-50 0Z" fill="${m}"/>${kind === 'speck' ? '<g fill="#7a5a3a"><circle cx="-28" cy="-60" r="3"/><circle cx="24" cy="-66" r="3"/><circle cx="30" cy="-84" r="2.5"/><circle cx="20" cy="-30" r="3"/><circle cx="34" cy="-46" r="3"/></g>' : ''}</g>
<g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M-30 -58C-14 -68 12 -62 17 -46C10 -28 -14 -26 -28 -40Z" fill="${d}"/><path d="M-14 -48L4 -44M-12 -40L0 -37" fill="none" stroke-width="2.4"/>
<path d="M45 -106L60 -98L45 -92Z" fill="#ffb21a"/><path d="M42 -92C50 -92 51 -76 44 -76C38 -77 38 -88 42 -92Z" fill="#e3202f" stroke-width="2.4"/></g>
${o.shut ? `<path d="M30 -102L36 -99L41 -103" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>` : `<circle cx="35" cy="-102" r="5" fill="#fff"/><circle cx="36.5" cy="-102" r="3.4" fill="${K}"/><circle cx="37.6" cy="-103.4" r="1.1" fill="#fff"/>`}${wear}`, o.flip);
}

// centre 0,0, 26x34
const EGG = 'M0 -18C8 -18 14 -5 14 4C14 12 8 17 0 17C-8 17 -14 12 -14 4C-14 -5 -8 -18 0 -18Z';
function egg(x, y, s = 1, kind = 'white', rot = 0) {
  const col = { white: ['#fffdf7', '#e6d3bd'], gold: ['#ffd02e', '#e2920a'], bad: ['#a9b65a', '#75833a'], hatch: ['#ffe9d2', '#e8bd92'] }[kind];
  const c = id('e');
  let ex = '';
  if (kind === 'gold') ex = `<g fill="#fff6c2" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"><path d="M20 -20L23 -13L30 -10L23 -7L20 0L17 -7L10 -10L17 -13Z"/><path d="M-19 4L-17 9L-12 11L-17 13L-19 18L-21 13L-26 11L-21 9Z"/></g>`;
  if (kind === 'bad') ex = `<g fill="#58642a"><circle cx="-5" cy="-5" r="3"/><circle cx="5" cy="4" r="4"/><circle cx="-6" cy="8" r="2"/></g><path d="M-8 -24C-12 -29 -4 -31 -8 -37M4 -24C0 -29 8 -31 4 -38" fill="none" stroke="#75833a" stroke-width="3" stroke-linecap="round"/>`;
  if (kind === 'hatch') ex = `<path d="M-14 0L-8 -5L-3 1L3 -5L8 1L14 -3" fill="none" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s}) rotate(${rot})"><path d="${EGG}" fill="${col[0]}"/><clipPath id="${c}"><path d="${EGG}"/></clipPath><path clip-path="url(#${c})" d="M-16 6C-4 14 10 6 10 -14L20 -14L20 20L-16 20Z" fill="${col[1]}"/><ellipse cx="-5" cy="-7" rx="2.6" ry="4.4" fill="#fff" transform="rotate(20 -5 -7)"/><path d="${EGG}" fill="none" stroke="${K}" stroke-width="2.8"/>${ex}</g>`;
}
const chick = (x, y, s = 1, flip) => g(x, y, s, `<g stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M-5 -4L-6 1M5 -4L6 1" stroke="#c9660c" stroke-width="3.4"/><path d="M-19 -18C-19 -4 -8 -3 2 -3C14 -3 19 -11 17 -21C22 -38 -1 -44 -4 -26C-10 -22 -16 -26 -19 -18Z" fill="#ffd938"/><path d="M-9 -16C-3 -21 5 -17 4 -11C-1 -8 -7 -9 -9 -16Z" fill="#f2b012"/><path d="M17 -28L25 -25L17 -22Z" fill="#f07a13"/></g><circle cx="10" cy="-28" r="2.8" fill="${K}"/>`, flip);
const splat = (x, y, s = 1) => g(x, y, s, `<path d="M-34 0C-36 -8 -20 -10 -14 -12C-6 -18 10 -16 16 -11C28 -11 38 -4 32 2C22 10 -26 9 -34 0Z" fill="#fffdf7" stroke="${K}" stroke-width="2.8"/><ellipse cx="0" cy="-5" rx="12" ry="7" fill="#ffb515" stroke="${K}" stroke-width="2.4"/><ellipse cx="-4" cy="-8" rx="3" ry="1.6" fill="#fff"/><g fill="#fff3df" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"><path d="M-36 -8L-30 -22L-24 -16L-19 -23L-14 -10C-20 -2 -31 -2 -36 -8Z"/><path d="M20 -8L24 -19L30 -14L36 -20L39 -7C34 -1 25 -1 20 -8Z"/></g>`);

// rim centre 0,0
function basket(x, y, s = 1, eggs = [], o = {}) {
  const p = id('n'), c = id('b'), rim = o.rim || '#c4762b', bag = 'M-42 0C-38 34 -20 46 0 46C20 46 38 34 42 0Z';
  const spots = [[-24, 2], [-8, -3], [9, -2], [25, 2], [-15, -13], [2, -16], [18, -13]];
  return g(x, y, s, `<ellipse rx="42" ry="11" fill="#6b3a1c"/>${eggs.map((k, i) => egg(spots[i][0], spots[i][1] + 2, .8, k, i * 23 - 30)).join('')}
<defs><pattern id="${p}" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H11M0 0V11" stroke="${o.net || '#fff'}" stroke-width="3.4"/></pattern><clipPath id="${c}"><path d="${bag}"/></clipPath></defs>
<path d="${bag}" fill="${o.fill || '#2aa6a0'}" fill-opacity=".78"/><rect clip-path="url(#${c})" x="-44" y="-2" width="88" height="52" fill="url(#${p})"/><path d="${bag}" fill="none" stroke="${K}" stroke-width="3"/>
<path d="M-42 0A42 11 0 0 0 42 0" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M-42 0A42 11 0 0 0 42 0" fill="none" stroke="${rim}" stroke-width="5" stroke-linecap="round"/>`);
}

const PEOPLE = {
  bablu: { shirt: '#ffffff', sh2: '#d6dbe8', low: '#1f7fc4', chk: '#ffd23a', skin: '#b9713f', sk2: '#96552a', hair: 'boy', gam: '#e3202f' },
  tuni: { shirt: '#ffc21a', sh2: '#e09a0c', low: '#d81e63', chk: '#ffd9e6', skin: '#c07a48', sk2: '#9a5a30', hair: 'girl', gam: '#0b7a80' },
  nana: { shirt: '#eaf6f0', sh2: '#bcd8cb', low: '#2b8a4b', chk: '#e7f7b8', skin: '#a9663a', sk2: '#874b26', hair: 'nana', gam: '#e07a1a' },
  shapla: { shirt: '#e0457f', sh2: '#b42a60', low: '#0b7a80', chk: '#ffe28a', skin: '#a5613a', sk2: '#824826', hair: 'orna', gam: '#7ee0d2' },
  montu: { shirt: '#f0762a', sh2: '#c55512', low: '#5a3d9a', chk: '#e4d6ff', skin: '#8f5530', sk2: '#6f3e20', hair: 'curl', gam: '#ffffff' }
};
// feet at 0,0, about 175 tall
function person(x, y, s = 1, who = 'bablu', o = {}) {
  // who: 'bablu', বা দোকানের সাজসহ 'bablu|ঝুড়ি|জামা' (Goods.look)
  const [nm, nt, dr] = who.split('|'), wear = Goods.part('dress', dr) || {}, p = { ...PEOPLE[nm], ...wear }, c = id('p'), q = id('q'), S = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const low = 'M-25 -66L25 -66C30 -46 32 -26 31 -14C14 -7 -14 -7 -31 -14C-32 -26 -30 -46 -25 -66Z';
  const hairBack = p.hair === 'girl' ? `<g ${S} fill="#2b1720"><path d="M-22 -140C-38 -130 -38 -106 -32 -92L-24 -96C-26 -110 -22 -122 -16 -130Z"/><path d="M22 -140C38 -130 38 -106 32 -92L24 -96C26 -110 22 -122 16 -130Z"/></g><circle cx="-29" cy="-95" r="6" fill="#d81e63" ${S}/><circle cx="29" cy="-95" r="6" fill="#d81e63" ${S}/>`
    : p.hair === 'orna' ? `<path d="M-28 -140C-30 -172 30 -172 28 -140C30 -120 38 -100 34 -88L-34 -88C-38 -100 -30 -120 -28 -140Z" fill="${p.gam}" ${S}/>` : '';
  const hair = {
    boy: `<path d="M-25 -138C-29 -166 -8 -174 8 -168C24 -168 30 -152 25 -136C20 -146 14 -152 4 -152C-6 -148 -18 -150 -25 -138Z" fill="#2b1720" ${S}/>`,
    girl: `<path d="M-25 -136C-28 -166 28 -166 25 -136C18 -150 8 -154 0 -158C-8 -154 -18 -150 -25 -136Z" fill="#2b1720" ${S}/>`,
    orna: `<path d="M-23 -140C-18 -160 18 -160 23 -140C14 -150 6 -153 0 -154C-6 -153 -14 -150 -23 -140Z" fill="#2b1720" ${S}/>`,
    nana: `<path d="M-24 -147C-24 -172 24 -172 24 -147C10 -152 -10 -152 -24 -147Z" fill="#ffffff" ${S}/><path d="M-20 -157C-8 -161 8 -161 20 -157" fill="none" stroke="#2b8a4b" stroke-width="2.4"/>`,
    curl: `<g fill="#1d1016" ${S}><path d="M-26 -138C-34 -146 -28 -158 -20 -158C-20 -170 -4 -172 0 -166C6 -174 20 -168 20 -158C30 -158 34 -146 26 -138C20 -148 -20 -148 -26 -138Z"/></g>`
  }[p.hair];
  const beard = p.hair === 'nana' ? `<path d="M-23 -128C-22 -102 -8 -96 0 -96C8 -96 22 -102 23 -128C14 -118 8 -121 0 -120C-8 -121 -14 -118 -23 -128Z" fill="#fff" ${S}/><path d="M-7 -115C-3 -111 3 -111 7 -115" fill="none" ${S}/>` : '';
  const hat = { mathal: `<g ${S}><path d="M-41 -146C-28 -156 -14 -178 0 -180C14 -178 28 -156 41 -146C20 -138 -20 -138 -41 -146Z" fill="#e6b85c"/><path d="M-29 -152C-10 -146 10 -146 29 -152M-17 -164C-6 -160 6 -160 17 -164M0 -180L-14 -141M0 -180L14 -141" fill="none" stroke="#9a6a22" stroke-width="2"/></g>`,
    pagri: `<g ${S}><path d="M-28 -143C-33 -166 -14 -178 2 -177C22 -178 33 -162 28 -143C12 -152 -12 -152 -28 -143Z" fill="#e3202f"/><path d="M-27 -149C-12 -166 10 -172 27 -168M-29 -157C-16 -170 -2 -176 10 -177" fill="none" stroke="#ffd75e"/><path d="M0 -154L6 -162L0 -170L-6 -162Z" fill="#ffc21a"/></g>` }[wear.hat] || '';
  const armUp = o.cheer;
  const arms = armUp
    ? `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-21 -98L-42 -118L-46 -150M21 -98L42 -118L46 -150" stroke="${K}" stroke-width="17"/><path d="M-21 -98L-42 -118L-46 -150M21 -98L42 -118L46 -150" stroke="${p.skin}" stroke-width="11"/><path d="M-21 -98L-32 -108M21 -98L32 -108" stroke="${p.shirt}" stroke-width="12"/></g>`
    : `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-22 -97L-42 -84L-39 -72M22 -97L42 -84L39 -72" stroke="${K}" stroke-width="17"/><path d="M-22 -97L-42 -84L-39 -72M22 -97L42 -84L39 -72" stroke="${p.skin}" stroke-width="11"/><path d="M-22 -97L-34 -90M22 -97L34 -90" stroke="${p.shirt}" stroke-width="12"/></g>`;
  const bk = o.basket === false ? '' : armUp ? basket(0, -168, 0, []) : basket(0, -76, 1, o.eggs || [], Goods.part('net', nt) || {});
  return g(x, y, s, `<ellipse cx="0" cy="1" rx="40" ry="8" fill="${K}" fill-opacity=".28"/>
<g ${S}><path d="M-20 -14L-19 -2L-6 -2L-7 -14ZM20 -14L19 -2L6 -2L7 -14Z" fill="${p.skin}"/><path d="M-26 1C-26 -6 -6 -6 -5 1ZM26 1C26 -6 6 -6 5 1Z" fill="#7a3b1c"/></g>
<defs><pattern id="${q}" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 4H14M4 0V14" stroke="${p.chk}" stroke-width="2.6" stroke-opacity=".85"/></pattern><clipPath id="${c}"><path d="${low}"/></clipPath></defs>
${hairBack}<path d="${low}" fill="${p.low}"/><path d="${low}" fill="url(#${q})"/><path clip-path="url(#${c})" d="M6 -70L40 -70L40 0L14 0C16 -20 14 -44 6 -70Z" fill="${K}" fill-opacity=".2"/><path d="${low}" fill="none" ${S}/>
<path d="M-24 -62L-27 -98C-14 -108 14 -108 27 -98L24 -62Z" fill="${p.shirt}" ${S}/><path d="M12 -103L25 -97L23 -64L10 -64Z" fill="${p.sh2}"/>${wear.mark ? `<circle cx="-1" cy="-80" r="10" fill="${wear.mark}"/>` : ''}
<path d="M-8 -112H8V-101C4 -97 -4 -97 -8 -101Z" fill="${p.sk2}" ${S}/>
${p.hair === 'orna' ? '' : `<path d="M-19 -104C-10 -94 10 -94 19 -104L23 -98C12 -86 -12 -86 -23 -98Z" fill="${p.gam}" ${S}/>`}
<g ${S}><circle cx="-25" cy="-133" r="6" fill="${p.sk2}"/><circle cx="25" cy="-133" r="6" fill="${p.sk2}"/><path d="M-25 -138C-25 -166 25 -166 25 -138C25 -116 12 -108 0 -108C-12 -108 -25 -116 -25 -138Z" fill="${p.skin}"/></g>
<path d="M10 -160C28 -150 28 -114 4 -110C18 -120 20 -144 10 -160Z" fill="${p.sk2}" fill-opacity=".55"/>
${beard}<g fill="#fff" stroke="${K}" stroke-width="2"><ellipse cx="-9" cy="-135" rx="6" ry="7"/><ellipse cx="9" cy="-135" rx="6" ry="7"/></g><circle cx="${o.look === 'fwd' ? -8 : -7.5}" cy="${o.look === 'fwd' ? -134 : -138}" r="3.4" fill="${K}"/><circle cx="${o.look === 'fwd' ? 8 : 9.5}" cy="${o.look === 'fwd' ? -134 : -138}" r="3.4" fill="${K}"/>
${p.hair === 'nana' ? `<g fill="none" stroke="${K}" stroke-width="2.6"><circle cx="-10" cy="-135" r="9.5"/><circle cx="10" cy="-135" r="9.5"/></g>` : `<path d="M-9 -121C-5 -114 5 -114 9 -121Z" fill="#7a1525" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`}
${hair}${hat}${bk}${arms}`);
}

// Tin roof seen from the front: ridge at y1, eave at y2
const ROOF = { day: ['#a9c6dc', '#6f97b8', '#dcebf5'], noon: ['#c3d6e2', '#88a9c0', '#f4fbff'], rain: ['#7593a8', '#4c6a80', '#a5c3d6'], storm: ['#66788c', '#404f63', '#8fa3b6'], night: ['#4d6292', '#2f3f6b', '#7f97c9'] };
function roof(x0, x1, y1, y2, inset, tone = 'day', n = 13, nails = true, skin = '') {
  const own = Goods.part('yard', skin), C = own ? own.roof.map(q => q.map(c => PL.tint(c, tone))) : [ROOF[tone]], [, b, h] = C[0], W = x1 - x0, T = W - inset * 2; let s = '', edge = '', out = '';
  for (let i = 0; i < n; i++) {
    const [a, b, h] = C[i % C.length], bx = x0 + W * i / n, bw = W / n, tx = x0 + inset + T * i / n, tw = T / n;
    s += `<path d="M${f(tx)} ${y1}L${f(tx + tw * .5)} ${y1}L${f(bx + bw * .5)} ${y2}L${f(bx)} ${y2}Z" fill="${a}"/><path d="M${f(tx + tw * .5)} ${y1}L${f(tx + tw)} ${y1}L${f(bx + bw)} ${y2}L${f(bx + bw * .5)} ${y2}Z" fill="${b}"/><path d="M${f(tx + tw * .2)} ${y1}L${f(bx + bw * .2)} ${y2}" stroke="${h}" stroke-width="3"/>`;
    edge += `Q${f(bx + bw * .25)} ${y2 + 11} ${f(bx + bw * .5)} ${y2}Q${f(bx + bw * .75)} ${y2 - 9} ${f(bx + bw)} ${y2}`;
  }
  const mid = f(y1 + (y2 - y1) * .47), mi = inset * .53;
  out = `<path d="M${x0} ${y2}${edge}L${x1} ${y2 + 14}L${x0} ${y2 + 14}Z" fill="${K}" fill-opacity=".0"/>${s}`;
  // sheet overlap, nails, rust
  out += `<path d="M${f(x0 + mi)} ${mid}L${f(x1 - mi)} ${mid}" stroke="${K}" stroke-opacity=".45" stroke-width="3"/><path d="M${f(x0 + mi)} ${mid + 4}L${f(x1 - mi)} ${mid + 4}" stroke="${h}" stroke-width="2.4"/>`;
  const nail = (u, v) => { const yy = y1 + (y2 - y1) * v, ins = inset * (1 - v); return `<circle cx="${f(x0 + ins + (W - ins * 2) * u)}" cy="${f(yy)}" r="4.6" fill="#8a4a22" stroke="${K}" stroke-width="2"/><circle cx="${f(x0 + ins + (W - ins * 2) * u - 1.2)}" cy="${f(yy - 1.4)}" r="1.3" fill="#ffd9b0"/>`; };
  out += `<path d="M${f(x0 + W * .69)} ${y2 - 4}C${f(x0 + W * .7)} ${y2 - 34} ${f(x0 + W * .74)} ${y2 - 44} ${f(x0 + W * .77)} ${y2 - 26}C${f(x0 + W * .8)} ${y2 - 34} ${f(x0 + W * .83)} ${y2 - 16} ${f(x0 + W * .82)} ${y2 - 3}Z" fill="#b5602a" fill-opacity=".55"/>`;
  if (nails) out += Engine.nails(W > 600 || many).map(p => nail(...p)).join('');
  out += `<path d="M${x0} ${y2}${edge}" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M${x0} ${y2}L${x0 + inset} ${y1}M${x1} ${y2}L${x1 - inset} ${y1}" stroke="${K}" stroke-width="4"/>`;
  out += `<path d="M${x0 + inset - 8} ${y1 + 5}L${x1 - inset + 8} ${y1 + 5}" stroke="${K}" stroke-width="17" stroke-linecap="round"/><path d="M${x0 + inset - 8} ${y1 + 5}L${x1 - inset + 8} ${y1 + 5}" stroke="${b}" stroke-width="11" stroke-linecap="round"/><path d="M${x0 + inset - 6} ${y1 + 2}L${x1 - inset + 6} ${y1 + 2}" stroke="${h}" stroke-width="3" stroke-linecap="round"/>`;
  return out;
}
const TONE = {
  day: { sky: ['#6cc7ee', '#d7f3e2'], far: '#7cc596', mid: '#3f9e5c', near: '#21703f', leaf: '#57b84e', wall: ['#d58a3c', '#b3692a', '#eeb368'], gr: ['#d9a55e', '#b97f3c'], sun: '#fff1a8' },
  noon: { sky: ['#ffc65a', '#fff0b4'], far: '#b7c86a', mid: '#74a944', near: '#4a7c2e', leaf: '#95c043', wall: ['#e09a45', '#c17a30', '#f7c67c'], gr: ['#ecc07a', '#cc9650'], sun: '#ffffff' },
  rain: { sky: ['#6d8fa6', '#b9d2d6'], far: '#7ba79a', mid: '#3f7f6a', near: '#1f5a4a', leaf: '#3f9463', wall: ['#a9713a', '#875426', '#c48f55'], gr: ['#a27c52', '#7e5b38'] },
  storm: { sky: ['#3a3557', '#b0637a'], far: '#5d5a72', mid: '#39506a', near: '#20344a', leaf: '#2f6a5c', wall: ['#8a5a3a', '#6b4129', '#a87550'], gr: ['#7d6050', '#5c4438'] },
  night: { sky: ['#1b1f55', '#4a4f9c'], far: '#363f82', mid: '#25356b', near: '#162450', leaf: '#28577a', wall: ['#8a5638', '#633a2b', '#c98a4a'], gr: ['#4f4a78', '#38345e'] }
};
function banana(x, y, s, c, dark, flip) {
  const leaf = (a, l) => `<g transform="rotate(${a})"><path d="M0 0C-16 -${l * .4} -14 -${l * .8} 0 -${l}C14 -${l * .8} 16 -${l * .4} 0 0Z" fill="${c}" stroke="${K}" stroke-width="3"/><path d="M0 0V-${l * .92}" stroke="${dark}" stroke-width="3"/><path d="M2 -${l * .3}L12 -${l * .4}M2 -${l * .5}L12 -${l * .62}M-2 -${l * .4}L-12 -${l * .5}" stroke="${dark}" stroke-width="2.4"/></g>`;
  return g(x, y, s, `<path d="M-9 0L-6 -92H6L9 0Z" fill="#8fae4a" stroke="${K}" stroke-width="3"/><path d="M1 -90L4 0H9L6 -92Z" fill="${dark}" fill-opacity=".5"/><g transform="translate(0 -88)">${leaf(-78, 78)}${leaf(74, 84)}${leaf(-44, 96)}${leaf(40, 92)}${leaf(-6, 104)}</g>`, flip);
}
const palm = (x, y, s, c) => g(x, y, s, `<path d="M-5 0C-2 -60 2 -110 10 -150L18 -148C12 -108 8 -60 7 0Z" fill="${c}"/><g transform="translate(14 -150)" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"><path d="M0 0C-20 -22 -44 -18 -56 6M0 0C20 -22 44 -18 56 6M0 0C-10 -30 -30 -42 -48 -36M0 0C10 -30 30 -42 48 -36M0 0C-12 6 -26 22 -28 40M0 0C12 6 26 22 28 40"/></g>`);
const cloud = (x, y, s, c = '#fff', o = 1) => g(x, y, s, `<path d="M-50 10C-62 10 -62 -10 -46 -10C-44 -28 -18 -32 -10 -20C0 -38 30 -32 30 -14C48 -18 58 10 42 10Z" fill="${c}" fill-opacity="${o}"/>`);
function crate(x, y, s = 1, fill = 6) {
  return g(x, y, s, `<ellipse cx="0" cy="2" rx="50" ry="7" fill="${K}" fill-opacity=".28"/><path d="M-44 -46H44V-58H-44Z" fill="#5b2f17"/>${[...Array(fill)].map((_, i) => egg(-34 + (i % 5) * 17, -50 - Math.floor(i / 5) * 12, .72, i === 3 ? 'gold' : 'white', i * 31 % 40 - 20)).join('')}<g stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M-46 -48H46L42 0H-42Z" fill="#e2a24a"/><path d="M-45 -34H45M-44 -18H44" stroke-width="5"/><path d="M-46 -48L-34 -48L-32 0L-42 0ZM46 -48L34 -48L32 0L42 0Z" fill="#b8702a"/></g>`);
}
const crow = (x, y, s = 1, flip) => g(x, y, s, `<g stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M-10 -8C-34 -14 -46 -34 -50 -50C-32 -48 -10 -40 4 -20Z" fill="#54496f"/><path d="M-40 6L-64 2L-60 16L-38 14Z" fill="#322a49"/><path d="M-42 4C-24 -12 8 -18 24 -14C40 -22 52 -8 44 2C30 18 -24 22 -42 14Z" fill="#3d3458"/><path d="M4 -10C10 -34 28 -48 44 -52C42 -34 34 -16 18 -2Z" fill="#54496f"/><path d="M46 -8L66 0L45 4Z" fill="#8a8099"/></g><circle cx="37" cy="-6" r="4.4" fill="#fff"/><circle cx="38.5" cy="-6" r="2.4" fill="${K}"/>`, flip);
const cat = (x, y, s = 1, flip) => g(x, y, s, `<g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M-30 -14C-56 -18 -54 -46 -40 -50" fill="none" stroke-width="14"/><path d="M-30 -14C-56 -18 -54 -46 -40 -50" fill="none" stroke="#f08a2a" stroke-width="8"/><path d="M-34 0C-38 -34 -8 -40 10 -34C28 -30 30 -10 28 0Z" fill="#f08a2a"/><path d="M-2 -46L-1 -66L13 -56H27L41 -66L42 -44C46 -16 -6 -16 -2 -46Z" fill="#f8a044"/><path d="M-20 -34L-16 -22M-8 -37L-6 -24" fill="none" stroke="#a84e10" stroke-width="5"/><path d="M4 0C2 -10 18 -10 16 0Z" fill="#fff"/></g><g fill="${K}"><ellipse cx="11" cy="-41" rx="3" ry="4.4"/><ellipse cx="29" cy="-41" rx="3" ry="4.4"/><path d="M17 -34H23L20 -31Z"/></g><path d="M20 -31C18 -27 14 -27 12 -29M20 -31C22 -27 26 -27 28 -29" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>`, flip);
const lantern = (x, y, s = 1) => g(x, y, s, `<circle cx="0" cy="22" r="58" fill="#ffc94a" fill-opacity=".22"/><circle cx="0" cy="22" r="36" fill="#ffd566" fill-opacity=".34"/><g stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M-14 6C-20 -18 20 -18 14 6" fill="none"/><path d="M-10 4H10L8 -2H-8Z" fill="#c4372b"/><path d="M-11 4C-17 16 -15 30 -10 34H10C15 30 17 16 11 4Z" fill="#ffe9a0"/><path d="M-14 34H14L16 46H-16Z" fill="#c4372b"/></g><path d="M0 14C7 22 5 31 0 31C-5 31 -7 22 0 14Z" fill="#f0761a"/>`);
const coin = (x, y, s = 1) => g(x, y, s, `<circle r="12" fill="#ffc21a" stroke="${K}" stroke-width="2.8"/><circle r="7.4" fill="none" stroke="#b9780a" stroke-width="2"/><path d="M0 -4C2.4 -4 4 0 4 2C4 4 2.4 5 0 5C-2.4 5 -4 4 -4 2C-4 0 -2.4 -4 0 -4Z" fill="#fff6d0"/>`);

// Backdrop. o: w,h,tone,ridge,eave,ground,inset
let many = false; // সোজা ফোনে দলের মাঠে পেরেক বেশি
function scene(o, over = '') {
  many = !!o.many;
  const { w = 390, h = 844, tone = 'day', still = false, ridge = 196, eave = 392, ground = 664, inset = 30, n = 13, hut = true, place = '', part = '', roof: skin = '' } = o, t = place ? { ...TONE[tone], wall: PL.WALL[place].map(c => PL.tint(c, tone)) } : TONE[tone], pc = { w, h, ridge, eave, ground, K, palm, cloud, t }, a = id('s'), b = id('g'), sc = w / 390;
  let s = `<defs><linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient><linearGradient id="${b}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.gr[0]}"/><stop offset="1" stop-color="${t.gr[1]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${a})"/>`;
  if (t.sun) s += `<circle cx="${w * .8}" cy="${ridge - 92}" r="58" fill="${t.sun}" fill-opacity=".45"/><circle cx="${w * .8}" cy="${ridge - 92}" r="36" fill="${t.sun}"/>`;
  if (tone === 'night') { s += `<circle cx="${w * .8}" cy="${ridge - 92}" r="30" fill="#fff3c4"/><circle cx="${w * .8 - 12}" cy="${ridge - 98}" r="27" fill="#262b67"/>`; for (let i = 0; i < 26 * sc; i++) s += `<circle cx="${(i * 73) % w}" cy="${(i * 47) % (ridge)}" r="${i % 3 ? 1.4 : 2.4}" fill="#fff"/>`; }
  if (tone === 'day') s += cloud(w * .22, ridge - 92, 1) + cloud(w * .58, ridge - 128, .7);
  if (tone === 'rain' || tone === 'storm') { const c = tone === 'rain' ? ['#4f6d82', '#5f7f94'] : ['#2a2545', '#4a3c60']; for (let i = 0; i < 5 * sc; i++) s += cloud(i * 92, ridge - 118 + (i % 2) * 26, 1.7, c[i % 2]); }
  if (tone === 'storm') s += `<path transform="translate(${w > 600 ? w * .7 : w * .72} ${ridge})" d="M0 -100L-39 -40L-12 -42L-47 14L31 -58L0 -56L31 -100Z" fill="#ffe36b" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<path d="M0 ${ridge + 14}C${w * .15} ${ridge - 34} ${w * .3} ${ridge - 10} ${w * .45} ${ridge - 24}C${w * .65} ${ridge - 44} ${w * .8} ${ridge - 6} ${w} ${ridge - 26}V${ground}H0Z" fill="${t.far}"/>`;
  const fl = place && PL.floor(place, pc); // part: 'back' মানে ঘর ছাড়া, 'hut' মানে শুধু ঘর (নৌকা আলাদা দোলে)
  if (place) s += PL.tint(PL.bg(place, pc), tone) + (fl ? PL.tint(fl, tone) : `<rect y="${ground - 40}" width="${w}" height="${h - ground + 40}" fill="url(#${b})"/>`); else {
  s += palm(w * .06, ridge + 60, .86, t.mid) + palm(w * .93, ridge + 70, .74, t.mid);
  s += `<path d="M0 ${ridge + 60}C${w * .1} ${ridge + 20} ${w * .16} ${ridge + 60} ${w * .2} ${ridge + 90}H${w * .8}C${w * .86} ${ridge + 40} ${w * .94} ${ridge + 30} ${w} ${ridge + 56}V${ground}H0Z" fill="${t.mid}"/>`;
  s += `<rect y="${ground - 40}" width="${w}" height="${h - ground + 40}" fill="url(#${b})"/>`; }
  if (part === 'hut') s = '';
  const W0 = w; if (hut && part !== 'back') { const w = hut.w || W0, hc = { ...pc, w }, sway = place === 'ghat' && !part; s += `<g transform="translate(${hut.x || 0} 0)${sway ? ` rotate(-3 ${w / 2} ${ground})` : ''}">`;
    const wx = 26, ww = w - 52, m = Math.round(ww / 17); let wl = '';
    for (let i = 0; i < m; i++) { const x = wx + ww * i / m, bw = ww / m; wl += `<rect x="${f(x)}" y="${eave - 10}" width="${f(bw)}" height="${ground - eave + 10}" fill="${i % 2 ? t.wall[0] : t.wall[1]}"/><path d="M${f(x + bw * .3)} ${eave}V${ground}" stroke="${t.wall[2]}" stroke-width="2.6"/><path d="M${f(x)} ${f(eave + 70 + (i * 37) % 90)}h${f(bw)}M${f(x)} ${f(eave + 170 + (i * 29) % 80)}h${f(bw)}" stroke="${K}" stroke-opacity=".4" stroke-width="2.4"/>`; }
    s += `<rect x="${wx}" y="${eave}" width="${ww}" height="${ground - eave}" fill="${t.wall[0]}"/>${wl}`;
    const lit = tone === 'night', wn = (x) => `<rect x="${x}" y="${eave + 78}" width="70" height="66" fill="${lit ? '#ffcf5a' : '#5a2f1c'}" stroke="${K}" stroke-width="4"/><path d="M${x + 23} ${eave + 78}v66M${x + 47} ${eave + 78}v66" stroke="${K}" stroke-width="4"/><path d="M${x - 5} ${eave + 146}h80" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M${x - 4} ${eave + 145}h78" stroke="${t.wall[2]}" stroke-width="4" stroke-linecap="round"/>`;
    if (place) s += PL.tint(PL.wall(place, hc), tone); else {
    s += wn(62) + (w > 600 ? wn(w - 132) : '');
    const dx = w - 142 - (w > 600 ? w * .3 : 0); s += `<rect x="${dx}" y="${eave + 66}" width="82" height="${ground - eave - 66}" fill="#0b7a80" stroke="${K}" stroke-width="4"/><path d="M${dx + 41} ${eave + 66}V${ground}" stroke="${K}" stroke-width="3"/><rect x="${dx + 9}" y="${eave + 82}" width="24" height="${(ground - eave) * .28}" fill="#16a3a0" stroke="${K}" stroke-width="2.4"/><rect x="${dx + 49}" y="${eave + 82}" width="24" height="${(ground - eave) * .28}" fill="#16a3a0" stroke="${K}" stroke-width="2.4"/>`; }
    s += `<rect x="${wx}" y="${eave}" width="${ww}" height="40" fill="${K}" fill-opacity=".36"/><path d="M${wx} ${eave}V${ground}M${wx + ww} ${eave}V${ground}" stroke="${K}" stroke-width="4"/>`;
    if (place === 'pahar') { const y = eave + (ground - eave) * .52, k = Math.round(ww / 85); let q = `<rect x="${wx - 4}" y="${y}" width="${ww + 8}" height="${ground - y + 2}" fill="#2f7750"/><rect x="${wx - 4}" y="${y}" width="${ww + 8}" height="${ground - y + 2}" fill="${K}" fill-opacity=".34"/>`; for (let i = 0; i <= k; i++) q += `<path d="M${wx + ww * i / k} ${y}V${ground + 8}" stroke="${K}" stroke-width="17"/><path d="M${wx + ww * i / k} ${y}V${ground + 6}" stroke="#c9a05a" stroke-width="10"/>`; s += PL.tint(q + `<rect x="${wx - 18}" y="${y - 8}" width="${ww + 36}" height="17" rx="5" fill="#d9a55e" stroke="${K}" stroke-width="3.4"/>`, tone); }
    else if (place === 'ghat') s += PL.tint(PL.hull(hc), tone);
    else s += `<path d="M${wx - 14} ${ground}H${wx + ww + 14}L${wx + ww + 24} ${ground + 20}H${wx - 24}Z" fill="${t.gr[1]}" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/>`;
    if (place === 'pahar') { const u = w * .2, v = w * .8, mm = ridge + (eave - ridge) * .5; s += roof(-14, w + 14, mm, eave, inset, tone, n, true, skin) + PL.tint(`<rect x="${u + 14}" y="${mm - 34}" width="${v - u - 28}" height="42" fill="#a98040" stroke="${K}" stroke-width="4"/>`, tone) + roof(u, v, ridge - 10, mm - 16, inset * .6, tone, Math.round(n * .6), false, skin); }
    else s += roof(-14, w + 14, ridge, eave, inset, tone, n, true, skin); s += '</g>';
  }
  if (part === 'hut') return s;
  // ground texture
  for (let i = 0; i < 12 * sc; i++) s += `<ellipse cx="${(i * 97 + 30) % w}" cy="${ground + 44 + (i * 41) % Math.max(30, h - ground - 60)}" rx="${8 + i % 4 * 4}" ry="3" fill="${K}" fill-opacity=".1"/>`;
  s += over;
  if (!still && (tone === 'rain' || tone === 'storm')) { let r = ''; for (let i = 0; i < 46 * sc; i++) { const x = (i * 61) % (w + 40), y = (i * 113) % h; r += `M${x} ${y}l${tone === 'storm' ? -16 : -6} 26`; } s += `<path d="${r}" stroke="#e8f6ff" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round" fill="none"/>`; }
  return s;
}
const svg = (w, h, inner, style = '') => `<svg aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;${style}">${inner}</svg>`;
// rickshaw-paint trim: petals between two bands
function trim(w, h = 18) {
  const n = Math.round(w / 26), s = w / n, C = ['#ffc21a', '#ffffff', '#16a3a0']; let o = `<rect width="${w}" height="${h}" fill="#d81e63"/>`;
  for (let i = 0; i < n; i++) { const x = i * s + s / 2; o += `<path d="M${f(x - s / 2)} ${h}C${f(x - s / 2)} ${h * .1} ${f(x + s / 2)} ${h * .1} ${f(x + s / 2)} ${h}Z" fill="${C[i % 3]}" stroke="${K}" stroke-width="2"/><circle cx="${f(x)}" cy="${h * .74}" r="${h * .13}" fill="#d81e63"/>`; }
  return svg(w, h, o + `<path d="M0 1.5H${w}" stroke="${K}" stroke-width="3"/>`);
}
return { K, roof, hen, egg, chick, splat, basket, person, banana, crate, crow, cat, lantern, coin, scene, svg, trim, TONE, PL };
})();
