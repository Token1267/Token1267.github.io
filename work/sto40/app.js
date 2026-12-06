const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = 'ru';
const nb = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const nbL = n => lang === 'en' ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : nb(n);

/* ---------- 3D-предметы: спрайт 6 × 6, 36 кадров на оборот ---------- */
const objs = $$('.obj').map((el, k) => {
  const name = el.dataset.o, large = el.classList.contains('o-cap') || el.classList.contains('o-calc2');
  el.style.backgroundImage = `url(obj/${name}-${large ? 'l' : 's'}.webp)`;
  return { el, k, base: [8, 30, 4, 22, 14][k] || 0, speed: [9, -7, 6, 8, -6][k] || 7, amp: [7, 9, 6, 5, 6][k] || 6, ph: k * 1.7, vis: true, f: -1, osc: name === 'calc', inHero: !!el.closest('.hero'), s: 1, y0: 0 };
});
const io = new IntersectionObserver(es => es.forEach(e => { const o = objs.find(o => o.el === e.target); if (o) o.vis = e.isIntersecting; }), { rootMargin: '100px' });
objs.forEach(o => io.observe(o.el));
let mx = 0, smx = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mx = e.clientX / innerWidth - .5; }, { passive: true });
let sy = 0, svel = 0, spin = 0;
function objTick(t) {
  smx += (mx - smx) * .06;
  spin += svel * .5;
  for (const o of objs) {
    if (!o.vis) continue;
    let ang = o.base * 10 + (reduce ? 0 : t * o.speed + spin * (o.k % 2 ? -1 : 1) + smx * 70);
    if (o.osc) ang = 48 * Math.sin(ang * Math.PI / 180);
    const f = ((Math.round(ang / 10) % 36) + 36) % 36;
    if (f !== o.f) { o.f = f; o.el.style.backgroundPosition = `${(f % 6) * 20}% ${Math.floor(f / 6) * 20}%`; }
    if (reduce) continue;
    const fy = Math.sin(t * .9 + o.ph) * o.amp;
    const par = o.inHero ? -sy * (.08 + o.k * .05) : 0;
    o.el.style.transform = `translate3d(${(smx * (o.k % 2 ? -14 : 14)).toFixed(1)}px,${(fy + par).toFixed(1)}px,0) rotate(${(Math.sin(t * .6 + o.ph) * 4).toFixed(2)}deg) scale(${o.s})`;
  }
}

/* ---------- цикл ---------- */
let lenis = null, hdrSolid = false;
const hdr = $('.top');
function loop(now) {
  if (lenis) { lenis.raf(now); svel = lenis.velocity || 0; } else svel = 0;
  sy = scrollY;
  if ((sy > 40) !== hdrSolid) { hdrSolid = sy > 40; hdr.classList.toggle('solid', hdrSolid); }
  objTick(now / 1000);
  requestAnimationFrame(loop);
}

/* ---------- вход на главный экран ---------- */
function intro() {
  const stats = $$('.stats b');
  const show = () => stats.forEach(b => { b.textContent = (b.dataset.p || '') + nbL(b.dataset.n) + (b.dataset.s || ''); });
  if (!window.gsap || reduce) { show(); return; }
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero h1 span', { yPercent: 60, opacity: 0, duration: .9, stagger: .12 })
    .from('.stats li', { y: 24, opacity: 0, duration: .6, stagger: .08 }, '-=.45')
    .add(() => stats.forEach(b => {
      const s = { v: 0 }, n = +b.dataset.n;
      gsap.to(s, { v: n, duration: 1.3, ease: 'power2.out', onUpdate: () => { b.textContent = (b.dataset.p || '') + nbL(Math.round(s.v)) + (b.dataset.s || ''); } });
    }), '<')
    .from('.chips li', { scale: .6, opacity: 0, duration: .45, stagger: .035, ease: 'back.out(2)' }, '-=.9')
    .from('.hero .btn, .hero .under', { y: 16, opacity: 0, duration: .5, stagger: .08 }, '-=.4');
  objs.filter(o => o.inHero).forEach((o, i) => {
    const st = { s: .4 };
    o.s = .4;
    gsap.to(st, { s: 1, duration: 1.1, delay: .35 + i * .12, ease: 'elastic.out(1, .55)', onUpdate: () => { o.s = st.s; } });
    gsap.from(o.el, { opacity: 0, duration: .4, delay: .35 + i * .12 });
  });
  spin = -540; gsap.to({ v: 0 }, { duration: 1.6, ease: 'power3.out', onUpdate() { spin = -540 * (1 - this.progress()); } });
}

/* ---------- подсветка пункта меню ---------- */
const navA = $$('.nav a');
const secIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  navA.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
['subjects', 'teachers', 'prices', 'reviews'].forEach(id => secIO.observe(document.getElementById(id)));
new IntersectionObserver(es => { if (es[0].isIntersecting) navA.forEach(a => a.classList.remove('on')); }, { rootMargin: '-45% 0px -50% 0px' }).observe($('#hero'));

function kick(deg) {
  if (!window.gsap || reduce) return;
  const s = { v: 0 }; let last = 0;
  gsap.to(s, { v: deg, duration: .9, ease: 'power3.out', onUpdate: () => { spin += s.v - last; last = s.v; } });
}

/* ---------- профильные пары ---------- */
const PAIRS = {
  ru: [
    ['IT, инженерия, энергетика, авиация', 'Например: Satbayev University, КБТУ, AITU'],
    ['Программирование, кибербезопасность, data science', 'Например: AITU, КБТУ, SDU University'],
    ['Медицина, стоматология, фармация', 'Например: КазНМУ им. Асфендиярова, Медицинский университет Астана'],
    ['Международные отношения, туризм, перевод', 'Например: КазНУ им. аль-Фараби, КазУМОиМЯ им. Абылай хана'],
    ['Юриспруденция, госуправление', 'Например: Maqsut Narikbayev University, КазНУ им. аль-Фараби']
  ],
  en: [
    ['IT, engineering, energy, aviation', 'For example: Satbayev University, KBTU, AITU'],
    ['Programming, cybersecurity, data science', 'For example: AITU, KBTU, SDU University'],
    ['Medicine, dentistry, pharmacy', 'For example: Asfendiyarov KazNMU, Astana Medical University'],
    ['International relations, tourism, translation', 'For example: Al-Farabi KazNU, Ablai Khan University'],
    ['Law, public administration', 'For example: Maqsut Narikbayev University, Al-Farabi KazNU']
  ]
};
let pairK = 0;
function showPair(k, anim) {
  pairK = k;
  $$('.pick button').forEach(b => b.classList.toggle('on', +b.dataset.k === k));
  const [a, b] = PAIRS[lang][k], w = $('.where');
  const put = () => { $('#pw1').textContent = a; $('#pw2').textContent = b; };
  if (!anim || !window.gsap || reduce) { put(); return; }
  gsap.timeline().to(w, { opacity: 0, y: 6, duration: .15 }).add(put).to(w, { opacity: 1, y: 0, duration: .3, ease: 'power2.out' });
  kick(150);
}
$$('.pick button').forEach(b => b.addEventListener('click', () => showPair(+b.dataset.k, true)));

/* ---------- преподаватели ---------- */
const rail = $('#rail'), [arL, arR] = $$('.ar');
function arrows() {
  arL.disabled = rail.scrollLeft < 8;
  arR.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
}
$$('.ar').forEach(b => b.addEventListener('click', () => {
  const w = rail.querySelector('.tc').getBoundingClientRect().width + 18;
  rail.scrollBy({ left: +b.dataset.d * w, behavior: reduce ? 'auto' : 'smooth' });
}));
rail.addEventListener('scroll', arrows, { passive: true });
addEventListener('resize', arrows);

/* ---------- тарифы ---------- */
let mode = 'one';
function prices(anim) {
  $$('.seg button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  $$('.price b[data-one]').forEach(b => {
    const to = +b.dataset[mode], from = +b.dataset[mode === 'one' ? 'month' : 'one'];
    const unit = b.nextElementSibling;
    unit.textContent = lang === 'en' ? (mode === 'one' ? 'per lesson' : (to === 54000 ? 'a month, 12 lessons' : 'a month, 8 lessons')) : unit.dataset['unit' + (mode === 'one' ? 'One' : 'Month')];
    if (!anim || !window.gsap || reduce) { b.textContent = nbL(to) + ' ₸'; return; }
    const s = { v: from };
    gsap.to(s, { v: to, duration: .6, ease: 'power2.out', onUpdate: () => { b.textContent = nbL(Math.round(s.v / 100) * 100) + ' ₸'; } });
  });
}
$$('.seg button').forEach(b => b.addEventListener('click', () => { if (mode !== b.dataset.m) { mode = b.dataset.m; prices(true); } }));

/* ---------- отзывы ---------- */
const U = id => `https://images.unsplash.com/${id}?w=640&h=760&fit=crop&crop=faces&q=72&auto=format`;
const UT = id => `https://images.unsplash.com/${id}?w=80&h=80&fit=crop&crop=faces&q=70&auto=format`;
const REV = [
  { img: 'photo-1773899337978-b8d83bd9b783', t: 'photo-1544168190-79c17527004f',
    ru: { n: 'Аружан, 127 баллов', r: 'Грант на «Информационные системы», AITU', tn: 'Айдос Сейткали, математика',
      want: 'Поступить на IT в Астану. На первом пробнике набрала 68 и решила, что грант ей не светит.',
      pain: 'Профильная математика: путалась в вероятности и не успевала за таймером, последние 10 задач решала наугад.',
      win: '127 баллов через 5 месяцев, математика 44 из 50. Грант в AITU с первой попытки.',
      teach: 'Перестали решать всё подряд и тренировали только её слабые темы. С декабря Аружан решала 2 пробника в неделю на время.' },
    en: { n: 'Aruzhan, 127 points', r: 'Grant for Information Systems at AITU', tn: 'Aidos Seitkali, maths',
      want: 'To study IT in Astana. Her first mock test gave 68 and she decided a grant was out of reach.',
      pain: 'Profile maths: probability confused her and she ran out of time, guessing the last 10 tasks.',
      win: '127 points after 5 months, 44 of 50 in maths. A grant at AITU on the first try.',
      teach: 'We stopped solving everything and drilled only her weak topics. From December she did two timed mock tests a week.' } },
  { img: 'photo-1542909168-82c3e7fdca5c', t: 'photo-1792824242439-e3fd41b4c420',
    ru: { n: 'Темирлан, 118 баллов', r: 'Грант на «Электроэнергетику», Satbayev University', tn: 'Ерлан Абдрахманов, физика',
      want: 'Стать энергетиком, как отец. Физику любил, но на пробниках получал 21 из 50.',
      pain: 'Знал формулы, но не понимал, какую брать. В задачах на электричество терялся с первой строки.',
      win: 'Физика 39 из 50, всего 118 баллов. Грант в Satbayev University по своей специальности.',
      teach: 'Разбирали задачи на опытах: собрали цепь из батарейки и лампочки прямо на уроке. После этого электричество пошло.' },
    en: { n: 'Temirlan, 118 points', r: 'Grant for Power Engineering, Satbayev University', tn: 'Yerlan Abdrakhmanov, physics',
      want: 'To become a power engineer like his father. He liked physics but scored 21 of 50 on mock tests.',
      pain: 'He knew the formulas but not which one to use. Electricity problems lost him from the first line.',
      win: 'Physics 39 of 50, 118 in total. A grant at Satbayev University in his field.',
      teach: 'We worked through problems with experiments and built a circuit from a battery and a bulb in class. Electricity clicked after that.' } },
  { img: 'photo-1520689728498-7dd1a9814607', t: 'photo-1600481176431-47ad2ab2745d',
    ru: { n: 'Диана, 124 балла', r: 'Грант на «Общую медицину», КазНМУ', tn: 'Гульмира Нуртаева, биология и химия',
      want: 'Поступить в медицинский на грант. Конкурс в КазНМУ высокий, нужно было от 120 баллов.',
      pain: 'Биология шла хорошо, а химия нет: органику учила наизусть и забывала к следующей неделе.',
      win: 'Химия 41 из 50, итог 124 балла. Грант на «Общую медицину» в КазНМУ.',
      teach: 'Органику собирали из пластилина, каждую молекулу руками. К марту Диана сама объясняла реакции группе.' },
    en: { n: 'Diana, 124 points', r: 'Grant for General Medicine, KazNMU', tn: 'Gulmira Nurtayeva, biology and chemistry',
      want: 'A grant for medical school. Competition at KazNMU is tough, she needed 120 or more.',
      pain: 'Biology went well, chemistry did not: she memorised organic chemistry and forgot it by next week.',
      win: 'Chemistry 41 of 50, 124 in total. A grant for General Medicine at KazNMU.',
      teach: 'We built organic molecules out of plasticine, one by one. By March Diana was explaining reactions to the group.' } }
];
let revK = 0;
const swapEls = ['.big', '.want', '.pain', '.teach', '.win'].map(s => $(s));
swapEls.forEach(e => e.classList.add('swap'));
function review(k, anim) {
  revK = k;
  $$('.who button').forEach(b => b.classList.toggle('on', +b.dataset.r === k));
  const R = REV[k], d = R[lang];
  const put = () => {
    $('#rimg').src = U(R.img); $('#rimg').alt = d.n;
    $('#rname').textContent = d.n; $('#rres').textContent = d.r;
    $('#rwant').textContent = d.want; $('#rpain').textContent = d.pain; $('#rwin').textContent = d.win; $('#rteach').textContent = d.teach;
    $('#rtimg').src = UT(R.t); $('#rtname').textContent = d.tn;
  };
  if (!anim || reduce) { put(); return; }
  swapEls.forEach((e, i) => setTimeout(() => e.classList.add('out'), i * 40));
  setTimeout(() => { put(); swapEls.forEach((e, i) => setTimeout(() => e.classList.remove('out'), 60 + i * 60)); }, 260);
}
$$('.who button').forEach(b => b.addEventListener('click', () => { if (+b.dataset.r !== revK) review(+b.dataset.r, true); }));
REV.forEach(R => { const i = new Image(); i.src = U(R.img); });

/* ---------- запись к преподавателю ---------- */
const form = $('#form');
$$('[data-sub]').forEach(a => a.addEventListener('click', () => { form.s.value = a.dataset.sub; }));

/* ---------- форма ---------- */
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
const T = {
  ru: {
    title: 'Сто сорок — подготовка к ЕНТ на грант, онлайн',
    eName: 'Напишите имя ученика', ePhone: 'Номер нужен полностью: 10 цифр после +7', eAgree: 'Поставьте галочку согласия, без неё не можем написать',
    done: n => `Записали, ${n}.`, doneS: w => `Куратор напишет в WhatsApp ${w} и пришлёт ссылку на урок.`,
    soon: 'в течение 15 минут', tomorrow: 'завтра после 9:00', monday: 'в понедельник после 9:00',
    prev: 'Назад', next: 'Вперёд'
  },
  en: {
    title: 'Sto sorok — online ENT prep for a university grant',
    eName: 'Tell us the student’s name', ePhone: 'We need the full number: 10 digits after +7', eAgree: 'Tick the consent box so we can message you',
    done: n => `You are booked, ${n}.`, doneS: w => `A curator will message you on WhatsApp ${w} with the lesson link.`,
    soon: 'within 15 minutes', tomorrow: 'tomorrow after 9:00', monday: 'on Monday after 9:00',
    prev: 'Back', next: 'Next'
  }
};
const L = () => T[lang];
form.addEventListener('submit', e => {
  e.preventDefault();
  const t = L(), err = $('#err');
  const name = form.n.value.trim(), digits = form.p.value.replace(/\D/g, '').slice(1);
  let bad = null;
  if (!name) bad = [form.n, t.eName];
  else if (digits.length !== 10) bad = [form.p, t.ePhone];
  else if (!form.c.checked) bad = [form.c, t.eAgree];
  if (bad) { err.textContent = bad[1]; bad[0].focus(); return; }
  err.textContent = '';
  const { h, d } = almaty();
  const when = d !== 0 && h >= 9 && h < 21 ? t.soon : (d === 6 && h >= 21) || d === 0 ? t.monday : t.tomorrow;
  $('#doneT').textContent = t.done(name); $('#doneS').textContent = t.doneS(when);
  $('#done').hidden = false; form.querySelector('button[type=submit]').hidden = true;
});

/* ---------- язык ---------- */
const EN = {
  n1: 'Subjects', n2: 'Teachers', n3: 'Prices', n4: 'Reviews', hc: 'Free lesson',
  h1: '<span>ENT for a&nbsp;grant</span> <span>without panic or&nbsp;cramming</span>',
  st1: 'points our students add on average in 4&nbsp;months', st2: 'graduates prepared for the ENT with us', st3: 'won a university grant in 2026',
  ch1: 'History of Kazakhstan', ch2: 'Maths literacy', ch3: 'Reading literacy', ch4: 'Maths', ch5: 'Physics', ch6: 'Chemistry', ch7: 'Biology', ch8: 'Geography', ch9: 'English',
  hb: 'Book a free lesson', hu: 'Free, 60 minutes online, we go through your last mock test',
  s0: 'Ready for all five ENT subjects', s1: 'Compulsory', s1p: 'Everyone takes them. Mistakes here cost a grant more often than in profile subjects.',
  m1: 'History of Kazakhstan', m2: 'Maths literacy', m3: 'Reading literacy', s1n: 'The number shows how many points the subject is worth',
  s2: 'Profile pair', s2p: 'Pick your pair and we show where it gets you a grant.',
  pp0: 'Maths + Physics', pp1: 'Maths + Computer science', pp2: 'Biology + Chemistry', pp3: 'Geography + English', pp4: 'World history + Law',
  t0: 'Taught by people who scored 125+', t0p: 'They know which tasks cost students points and start there.',
  tn1: 'Aidos Seitkali', tsb1: 'Maths and maths literacy', tx1: 'Scored 136. His students add 14 points in profile maths on average.', tb1: 'Book with Aidos',
  tn2: 'Madina Yerzhanova', tsb2: 'History of Kazakhstan', tx2: 'Teaches dates through maps and people’s stories. 9 years at school, 4 years of ENT prep.', tb2: 'Book with Madina',
  tn3: 'Yerlan Abdrakhmanov', tsb3: 'Physics', tx3: 'Power engineer, scored 131. Explains problems with experiments, no formula cramming.', tb3: 'Book with Yerlan',
  tn4: 'Dana Kim', tsb4: 'English', tx4: 'IELTS 8.0. In her lessons students do the talking and she corrects.', tb4: 'Book with Dana',
  tn5: 'Gulmira Nurtayeva', tsb5: 'Biology and chemistry', tx5: 'Prepares future doctors. 11 students from her 2026 group got into KazNMU.', tb5: 'Book with Gulmira',
  p0: 'What it costs', pm1: 'Per lesson', pm2: 'Per month', from: 'from',
  pl1: 'Free lesson', pl1a: '60 minutes one to one', pl1b: 'We go through your last mock test', pl1c: 'A week-by-week plan to the ENT', pl1d: 'We match you to a group by level', plb1: 'Book',
  pl2: 'Mini-group', pl2a: 'Up to 6 students of one level', pl2b: '3 lessons a week, 90 minutes each', pl2c: 'Homework checked within a day', pl2d: 'A mock ENT every month', plb2: 'Start with a free lesson',
  pl3: 'One to one', pl3a: 'Your schedule, even at 7 am', pl3b: 'Your pace and your topics only', pl3c: 'Daily chat with the teacher', pl3d: 'A mock ENT every month', plb3: 'Start with a free lesson',
  r0: 'Where they started, what they scored', rq1: 'What they wanted', rpa: 'Point A', rq2: 'What got in the way', rq3: 'The teacher’s word', rpb: 'Point B', rq4: 'What they achieved',
  b0: 'How to pay less', b1: 'Study now, pay in parts', b1p: 'Kaspi instalments for 3, 6 or 12 months. No overpayment, set up right in the app.',
  b2: 'Second subject 30% off', b2p: 'Take the whole profile pair and the discount on the second subject lasts until the ENT.',
  b3: 'Bring a friend', b3p: 'Your friend joins a mini-group and you both get a month at half price.', b3f: 'Temirlan brought Azamat',
  trs: '60 minutes, online', f0: 'Your first lesson is free', f0p: 'Send us your last mock test score or just the subject. We go through the mistakes and tell you honestly how many points you can still gain.',
  fn: 'Student’s name', fp: 'Phone with WhatsApp', fs: 'Subject', o1: 'Maths', o2: 'Maths literacy', o3: 'History of Kazakhstan', o4: 'Reading literacy', o5: 'Physics', o6: 'Biology and chemistry', o7: 'English',
  fg: 'Grade', fg3: 'already finished', fc: 'I agree to the processing of my personal data', fb: 'Book the free lesson',
  q0: 'Before the trial lesson',
  q1: 'What happens in the free lesson?', a1: 'A short test in one subject, a review of the mistakes in your mock test and a week-by-week plan to the ENT. You don’t have to buy anything.',
  q2: 'Are lessons online or in person?', a2: 'Online in Zoom, every lesson recorded. Once a month students in Almaty sit a mock ENT in person, in a room with a timer.',
  q3: 'How many hours a week does it take?', a3: 'Three 90-minute lessons and about 4 hours of homework. Three months before the ENT we add Saturday mock tests.',
  q4: 'What if I don’t understand a topic?', a4: 'Write in the group chat and the teacher answers the same day. If three or more students missed it, we go over it again next lesson.',
  q5: 'Can I change teachers?', a5: 'Yes, any time and at no extra cost. We move you to another group of the same level.',
  q6: 'How does the friend bonus work?', a6: 'Your friend gives your name when booking. Once they pay for the first month of a mini-group, the next month costs you both half price.',
  ft1: 'Online ENT prep school', ft2: 'Online lessons across Kazakhstan', ft3: 'Mock ENTs in person: Almaty, 52 Abay Ave', ft4: 'Mon–Sat, 9:00–21:00',
  made: 'Created by Tolybay',
  ta1: 'Aidos Seitkali', ta2: 'Madina Yerzhanova', ta3: 'Yerlan Abdrakhmanov', ta4: 'Dana Kim', ta5: 'Gulmira Nurtayeva',
  ra1: 'Aruzhan', ra2: 'Temirlan', ra3: 'Diana', tra: 'A student studying online on a laptop'
};
const RU = {};
$$('[data-i]').forEach(el => { if (!(el.dataset.i in RU)) RU[el.dataset.i] = el.innerHTML; });
$$('[data-i-alt]').forEach(el => { RU[el.dataset.iAlt] = el.alt; });
function applyLang(l) {
  lang = l;
  const D = l === 'en' ? EN : RU;
  document.documentElement.lang = l;
  $$('[data-i]').forEach(el => { const v = D[el.dataset.i]; if (v != null) el.innerHTML = v; });
  $$('[data-i-alt]').forEach(el => { const v = D[el.dataset.iAlt]; if (v != null) el.alt = v; });
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === l));
  $('.lang').setAttribute('aria-label', l === 'en' ? 'Language' : 'Язык');
  $('.nav').setAttribute('aria-label', l === 'en' ? 'Sections' : 'Разделы');
  arL.setAttribute('aria-label', L().prev); arR.setAttribute('aria-label', L().next);
  document.title = L().title;
  document.querySelectorAll('.stats b').forEach(b => { b.textContent = (b.dataset.p || '') + nbL(b.dataset.n) + (b.dataset.s || ''); });
  showPair(pairK, false); review(revK, false); prices(false);
  if (!$('#done').hidden) form.requestSubmit();
  const u = new URL(location.href);
  if (l === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
  history.replaceState(null, '', u);
}
$$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.l)));

/* ---------- старт ---------- */
showPair(0, false); review(0, false); prices(false); arrows();
if (new URLSearchParams(location.search).get('lang') === 'en') applyLang('en');
function start() {
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: .12, smoothWheel: true }); window.__lenis = lenis;
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const t = $(a.getAttribute('href')); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: a.getAttribute('href') === '#hero' ? 0 : -80, duration: 1.3 });
    }));
  }
  intro();
  requestAnimationFrame(loop);
}
start();
