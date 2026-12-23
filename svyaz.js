const $ = id => document.getElementById(id), D = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), map = (x, a, b) => clamp((x - a) / (b - a)), ease = t => 1 - Math.pow(1 - t, 3);
const tiho = matchMedia('(prefers-reduced-motion: reduce)').matches, K = typeof Knit !== 'undefined' && Knit;
const KOB = [42, 63, 196], ROZ = [246, 211, 208], TOM = [240, 81, 42], INK = [20, 21, 46];
const tel = () => innerWidth <= 900;
let Q = Math.min(devicePixelRatio || 1, innerWidth > 900 ? 1.5 : 2);
D.classList.add('js'); if (tiho || !K) D.classList.add('tiho');

/* ---------- Рисунок для полотна ---------- */
function sheet(cols, rows) { const c = document.createElement('canvas'); c.width = cols; c.height = rows; const x = c.getContext('2d', { willReadFrequently: true }); return { c, x, cols, rows }; }
const rgb = a => `rgb(${a})`;
// Слова вывязываются по клеткам: строки растягиваются на ширину полотна
function words(cols, rows, lines, bg, fg) {
  const s = sheet(cols, rows), x = s.x; x.fillStyle = '#000'; x.fillRect(0, 0, cols, rows); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
  for (const l of lines) {
    x.save(); x.font = '900 100px G'; const m = x.measureText(l.t), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, H = x.measureText('Н').actualBoundingBoxAscent;
    x.translate(l.x, l.y); x.scale(l.w / w, l.h / H); x.fillText(l.t, m.actualBoundingBoxLeft, 0); x.restore();
  }
  const im = x.getImageData(0, 0, cols, rows), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const c = d[i] > 118 ? fg : bg; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
  return im;
}
const ROG = ['.......X.......', '......XXX......', '.......X.......', '.XXXX..X..XXXX.', 'XX..XX.X.XX..XX', 'X....X.X.X....X', 'X.XX.X.X.X.XX.X', 'X.XXXX.X.XXXX.X', 'X......X......X', 'XX....XXX....XX', '.XXXXXX.XXXXXX.'];
function band(im, y0, shift, bg, fg) {
  const { width: w, height: h, data: d } = im;
  for (let y = y0 - 2; y < y0 + 13; y++) { if (y < 0 || y >= h) continue;
    for (let x = 0; x < w; x++) { const r = y - y0; let k = 0;
      if (r === -2 || r === 12) k = (x + (r < 0 ? 0 : 1)) % 2; else if (r >= 0 && r < 11) { const u = (((x + shift) % 18) + 18) % 18; k = u < 15 && ROG[r][u] === 'X'; }
      const c = k ? fg : bg, i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } }
}

/* ---------- Кусок полотна на странице ---------- */
class Fabric {
  constructor(cv, sw, paint) { this.cv = cv; this.sw = sw; this.paint = paint; this.front = 1; this.cloth = 1; this.mouse = [0, 0, 0]; this.size(); }
  size() {
    const r = this.cv.getBoundingClientRect(); this.w = r.width; this.h = r.height; const css = typeof this.sw === 'function' ? this.sw(r.width) : this.sw;
    this.cols = Math.max(8, Math.round(r.width / css)); this.css = r.width / this.cols; this.rows = Math.ceil(r.height / (this.css * K.RATIO)) + 1;
    this.cv.width = Math.round(r.width * Q); this.cv.height = Math.round(r.height * Q); this.im = this.paint(this.cols, this.rows, this);
    this.tex ? K.retex(this.tex, this.im) : this.tex = K.tex(this.im);
  }
  re() { K.retex(this.tex, this.im); }
  draw(t) { K.draw(this.cv, { w: this.css * Q, cols: this.cols, rows: this.rows, tex: this.tex, t, cloth: this.cloth, front: this.front >= 1 ? 1e9 : this.front * this.cols * this.rows, mouse: [this.mouse[0] * Q, this.mouse[1] * Q, this.mouse[2]] }); }
}

/* ---------- Рука (курсор) ---------- */
const hand = { x: innerWidth * .7, y: innerHeight * .4, tx: innerWidth * .7, ty: innerHeight * .4, f: 0, tf: 0 };
addEventListener('pointermove', e => { hand.tx = e.clientX; hand.ty = e.clientY; hand.tf = 1; }, { passive: true });
addEventListener('pointerdown', e => { hand.tx = hand.x = e.clientX; hand.ty = hand.y = e.clientY; hand.tf = 1; hand.f = 1.7; }, { passive: true });
document.addEventListener('pointerleave', () => { hand.tf = 0; });

/* ---------- Работы ---------- */
const UGOL = [.21626, .18647, .70877, .18542, .73366, .63559, .22072, .6622], UGOLSH = [.21733, .23235, .70793, .23678, .7364, .68264, .21712, .70378];
const W = 'https://token1267.github.io/';
const RAB = [
  ['otves', 'Отвес', 'Стройка частных домов. Дом собирается на&nbsp;экране от&nbsp;участка до&nbsp;света в&nbsp;окнах, площадь сразу считается в&nbsp;деньгах.', 'Открыть сайт', 'work/otves/', '#2b2320'],
  ['kp', 'Система заявок', 'Замерщик наговорил размеры, программа собрала КП по&nbsp;прайсу. Попробуйте сами.', 'Попробовать', 'demo/index.html', '#232a3d'],
  ['zavodnoy', 'Заводной', 'Часовая мастерская. Часы разлетаются на&nbsp;детали, а&nbsp;клиент сам ловит ход на&nbsp;приборе.', 'Открыть сайт', 'work/zavodnoy/', '#15172c'],
  ['oblepi', 'Облепи', 'Крем с&nbsp;облепихой. Банка открывается, пока листаешь, крем тает под пальцем.', 'Открыть сайт', 'work/oblepi/', '#4b4434'],
  ['shash', 'Шаш', 'Барбершоп. Рисованного парня стригут и&nbsp;бреют, потом выбираешь мастера и&nbsp;время.', 'Открыть сайт', 'work/shash/', '#11100f'],
  ['sto40', 'Сто сорок', 'Подготовка к&nbsp;ЕНТ. Надувные 140&nbsp;баллов, мини-пробник и&nbsp;подсказка, куда поступать.', 'Открыть сайт', 'work/sto40/', '#2a2032'],
  ['adal', 'Adal Medicine', 'Лечение в&nbsp;Стамбуле. Направления на&nbsp;казахском, русском и&nbsp;английском.', 'Открыть сайт', W + 'adal-medicine-site/', '#0b2b22'],
];
$('stopka').innerHTML = RAB.map(([n, t, p, l, u, bg]) => `<a class="case" style="--bg:${bg}" href="${u}" target="_blank" rel="noopener"><div class="vn"><div class="box"><div class="scene"><img alt="${t}: сайт на экране ноутбука" decoding="async" data-n="${n}"><div class="screen"><video muted loop playsinline preload="none"></video></div></div><canvas></canvas></div><div class="yarlyk"><b>${t}</b><p>${p}</p><u>${l}</u></div><div class="ten"></div></div></a>`).join('');
// Экран ноутбука стоит в сцене под углом: видео натягивается по четырём углам
function quad(el, c, W0, H0) {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c, a = x1 - x2, b = x3 - x2, e = x0 - x1 + x2 - x3, d = y1 - y2, f = y3 - y2, g = y0 - y1 + y2 - y3, q = a * f - b * d, u = (e * f - b * g) / q, v = (a * g - e * d) / q;
  const A = x1 - x0 + u * x1, B = x3 - x0 + v * x3, E = y1 - y0 + u * y1, F = y3 - y0 + v * y3;
  el.style.transform = `matrix3d(${A / W0},${E / W0},0,${u / W0},${B / H0},${F / H0},0,${v / H0},0,0,1,0,${x0},${y0},0,1)`;
}
const cases = [...document.querySelectorAll('.case')].map(el => {
  const o = { el, vn: el.firstChild, box: el.querySelector('.box'), scene: el.querySelector('.scene'), img: el.querySelector('img'), scr: el.querySelector('.screen'), v: el.querySelector('video'), cv: el.querySelector('canvas'), ten: el.querySelector('.ten'), m: 0 };
  o.n = o.img.dataset.n; return o;
});
function sizeCase(o) {
  const s = o.scene.offsetWidth, h = o.scene.offsetHeight, c = (o.n === 'shash' ? UGOLSH : UGOL).map((v, i) => v * (i % 2 ? h : s)); quad(o.scr, c, 1200, 750);
  if (!K) return; o.bw = o.box.offsetWidth; o.bh = o.box.offsetHeight; o.cv.width = Math.round(o.bw * Q); o.cv.height = Math.round(o.bh * Q);
  const css = tel() ? 8 : 13; o.cols = Math.round(o.bw / css); o.css = o.bw / o.cols; o.rows = Math.ceil(o.bh / (o.css * .8)) + 1;
  const left = tel() ? .465 : .5; o.fit = [(o.bw * left - s / 2) * Q, (o.bh / 2 - h / 2) * Q]; o.sz = [s * Q, h * Q];
  o.eye = [(c[0] + c[4]) / 2 / 1, 0]; o.eye = [((c[0] + c[2] + c[4] + c[6]) / 4 + o.fit[0] / Q) / o.bw, ((c[1] + c[3] + c[5] + c[7]) / 4 + o.fit[1] / Q) / o.bh]; o.dirty = 1;
}
const load = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const o = cases.find(c => c.el === e.target); load.unobserve(e.target);
  o.img.onload = () => { if (K && !tiho) try { o.tex = K.tex(o.img, true); o.dirty = 1; } catch { o.cv.hidden = true; o.flat = 1; o.tex = 1; } }; o.img.src = `img/${o.n}${tel() && devicePixelRatio < 2.5 ? '-m' : ''}.webp`; if (!tiho) { o.v.src = `video/${o.n}${tel() ? '-m' : ''}.mp4`; } }), { rootMargin: '160% 0px' });
cases.forEach(o => { sizeCase(o); load.observe(o.el); });

/* ---------- Что с чем связываю ---------- */
const SHAGI = [
  ['Реклама', 'Instagram ведёт сразу на&nbsp;одну услугу. Человек попадает туда, где ему уже отвечают на&nbsp;вопрос.'],
  ['Сайт', 'Видно цену, сроки и&nbsp;как вы&nbsp;работаете. Оставить заявку можно за&nbsp;минуту с&nbsp;телефона.'],
  ['Заявка', 'Встаёт в&nbsp;общий список. Видно, кто написал и&nbsp;сколько уже ждёт ответа.'],
  ['Цена', 'Замерщик наговорил размеры, программа собрала КП по&nbsp;вашему прайсу. Клиент получает его в&nbsp;тот&nbsp;же день.'],
  ['Утро', 'В&nbsp;девять утра приходит сводка: кто ждёт, кто молчит и&nbsp;сколько на&nbsp;этом денег.'],
];
$('shag').innerHTML = SHAGI.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('');
$('uzly').innerHTML = SHAGI.map(([a]) => `<li><button type="button">${a}</button></li>`).join('');
{ let d = 'M0 45'; for (let i = 0; i < 5; i++) { const x = 100 + i * 200; d += ` C${x - 50} 45 ${x - 60} 72 ${x + 4} 70 C${x + 34} 68 ${x + 26} 14 ${x} 14 C${x - 26} 14 ${x - 34} 68 ${x - 4} 70 C${x + 60} 72 ${x + 50} 45 ${x + 100} 45`; } $('cep').querySelectorAll('path').forEach(p => p.setAttribute('d', d)); }
{ let d = 'M30 -38 L30 0'; for (let i = 0; i < 4; i++) { const v = 125 + i * 250; d += ` C30 ${v - 60} 4 ${v - 74} 6 ${v + 5} C8 ${v + 40} 56 ${v + 32} 56 ${v} C56 ${v - 32} 8 ${v - 40} 6 ${v - 5} C4 ${v + 74} 30 ${v + 60} 30 ${v + 125}`; } d += ' L30 1040'; document.querySelectorAll('.ryady path').forEach(p => p.setAttribute('d', d)); }
const ryLi = [...$('ryady').children], ryN = document.querySelector('.ryady .n');
// Пять рисунков для образца, по клеткам 46 на 58
const ZN = [
  (r, c) => { r(8, 25, 7, 9, 1); for (let i = 0; i < 17; i++) r(15 + i, 24 - Math.round(i * .72), 1, 11 + Math.round(i * 1.44), 1); r(32, 10, 3, 39, 2); r(11, 34, 5, 11, 2); r(38, 28, 6, 2, 0); r(37, 20, 5, 2, 0); r(37, 37, 5, 2, 0); },
  (r, c) => { r(5, 12, 36, 34, 1); r(7, 19, 32, 25, 0); r(8, 14, 3, 3, 3); r(13, 14, 3, 3, 2); r(10, 22, 13, 3, 2); r(10, 27, 9, 2, 1); r(10, 36, 12, 5, 2); r(26, 23, 10, 17, 2); r(28, 25, 6, 7, 3); },
  (r, c) => { r(6, 13, 34, 25, 1); r(4, 15, 38, 21, 1); r(11, 38, 9, 3, 1); r(11, 41, 6, 3, 1); r(11, 44, 3, 3, 1); r(10, 20, 18, 3, 3); r(10, 26, 25, 3, 3); r(10, 32, 13, 3, 3); r(35, 7, 9, 9, 2); r(34, 8, 11, 7, 2); r(39, 9, 2, 5, 0); },
  (r, c) => { r(9, 6, 28, 46, 1); r(13, 12, 14, 3, 3); r(13, 19, 20, 2, 3); r(13, 23, 20, 2, 3); r(13, 27, 12, 2, 3); r(16, 33, 15, 3, 2); r(16, 38, 15, 3, 2); r(22, 38, 4, 12, 2); },
  (r, c) => { for (let y = 0; y < 14; y++) { const w = Math.round(Math.sqrt(196 - (13 - y) ** 2)); r(23 - w, 22 + y, w * 2, 1, 2); } r(4, 38, 38, 3, 1); r(10, 44, 26, 3, 1); r(17, 50, 12, 2, 1); r(21, 9, 4, 8, 2); r(7, 16, 4, 4, 2); r(5, 14, 3, 3, 2); r(35, 16, 4, 4, 2); r(38, 14, 3, 3, 2); r(2, 28, 4, 3, 2); r(40, 28, 4, 3, 2); },
];
const PAL = [KOB, ROZ, TOM, INK];
const znak = i => (cols, rows) => { const im = new ImageData(cols, rows), d = im.data, ox = Math.floor((cols - 46) / 2), oy = Math.floor((rows - 58) / 2) + 1, put = (x, y, c) => { if (x < 0 || y < 0 || x >= cols || y >= rows) return; const k = (y * cols + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; };
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) put(x, y, KOB); ZN[i]((x, y, w, h, c) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) put(ox + x + a, oy + y + b, PAL[c]); }); return im; };

/* ---------- Расчёт и спущенные петли ---------- */
const num = (id, max) => Math.min(max, parseInt($(id).value.replace(/\D/g, ''), 10) || 0);
const tg = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₸';
const zak = n => { const a = n % 100, b = n % 10; return n + '\u00a0' + (a > 10 && a < 15 ? 'заказов' : b === 1 ? 'заказ' : b > 1 && b < 5 ? 'заказа' : 'заказов'); };
let dyry = [], fD;
function count() {
  const miss = num('q1', 999), of10 = num('q2', 10), sum = num('q3', 99999999), pc = num('q4', 100), lost = miss * of10 / 10, money = lost * sum, own = sum * pc / 100, whole = Math.round(lost);
  $('o2').textContent = tg(money); const len = tg(money).length; $('o2').className = len > 16 ? 'xl' : len > 12 ? 'l1' : '';
  $('o3').textContent = !money ? 'Впишите свои цифры, и здесь будет сумма.' : (whole < 1 ? 'Это меньше одного заказа в месяц.' : `Это ${Number.isInteger(lost) ? '' : 'примерно '}${zak(whole)}.`) + (own ? ` Из этих денег вам осталось бы ${tg(lost * own)}.` : '');
  document.querySelectorAll('[data-p]').forEach(e => { e.textContent = own ? 'Окупается за\u00a0' + zak(Math.ceil(e.dataset.p / own)) + (e.dataset.m ? ' в\u00a0месяц' : '') : 'Впишите цифры в\u00a0расчёт выше'; });
  $('osend').href = 'https://wa.me/77064224589?text=' + encodeURIComponent(money ? `Здравствуйте! По расчёту на вашем сайте за месяц без ответа остаётся ${miss} ${/(?<!1)[234]$/.test(miss) ? 'человека' : 'человек'}, средний заказ ${tg(sum)}. Выходит около ${tg(money)} в месяц. Хочу разобраться`.replace(/\u00a0/g, ' ') : 'Здравствуйте! Хочу посчитать, сколько заявок у нас теряется');
  const n = Math.min(miss, 70); while (dyry.length > n) dyry.pop(); while (dyry.length < n) { const i = dyry.length; dyry.push({ a: (i * .61803 + .17) % 1, b: .12 + (i * .7549 + .3) % 1 * .5, l: 0, m: .16 + (i * .5698) % 1 * .34, v: .5 + (i * .37) % 1 }); }
}
$('f').addEventListener('input', count); $('f').addEventListener('submit', e => e.preventDefault());
$('q3').addEventListener('blur', () => { const n = num('q3', 99999999); $('q3').value = n ? n.toLocaleString('ru-RU').replace(/\s/g, ' ') : ''; });
document.querySelectorAll('#f input').forEach(i => i.addEventListener('focus', () => i.select())); count();

/* ---------- Первый экран и финал ---------- */
const slova = (big, small, bg, fg, pos) => (cols, rows, f) => {
  const wide = f.w / f.h > .85, L = wide ? big : small, m = Math.round((16 + (wide ? clamp(f.w * .04, 18, 60) : 16)) / f.w * cols), inn = cols - m * 2, out = [];
  if (wide) L.forEach(l => out.push({ t: l.t, x: m, y: Math.round(rows * l.y), w: Math.round(inn * l.w), h: Math.round(rows * l.h) }));
  else { // на телефоне три строки занимают место между шапкой и биркой
    const A = pos.a / f.h, st = Math.min((1 - (pos.l + 34) / f.h - A) / 3, .182), lh = st * .8;
    L.forEach((t, i) => out.push({ t, x: m, y: Math.round(rows * (A + st * i + lh)), w: inn, h: Math.round(rows * lh) }));
  }
  f.band = wide ? rows - 15 : -99; return words(cols, rows, out, bg, fg);
};
let fH, fF, fO, znaki = [], step = -1, was = 0, wave = 1;
function build() {
  const sw = w => w > 900 ? clamp(w / 160, 7.5, 13) : w / 78;
  fH = new Fabric($('hero'), sw, slova([{ t: 'ВСЁ', y: .455, h: .25, w: .435 }, { t: 'СВЯЗАНО', y: .80, h: .27, w: 1 }], ['ВСЁ', 'СВЯ', 'ЗАНО'], KOB, ROZ, { a: 112, l: 196 }));
  fF = new Fabric($('fin'), sw, slova([{ t: 'СВЯЖЕМСЯ?', y: .52, h: .33, w: 1 }], ['СВЯ', 'ЖЕМ', 'СЯ?'], ROZ, KOB, { a: 84, l: 262 }));
  fO = new Fabric($('obr'), w => w / 52, (c, r) => { znaki = ZN.map((_, i) => znak(i)(c, r)); const im = new ImageData(c, r); im.data.set(znaki[Math.max(0, step)].data); return im; });
  fD = new Fabric($('dyr'), w => w / (tel() ? 46 : 62), (c, r) => { const im = new ImageData(c, r); return im; }); fO.cloth = fD.cloth = .55;
}

/* ---------- Текст под полотном ---------- */
$('rech').innerHTML = $('rech').innerHTML.replace(/&nbsp;|\u00a0/g, ' ').split(' ').map(w => `<span>${w}</span>`).join(''); const slov = [...$('rech').children];

/* ---------- Нитка и клубок ---------- */
const nit = $('nit'), nx = nit.getContext('2d'), kl = $('klubok'); let nitOn = false, fx = innerWidth / 2;
function yarn(x0, y0, x1, y1, col, dark) {
  const c = nx, w = tel() ? 3.4 : 5, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(24, Math.round(L / 5)), mx = (x0 + x1) / 2, my = Math.max(y0, y1) + 30 - Math.abs(x1 - x0) * .05, pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), e = t * t, k = Math.pow(1 - t, 1.3) * w * 1.7, s = t * L / (w * 2.3); pts.push([a * x0 + b * mx + e * x1 + Math.sin(s) * k, a * y0 + b * my + e * y1 + Math.cos(s * 1.0) * k * .4]); }
  c.lineCap = c.lineJoin = 'round'; const go = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  c.strokeStyle = dark; c.lineWidth = w + 2.5; go(); c.strokeStyle = col; c.lineWidth = w; go(); c.strokeStyle = '#ffffff40'; c.lineWidth = w * .32; c.setLineDash([w * .9, w * 1.1]); go(); c.setLineDash([]);
}

/* ---------- Кадр ---------- */
let y = scrollY, t0 = performance.now(), last = t0, intro = 0, slow = 0, cnt = 0, shiftT = 0, shift = 0, odd = 0, kx = 0;
const topOf = el => { let t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; }; let P = {};
const measure = () => { P = { h: innerHeight, p: [topOf($('polotno')), $('polotno').offsetHeight], s: [topOf($('svyaz')), $('svyaz').offsetHeight], f: [topOf($('final')), $('final').offsetHeight], c: topOf($('stopka')), d: [topOf($('dyr').parentNode), $('dyr').offsetHeight] }; };
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(60, now - last), t = (now - t0) / 1000; last = now; const vh = P.h;
  y += (scrollY - y) * (1 - Math.pow(.0009, dt / 1000 * 1.9)); if (Math.abs(scrollY - y) < .3) y = scrollY;
  hand.x += (hand.tx - hand.x) * .14; hand.y += (hand.ty - hand.y) * .14; hand.f += (hand.tf - hand.f) * .07; odd ^= 1; let heavy = false;
  if (nitOn) { nx.clearRect(0, 0, nit.width, nit.height); nitOn = false; }
  /* первый экран */
  const u = (y - P.p[0]) / (P.p[1] - vh);
  if (intro < 1) intro = Math.min(1, intro + dt / 1750);
  const un = map(u, .03, .56), ball = ease(map(u, .03, .3)) * (1 - map((y - P.f[0]) / (P.f[1] - vh), .47, .92));
  if (u < 1.05) {
    const fr = intro < 1 ? ease(intro) * .999 : 1 - un; fH.front = fr; fH.mouse = [hand.x, hand.y - ($('hero').getBoundingClientRect().top), hand.f]; fH.cv.style.visibility = fr <= 0 ? 'hidden' : '';
    if (fr > 0 && u < .6) { heavy = true;
      if (fH.band > 0 && now - shiftT > 130) { shiftT = now; shift++; band(fH.im, fH.band, shift, KOB, ROZ); fH.re(); }
      fH.draw(t); }
    const fy = (1 - fr) * fH.h - 16; $('birka').classList.toggle('v', intro >= 1);
    const fall = map(u, .08, .4); $('birka').style.transform = fall ? `translate(${fall * 3}vw,${fall * fall * 130}vh) rotate(${fall * 19}deg)` : ''; $('birka').style.visibility = fall >= 1 ? 'hidden' : '';
    const ry = $('ryad'); if (intro < 1) { ry.style.opacity = intro < .8 ? 1 : 0; ry.style.transform = `translate(${tel() ? 14 : 24}px,${clamp(fy - 34, 60, vh)}px)`; ry.textContent = `связано ${Math.round(fr * 100)}%`; } else ry.style.opacity = 0;
    const k = map(u, .4, .9) * (slov.length + 5); slov.forEach((s, i) => { s.style.opacity = .14 + .86 * clamp((k - i) / 4); });
    if (un > 0 && un < 1) { const want = innerWidth * (.5 + .44 * Math.sin(un * 44)); fx += (want - fx) * .25; const r = kl.getBoundingClientRect(); yarn(fx, fy + 3, r.left + r.width * .45, r.top + r.height * .3, '#3049d8', '#18257e'); nitOn = true; }
  }
  /* работы */
  if (y > P.c - vh * 2.4 && y < P.s[0] + vh) cases.forEach((o, i) => {
    const tp = P.c + i * vh - y, near = tp < vh * 1.02 && tp > -vh * 1.1; const next = clamp(1 - (tp + vh) / vh);
    if (i < cases.length - 1) { o.vn.style.transform = next > 0 && next < 1.01 ? `scale(${1 - .07 * next})` : ''; o.ten.style.opacity = next * .62; }
    if (!near || !o.tex) { if (o.play) { o.v.pause(); o.play = 0; } return; }
    const m = o.flat ? 1 : map(tp, vh * .6, vh * .015);
    if (m < 1) { if (m !== o.m || o.dirty || o.cv.hidden) { o.cv.hidden = false; K.draw(o.cv, { photo: true, w: o.css * Q, cols: o.cols, rows: o.rows, tex: o.tex, size: o.sz, fit: o.fit, eye: o.eye, morph: m, cloth: (1 - m) * .8, t, mouse: [0, 0, 0] }); o.dirty = 0; heavy = true; } } else if (!o.cv.hidden) o.cv.hidden = true;
    if ((m > .75) !== !!o.on) { o.on = m > .75; o.el.classList.toggle('live', o.on); if (o.on && o.v.src) { o.v.currentTime = 0; } }
    const pl = o.on && next < .85; if (pl !== !!o.play) { o.play = pl; pl ? o.v.play().catch(() => {}) : o.v.pause(); } o.m = m;
  });
  /* что с чем связываю */
  const s = (y - P.s[0]) / (P.s[1] - vh);
  if (s > -.35 && s < 1.2) {
    const n = clamp(Math.floor(clamp(s) * 5), 0, 4); $('cep').lastElementChild.style.strokeDashoffset = 1 - clamp((clamp(s) * 5 + .55) / 5);
    if (n !== step) { step = n; [...$('shag').children].forEach((d, i) => { d.classList.toggle('v', i === n); d.classList.toggle('do', i < n); }); [...$('uzly').children].forEach((l, i) => l.firstChild.classList.toggle('v', i <= n)); wave = 0; }
    if (wave < 1) { const r = fO.rows, a = Math.floor(wave * r); wave = Math.min(1, wave + dt / 620); const b = Math.ceil(wave * r); for (let q = a; q < b; q++) { const k = (r - 1 - q) * fO.cols * 4; if (k >= 0) fO.im.data.set(znaki[step].subarray ? znaki[step].subarray(k, k + fO.cols * 4) : znaki[step].data.subarray(k, k + fO.cols * 4), k); } fO.re(); }
    const r = fO.cv.getBoundingClientRect(); fO.mouse = [hand.x - r.left, hand.y - r.top, hand.f]; fO.draw(t); heavy = true;
  }
  /* спущенные петли */
  if (y + vh > P.d[0] - 80 && y < P.d[0] + P.d[1] + 80) {
    const { cols, rows, im } = fD, d = im.data; for (let i = 0; i < d.length; i += 4) { d[i] = TOM[0]; d[i + 1] = TOM[1]; d[i + 2] = TOM[2]; d[i + 3] = 255; }
    dyry.forEach(h => { h.l += (h.m - h.l) * (1 - Math.pow(.5, dt / 900 * h.v)); const c = 2 + Math.floor(h.a * (cols - 4)), r0 = Math.floor(h.b * rows), n = Math.floor(h.l * rows); for (let k = 0; k < n; k++) { const i = ((r0 + k) * cols + c) * 4; if (i < d.length) d[i + 3] = 128; } });
    const r = fD.cv.getBoundingClientRect(); fD.re(); fD.mouse = [hand.x - r.left, hand.y - r.top, hand.f]; fD.draw(t); heavy = true;
  }
  /* финал */
  const f = (y - P.f[0]) / (P.f[1] - vh);
  if (f > -.6) { const fr = map(f, .46, .94), g = map(f, -.2, .32); ryN.style.strokeDashoffset = 1 - g; ryLi.forEach((l, i) => { l.style.opacity = .16 + .84 * clamp(g * 4.6 - i); }); fF.front = fr; fF.cv.style.visibility = fr <= 0 ? 'hidden' : '';
    if (fr > 0) { fF.mouse = [hand.x + 16, hand.y + 16, hand.f]; if (fF.band > 0 && now - shiftT > 130) { shiftT = now; shift++; band(fF.im, fF.band, shift, ROZ, KOB); fF.re(); } fF.draw(t); heavy = true; }
    $('birka2').classList.toggle('v', f > .945);
    if (fr > 0 && fr < 1) { const want = innerWidth * (.5 + .44 * Math.sin(fr * 40)); fx += (want - fx) * .25; const r = kl.getBoundingClientRect(); yarn(fx, (1 - fr) * vh, r.left + r.width * .45, r.top + r.height * .3, '#f6d3d0', '#a57f86'); nitOn = true; } }
  kl.style.scale = ball < .02 ? 0 : ball; kx += ((y > P.s[0] - vh * .5 && y < P.f[0] + (P.f[1] - vh) * .4 ? 150 : 0) - kx) * .07; kl.style.translate = `${kx.toFixed(1)}px 0`; kl.firstElementChild.style.transform = `rotate(${(y * .22 + kx * 1.4).toFixed(1)}deg)`; kl.style.visibility = ball < .02 ? 'hidden' : '';
  /* если компьютер не успевает, петли рисуются чуть мягче */
  if (heavy && document.visibilityState === 'visible') { cnt++; slow += dt; if (cnt === 50) { if (slow / cnt > 27 && Q > .8) { Q = Math.max(.8, Q * .78); resize(true); } cnt = slow = 0; } }
}
function resize(force) {
  const w = innerWidth, h = innerHeight; if (force !== true && w === was && Math.abs(h - P.h) < 130) return; was = w; // адресная строка телефона не пересобирает полотно
  nit.width = w * Q; nit.height = h * Q; nx.setTransform(Q, 0, 0, Q, 0, 0); [fH, fF, fO, fD].forEach(f => f.size()); [[fH, KOB, ROZ], [fF, ROZ, KOB]].forEach(([f, a, b]) => { if (f.band > 0) { band(f.im, f.band, shift, a, b); f.re(); } }); cases.forEach(sizeCase); measure();
}
document.querySelectorAll('#uzly button').forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: P.s[0] + (P.s[1] - P.h) * (i + .5) / 5, behavior: 'smooth' })));
if (tiho || !K) { // без движения: полотно стоит, работы сразу видны
  document.querySelectorAll('.birka').forEach(b => b.classList.add('v')); cases.forEach(o => { o.cv.hidden = true; });
  if (K) document.fonts.load('900 40px G', 'Ж').then(() => { build(); fD.im.data.forEach((_, i, d) => { d[i] = [...TOM, 255][i % 4]; }); fD.re(); [fH, fF, fO, fD].forEach(f => f.draw(1)); }); else D.classList.add('nogl');
} else document.fonts.load('900 40px G', 'Ж').then(() => { build(); was = 0; measure(); resize(); if (scrollY > innerHeight * .3) intro = 1; addEventListener('resize', resize); new ResizeObserver(measure).observe(document.body); t0 = last = performance.now(); requestAnimationFrame(frame); window.__ok = 1; });
