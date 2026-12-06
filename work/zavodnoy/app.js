(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const mob = () => innerWidth <= 900;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- images ---------- */
function fillImages() {
  $$('img[data-u]').forEach(i => {
    if (i.src) return;
    const id = i.dataset.u;
    if (i.dataset.c) { const [x, y, z] = i.dataset.c.split(','); i.src = `https://images.unsplash.com/${id}?w=${mob() ? 500 : 760}&h=${mob() ? 500 : 760}&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${z}&q=72&auto=format`; return; }
    const w = Math.min(+i.dataset.w || 1200, mob() ? 1000 : 2200);
    i.src = `https://images.unsplash.com/${id}?w=${w}&q=72&auto=format&fit=crop`;
  });
}

/* ---------- strings ---------- */
const EN = {
  'n1': 'Movement', 'n2': 'Teardown', 'n3': 'Under the loupe', 'n4': 'Prices', 'n5': 'Find us', 'b-book': 'Book',
  'h-loc': 'Watch workshop at 98 Panfilov St, Almaty',
  'h-say': 'Watch stopped? We’ll wind it up.',
  'h-lead': 'We service mechanical watches, swap a battery in 10 minutes and test the timing in front of you. The test is free.',
  'b-check': 'Test my watch for free', 'b-price': 'Prices',
  'beat-t': 'Six beats a second',
  'beat-p': 'That’s how the balance of an ordinary mechanical watch beats. We put it on a timegrapher and within a minute see how many seconds it loses a day.',
  'tg-1': 'Rate', 'tg-2': 'Amplitude', 'tg-3': 'Beat error',
  'a1-t': 'Taken apart to the last screw', 'a1-p': 'A movement has about 130 parts. We wash each one ultrasonically, replace the worn ones and use five different oils, one for each kind of joint.',
  'a2-t': 'Rebuilt screw by screw', 'a2-p': 'We test the rate in six positions and check water resistance. In 7 days you get the watch back with a one-year warranty.',
  'l1': 'Crystal and bezel', 'l1s': 'scratches polished out', 'l2': 'Movement', 'l2s': '130 parts, each one washed', 'l3': 'Rotor', 'l3s': 'winds the watch as you move', 'l4': 'Case back', 'l4s': 'new gaskets, keeps water out',
  'lp-t': 'Under the loupe', 'lp-p': 'What we see when the case back comes off, and what we do about it.',
  'c1-t': 'Geneva stripes', 'c1-p': 'The factory pattern on the rotor. We clean it so it stays exactly as it was, with no polishing over it.',
  'c2-t': 'Rubies in the bearings', 'c2-p': 'The jewels don’t wear out, but they collect old oil. That oil is what makes a watch start losing time.',
  'c3-t': 'Wheels', 'c3-p': 'We check every tooth under a 10x loupe. One bent tooth costs you a minute a day.',
  'c4-t': 'Arman, watchmaker', 'c4-p': 'At the bench since 2004. Swiss, Japanese, and grandpa’s Soviet Poljot too.',
  'p-t': 'Price list', 'p-sub': 'We quote a service after the test, before we open the case. Nothing starts without your yes.',
  'p-h1': 'Work', 'p-h2': 'Time', 'p-h3': 'Price',
  'p1': 'Timegrapher test', 'p1t': '5 min', 'p1p': 'free',
  'p2': 'Battery replacement', 'p2t': '10 min', 'p2p': '3,000 ₸',
  'p3': 'Full movement service', 'p3t': '7 days', 'p3p': 'from 35,000 ₸',
  'p4': 'Rate adjustment', 'p4t': '1 day', 'p4p': '8,000 ₸',
  'p5': 'Sapphire crystal', 'p5t': '2 days', 'p5p': 'from 18,000 ₸',
  'p6': 'Case and bracelet polishing', 'p6t': '3 days', 'p6p': 'from 15,000 ₸',
  'p7': 'Leather strap', 'p7t': 'while you wait', 'p7p': 'from 9,000 ₸',
  'p-note': 'Pay for a service with Kaspi Red over 3 months at no extra cost. 12-month warranty on the work.',
  'b-check2': 'Book a test',
  'v-src': 'on 2GIS, 318 reviews',
  'v1': 'I brought in my father’s Poljot that hadn’t run since the nineties. A week later it ticks and loses eight seconds a day.', 'v1a': 'Yerlan, 1984 Poljot',
  'v2': 'They swapped the battery while I had a coffee across the street, and adjusted the bracelet for free.', 'v2a': 'Dinara, Tissot',
  'v3': 'They showed me on the screen that my watch was losing forty seconds a day. Without that graph I wouldn’t have believed it.', 'v3a': 'Maxim, Seiko 5',
  'b-t': 'Wind it up again', 'b-p': 'Bring your watch in or leave your number. We’ll call, ask about the model and give you a price before you come.',
  'f-a': 'Address', 'f-av': '98 Panfilov St, Almaty, entrance from the courtyard', 'f-h': 'Hours', 'f-hv': 'Mon–Sat 10:00–19:00, closed Sunday',
  'f-2gis': 'Open in 2GIS', 'f-ya': 'Yandex Maps',
  'bf-t': 'Book a test', 'bf-q': 'What’s wrong with it?', 'q1': 'Stopped', 'q2': 'Runs fast or slow', 'q3': 'Needs a battery', 'q4': 'Cracked crystal', 'q5': 'Want it polished',
  'bf-n': 'Name', 'bf-p': 'Phone', 'bf-m': 'Watch brand, if you remember', 'bf-a': 'I agree to my personal data being processed', 'bf-b': 'Book a test',
  'ft-a': 'Zavodnoy watch workshop. 98 Panfilov St, Almaty', 'ft-made': 'Created by <a href="https://token1267.github.io/en/">Tolybay</a>',
  'hud-c': 'Almaty', 'hud-r': 'Power reserve',
};
const EN_PH = { 'bf-m-ph': 'e.g. Seiko 5 or Vostok' };
const T = {
  ru: { mark: 'Заводной', title: 'Заводной — часовая мастерская в Алматы, Панфилова, 98', h: 'ч', rate: v => `+${v} с/сут`, err: '0,2 мс',
    open: c => `Сейчас открыто до ${c}`, closed: (d, t) => `Сейчас закрыто, откроемся ${d} в ${t}`, today: 'сегодня', tmr: 'завтра', mon: 'в понедельник',
    eN: 'Как к вам обращаться?', eP: 'Нужно 10 цифр после +7', eA: 'Поставьте галочку согласия',
    ok: (n, t) => `Записали, ${n}. Мастер перезвонит до ${t}, а проверка хода займёт 5 минут.`,
    okL: (n, d, t) => `Записали, ${n}. Сейчас мы закрыты, мастер перезвонит ${d} в ${t}.` },
  en: { mark: 'Zavodnoy', title: 'Zavodnoy — watch repair in Almaty, 98 Panfilov St', h: 'h', rate: v => `+${v} s/day`, err: '0.2 ms',
    open: c => `Open now until ${c}`, closed: (d, t) => `Closed now, opening ${d} at ${t}`, today: 'today', tmr: 'tomorrow', mon: 'on Monday',
    eN: 'What should we call you?', eP: 'Need 10 digits after +7', eA: 'Please tick the consent box',
    ok: (n, t) => `Booked, ${n}. A watchmaker will call before ${t}, and the test takes 5 minutes.`,
    okL: (n, d, t) => `Booked, ${n}. We’re closed right now, a watchmaker will call ${d} at ${t}.` },
};
let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ru';
const L = () => T[lang];
const RU = {}, RU_PH = {};
$$('[data-i]').forEach(el => { RU[el.dataset.i] = el.innerHTML; });
$$('[data-i-ph]').forEach(el => { RU_PH[el.dataset.iPh] = el.placeholder; });

/* ---------- Almaty time (UTC+5) ---------- */
function nowA() { const d = new Date(Date.now() + 5 * 36e5); return { wd: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes(), s: d.getUTCSeconds() }; }
const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const OPEN = 600, CLOSE = 1140;
const isOpen = (n = nowA()) => n.wd !== 0 && n.min >= OPEN && n.min < CLOSE;
function nextOpen(n = nowA()) { // -> [dayWord, minutes]
  if (n.wd !== 0 && n.min < OPEN) return [L().today, OPEN];
  const nw = (n.wd + 1) % 7; return [nw === 0 ? L().mon : L().tmr, OPEN];
}
function renderStatus() {
  const st = $('#st'), open = isOpen();
  st.textContent = open ? L().open(hm(CLOSE)) : L().closed(...nextOpen().map((v, i) => i ? hm(v) : v));
  st.classList.toggle('closed', !open);
}

/* ---------- live readout ---------- */
let wound = false;
function tickClock() {
  const n = nowA(), t = hm(n.min);
  $('#hudTime').textContent = t + ':' + String(n.s).padStart(2, '0');
  $('#mbTime').textContent = t;
}
function reserve() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const f = wound ? 0 : clamp(scrollY / max);
  const h = Math.round(42 - 38 * f);
  $('#hudRes').textContent = `${h} ${L().h}`;
  $('#hudBar').style.transform = `scaleX(${h / 42})`;
}

/* ---------- wordmark ---------- */
function setMark() {
  const m = $('.mark'), word = L().mark;
  m.setAttribute('aria-label', word);
  m.innerHTML = `<span aria-hidden="true">${[...word].map(c => `<span class="ch">${c}</span>`).join('')}</span>`;
}

/* ---------- timegrapher trace ---------- */
const tg = $('#tg'), tgc = tg.getContext('2d');
let tgOn = false, tgT = 9, rate = 4;
function tgSize() { const r = tg.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); tg.width = Math.round(r.width * dpr); tg.height = Math.round(r.height * dpr); }
function tgDraw(dt) {
  tgT += dt;
  const w = tg.width, h = tg.height, dpr = w / (tg.getBoundingClientRect().width || 1), c = tgc;
  c.clearRect(0, 0, w, h);
  c.strokeStyle = 'rgba(201,210,222,.12)'; c.lineWidth = 1;
  for (let y = h / 4; y < h; y += h / 4) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  const dx = 6 * dpr, n = Math.ceil(w / dx) + 1, f = tgT * 6, beats = Math.floor(f), frac = f - beats;
  for (let k = beats - n; k <= beats; k++) {
    const x = w - (beats - k + frac) * dx, j = Math.sin(k * 12.9898) * 43758.5453 % 1;
    const y = h / 2 + (k % 2 ? 1 : -1) * 3 * dpr - (x / w) * rate * 2.2 * dpr + j * 1.4 * dpr;
    c.fillStyle = k % 2 ? '#C3122F' : '#EEF1F5'; c.fillRect(x, y, 2.6 * dpr, 2.6 * dpr);
  }
}
setInterval(() => { if (!tgOn) return; rate = 3 + Math.round(Math.random() * 2); $('#tgRate').textContent = L().rate(rate); }, 2200);

/* ---------- scroll scenes ---------- */
const hero = $('#heart'), hPh = $('#hPh'), hMac = $('#hMac'), hShade = $('#hShade'), hCopy = $('#hCopy'), beat = $('#beat');
const apart = $('#apart'), stack = $('#stack'), discs = $$('.disc'), lis = $$('#lbls li'), a1 = $('.a1'), a2 = $('.a2'), n1 = $('.num .n1'), n2 = $('.num .n2'), stage = $('.stage');
const loupe = $('#loupe'), track = $('#track');
const price = $('#price'), pImg = $('.p-ph img'), top = $('.top');
let liW = [];
const prog = (el, extra = 0) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (el.offsetHeight - innerHeight + extra)); };

function heroScene() {
  const r = hero.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { tgOn = false; return; }
  const p = prog(hero), q = sm((p - .04) / .5), x = sm((p - .4) / .16), b = sm((p - .56) / .1);
  const m = mob();
  const tx = m ? 0 : -innerWidth * .25 * q, ty = m ? innerHeight * .2 * q : 0;
  hPh.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${1 + 2.8 * q})`;
  hShade.style.opacity = 1 - q;
  const c = clamp(1 - p / .14); hCopy.style.opacity = c; hCopy.style.transform = `translateY(${(1 - c) * -40}px)`; hCopy.style.visibility = c ? 'visible' : 'hidden';
  hMac.style.opacity = x; hMac.style.transform = `scale(${1.25 - .25 * x})`;
  beat.style.opacity = b; beat.style.visibility = b ? 'visible' : 'hidden'; beat.style.transform = `translateY(${(1 - b) * 30}px)`;
  tgOn = b > 0;
}
function apartScene() {
  const r = apart.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const p = prog(apart), e = sm((p - .05) / .3) - sm((p - .6) / .28), s = sm((p - .5) / .1);
  const dd = stack.offsetWidth, gapMax = (stage.clientHeight * .9 - dd * .53) / 2.55, gap = Math.max(18, Math.min(dd * (mob() ? .5 : .42), gapMax));
  stage.classList.toggle('tight', gap * .85 < 50);
  stack.style.transform = `rotateX(${58 - 4 * e}deg) rotateZ(${-22 + 16 * p}deg)`;
  discs.forEach((d, i) => { d.style.transform = `translateZ(${(1.5 - i) * (4 + gap * e)}px)`; });
  a1.style.opacity = 1 - s; a1.style.visibility = s < 1 ? 'visible' : 'hidden'; a1.style.transform = `translateY(${s * -24}px)`;
  a2.style.opacity = s; a2.style.visibility = s ? 'visible' : 'hidden'; a2.style.transform = `translateY(${(1 - s) * 24}px)`;
  n1.style.opacity = 1 - s; n2.style.opacity = s;
  const la = clamp((e - .55) / .3), m = mob(), sr = stage.getBoundingClientRect();
  lis.forEach((li, i) => {
    const a = clamp(la * 1.5 - i * .15);
    li.style.opacity = a;
    if (!a) return;
    const d = discs[i].getBoundingClientRect(), y = d.top + d.height / 2;
    if (m) {
      const lx = sr.right + 6, edge = d.right - d.width * .1;
      li.style.setProperty('--l', Math.max(8, lx - 8 - edge) + 'px');
      li.style.transform = `translate(${lx + (1 - a) * 10}px, ${y}px) translateY(-50%)`;
    } else {
      const rx = sr.left + 10, edge = d.left + d.width * .1;
      li.style.setProperty('--l', Math.max(8, edge - rx - 14) + 'px');
      li.style.transform = `translate(${rx - liW[i] - (1 - a) * 10}px, ${y}px) translateY(-50%)`;
    }
  });
}
function loupeSize() {
  if (mob()) { loupe.style.height = ''; track.style.transform = ''; return; }
  loupe.style.height = (track.scrollWidth - innerWidth + innerHeight) + 'px';
}
function loupeScene() {
  if (mob()) return;
  const r = loupe.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const p = prog(loupe);
  track.style.transform = `translate3d(${-(track.scrollWidth - innerWidth) * p}px,0,0)`;
}
function priceScene() {
  const r = price.getBoundingClientRect();
  if (r.bottom > 0 && r.top < innerHeight) { const p = clamp((innerHeight - r.top) / (innerHeight + r.height)); pImg.style.transform = `translateY(${-p * 13}%)`; }
  document.body.classList.toggle('light-under', r.top < innerHeight - 30 && r.bottom > innerHeight - 70);
}
function onScroll() {
  heroScene(); apartScene(); loupeScene(); priceScene(); reserve();
  top.classList.toggle('solid', hero.getBoundingClientRect().bottom < 80);
}
function measure() { liW = lis.map(li => li.offsetWidth); tgSize(); loupeSize(); onScroll(); }

/* ---------- phone mask + booking form ---------- */
function mask(v) {
  if (v === '+' || v === '+7') return v === '+7' ? '+7 (' : v;
  let d;
  if (v.startsWith('+7')) d = v.slice(2).replace(/\D/g, '');
  else { d = v.replace(/\D/g, ''); if ((d.length >= 11 && /^[78]/.test(d)) || d[0] === '8') d = d.slice(1); }
  d = d.slice(0, 10); if (!d) return '';
  let o = '+7 (' + d.slice(0, 3); if (d.length >= 3) o += ') ' + d.slice(3, 6); if (d.length >= 6) o += '-' + d.slice(6, 8); if (d.length >= 8) o += '-' + d.slice(8, 10); return o;
}
const bf = $('#bf');
bf.p.addEventListener('input', () => { bf.p.value = mask(bf.p.value); });
$('#probs').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; $$('#probs .chip').forEach(x => x.classList.toggle('on', x === c)); });
bf.addEventListener('submit', e => {
  e.preventDefault();
  const eN = bf.n.value.trim().length < 2, eP = bf.p.value.replace(/\D/g, '').length !== 11, eA = !bf.a.checked;
  bf.n.parentElement.classList.toggle('bad', eN); bf.p.parentElement.classList.toggle('bad', eP);
  $('#bfErr').textContent = eN ? L().eN : eP ? L().eP : eA ? L().eA : '';
  if (eN || eP || eA) return;
  const n = nowA(), name = bf.n.value.trim().split(' ')[0];
  const msg = isOpen(n) ? L().ok(name, hm(Math.min(n.min + 15, CLOSE))) : (([d, m]) => L().okL(name, d, hm(m + 10)))(nextOpen(n));
  const ok = $('#bfOk'); ok.textContent = msg; ok.hidden = false;
  bf.querySelector('button[type=submit]').hidden = true;
  wound = true; reserve();
});

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(el => { const v = lang === 'en' ? EN[el.dataset.i] : RU[el.dataset.i]; if (v != null) el.innerHTML = v; });
  $$('[data-i-ph]').forEach(el => { el.placeholder = lang === 'en' ? EN_PH[el.dataset.iPh] : RU_PH[el.dataset.iPh]; });
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  document.title = L().title;
  $('#vNum').textContent = lang === 'ru' ? '4,9' : '4.9';
  $('#tgRate').textContent = L().rate(rate); $('#tgErr').textContent = L().err;
  $('.logo span').textContent = L().mark;
  setMark(); renderStatus(); reserve();
  liW = lis.map(li => li.offsetWidth);
}
$$('.lang button').forEach(b => b.addEventListener('click', () => {
  if (lang === b.dataset.lang) return; lang = b.dataset.lang;
  const u = new URL(location.href); if (lang === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang'); history.replaceState(null, '', u);
  applyLang(); onScroll();
}));

/* ---------- boot ---------- */
applyLang(); fillImages();
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new Lenis({ lerp: .09 }); window.__lenis = lenis;
  lenis.on('scroll', onScroll);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: id === '#beat' ? 0 : -20 }); } }));
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', measure);
let last = performance.now();
function raf(t) {
  lenis && lenis.raf(t);
  const dt = clamp((t - last) / 1000, 0, .05); last = t;
  if (tgOn && !document.hidden) tgDraw(dt);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
measure(); tickClock(); setInterval(tickClock, 1000); setInterval(renderStatus, 60000);
document.fonts && document.fonts.ready.then(measure);
addEventListener('load', measure);

if (window.gsap && !reduce) {
  gsap.ticker.lagSmoothing(0);
  gsap.from('.mark .ch', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .045, delay: .1 });
  gsap.from('#hImg', { scale: 1.12, opacity: 0, duration: 1.6, ease: 'power2.out' });
  gsap.from(['.h-loc', '.h-say', '.h-lead', '.h-btns'], { y: 16, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08, delay: .55 });
}
})();
