const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const sm = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mob = matchMedia('(max-width: 900px)');
let lang = 'ru';

/* ---------- кадры стройки ---------- */
const N = 120, F0 = 14;               // кадр 14: чертёж уже на участке, отсюда начинается прокрутка
const FR = new Array(N);
let dirNow = '';
function loadSeq() {
  const d = mob.matches ? 'seq/m/' : 'seq/d/';
  if (d === dirNow) return;
  dirNow = d; FR.fill(undefined);
  const order = [], seen = new Set();
  const add = i => { if (i >= 0 && i < N && !seen.has(i)) { seen.add(i); order.push(i); } };
  for (let i = 0; i < F0; i++) add(i);
  for (const st of [16, 8, 4, 2, 1]) for (let i = F0 - 1; i < N; i += st) add(i);
  let k = 0, busy = 0;
  const next = () => {
    while (busy < 6 && k < order.length) {
      const i = order[k++], im = new Image(); busy++;
      im.decoding = 'async';
      im.onload = () => { if (dirNow === d) FR[i] = im; busy--; next(); draw(true); };
      im.onerror = () => { busy--; next(); };
      im.src = d + 'f_' + String(i + 1).padStart(3, '0') + '.webp';
    }
  };
  next();
}
function near(i) {
  for (let r = 0; r < N; r++) { if (FR[i - r]) return FR[i - r]; if (FR[i + r]) return FR[i + r]; }
  return null;
}

const cv = $('#house'), cx = cv.getContext('2d');
const stage = $('.stage'), build = $('.build'), grid = $('.grid');
let CW = 0, CH = 0, dpr = 1;
function size() {
  dpr = Math.min(2, devicePixelRatio || 1);
  CW = stage.clientWidth; CH = stage.clientHeight;
  cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
  loadSeq(); draw(true);
}
// где стоит квадрат кадра: дом в нём занимает середину
function box() {
  if (mob.matches) {
    const short = CH < 720;
    const s = Math.min(CW * 1.35, CH * (short ? .62 : .74));
    return { x: (CW - s) / 2, y: CH * (short ? .35 : .42) - s / 2, s };
  }
  const s = Math.min(CH * 1.2, CW * .72);
  return { x: CW * .67 - s / 2, y: CH * .5 - s / 2, s };
}

let P = 0, intro = reduce ? 1 : 0, lastF = -1;
function frameAt() { return Math.max(lerp(1, F0, intro), F0 + P * (N - F0)) - 1; }
function draw(force) {
  const f = clamp(frameAt(), 0, N - 1);
  if (!force && Math.abs(f - lastF) < .01) return;
  lastF = f;
  const i = Math.floor(f), t = f - i, b = box();
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.clearRect(0, 0, CW, CH);
  const a = FR[i] || near(i);
  if (!a) return;
  cx.globalAlpha = 1; cx.drawImage(a, b.x, b.y, b.s, b.s);
  const n = FR[i + 1];
  if (n && t > .02 && a === FR[i]) { cx.globalAlpha = t; cx.drawImage(n, b.x, b.y, b.s, b.s); cx.globalAlpha = 1; }
}

/* ---------- отметка высоты ---------- */
const mark = $('#mark'), lvlv = $('#lvlv');
function height(f) {
  let h = 3 * sm(seg(f, 14, 31));
  h += .3 * sm(seg(f, 36, 40));
  h += 3 * sm(seg(f, 48, 62));
  h += .3 * sm(seg(f, 59, 63));
  return h;
}
let lastH = -1;
function level() {
  const h = Math.round(height(frameAt() + 1) * 1000) / 1000;
  if (h === lastH) return; lastH = h;
  mark.style.setProperty('--k', (h / 6.6).toFixed(4));
  const s = h < .0005 ? '±0' + (lang === 'en' ? '.' : ',') + '000' : '+' + h.toFixed(3).replace('.', lang === 'en' ? '.' : ',');
  lvlv.textContent = s;
}

/* ---------- тексты этапов ---------- */
const beats = $$('.beat').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, v: -1 }));
function story() {
  for (const B of beats) {
    const i = B.a < 0 ? 1 : seg(P, B.a, B.a + .035), o = 1 - seg(P, B.b - .035, B.b);
    const v = Math.round(Math.min(i, o) * 1000) / 1000;
    if (v === B.v) continue; B.v = v;
    const y = i < 1 ? (1 - sm(i)) * 34 : -(1 - sm(o)) * 34;
    B.el.style.opacity = v;
    B.el.style.visibility = v > 0 ? 'visible' : 'hidden';
    B.el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
  }
  const dk = sm(seg(P, .785, .85));
  const mix = (a, b) => Math.round(lerp(a, b, dk));
  stage.style.backgroundColor = `rgb(${mix(236, 31)},${mix(238, 39)},${mix(236, 51)})`;
  grid.style.opacity = (1 - sm(seg(P, .5, .74))).toFixed(3);
  stage.classList.toggle('night', dk > .5);
}

/* ---------- шапка, отвес в логотипе, нижняя кнопка ---------- */
const hdr = $('.top'), bob = $('#bob');
let ang = 0, angV = 0, vel = 0;
function chromeUI() {
  const r = build.getBoundingClientRect();
  const past = r.bottom < 64;
  hdr.classList.toggle('solid', past);
  hdr.classList.toggle('night', !past && stage.classList.contains('night'));
  if (reduce) return;
  const target = clamp(-vel * 1.6, -28, 28);
  angV += ((target - ang) * .09 - angV * .16);
  ang += angV;
  if (Math.abs(ang) > .02 || Math.abs(angV) > .02) bob.setAttribute('transform', `rotate(${ang.toFixed(2)} 10 0)`);
}

function progress() {
  const r = build.getBoundingClientRect();
  P = clamp(-r.top / (build.offsetHeight - innerHeight));
}

/* ---------- цикл ---------- */
let lenis = null;
function tick(time) {
  if (lenis) { lenis.raf(time); vel = lenis.velocity || 0; }
  progress(); draw(false); level(); story(); chromeUI();
  requestAnimationFrame(tick);
}

function start() {
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: .11, smoothWheel: true }); window.__lenis = lenis;
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = $(a.getAttribute('href')); if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: a.getAttribute('href') === '#build' ? 0 : -40, duration: 1.4 });
    }));
  }
  size();
  addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(() => { size(); cases.forEach(c => c.redo && c.redo()); }, 150); });
  if (window.gsap && !reduce) {
    const st = { v: 0 };
    gsap.to(st, { v: 1, duration: 1.6, ease: 'power2.inOut', delay: .25, onUpdate: () => { intro = st.v; } });
    const b0 = $('.b0');
    gsap.from(b0.children, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: .09, delay: .1 });
  } else intro = 1;
  requestAnimationFrame(tick);
}

/* ---------- график ---------- */
new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } }), { threshold: .3 })
  .observe($('.gantt'));

/* ---------- чертёж и фото ---------- */
const cases = $$('.case').map(fig => {
  const cmp = $('.cmp', fig), bp = $('.bp', fig), ph = $('.ph', fig);
  const C = { fig, cmp, bp, ph, x: 100, prep: null, level: 0, played: false };
  const setX = (x, user) => {
    C.x = clamp(x, 0, 100);
    cmp.style.setProperty('--x', C.x + '%');
    cmp.setAttribute('aria-valuenow', Math.round(C.x));
    if (user && C.tw) { C.tw.kill(); C.tw = null; C.level = 1; paint(); }
  };
  const paint = () => { if (C.prep) Blueprint.paint(bp, C.prep, C.level); };
  C.redo = () => {
    if (!ph.complete || !ph.naturalWidth) return;
    const r = cmp.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    bp.width = Math.round(r.width * d); bp.height = Math.round(r.height * d);
    try { C.prep = Blueprint.prepare(ph, bp.width, bp.height, +fig.dataset.fx, +fig.dataset.fy); } catch (e) { C.prep = null; }
    paint();
  };
  ph.style.objectPosition = `${fig.dataset.fx * 100}% ${fig.dataset.fy * 100}%`;
  setX(100);
  const at = e => { const r = cmp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
  let drag = false;
  cmp.addEventListener('pointerdown', e => { drag = true; cmp.setPointerCapture(e.pointerId); setX(at(e), true); });
  cmp.addEventListener('pointermove', e => { if (drag) setX(at(e), true); });
  const up = () => { drag = false; };
  cmp.addEventListener('pointerup', up); cmp.addEventListener('pointercancel', up);
  cmp.addEventListener('keydown', e => {
    const m = { ArrowLeft: -5, ArrowRight: 5, ArrowDown: -5, ArrowUp: 5 }[e.key];
    if (m) { e.preventDefault(); setX(C.x + m, true); }
    else if (e.key === 'Home') { e.preventDefault(); setX(0, true); }
    else if (e.key === 'End') { e.preventDefault(); setX(100, true); }
  });
  C.load = () => {
    if (C.loading) return; C.loading = true;
    const w = fig.getBoundingClientRect().width * Math.min(2, devicePixelRatio || 1);
    const W = Math.min(2000, Math.ceil(w / 200) * 200);
    ph.onload = () => { C.redo(); C.play(); };
    ph.src = `https://images.unsplash.com/${fig.dataset.img}?w=${W}&q=72&auto=format`;
  };
  C.play = () => {
    if (C.played) return; C.played = true;
    if (!window.gsap || reduce) { C.level = 1; paint(); setX(50); return; }
    const s = { l: 0, x: 100 };
    C.tw = gsap.timeline({ onComplete: () => { C.tw = null; } })
      .to(s, { l: 1, duration: 1.3, ease: 'power1.inOut', onUpdate: () => { C.level = s.l; paint(); } })
      .to(s, { x: 50, duration: 1.1, ease: 'power3.inOut', onUpdate: () => setX(s.x) }, '-=.2');
  };
  return C;
});
const caseIO = new IntersectionObserver(es => es.forEach(e => {
  const C = cases.find(c => c.fig === e.target); if (!C) return;
  if (e.isIntersecting) { C.load(); if (e.intersectionRatio > .45 && C.prep) C.play(); }
}), { rootMargin: '400px 0px', threshold: [0, .45] });
cases.forEach(c => caseIO.observe(c.fig));
// запускать сборку чертежа только когда кадр реально на экране
const playIO = new IntersectionObserver(es => es.forEach(e => {
  const C = cases.find(c => c.fig === e.target);
  if (C && e.isIntersecting) { C.inView = true; if (C.prep) C.play(); }
}), { threshold: .45 });
cases.forEach(c => playIO.observe(c.fig));
cases.forEach(C => { const old = C.play; C.play = () => { if (C.inView) old(); }; });

/* ---------- заявка ---------- */
const form = $('#form'), err = $('#err');
function mask(v) {
  if (v === '+' || v === '+7') return v === '+7' ? '+7 (' : v;
  let d;
  if (v.startsWith('+7')) d = v.slice(2).replace(/\D/g, '');
  else { d = v.replace(/\D/g, ''); if ((d.length >= 11 && /^[78]/.test(d)) || d[0] === '8') d = d.slice(1); }
  d = d.slice(0, 10); if (!d) return '';
  let o = '+7 (' + d.slice(0, 3); if (d.length >= 3) o += ') ' + d.slice(3, 6); if (d.length >= 6) o += '-' + d.slice(6, 8); if (d.length >= 8) o += '-' + d.slice(8, 10); return o;
}
form.p.addEventListener('input', () => { form.p.value = mask(form.p.value); });
function almaty() {
  const n = new Date(Date.now() + (5 * 60 + new Date().getTimezoneOffset()) * 60000);
  return { h: n.getHours(), d: n.getDay() };
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const t = L();
  const name = form.n.value.trim(), digits = form.p.value.replace(/\D/g, '').slice(1), addr = form.a.value.trim();
  let bad = null;
  if (!name) bad = [form.n, t.eName];
  else if (digits.length !== 10) bad = [form.p, t.ePhone];
  else if (addr.length < 3) bad = [form.a, t.eAddr];
  else if (!form.c.checked) bad = [form.c, t.eAgree];
  if (bad) { err.textContent = bad[1]; bad[0].focus(); return; }
  err.textContent = '';
  const { h, d } = almaty();
  const work = d !== 0 && h >= 9 && h < 19;
  const when = work ? t.soon : (d === 6 && h >= 19) || d === 0 ? t.monday : t.tomorrow;
  $('#doneT').textContent = t.done(name);
  $('#doneS').textContent = t.doneS(when);
  $('#done').hidden = false;
  form.querySelector('button[type=submit]').hidden = true;
});

/* ---------- язык ---------- */
const T = {
  ru: {
    title: 'Отвес — проект и стройка частных домов в Алматы',
    eName: 'Напишите, как к вам обращаться', ePhone: 'Номер нужен полностью: 10 цифр после +7',
    eAddr: 'Напишите, где участок: посёлок, улица или ссылка 2ГИС', eAgree: 'Поставьте галочку согласия, без неё не можем позвонить',
    done: n => `Готово, ${n}. Участок у архитектора.`,
    doneS: w => `Он позвонит ${w} и договорится о выезде.`,
    soon: 'в течение часа', tomorrow: 'завтра после 9:00', monday: 'в понедельник после 9:00',
    cmp: 'Сравнить чертёж и фото', canvas: 'Дом собирается из чертежа: стены, перекрытие, второй этаж, окна, мебель, вечерний свет'
  },
  en: {
    title: 'Otves — private houses designed and built in Almaty',
    eName: 'Tell us your name', ePhone: 'We need the full number: 10 digits after +7',
    eAddr: 'Tell us where the plot is: village, street or a 2GIS link', eAgree: 'Tick the consent box so we can call you',
    done: n => `Done, ${n}. Your plot is with the architect.`,
    doneS: w => `They will call ${w} to arrange a site visit.`,
    soon: 'within an hour', tomorrow: 'tomorrow after 9:00', monday: 'on Monday after 9:00',
    cmp: 'Compare drawing and photo', canvas: 'The house assembles from a drawing: walls, slab, upper floor, windows, furniture, evening light'
  }
};
const L = () => T[lang];
const EN = {
  logo: 'otves', n1: 'How we build', n2: 'Projects', n3: 'Prices', pill: 'Send your plot',
  h1: 'See your house before it&nbsp;is&nbsp;built',
  h1p: 'We design and build private houses in Almaty and the region. Fourteen days after we visit your plot, you scroll through your house in 3D, just like on this page.',
  hint: 'Scroll and the house will assemble',
  b1: 'Ground floor with 3&nbsp;metre ceilings',
  b1p: 'D500 aerated block, 300 mm thick, with a cast concrete ring beam. The staircase is in the plan from day one, so nobody squeezes it in later.',
  b2: 'The upper floor cantilevers 1.5&nbsp;metres',
  b2p: 'Beams inside the floor slab carry the overhang. Underneath you get a terrace that stays dry when it rains.',
  b3: 'Floor-to-ceiling glass and larch cladding',
  b3p: 'Thermally broken aluminium FR and timber that needs no paint for ten years. In the model a material changes in a minute, long before the estimate.',
  b4: 'Furniture placed to size',
  b4p: 'We put a 2.4 m sofa, a kitchen island and the beds into the model and check every walkway. Nothing to redo on site.',
  b5: 'This is how it looks in the&nbsp;evening',
  b5p: 'Your house model is ready in 14 days. Sketch and 3D cost 390,000 ₸, and the sum counts towards the full design if you order it.',
  b5c: 'Send your plot',
  p1: 'A 180&nbsp;m² house in 50&nbsp;weeks',
  p2: 'This is the schedule we sign together with the contract. Every Friday you get a photo report in WhatsApp, and you pay stage by stage: the next one after you have accepted the last.',
  wk: 'weeks',
  g1: 'Site visit, survey, soil test', g1s: '1 day, free within 40 km of Almaty',
  g2: 'Sketch and 3D model', g2s: '14 days, two meetings with the architect',
  g3: 'Working drawings and estimate', g3s: 'Itemised estimate, Almaty supplier prices',
  g4: 'Planning brief and permit', g4s: 'We file everything through eGov',
  g5: 'Foundation, shell, roof', g5s: 'M300 concrete, heated in winter',
  g6: 'Windows, facade, services', g6s: 'Heating, water and wiring to the drawings',
  g7: 'Interior finishing and handover', g7s: 'Keys and the house passport',
  w1: 'The drawing and what came of it',
  w2: 'Drag across the photo: on the left the lines we built from, on the right the house today.',
  tl: 'drawing', tr: 'today',
  c1: 'Villa in Besagash', c1s: '236 m², aerated block, 4 × 9 m pool, built in 13 months',
  c2: 'House near Talgar', c2s: '148 m², timber frame and larch cladding, 7 months',
  c3: 'Single-storey house in Kamenka', c3s: '132 m², stone and timber, 9 months',
  r1: 'Prices', sh1: 'What we do', sh2: 'Time', sh3: 'Price',
  s1: 'Site visit and measurements', s1t: '1 day', s1p: 'free',
  s2: 'Sketch and 3D model of the house', s2t: '14 days', s2p: '390,000 ₸', s2n: 'counts towards the design fee',
  s3: 'Working design: architecture, structure, services', s3t: '6 weeks', s3p: 'from 6,500 ₸ per m²',
  s4: 'Turnkey construction', s4t: 'from 9 months', s4p: 'from 310,000 ₸ per m²',
  s5: 'Architect supervision if you build yourself', s5t: 'during construction', s5p: '120,000 ₸ a month',
  sf: 'Example: the design of a 180 m² house costs 1,170,000 ₸, and 390,000 ₸ of it you have already paid for the sketch.',
  m1: 'Stage', m2: 'Sheet', m3: 'Sheets',
  f1: 'Send us your plot',
  f2: 'An address or a 2GIS link and the rough size of the house. The architect will call back and arrange a site visit.',
  f3: 'Free site visit within 40 km of Almaty', f4: 'We check the slope, the soil and where the utilities run', f5: 'In 14 days we show you the house in 3D',
  fn: 'Name', fp: 'Phone', fa: 'Where is the plot', fs: 'House size', fs1: 'up to 120 m²', fs2: '120–200 m²', fs3: 'over 200 m²', fs4: 'not sure yet',
  fl: 'Floors', fc: 'I agree to the processing of my personal data', fb: 'Send the plot',
  q0: 'Questions we hear most',
  q1: 'Can you build from my own design?', a1: 'Yes. We check the structure and the estimate, build the house in 3D and show what is worth changing. The review costs 150,000 ₸.',
  q2: 'Who gets the building permit?', a2: 'We do. The survey, the planning brief and the notice of works are on us, you only sign with your digital signature.',
  q3: 'Do you build in winter?', a3: 'We keep building the shell down to −10 °C and heat the concrete with cable. In hard frost we move to work inside the house.',
  q4: 'How do I pay?', a4: 'Stage by stage, to the company account or through Kaspi. You pay for the next stage once you have accepted the previous one from photos and on site.',
  ft1: 'Architecture and construction of private houses', ft2: 'Almaty, Bostandyk district', ft3: 'Mon–Sat, 9:00–19:00',
  made: 'Created by Tolybay',
  al1: 'White villa with a pool in Besagash', al2: 'Timber house on a slope near Talgar', al3: 'Single-storey stone and timber house in Kamenka',
  fa_ph: 'Talgar, 12 Abay St or a 2GIS link'
};
const RU = {};
$$('[data-i]').forEach(el => { if (!(el.dataset.i in RU)) RU[el.dataset.i] = el.innerHTML; });
$$('[data-i-alt]').forEach(el => { RU[el.dataset.iAlt] = el.alt; });
$$('[data-i-ph]').forEach(el => { RU[el.dataset.iPh] = el.placeholder; });
function applyLang(l) {
  lang = l;
  const D = l === 'en' ? EN : RU;
  document.documentElement.lang = l;
  $$('[data-i]').forEach(el => { const v = D[el.dataset.i]; if (v != null) el.innerHTML = v; });
  $$('[data-i-alt]').forEach(el => { const v = D[el.dataset.iAlt]; if (v != null) el.alt = v; });
  $$('[data-i-ph]').forEach(el => { const v = D[el.dataset.iPh]; if (v != null) el.placeholder = v; });
  $$('.cmp').forEach(el => el.setAttribute('aria-label', L().cmp));
  cv.setAttribute('aria-label', L().canvas);
  $('.logo').setAttribute('aria-label', l === 'en' ? 'Otves' : 'Отвес');
  $('.lang').setAttribute('aria-label', l === 'en' ? 'Language' : 'Язык');
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === l));
  document.title = L().title;
  lastH = -1; level();
  if (!$('#done').hidden) form.requestSubmit && form.requestSubmit();
  const u = new URL(location.href);
  if (l === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
  history.replaceState(null, '', u);
}
$$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));
if (new URLSearchParams(location.search).get('lang') === 'en') applyLang('en');
mob.addEventListener('change', () => { loadSeq(); });

start();
