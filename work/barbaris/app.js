(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const U = (id, w) => `https://images.unsplash.com/${id}?w=${w}&q=72&auto=format&fit=crop`;
const NB = ' ';

/* ---------- data ---------- */
const SERV = [
  { id: 'polu', ru: 'Полубокс', en: 'The polubox', dr: 'Фирменная. Короткие виски, ровный переход', de: 'Our signature. Short sides, clean taper', min: 40, p: 7000, tag: true },
  { id: 'cut', ru: 'Мужская стрижка', en: 'Haircut', dr: 'Ножницы и машинка, мытьё, укладка', de: 'Scissors and clippers, wash, styling', min: 50, p: 8000 },
  { id: 'fade', ru: 'Фейд', en: 'Skin fade', dr: 'Переход от нуля, контур бритвой', de: 'Down to the skin, razor line-up', min: 60, p: 9500 },
  { id: 'beard', ru: 'Борода и горячее полотенце', en: 'Beard + hot towel', dr: 'Форма, контур, масло', de: 'Shape, line-up, oil', min: 30, p: 5000 },
  { id: 'combo', ru: 'Стрижка и борода', en: 'Haircut + beard', dr: 'Всё сразу, со скидкой 500 ₸', de: 'Both at once, 500 ₸ off', min: 80, p: 12500 },
  { id: 'buzz', ru: 'Под машинку', en: 'Buzz cut', dr: 'Одна насадка, 20 минут', de: 'One guard, 20 minutes', min: 20, p: 4000 },
  { id: 'kid', ru: 'Детская стрижка', en: 'Kids cut', dr: 'До 12 лет, мультики на планшете', de: 'Under 12, cartoons on a tablet', min: 40, p: 6000 },
];
const BARB = [
  { id: 'arman', ru: 'Арман', en: 'Arman', img: 'photo-1768742466927-42153b867e8b', sr: 'Фейды и тейперы', se: 'Fades and tapers' },
  { id: 'timur', ru: 'Тимур', en: 'Timur', img: 'photo-1599834562135-b6fc90e642ca', sr: 'Классика и полубокс', se: 'Classic cuts and the polubox' },
  { id: 'daniyar', ru: 'Данияр', en: 'Daniyar', img: 'photo-1562004760-aceed7bb0fe3', sr: 'Борода и опасная бритва', se: 'Beards and straight razor' },
  { id: 'sasha', ru: 'Саша', en: 'Sasha', img: 'photo-1764592358977-a181a6e71af4', sr: 'Длинные и детские', se: 'Longer hair and kids' },
];
const BACKS = [
  { img: 'photo-1568339434343-2a640a1a9946', ru: 'Скин-фейд и пробор', en: 'Skin fade + hard part', m: 'arman', p: 9500 },
  { img: 'photo-1772442088712-df1780cbb709', ru: 'Классический полубокс', en: 'Classic polubox', m: 'timur', p: 7000 },
  { img: 'photo-1578390432942-d323db577792', ru: 'Тейпер с текстурой', en: 'Textured taper', m: 'sasha', p: 8000 },
  { img: 'photo-1517832606299-7ae9b720a186', ru: 'Затылок под ноль', en: 'Zero at the back', m: 'arman', p: 9500 },
];
const PRODS = [
  { img: 'photo-1586444185860-77c5f2a17d65', ru: 'Матовая глина', en: 'Matte clay', p: 6500 },
  { img: 'photo-1758887260983-c171388cf56f', ru: 'Масло для бороды', en: 'Beard oil', p: 5500 },
  { img: 'photo-1577467014381-aa7c13dbf331', ru: 'Пудра для объёма', en: 'Volume powder', p: 4900 },
];

/* ---------- strings ---------- */
const EN = {
  'n-prices': 'Prices', 'n-barbers': 'Barbers', 'n-works': 'Cuts', 'n-where': 'Find us',
  'own-t': 'Owner’s view', 'own-s': 'Owner', 'b-book': 'Book', 'b-book-min': 'Book in a minute', 'b-prices': 'Prices',
  'h-eye': 'Barbershop · Almaty, 64 Zhibek Zholy', 'h-lead': 'You pick the cut and the barber. We do the rest.',
  'h-note': 'Named after the barberry candy every Soviet kid knew: red, striped, and one is never enough. Same with a good haircut.',
  'h-next': 'Next free chair', 'o-hero': 'The site books clients while you cut. Leave the phone alone.',
  'p-t1': 'See the price', 'p-t2': 'before the chair.', 'p-sub': 'No “from” and no “ask your barber”. The price you see is the price you pay.',
  'o-prices': 'Prices up front, fewer “how much?” DMs.',
  'nt-t1': 'Book at 00:40.', 'nt-t2': 'Sit at 14:00.', 'nt-big': 'Nobody should have to text a barber at midnight to get in tomorrow.',
  'nt-sub': 'A 2,000 ₸ Kaspi deposit goes toward your cut. Cancel or move it for free up to 3 hours before.',
  'o-night': 'Midnight bookings come in on their own. A 2,000 ₸ deposit filters out no-shows.',
  'nt-date': 'Saturday, 13 December', 'nt-now': 'now', 'nt-n1': 'Booking confirmed', 'nt-n2': 'Sat, 14:00 · Skin fade · Timur',
  'nt-n3': 'Deposit 2,000 ₸ · Kaspi ✓', 'nt-later': '2 hours before', 'nt-n4': 'See you at 14:00. Courtyard entrance, door 2.',
  'br-t1': 'The barbers.', 'br-t2': 'Your pick.', 'o-barbers': 'Each barber has their own schedule and their own regulars.',
  'bk-t1': 'See the back', 'bk-t2': 'before you sit.', 'o-backs': 'Photos of real cuts sell the haircut before the client sits down.',
  'sh-t1': 'Products on the shelf,', 'sh-t2': 'gift cards in the drawer.', 'o-shop': 'Extra sales without a chair: products and gift cards for birthdays and Feb 23.',
  'sh-sub': 'Whatever your barber used on you is on the shelf by the till.', 'sh-ck': 'Gift card',
  'sh-cd': 'For a birthday, Feb 23 or no reason at all. Digital, lands in WhatsApp in a minute.', 'sh-cb': 'Send a gift card',
  'rv-src': 'on 2GIS · 612 ratings', 'rv-t1': 'Reviews', 'rv-t2': 'do our selling.', 'o-reviews': 'Your best 2GIS reviews, right next to the booking button.',
  'rv1': 'Came in with a Pinterest photo and walked out wearing it. Thanks, Timur.', 'rv1a': 'Yerlan', 'rv1b': 'skin fade, 2 weeks ago',
  'rv2': 'Booked at 1am after my shift, was in the chair by 11. Not a single phone call.', 'rv2a': 'Ruslan', 'rv2b': 'polubox, a month ago',
  'rv3': 'They cut my son’s hair calmly, cartoons on a tablet, nobody rushes. Now we come together.', 'rv3a': 'Aigerim', 'rv3b': 'kids cut',
  'wh-t1': '64 Zhibek Zholy.', 'wh-t2': 'Courtyard entrance.', 'o-where': 'Address and hours match 2GIS and Yandex Maps, so nobody gets lost.',
  'wh-h': 'Hours', 'wh-hv': 'Every day 10:00–22:00', 'wh-m': 'Getting here', 'wh-mv': '3 minutes on foot from Zhibek Zholy metro',
  'wh-p': 'By car', 'wh-pv': 'Parking in the courtyard', 'wh-2gis': 'Open in 2GIS', 'wh-ya': 'Yandex Maps', 'wh-street': 'ZHIBEK ZHOLY',
  'wh-cap': 'Gate with the striped pole, come into the courtyard', 'wh-rent': 'Hiring: chair for rent, 120,000 ₸ a month. Ask at the front desk.', 'f-book': 'Book online', 'f-2gis': '2GIS',
  'c-t1': 'Booking.', 'c-t2': 'Under a minute.', 'c-s1': 'Service', 'c-s2': 'Barber', 'c-s3': 'Time', 'c-s4': 'Kaspi 2,000 ₸', 'c-b': 'Pick a time',
  'o-cta': 'Like it? I build this for barbershops: <a href="https://token1267.github.io/en/">token1267.github.io</a>',
  'f-addr': 'Almaty, 64 Zhibek Zholy · every day 10:00–22:00',
  'f-demo': 'Created by <a href="https://token1267.github.io/en/">Tolybay</a>',
};
const T = {
  ru: { today: 'сегодня', tmr: 'завтра', at: 'в', wd: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], mon: ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
    s1: 'Что делаем?', s2: 'Кто стрижёт?', s3: 'Когда?', s4: 'Держим кресло', next: 'Дальше', pay: 'Оплатить 2 000 ₸', paying: 'Проверяем оплату…', close: 'Готово',
    any: 'Любой свободный', anyS: 'Самое раннее время', min: 'мин', free: 'свободен', near: 'Ближайшее', toB: 'Записаться к', noSlots: 'На этот день всё занято. Выберите другой.',
    name: 'Имя', phone: 'Телефон', rem: 'Напомнить за 2 часа', agree: 'Согласен на обработку персональных данных для записи',
    hold: 'Кресло держим', holdOut: 'Время вышло, выберите слот заново', badName: 'Как к вам обращаться?', badPhone: 'Нужно 10 цифр после +7', badAgree: 'Нужна галочка согласия',
    kaspi: 'Предоплата засчитается в стрижку. Отмена бесплатно за 3 часа.',
    doneT: 'Кресло за вами', doneP: 'Напомним в {r} за 2 часа. Предоплата 2 000 ₸ засчитана.', ics: 'В календарь', total: 'К оплате на месте',
    toast: { call: 'Мастера сейчас стригут, трубку возьмут не сразу. Выберите время онлайн, это быстрее звонка.', wa: 'Пока мастер стрижёт, ответ в WhatsApp придёт не сразу. Выберите время онлайн, это займёт минуту.', cert: 'Сертификат оформит администратор: выберите сумму, оплатите в Kaspi, и он придёт в WhatsApp.' },
    open: 'Сейчас открыто · до 22:00', closed: 'Сейчас закрыто · откроемся в 10:00' },
  en: { today: 'today', tmr: 'tomorrow', at: 'at', wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], mon: ['January','February','March','April','May','June','July','August','September','October','November','December'],
    s1: 'What are we doing?', s2: 'Who’s cutting?', s3: 'When?', s4: 'Holding your chair', next: 'Next', pay: 'Pay 2,000 ₸', paying: 'Checking payment…', close: 'Done',
    any: 'Whoever’s free', anyS: 'Earliest time', min: 'min', free: 'free', near: 'Next free', toB: 'Book with', noSlots: 'Fully booked that day. Try another.',
    name: 'Name', phone: 'Phone', rem: 'Remind me 2 hours before', agree: 'I agree to my data being used for this booking',
    hold: 'Chair held for', holdOut: 'Time’s up, pick a slot again', badName: 'What should we call you?', badPhone: 'Need 10 digits after +7', badAgree: 'Please tick the consent box',
    kaspi: 'The deposit goes toward your cut. Free cancellation up to 3 hours before.',
    doneT: 'The chair is yours', doneP: 'We’ll remind you on {r} 2 hours before. 2,000 ₸ deposit received.', ics: 'Add to calendar', total: 'Pay at the shop',
    toast: { call: 'The barbers are mid-cut and may not pick up. Booking online is faster than a call.', wa: 'While the barber’s cutting, WhatsApp replies can take a while. Pick a time online, it takes a minute.', cert: 'The front desk sets it up: choose an amount, pay with Kaspi, and it lands in WhatsApp.' },
    open: 'Open now · until 22:00', closed: 'Closed now · opens at 10:00' },
};

let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ru';
const RU = {};
$$('[data-i]').forEach(el => { RU[el.dataset.i] = el.innerHTML; });
const L = () => T[lang];
const nm = o => o[lang] || o.ru;
const money = n => lang === 'ru' ? n.toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₸' : n.toLocaleString('en-US') + NB + '₸';
const num = n => lang === 'ru' ? n.toLocaleString('ru-RU').replace(/\s/g, NB) : n.toLocaleString('en-US');

/* ---------- Almaty time (UTC+5) ---------- */
function nowA() {
  const d = new Date(Date.now() + 5 * 36e5);
  return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), da: d.getUTCDate(), wd: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
function dayInfo(i) {
  const n = nowA(); const d = new Date(Date.UTC(n.y, n.mo, n.da + i));
  return { i, y: d.getUTCFullYear(), mo: d.getUTCMonth(), da: d.getUTCDate(), wd: d.getUTCDay() };
}
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 100; }
function busy(b, di, m) {
  const d = dayInfo(di);
  return hash(`${b}-${d.y}${d.mo}${d.da}-${m}`) < 46;
}
function slotsFor(b, di, dur = 40) {
  const out = []; const n = nowA();
  for (let m = 600; m <= 1320 - dur; m += 20) {
    const past = di === 0 && m < n.min + 30;
    const free = b === 'any' ? BARB.some(x => !busy(x.id, di, m)) : !busy(b, di, m);
    out.push({ m, ok: !past && free });
  }
  return out;
}
function dayWord(di) {
  const d = dayInfo(di);
  if (di === 0) return L().today;
  if (di === 1) return L().tmr;
  return L().wd[d.wd];
}
function nextFree(b) {
  for (let di = 0; di < 7; di++) {
    const s = slotsFor(b, di).find(x => x.ok);
    if (s) return `${dayWord(di)} ${L().at} ${hm(s.m)}`;
  }
  return '—';
}

/* ---------- render dynamic parts ---------- */
function renderPrices() {
  $('#plist').innerHTML = SERV.map((s, i) => `<li data-k="${i}" tabindex="0"><span class="pn">${nm(s)}${s.tag ? `<span class="tag">${lang === 'ru' ? 'фирменная' : 'signature'}</span>` : ''}</span><span class="pd">${lang === 'ru' ? s.dr : s.de}</span><span class="pt">${s.min}${NB}${L().min}</span><span class="pp">${money(s.p)}</span></li>`).join('');
  setBig(0);
}
function setBig(i) {
  const s = SERV[i]; const el = $('#bpNum');
  $('#bpName').textContent = nm(s);
  $$('#plist li').forEach((li, k) => li.classList.toggle('on', k === i));
  if (window.gsap) {
    const o = { v: parseInt(el.dataset.v || s.p, 10) };
    gsap.to(o, { v: s.p, duration: .5, ease: 'power3.out', onUpdate: () => { el.textContent = num(Math.round(o.v / 100) * 100); } });
  } else el.textContent = num(s.p);
  el.dataset.v = s.p;
}
function renderBarbers() {
  $('#bcards').innerHTML = BARB.map(b => `<button class="bc" type="button" data-b="${b.id}">
    <span class="bc-mir"><img loading="lazy" alt="${nm(b)}" src="${U(b.img, 520)}" srcset="${U(b.img, 360)} 360w, ${U(b.img, 640)} 640w" sizes="(max-width:900px) 46vw, 23vw"><span class="bc-free">${L().near}: ${nextFree(b.id)}</span></span>
    <span class="bc-n">${nm(b)}</span><span class="bc-s">${lang === 'ru' ? b.sr : b.se}</span><span class="bc-go">${L().toB} ${lang === 'ru' ? dative(b.ru) : nm(b)} →</span></button>`).join('');
}
function dative(n) { return ({ 'Арман': 'Арману', 'Тимур': 'Тимуру', 'Данияр': 'Данияру', 'Саша': 'Саше' })[n] || n; }
function renderBacks() {
  const b = id => nm(BARB.find(x => x.id === id));
  $('#track').innerHTML = BACKS.map(x => `<figure class="bw"><div class="bw-img"><img loading="lazy" alt="${nm(x)}" src="${U(x.img, 700)}" srcset="${U(x.img, 420)} 420w, ${U(x.img, 880)} 880w" sizes="(max-width:900px) 78vw, 30vw"></div>
    <figcaption class="bw-cap"><div><div class="bw-n">${nm(x)}</div><div class="bw-m">${lang === 'ru' ? 'мастер' : 'by'} ${b(x.m)}</div></div><div class="bw-p">${money(x.p)}</div></figcaption></figure>`).join('')
    + `<div class="bw-end"><p>${lang === 'ru' ? 'Ваш затылок —<br>следующий.' : 'Your back of the head<br>is next.'}</p><button class="btn btn-red js-book" type="button">${lang === 'ru' ? 'Записаться' : 'Book'}</button></div>`;
}
function renderProds() {
  $('#prods').innerHTML = PRODS.map(p => `<div class="pr"><div class="pr-img"><img loading="lazy" alt="${nm(p)}" src="${U(p.img, 420)}"></div><div class="pr-b"><span class="pr-n">${nm(p)}</span><span class="pr-p">${money(p.p)}</span></div></div>`).join('');
}
function renderLive() {
  $$('.js-next').forEach(e => { e.textContent = nextFree('any'); });
  const n = nowA(); const open = n.min >= 600 && n.min < 1320;
  const st = $('#status'); st.textContent = open ? L().open : L().closed;
  st.parentElement.classList.toggle('closed', !open);
}
function applyLang() {
  document.documentElement.lang = lang;
  $$('[data-i]').forEach(el => { const k = el.dataset.i; const v = lang === 'en' ? EN[k] : RU[k]; if (v != null) el.innerHTML = v; });
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  document.title = lang === 'en' ? 'Barbaris — barbershop in Almaty, book online in a minute' : 'Барбарис — барбершоп в Алматы, запись онлайн за минуту';
  $('#rateNum').textContent = lang === 'ru' ? '4,9' : '4.9';
  renderPrices(); renderBarbers(); renderBacks(); renderProds(); renderLive();
  $$('img[data-u]').forEach(i => { if (!i.src) i.src = U(i.dataset.u, i.dataset.w); });
  if (bk.open) drawStep();
  if (window.ScrollTrigger) requestAnimationFrame(() => ScrollTrigger.refresh());
}
$$('.lang button').forEach(b => b.addEventListener('click', () => {
  if (lang === b.dataset.lang) return;
  lang = b.dataset.lang;
  const u = new URL(location.href); if (lang === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
  history.replaceState(null, '', u);
  applyLang();
}));

/* ---------- owner toggle ---------- */
const ownT = $('#ownT');
if (localStorage.getItem('pb-owner') === '0') document.body.classList.remove('owner');
const syncOwn = () => ownT.setAttribute('aria-pressed', document.body.classList.contains('owner'));
syncOwn();
ownT.addEventListener('click', () => {
  document.body.classList.toggle('owner'); syncOwn();
  localStorage.setItem('pb-owner', document.body.classList.contains('owner') ? '1' : '0');
  if (window.ScrollTrigger) ScrollTrigger.refresh();
});

/* ---------- toast ---------- */
let tt;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3800); }
document.addEventListener('click', e => {
  const d = e.target.closest('.js-demo'); if (d) { e.preventDefault(); toast(L().toast[d.dataset.demo]); if (d.dataset.demo !== 'cert') setTimeout(() => openBk(), 900); return; }
  const b = e.target.closest('.js-book'); if (b) { openBk(); return; }
  const c = e.target.closest('.bc'); if (c) { openBk({ bar: c.dataset.b, step: 0 }); return; }
  const li = e.target.closest('#plist li'); if (li) { openBk({ svc: SERV[+li.dataset.k].id }); }
});
document.addEventListener('mouseover', e => { const li = e.target.closest('#plist li'); if (li && matchMedia('(hover:hover)').matches) setBig(+li.dataset.k); });
document.addEventListener('keydown', e => { if (e.key === 'Enter') { const li = e.target.closest && e.target.closest('#plist li'); if (li) openBk({ svc: SERV[+li.dataset.k].id }); } if (e.key === 'Escape' && bk.open) closeBk(); });

/* ---------- booking ---------- */
const bk = { open: false, step: 0, svc: null, bar: null, day: 0, slot: null, name: '', phone: '', rem: 'wa', agree: false, hold: 0, timer: null, paying: false };
const elBk = $('#bk');
function openBk(pre = {}) {
  Object.assign(bk, { step: 0, slot: null, paying: false }, pre);
  if (pre.svc) bk.step = 1;
  if (bk.day == null) bk.day = 0;
  // jump to first day with free slots
  bk.open = true; elBk.classList.add('open'); elBk.setAttribute('aria-hidden', 'false'); document.body.classList.add('bk-on');
  window.__lenis && window.__lenis.stop();
  drawStep();
  setTimeout(() => $('#bkNext').focus({ preventScroll: true }), 400);
}
function closeBk() {
  bk.open = false; elBk.classList.remove('open'); elBk.setAttribute('aria-hidden', 'true'); document.body.classList.remove('bk-on');
  clearInterval(bk.timer); window.__lenis && window.__lenis.start();
}
$$('[data-close]', elBk).forEach(b => b.addEventListener('click', closeBk));
$('#bkBack').addEventListener('click', () => { if (bk.step > 0 && bk.step < 4) { bk.step--; drawStep(); } });
$('#bkNext').addEventListener('click', next);

const svc = () => SERV.find(s => s.id === bk.svc);
function summary() {
  const p = [];
  if (svc()) p.push(`<b>${nm(svc())}</b>`);
  if (bk.bar) p.push(bk.bar === 'any' ? L().any : nm(BARB.find(b => b.id === bk.bar)));
  if (bk.slot != null) p.push(`${dayWord(bk.day)} ${hm(bk.slot)}`);
  const s = svc();
  return p.join(' · ') + (s ? `<br>${money(s.p)}` : '');
}
function drawStep() {
  const body = $('#bkBody'); const nx = $('#bkNext'); const L0 = L();
  $('#bkTitle').textContent = [L0.s1, L0.s2, L0.s3, L0.s4, L0.doneT][bk.step];
  $('#bkBack').hidden = bk.step === 0 || bk.step === 4;
  $$('.bk-prog i').forEach((i, k) => i.classList.toggle('on', k <= Math.min(bk.step, 3)));
  nx.textContent = bk.step === 3 ? (bk.paying ? L0.paying : L0.pay) : bk.step === 4 ? L0.close : L0.next;
  nx.disabled = (bk.step === 0 && !bk.svc) || (bk.step === 1 && !bk.bar) || (bk.step === 2 && bk.slot == null) || bk.paying;
  $('#bkSum').innerHTML = bk.step === 4 ? '' : summary();
  $('.bk-foot').style.display = bk.step === 4 ? 'none' : '';
  clearInterval(bk.timer);

  if (bk.step === 0) {
    body.innerHTML = SERV.map(s => `<button class="opt${bk.svc === s.id ? ' sel' : ''}" data-s="${s.id}" type="button"><b>${nm(s)}</b><small>${s.min} ${L0.min} · ${lang === 'ru' ? s.dr : s.de}</small><span class="op">${money(s.p)}</span></button>`).join('');
    $$('.opt', body).forEach(o => o.onclick = () => { bk.svc = o.dataset.s; bk.step = 1; drawStep(); });
  }
  if (bk.step === 1) {
    const any = `<button class="opt opt-b${bk.bar === 'any' ? ' sel' : ''}" data-b="any" type="button"><span class="any">?</span><b>${L0.any}</b><small>${L0.anyS}</small><span class="op">${nextFree('any')}</span></button>`;
    body.innerHTML = any + BARB.map(b => `<button class="opt opt-b${bk.bar === b.id ? ' sel' : ''}" data-b="${b.id}" type="button"><img alt="" src="${U(b.img, 120)}"><b>${nm(b)}</b><small>${lang === 'ru' ? b.sr : b.se}</small><span class="op">${nextFree(b.id)}</span></button>`).join('');
    $$('.opt', body).forEach(o => o.onclick = () => { bk.bar = o.dataset.b; bk.slot = null; bk.step = 2; drawStep(); });
  }
  if (bk.step === 2) {
    const dur = svc() ? svc().min : 40;
    if (!slotsFor(bk.bar, bk.day, dur).some(x => x.ok)) { for (let d = 0; d < 7; d++) if (slotsFor(bk.bar, d, dur).some(x => x.ok)) { bk.day = d; break; } }
    const days = Array.from({ length: 7 }, (_, i) => { const d = dayInfo(i); return `<button class="day${bk.day === i ? ' sel' : ''}" data-d="${i}" type="button">${i < 2 ? dayWord(i) : L0.wd[d.wd]}<b>${d.da}</b></button>`; }).join('');
    const sl = slotsFor(bk.bar, bk.day, dur);
    body.innerHTML = `<div class="days">${days}</div>` + (sl.some(x => x.ok) ? `<div class="slots">${sl.map(x => `<button class="slot${bk.slot === x.m ? ' sel' : ''}" data-m="${x.m}" type="button"${x.ok ? '' : ' disabled'}>${hm(x.m)}</button>`).join('')}</div>` : `<p class="hint">${L0.noSlots}</p>`);
    $$('.day', body).forEach(o => o.onclick = () => { bk.day = +o.dataset.d; bk.slot = null; drawStep(); });
    $$('.slot', body).forEach(o => o.onclick = () => { bk.slot = +o.dataset.m; drawStep(); });
  }
  if (bk.step === 3) {
    body.innerHTML = `<label class="fld" id="fN"><span>${L0.name}</span><input id="iName" autocomplete="given-name" value="${bk.name.replace(/"/g, '&quot;')}"></label><p class="err" id="eN"></p>
      <label class="fld" id="fP"><span>${L0.phone}</span><input id="iPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (7__) ___-__-__" value="${bk.phone}"></label><p class="err" id="eP"></p>
      <p class="fld"><span>${L0.rem}</span></p><div class="seg"><button type="button" data-r="wa" class="${bk.rem === 'wa' ? 'sel' : ''}">WhatsApp</button><button type="button" data-r="tg" class="${bk.rem === 'tg' ? 'sel' : ''}">Telegram</button></div>
      <label class="chk"><input type="checkbox" id="iAgree"${bk.agree ? ' checked' : ''}><span>${L0.agree}</span></label><p class="err" id="eA"></p>
      <div class="hold"><span>${L0.hold}</span><b id="holdT">5:00</b></div>
      <p class="hint"><span class="kaspi">K</span> ${L0.kaspi}</p>`;
    const ip = $('#iPhone'), inn = $('#iName');
    inn.oninput = () => { bk.name = inn.value; };
    ip.oninput = () => { ip.value = mask(ip.value); bk.phone = ip.value; };
    $('#iAgree').onchange = e => { bk.agree = e.target.checked; };
    $$('.seg button', body).forEach(b => b.onclick = () => { bk.rem = b.dataset.r; $$('.seg button', body).forEach(x => x.classList.toggle('sel', x === b)); });
    if (!bk.hold) bk.hold = Date.now() + 300000;
    const tick = () => { const s = Math.max(0, Math.round((bk.hold - Date.now()) / 1000)); const t = $('#holdT'); if (!t) return; t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) { clearInterval(bk.timer); bk.hold = 0; bk.slot = null; bk.step = 2; toast(L0.holdOut); drawStep(); } };
    tick(); bk.timer = setInterval(tick, 1000);
  }
  if (bk.step === 4) {
    const s = svc(); const b = bk.bar === 'any' ? L0.any : nm(BARB.find(x => x.id === bk.bar)); const d = dayInfo(bk.day);
    body.innerHTML = `<div class="done"><div class="done-pole"></div><h3>${L0.doneT}${bk.name ? ', ' + esc(bk.name.split(' ')[0]) : ''}</h3>
      <div class="ticket"><span>${dayWord(bk.day)}, ${d.da} ${lang === 'ru' ? L0.mon[d.mo] : L0.mon[d.mo]}</span><b>${hm(bk.slot)} · ${nm(s)}</b><span>${b} · ${lang === 'ru' ? 'Жибек Жолы, 64' : '64 Zhibek Zholy'}</span><span>${L0.total}: ${money(s.p - 2000)}</span></div>
      <p>${L0.doneP.replace('{r}', bk.rem === 'wa' ? 'WhatsApp' : 'Telegram')}</p>
      <div class="row" style="margin-top:22px"><button class="btn btn-ink" type="button" id="ics">${L0.ics}</button><button class="btn btn-ghost-ink" type="button" data-close2>${L0.close}</button></div></div>`;
    $('#ics').onclick = ics; $('[data-close2]', body).onclick = closeBk;
  }
}
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function mask(v) {
  let d = v.replace(/\D/g, '');
  if (d.length > 10 && (d[0] === '7' || d[0] === '8')) d = d.slice(1);
  if (d.length === 11) d = d.slice(1);
  d = d.slice(0, 10);
  if (!d) return '';
  let o = '+7 (' + d.slice(0, 3);
  if (d.length >= 3) o += ') ' + d.slice(3, 6);
  if (d.length >= 6) o += '-' + d.slice(6, 8);
  if (d.length >= 8) o += '-' + d.slice(8, 10);
  return o;
}
function next() {
  const L0 = L();
  if (bk.step < 3) { bk.step++; drawStep(); return; }
  if (bk.step === 3) {
    const okN = bk.name.trim().length > 1; const okP = bk.phone.replace(/\D/g, '').length === 11; const okA = bk.agree;
    $('#eN').textContent = okN ? '' : L0.badName; $('#fN').classList.toggle('bad', !okN);
    $('#eP').textContent = okP ? '' : L0.badPhone; $('#fP').classList.toggle('bad', !okP);
    $('#eA').textContent = okA ? '' : L0.badAgree;
    if (!okN || !okP || !okA) return;
    bk.paying = true; drawStep();
    setTimeout(() => { bk.paying = false; bk.hold = 0; bk.step = 4; drawStep(); }, 1300);
    return;
  }
  closeBk();
}
function ics() {
  const s = svc(); const d = dayInfo(bk.day);
  const st = new Date(Date.UTC(d.y, d.mo, d.da, 0, bk.slot) - 5 * 36e5);
  const f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Barbaris//RU', 'BEGIN:VEVENT', `UID:${Date.now()}@barbaris`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(st)}`, `DURATION:PT${s.min}M`,
    `SUMMARY:${lang === 'ru' ? 'Барбарис' : 'Barbaris'} — ${nm(s)}`, `LOCATION:${lang === 'ru' ? 'Алматы, Жибек Жолы, 64' : 'Almaty, 64 Zhibek Zholy'}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); a.download = 'barbaris.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- motion ---------- */
function motion() {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: .11 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -70 }); } }));
  }
  if (reduce) return;
  // hero intro
  gsap.from('.mark span', { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .1 });
  gsap.from(['.hero-eye', '.hero-foot', '.own-hero'], { y: 24, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, delay: .5 });
  gsap.to('.mark', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // titles
  $$('.sec .t').forEach(t => gsap.from($$('.ln > *', t), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: t, start: 'top 85%' } }));
  $$('.sec .own').forEach(o => gsap.from(o, { rotate: -12, scale: .8, opacity: 0, duration: .7, ease: 'back.out(2)', scrollTrigger: { trigger: o, start: 'top 90%' } }));
  // prices rows
  gsap.from('#plist li', { y: 20, opacity: 0, duration: .6, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: '#plist', start: 'top 80%' } });
  // phone notes
  const ph = gsap.timeline({ scrollTrigger: { trigger: '.phone', start: 'top 75%' } });
  ph.from('.phone', { y: 60, rotate: 6, opacity: 0, duration: 1, ease: 'expo.out' })
    .from('.ph-note:not(.ph-note2)', { y: -30, scale: .9, opacity: 0, duration: .7, ease: 'back.out(1.8)' }, '-=.3')
    .from('.ph-note2', { y: -20, opacity: 0, duration: .6, ease: 'power3.out' }, '+=.5');
  // barbers
  ScrollTrigger.batch('.bc', { start: 'top 88%', onEnter: els => gsap.from(els, { y: 70, opacity: 0, duration: 1, ease: 'expo.out', stagger: .1 }) });
  // backs horizontal
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const tr = $('#track');
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.backs', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true } });
  });
  // shop + reviews
  gsap.from('.pr, .cert', { y: 50, opacity: 0, duration: .9, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.shop-grid', start: 'top 82%' } });
  const rn = $('#rateNum'); const ro = { v: 0 };
  gsap.to(ro, { v: 4.9, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: rn, start: 'top 85%' }, onUpdate: () => { rn.textContent = ro.v.toFixed(1).replace('.', lang === 'ru' ? ',' : '.'); } });
  gsap.from('.rev', { y: 60, rotate: (i) => [-3, 2, -2][i], opacity: 0, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.rev-grid', start: 'top 85%' } });
  gsap.from('.map', { clipPath: 'inset(12% 12% 12% 12% round 22px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.map', start: 'top 80%' } });
  gsap.from('.steps li', { y: 20, opacity: 0, duration: .6, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '.steps', start: 'top 85%' } });
}

applyLang();
setInterval(renderLive, 60000);
if (document.readyState === 'complete') motion(); else addEventListener('load', motion);
})();
