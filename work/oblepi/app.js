(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const sm = t => t * t * (3 - 2 * t);
const out3 = t => 1 - Math.pow(1 - t, 3);
const in2 = t => t * t;
const back = (t, s = 1.7) => t <= 0 ? 0 : t >= 1 ? 1 : 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const U = (id, q) => `https://images.unsplash.com/${id}?${q}&auto=format`;

const story = $('#story'), stage = $('#stage'), word = $('#word'), fly = $('#fly'), open = $('#open'),
  shadow = $('#shadow'), hand = $('#hand'), handImg = $('#handImg'), drops = $$('.drop'),
  B = [0, 1, 2, 3].map(i => $('#b' + i));

/* ---------- фото ---------- */
const HAND = { id: 'photo-1762673761812-9c78598b0f7e', ar: 1.5, palm: { x: .62, y: .58, w: .16 }, rot: -6, mx: .65 };
drops.forEach(d => {
  const [x, y, z] = d.dataset.f.split(',');
  d.querySelector('i').style.backgroundImage =
    `url("${U(d.dataset.p, `w=320&h=320&fit=crop&crop=focalpoint&fp-x=${x}&fp-y=${y}&fp-z=${z}&q=72`)}")`;
});
let letters = [];
function setWord(w) { word.innerHTML = [...w].map(c => `<span>${c}</span>`).join(''); letters = $$('span', word); }
setWord('облепи');

/* ---------- размеры ---------- */
let vw, vh, mob, bw, k, kf, J, P = null, ready = false;
let lidRest, lidTop, flyBase, drop0 = [], palm = { x: 0, y: 0, s: 1 };
const S = { intro: reduce ? 1 : 0, fall: reduce ? 1 : 0 };

function put(piece, ox, oy, kk) {
  const c = piece.canvas;
  c.style.width = piece.w * kk + 'px'; c.style.height = piece.h * kk + 'px';
  c.style.left = (piece.x - ox) * kk + 'px'; c.style.top = (piece.y - oy) * kk + 'px';
}
function layout() {
  vw = innerWidth; vh = stage.clientHeight; mob = vw < 760;
  bw = mob ? Math.min(vw * .5, vh * .25) : Math.min(vw * .24, vh * .38);
  k = bw / 331;
  J = mob ? { x: vw * .58, y: vh * .47 } : { x: vw * .62, y: vh * .76 };
  flyBase = mob ? { x: vw * .52, y: J.y - bw * .78 } : { x: J.x - bw * .1, y: J.y - bw * 1.02 };
  const ds = mob ? bw * .5 : bw * .6;
  drops.forEach((d, i) => d.style.setProperty('--s', ds + 'px'));
  drop0 = mob
    ? [[vw * .17, vh * .16], [vw * .82, vh * .14], [vw * .2, vh * .58], [vw * .8, vh * .56]]
    : [[J.x - bw * 1.45, J.y - bw * .7], [J.x - bw * .7, J.y - bw * 1.42], [J.x + bw * .62, J.y - bw * 1.42], [J.x + bw * 1.25, J.y - bw * .7]];
  drops.forEach((d, i) => { d.classList.toggle('l', drop0[i][0] < vw / 2); d.classList.toggle('r', drop0[i][0] >= vw / 2); });
  // ладонь на фото: фото растянуто на весь экран (cover)
  const sc = Math.max(vw / HAND.ar, vh) / vh, iw = vh * sc * HAND.ar, ih = vh * sc;
  const ox = mob ? HAND.mx : .5;
  hand.style.setProperty('--ox', ox * 100 + '%');
  palm = { x: (vw - iw) * ox + HAND.palm.x * iw, y: (vh - ih) / 2 + HAND.palm.y * ih, s: HAND.palm.w * iw / bw };
  if (!P) return;
  put(P.body, 655, 643, k); put(P.lid, 655, 643, k);
  lidRest = { x: (P.lid.x + P.lid.w / 2 - 655) * k, y: (P.lid.y + P.lid.h / 2 - 643) * k };
  lidTop = { x: (642 - 655) * k, y: (428 - 643) * k };
  kf = k * .92;
  put(P.fly, P.fly.x + P.fly.w / 2, P.fly.y + P.fly.h / 2, kf);
  render();
}

/* ---------- текстовые сцены ---------- */
function beat(el, tin, tout) {
  const lines = el._l || (el._l = $$('.ln>span', el));
  const rest = el._r || (el._r = $$(':scope > p, :scope > .cta', el));
  const vis = tin > 0 && tout < 1;
  el.style.opacity = vis ? 1 : 0;
  el.style.visibility = vis ? '' : 'hidden';
  if (!vis) return;
  lines.forEach((s, i) => {
    const a = out3(clamp(tin * 1.3 - i * .2)), o = in2(clamp(tout * 1.12 - i * .1));
    s.style.transform = `translate3d(0,${((1 - a) - o) * 108}%,0)`;
  });
  rest.forEach((r, i) => {
    const a = out3(clamp(tin * 1.6 - .45 - i * .12)), o = clamp(tout * 1.6);
    r.style.opacity = a * (1 - o);
    r.style.transform = `translate3d(0,${(1 - a) * 18 - o * 10}px,0)`;
  });
}

/* ---------- кадр ---------- */
let p = 0;
function progress() {
  const r = story.getBoundingClientRect();
  return clamp(-r.top / (story.offsetHeight - vh));
}
function render(now = performance.now()) {
  const t = now / 1000;
  if (!reduce) p = progress();

  // слово рассыпается, пока банка падает сквозь него
  const wq = seg(p, .02, .26);
  letters.forEach((l, i) => {
    const a = out3(clamp(S.intro * 1.25 - i * .07)), c = i - 2.5;
    l.style.transform = `translate3d(${c * wq * 34}vw,${(1 - a) * 70 + wq * (Math.abs(c) * 6 - 4)}vh,0) rotate(${c * wq * 9}deg)`;
    l.style.opacity = (a > 0 ? 1 : 0) * (1 - sm(seg(wq, .35, .85)));
  });

  beat(B[0], S.intro, seg(p, .05, .13));
  beat(B[1], seg(p, .31, .37), seg(p, .41, .45));
  beat(B[2], seg(p, .42, .48), seg(p, .63, .68));
  beat(B[3], seg(p, .85, .93), 0);

  if (!P) return;

  /* летящая закрытая банка */
  const fq = seg(p, .2, .3);
  const hover = (1 - fq) * (Math.sin(t * 1.7) * 7 + Math.sin(t * .83 + 1) * 4);
  const intro = S.fall;
  let fx = flyBase.x + seg(p, 0, .2) * bw * .08, fy = flyBase.y - seg(p, 0, .2) * bw * .12 + hover;
  fy += (1 - back(intro, 1.25)) * -vh * .95;
  let fr = lerp(-38, 0, out3(intro)) + seg(p, 0, .2) * 16 + Math.sin(t * 1.1) * 1.6 * (1 - fq);
  const land = { x: J.x, y: J.y - bw * .42 };
  fx = lerp(fx, land.x, sm(fq)); fy = lerp(fy, land.y, in2(fq)); fr = lerp(fr, 53, sm(fq));
  const fs = 1 + seg(p, 0, .2) * .06 - fq * .04;
  const swap = seg(p, .292, .302);
  fly.style.transform = `translate3d(${fx}px,${fy}px,0) rotate(${fr}deg) scale(${fs})`;
  fly.style.opacity = intro > 0 ? 1 - swap : 0;
  const mb = Math.sin(Math.PI * fq) * (mob ? 3 : 5);
  fly.style.filter = mb > .3 ? `blur(${mb.toFixed(1)}px)` : '';

  /* открытая банка: приземление, крышка, ладонь */
  const lq = seg(p, .3, .345), sq = Math.sin(lq * Math.PI * 2.2) * Math.exp(-4 * lq) * (lq > 0 ? 1 : 0);
  const hq = sm(seg(p, .79, .9)), hl = seg(p, .89, .94);
  const hs = Math.sin(hl * Math.PI * 2) * Math.exp(-4 * hl) * (hl > 0 ? 1 : 0);
  const ax = lerp(J.x, palm.x, hq), ay = lerp(J.y, palm.y, hq) - Math.sin(Math.PI * hq) * vh * .12;
  const as = lerp(1, palm.s, hq), ar = lerp(0, HAND.rot, hq);
  open.style.opacity = swap;
  open.style.transform = `translate3d(${ax}px,${ay}px,0) rotate(${ar}deg) scale(${as * (1 + .05 * sq + .04 * hs)},${as * (1 - .08 * sq - .06 * hs)})`;

  // крышка: 1 — на банке, 0 — прислонена сбоку
  const lid = P.lid.canvas;
  let e = 0, wob = 0, hop = 0;
  const oq = seg(p, .3, .385), cq = seg(p, .7, .785);
  if (cq > 0) {
    e = sm(clamp(cq / .8));
    const s2 = clamp((cq - .8) / .2); wob = Math.sin(s2 * Math.PI * 2) * Math.exp(-3 * s2) * 3 * (s2 > 0 ? 1 : 0);
  } else if (oq > 0) {
    if (oq < .55) e = 1 - sm(oq / .55);
    else { const b2 = (oq - .55) / .45; wob = Math.sin(b2 * Math.PI * 3) * Math.exp(-3.5 * b2) * 5; hop = Math.abs(Math.sin(b2 * Math.PI * 2)) * Math.exp(-4 * b2) * bw * .05; }
  } else e = 1;
  const lx = lerp(0, lidTop.x - lidRest.x, e), ly = lerp(0, lidTop.y - lidRest.y, e) - Math.sin(Math.PI * e) * bw * .8 - hop;
  const lr = lerp(0, 61, e) - Math.sin(Math.PI * e) * 38 + wob, lsy = lerp(1, .52, e);
  lid.style.transform = `translate3d(${lx}px,${ly}px,0) scale(1,${lsy}) rotate(${lr}deg)`;

  /* тень на полу */
  const fh = 1 - in2(fq);
  const shOn = intro * (swap > 0 ? 1 : lerp(.35, 1, 1 - fh));
  shadow.style.width = bw * 1.35 + 'px'; shadow.style.height = bw * .2 + 'px';
  const shx = lerp(J.x, palm.x, hq), shy = lerp(J.y, palm.y, hq);
  const shs = swap > 0 ? lerp(1, palm.s * .9, hq) * (1 + .05 * sq) : lerp(.55, 1, 1 - fh);
  shadow.style.transform = `translate3d(${shx - bw * .675}px,${shy - bw * .1}px,0) scale(${shs})`;
  shadow.style.opacity = shOn * (1 - hq * .35);

  /* ингредиенты */
  const mouth = { x: J.x + (640 - 655) * k, y: J.y + (400 - 643) * k };
  drops.forEach((d, i) => {
    const a = seg(p, .42 + i * .045, .49 + i * .045), o = seg(p, .62 + i * .018, .69 + i * .018);
    const sc = back(a, 2.4) * (1 - in2(o));
    if (sc <= .001) { d.style.opacity = 0; return; }
    const [x0, y0] = drop0[i];
    const x = lerp(x0 + Math.sin(t * .9 + i * 1.7) * 6, mouth.x, in2(o));
    const y = lerp(y0 + Math.cos(t * 1.2 + i * 2.1) * 7, mouth.y, in2(o)) - Math.sin(Math.PI * o) * bw * .35;
    const w = d.offsetWidth;
    d.style.opacity = 1;
    d.style.transform = `translate3d(${x - w / 2}px,${y - w / 2}px,0) rotate(${Math.sin(t * .7 + i) * 5 + o * 40 * (i % 2 ? 1 : -1)}deg) scale(${sc})`;
    d.querySelector('figcaption').style.opacity = clamp(a * 2 - 1) * (1 - clamp(o * 4));
  });

  hand.style.opacity = sm(seg(p, .77, .86));
}
function scenes() { headerState(); frostScene(); }

let raf = 0;
function loop(now) { render(now); scenes(); raf = requestAnimationFrame(loop); }

/* ---------- запуск ---------- */
layout();
handImg.src = U(HAND.id, `w=${vw > 900 ? 2000 : 1200}&q=74`);
addEventListener('resize', () => { layout(); });

Cut.jars(vw < 760 ? 1500 : 2200).then(pc => {
  P = pc;
  fly.appendChild(P.fly.canvas);
  P.body.canvas.className = 'body'; P.lid.canvas.className = 'lid';
  open.append(P.body.canvas, P.lid.canvas);
  layout();
  ready = true;
  makeShelf();
  if (window.gsap && !reduce) gsap.to(S, { fall: 1, duration: 1.5, ease: 'none' });
  else S.fall = 1;
}).catch(err => console.warn('cut', err));

if (window.gsap && !reduce) {
  gsap.ticker.lagSmoothing(0);
  gsap.to(S, { intro: 1, duration: 1.4, ease: 'none', delay: .1 });
} else S.intro = 1;

if (window.Lenis && !reduce) {
  const lenis = new Lenis({ lerp: .085 }); window.__lenis = lenis;
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id); }
  }));
  const tick = now => { lenis.raf(now); render(now); scenes(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
} else raf = requestAnimationFrame(loop);


/* ---------- header над светлыми и тёмными блоками ---------- */
const top = $('.top');
function headerState() { top.classList.toggle('solid', story.getBoundingClientRect().bottom < 70); }

/* ---------- появление блоков ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
$$('.rv').forEach(el => io.observe(el));

/* ---------- ягоды в инее: медленный параллакс ---------- */
const frost = $('#frost'), frImg = $('.fr-img');
function frostScene() {
  const r = frost.getBoundingClientRect();
  if (r.bottom < 0 || r.top > vh) return;
  const q = (vh - r.top) / (vh + r.height);
  frImg.style.transform = `translate3d(0,${(q - .5) * -14}%,0) scale(${1.08 - q * .06})`;
}

/* ---------- полка с банками ---------- */
const shelf = $('#shelf');
function closedJar() {
  // собираем закрытую банку из тех же кусков фото: банка + крышка сверху
  const s = 1.1, W = 400 * s, H = 300 * s, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d'), ox = 655 - 200, oy = 643 - 280;
  const bk = P.body.canvas, lk = P.lid.canvas;
  x.drawImage(bk, (P.body.x - ox) * s, (P.body.y - oy) * s, P.body.w * s, P.body.h * s);
  x.save();
  x.translate((642 - ox) * s, (428 - oy) * s);
  x.scale(1, .52); x.rotate(61 * Math.PI / 180);
  x.drawImage(lk, -P.lid.w * s / 2, -P.lid.h * s / 2, P.lid.w * s, P.lid.h * s);
  x.restore();
  return c;
}
function makeShelf() {
  const src = closedJar();
  [0, 1, 2].forEach(i => {
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    c.getContext('2d').drawImage(src, 0, 0);
    c.style.left = (i * 27) + '%';
    c.style.zIndex = 3 - i;
    shelf.appendChild(c);
  });
  orderUpdate();
}

/* ---------- заказ ---------- */
const order = $('#order'), PRICE = { 1: 8900, 2: 16900, 3: 24900 };
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
function nowA() { const d = new Date(Date.now() + 5 * 36e5); return d.getUTCHours() * 60 + d.getUTCMinutes(); }
function orderUpdate() {
  const q = +order.q.value, kz = order.d.value === 'kz';
  const ship = kz ? 0 : q > 1 ? 0 : 1000;
  $('#sum').textContent = fmt(PRICE[q] + ship);
  $('#sumNote').textContent = kz ? L().nKz : ship ? L().nAlm : L().nFree;
  $('.city', order).hidden = !kz;
  $$('canvas', shelf).forEach((c, i) => c.classList.toggle('on', i < q));
}
order.addEventListener('change', orderUpdate);
function mask(v) {
  if (v === '+' || v === '+7') return v === '+7' ? '+7 (' : v;
  let d;
  if (v.startsWith('+7')) d = v.slice(2).replace(/\D/g, '');
  else { d = v.replace(/\D/g, ''); if ((d.length >= 11 && /^[78]/.test(d)) || d[0] === '8') d = d.slice(1); }
  d = d.slice(0, 10); if (!d) return '';
  let o = '+7 (' + d.slice(0, 3); if (d.length >= 3) o += ') ' + d.slice(3, 6); if (d.length >= 6) o += '-' + d.slice(6, 8); if (d.length >= 8) o += '-' + d.slice(8, 10); return o;
}
order.p.addEventListener('input', () => { order.p.value = mask(order.p.value); });
order.addEventListener('submit', e => {
  e.preventDefault();
  const kz = order.d.value === 'kz';
  const eN = order.n.value.trim().length < 2, eP = order.p.value.replace(/\D/g, '').length !== 11,
    eC = kz && order.c.value.trim().length < 2, eA = !order.a.checked;
  order.n.parentElement.classList.toggle('bad', eN); order.p.parentElement.classList.toggle('bad', eP);
  order.c.parentElement.classList.toggle('bad', eC);
  $('#err').textContent = eN ? L().eN : eP ? L().eP : eC ? L().eC : eA ? L().eA : '';
  if (eN || eP || eC || eA) return;
  const name = order.n.value.trim().split(' ')[0];
  const ok = $('#ok');
  ok.textContent = L().ok(name) + ' ' + (kz ? L().okKz(order.c.value.trim()) : nowA() < 14 * 60 ? L().okToday : L().okTmr);
  ok.hidden = false;
  order.querySelector('button[type=submit]').hidden = true;
});

/* ---------- языки ---------- */
const EN = {
  logo: 'oblepi', n1: 'Ingredients', n2: 'How to apply', n3: 'Price', n4: 'Questions', bp: 'Buy',
  k0: 'Sea buckthorn cream, Almaty', h1a: 'For cheeks that the', h1b: 'steppe wind dries out',
  l0: 'Sea buckthorn oil, shea and beeswax. A 50&nbsp;ml jar lasts two months, morning and evening.',
  c1: 'Order for 8 900 ₸', c2: 'What’s inside',
  h2a: 'Open it and it', h2b: 'smells of berries', p1: 'We add no fragrance. The colour and scent come from the sea buckthorn oil itself.',
  h3a: 'Four things', h3b: 'inside', p3: 'Sea buckthorn picked after the first frosts, cold-pressed oil, shea and beeswax.',
  d1: 'Sea buckthorn', d1s: 'Picked after the first frosts near Talgar', d2: 'Cold-pressed oil', d2s: 'It’s what makes the cream orange',
  d3: 'Shea butter', d3s: 'Holds moisture until evening', d4: 'Beeswax', d4s: 'Shields skin from the wind',
  h4a: 'Close it,', h4b: 'drop it in your bag', p4: 'The jar is light and fits in your palm. The lid screws on until it clicks, so it won’t open on the road.',
  icap: 'Dense in the jar, melts on warm skin in half a minute.', ih: 'The full ingredient list', ih2: 'fits on the lid',
  isub: 'Eight lines you can read without a dictionary. Percentages are by weight.',
  i1: 'Water with chamomile infusion', i2: 'Shea butter', i3: 'Cold-pressed sea buckthorn oil', i4: 'Jojoba oil',
  i5: 'Plant glycerin', i6: 'Olive-derived emulsifier', i7: 'Beeswax', i8: 'Vitamin E and a mild preservative',
  s1: 'Volume', s1v: '50 ml, lasts 2 months', s3: 'After opening', s3v: '12 months', s4: 'Scent', s4v: 'sea buckthorn, no fragrance',
  rh: 'Morning and evening,', rh2: 'three moves',
  r1: 'A pea on your finger', r1t: 'No more than that. One pea covers the whole face.',
  r2: 'Warm it between fingers', r2t: 'Five seconds. The wax softens and the cream spreads thin.',
  r3: 'Press onto cheeks', r3t: 'With your palms, no rubbing. A minute later the skin is matte and ready for make-up.',
  fp: 'Talgar district, late October', fh: 'We pick the berries', fh2: 'after the first frosts',
  ft: 'Frost-touched sea buckthorn is softer and gives up its oil more easily. We press it the same day while the berries are cold, so the cream smells of fruit.',
  vh: 'What people write', vh2: 'after their first winter', vs: 'on Kaspi, 236 reviews',
  q1: 'I work outdoors and in December my cheeks were cracking. I put it on before heading out, and by evening my skin doesn’t feel tight.',
  q1n: 'Aigul, Astana', q1s: 'dry skin',
  q2: 'Smells like my grandma’s sea buckthorn jam. It sinks in and leaves nothing on the pillowcase.', q2n: 'Dana, Almaty', q2s: 'combination skin',
  q3: 'Bought it for my wife, ended up using it myself after shaving. One jar lasted two months.', q3n: 'Timur, Shymkent', q3s: 'normal skin',
  bh: 'How many jars', bh2: 'shall we bring?', bn: 'Pay with Kaspi Gold or Kaspi Red, or cash to the courier.',
  ql: 'Quantity', q1b: '1 jar', q2b: '2 jars', q2d: 'the second one is 900 ₸ cheaper', q3b: '3 jars', q3d: 'enough for six months',
  sl: 'Delivery', dl1: 'Courier in Almaty today if you order before 14:00', dl2: 'Across Kazakhstan via Kaspi Delivery, 1–3 days',
  fn: 'Name', fph: 'Phone', fc: 'City', ag: 'I agree to the processing of my personal data for delivery', tl: 'Total', go: 'Place order',
  fqh: 'Asked', fqh2: 'before buying',
  a1: 'Does it leave orange marks?', a1t: 'No. The sea buckthorn oil tints the cream peach, but it leaves no trace on skin or pillowcases.',
  a2: 'Is it OK for oily skin?', a2t: 'In the evening, yes. In the morning half a pea is enough for oily skin, otherwise you’ll shine by lunchtime.',
  a3: 'What if it doesn’t suit me?', a3t: 'We refund you if more than half the jar is left. Message us within 14 days of delivery.',
  a4: 'How long does it keep?', a4t: '18 months unopened and 12 months after opening. The production date is on the bottom of the jar.',
  fo: 'Sea buckthorn cream. Made in Almaty in batches of 300 jars.', by: 'Created by Tolybay'
};
const T = {
  ru: {
    title: 'Облепи — крем с облепихой из Алматы', word: 'облепи',
    nAlm: 'с доставкой 1 000 ₸', nFree: 'доставка бесплатно', nKz: 'плюс доставка по тарифу Kaspi',
    eN: 'Напишите имя, чтобы курьер знал, кого спросить.', eP: 'Проверьте номер: нужно 10 цифр после +7.',
    eC: 'Укажите город для Kaspi Доставки.', eA: 'Отметьте согласие на обработку данных.',
    ok: n => `${n}, заказ принят. За 15 минут пришлём в WhatsApp ссылку на оплату в Kaspi.`,
    okToday: 'Курьер привезёт сегодня до 21:00.', okTmr: 'Курьер привезёт завтра с 10:00 до 21:00.',
    okKz: c => `Отправим в ${c} через Kaspi Доставку, трек-номер придёт в SMS.`
  },
  en: {
    title: 'Oblepi — sea buckthorn cream from Almaty', word: 'oblepi',
    nAlm: 'incl. 1 000 ₸ delivery', nFree: 'free delivery', nKz: 'plus Kaspi delivery rate',
    eN: 'Add your name so the courier knows who to ask for.', eP: 'Check the number: 10 digits after +7.',
    eC: 'Add your city for Kaspi Delivery.', eA: 'Please tick the data processing consent.',
    ok: n => `${n}, your order is in. Within 15 minutes we’ll send a Kaspi payment link on WhatsApp.`,
    okToday: 'The courier will bring it today before 21:00.', okTmr: 'The courier will bring it tomorrow between 10:00 and 21:00.',
    okKz: c => `We’ll ship to ${c} via Kaspi Delivery, the tracking number will come by SMS.`
  }
};
let lang = 'ru';
const L = () => T[lang];
const RU = {};
$$('[data-i]').forEach(el => { if (!(el.dataset.i in RU)) RU[el.dataset.i] = el.innerHTML; });
function applyLang(l) {
  lang = l;
  document.documentElement.lang = l;
  $$('[data-i]').forEach(el => { const v = (l === 'en' ? EN : RU)[el.dataset.i]; if (v != null) el.innerHTML = v; });
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === l));
  document.title = L().title;
  setWord(L().word);
  $$('.beat').forEach(b => { b._l = null; b._r = null; });
  orderUpdate();
  const u = new URL(location.href);
  if (l === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
  history.replaceState(null, '', u);
}
$$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));
if (new URLSearchParams(location.search).get('lang') === 'en') applyLang('en');
orderUpdate();

window.__oblepi = { render, layout, S, get p() { return p; } };
})();
