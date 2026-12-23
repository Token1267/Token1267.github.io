(function () {
  'use strict';
  const Lenta = window.Lenta, { razbor, schet, PRAIS, baza, FAS, plural } = window.KP;
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const tg = v => num(v) + '\u00a0₸';
  const kol = v => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')).replace('.', ',');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const EX = {
    okna: [
      ['Квартира', 'Привет, пишу с объекта. Клиент Айгуль, Саппаева 12, квартира 45. Кухня, окно метр пятьдесят на метр сорок, две створки, одна открывается. Спальня такой же, нет, подожди, спальня шире, метр восемьдесят на метр сорок, открывается тоже одна. В зале балконный блок, дверь семьдесят на два десять, и рядом окно метр двадцать на метр сорок, глухое. Сетки туда, где открывается. Подоконники белые, двадцать пять, старые окна вынести. Про откосы думает, хочет успеть до нового года и просит скидку, я ничего не обещал.'],
      ['Лоджия', 'Заказчик Нурлан, телефон 8 700 000 00 00, Момышулы 40, квартира 112. Лоджия три метра на полтора, четыре створки, две открываются. Сетки две, без подоконников, откосы не делаем, старое вынести.'],
      ['Дом', 'Клиентка Сауле, Кенесары 7. Дом, кухня два десять на полтора, три створки, открывается одна. Спальня два окна метр двадцать на полтора, открывается одна. Детская такая же. Зал два окна метр восемьдесят на полтора, глухие. Сетки туда, где открывается, подоконники тридцать, откосы делаем.'],
    ],
    kuhni: [
      ['Угловая', 'Клиентка Дана, Абая 10, квартира 5. Кухня угловая, три двадцать на метр восемьдесят, верх до потолка, потолок два семьдесят. Фасады МДФ, столешница камень, фартук делаем, один пенал, доводчики, духовка и посудомойка встроенные. Просит скидку.'],
      ['Прямая', 'Заказчик Ержан, телефон 8 700 000 00 00, Достык 25, квартира 18. Кухня прямая, два восемьдесят, ЛДСП, столешница обычная, без фартука, варочная и вытяжка. Хочет до нового года.'],
      ['С островом', 'Клиент Тимур, Аль-Фараби 77. Кухня четыре метра, остров два сорок, фасады крашеные, столешница кварц, подсветка, доводчики, два пенала, духовка, холодильник встроенный, посудомойка.'],
    ],
  };
  const SEED = {
    okna: [
      ['Клиент Марат, Жандосова 58, квартира 9. Кухня 150 на 140, две створки, открывается одна. Две спальни, спальня два окна 180 на 140, открывается одна. Зал, балконная дверь 80 на 210 и окно 210 на 150, три створки, открывается одна. Подоконники 30, сетки туда где открывается, старые вынести, откосы делаем', 'Ждёт КП', 26],
      ['Клиентка Гульнара, Сейфуллина 210. Спальня 150 на 140, две створки, открывается одна, сетка, подоконник 25', 'Ждёт КП', 3],
      ['Клиент Олег, Тимирязева 42, квартира 31. Лоджия 3 метра на полтора, 4 створки, две открываются, сетки две, старое вынести', 'КП отправлено', 98],
      ['Клиентка Асель, Розыбакиева 120. Кухня 150 на 140, детская 150 на 140, спальня 180 на 140, все две створки, открывается одна, подоконники 25, сетки на все', 'Думает', 76],
      ['Клиент Данияр, Рыскулова 15. Дом, 6 окон 150 на 150, открывается одна, подоконники 30, откосы делаем, старые вынести', 'Договор', 40],
    ],
    kuhni: [
      ['Клиент Марат, Жандосова 58, квартира 9. Кухня угловая 3 метра на 2 метра 40, верх до потолка, потолок 2,7, МДФ, столешница камень, фартук, доводчики, духовка, посудомойка', 'Ждёт КП', 26],
      ['Клиентка Гульнара, Сейфуллина 210. Кухня прямая 2,6, ЛДСП, столешница обычная, фартук', 'Ждёт КП', 3],
      ['Клиент Олег, Тимирязева 42, квартира 31. Кухня угловая 2,8 на 1,6, МДФ, столешница обычная, без фартука, пенал', 'КП отправлено', 98],
      ['Клиентка Асель, Розыбакиева 120. Кухня прямая 3 метра 60, крашеные фасады, столешница кварц, подсветка, доводчики', 'Думает', 76],
      ['Клиент Данияр, Рыскулова 15. Кухня п-образная 2 на 3 на 2 метра, МДФ, столешница обычная, фартук, духовка, вытяжка', 'Договор', 40],
    ],
  };
  const STAT = ['Ждёт КП', 'КП отправлено', 'Думает', 'Договор', 'Отказ'];

  /* ---------- состояние ---------- */
  const q = new URLSearchParams(location.search), KEY = 'kp-live-1';
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* пустое хранилище */ }
  const now = Date.now(), H = 36e5;
  const seed = v => SEED[v].map(([t, s, h], i) => ({ id: 's' + i, n: 128 - i, t, s, at: now - h * H, seed: h }));
  const firmQ = (q.get('f') || '').trim().slice(0, 40);
  let S = {
    vid: /^(kuhni|okna)$/.test(q.get('n')) ? q.get('n') : st.vid === 'kuhni' ? 'kuhni' : 'okna',
    firm: firmQ || st.firm || '',
    p: { okna: { ...baza('okna'), ...(st.p && st.p.okna) }, kuhni: { ...baza('kuhni'), ...(st.p && st.p.kuhni) } },
    z: { okna: (st.z && st.z.okna) || seed('okna'), kuhni: (st.z && st.z.kuhni) || seed('kuhni') },
    n: st.n || 129,
  };
  ['okna', 'kuhni'].forEach(v => S.z[v].forEach(r => { if (r.seed) r.at = now - r.seed * H; }));   // примеры всегда свежие
  let text = EX[S.vid][0][1], cur = null, sum = null, shown = 0, saved = null;
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* приватный режим */ } };
  const name = () => S.firm || (S.vid === 'kuhni' ? 'Кең Ас үй' : 'Кең Терезе');

  /* ---------- чертежи: одни и те же фигуры идут и на ленту, и в PDF ---------- */
  const D = '#1B1B1E', GL = 'rgba(27,27,30,.16)', SUN = '#D6281C', GR = '#1B1B1E', K = .106;
  function box(x, y, w, h, sash) {
    const i = Math.min(7, w * .12);
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${D}" stroke-width="1.6"/><rect x="${x + i}" y="${y + i}" width="${w - 2 * i}" height="${h - 2 * i}" fill="${GL}" stroke="${D}"/>`;
    if (sash) s += `<path d="M${x + w - i} ${y + i}L${x + i} ${y + h / 2}L${x + w - i} ${y + h - i}" fill="none" stroke="${D}" stroke-dasharray="9 5"/><rect x="${x + 1}" y="${y + h / 2 - 11}" width="5" height="22" fill="${SUN}"/>`;
    return s;
  }
  const hdim = (x1, x2, y, t) => `<path d="M${x1} ${y}H${x2}M${x1} ${y - 4}v8M${x2} ${y - 4}v8" stroke="${GR}" fill="none"/><text x="${(x1 + x2) / 2}" y="${y + 18}" text-anchor="middle">${t}</text>`;
  const vdim = (y1, y2, x, t, r) => { const l = r ? x + 18 : x - 7; return `<path d="M${x} ${y1}V${y2}M${x - 4} ${y1}h8M${x - 4} ${y2}h8" stroke="${GR}" fill="none"/><text x="${l}" y="${(y1 + y2) / 2}" transform="rotate(-90 ${l} ${(y1 + y2) / 2})" text-anchor="middle">${t}</text>`; };
  const fig = (cap, small, w, h, body) => ({ cap, small, w, h, body });
  const figHtml = f => `<figure><figcaption>${esc(f.cap)}${f.small ? `<small>${f.small}</small>` : ''}</figcaption><svg viewBox="0 0 ${f.w.toFixed(1)} ${f.h.toFixed(1)}" style="width:calc(var(--k)*${f.w.toFixed(1)}px)" role="img" aria-label="Чертёж: ${esc(f.cap)}">${f.body}</svg></figure>`;

  function proem(x) {
    const lim = v => Math.min(Math.max(v, 300), 6000) * K, L = 30; let o = '', cx = L, H1 = 0;
    if (x.dver) { const w = lim(x.dver.w), h = lim(x.dver.h); o += box(cx, 4, w, h, true) + vdim(4, 4 + h, cx - 9, x.dver.h) + hdim(cx, cx + w, h + 18, x.dver.w); cx += w; H1 = h; }
    if (x.okno) {
      const w = lim(x.okno.w), h = lim(x.okno.h), n = x.okno.st;
      for (let i = 0; i < n; i++) o += box(cx + i * w / n, 4, w / n, h, i >= n - x.okno.op);
      o += hdim(cx, cx + w, h + 18, x.okno.w) + (x.dver ? vdim(4, 4 + h, cx + w + 9, x.okno.h, true) : vdim(4, 4 + h, cx - 9, x.okno.h));
      cx += w; H1 = Math.max(H1, h);
    }
    return fig(x.mesto, x.qty > 1 ? `${x.qty} шт` : '', cx + (x.dver && x.okno ? 30 : 6), H1 + 42, o);
  }
  function stena(cap, L, z, opt) {
    const k = .1, X = 30, top = opt.low ? 900 : z.potolok ? (z.vysota || 2700) : 2170, F = top * k + 6, y = v => F - v * k, w = L * k, n = Math.max(1, Math.round(L / 600)), m = w / n;
    let o = '';
    if (!opt.low && z.fartuk) o += `<rect x="${X}" y="${y(1450)}" width="${w}" height="${56}" fill="#fff"/><path d="M${X} ${y(1170)}H${X + w}" stroke="${D}" stroke-width="1"/>`;
    const pen = opt.low ? 0 : Math.min(opt.pen, n - 1);
    for (let i = 0; i < n; i++) {
      const x = X + i * m, r = (a, b, f) => `<rect x="${x}" y="${y(b)}" width="${m}" height="${(b - a) * k}" fill="${f || '#fff'}" stroke="${D}" stroke-width="1.4"/>`;
      const ruch = (yy, c) => `<path d="M${x + m * .3} ${yy}H${x + m * .7}" stroke="${c || SUN}" stroke-width="3" stroke-linecap="round"/>`;
      if (i >= n - pen) { const t = z.potolok ? top : 2170; o += r(100, t) + `<path d="M${x} ${y(1100)}h${m}" stroke="${D}"/><path d="M${x + 6} ${y(1250)}v14M${x + 6} ${y(1020)}v14" stroke="${SUN}" stroke-width="3" stroke-linecap="round"/>`; continue; }
      o += r(100, 860);
      if (opt.oven && i === Math.min(1, n - 1)) o += `<rect x="${x + 5}" y="${y(720)}" width="${m - 10}" height="42" rx="2" fill="${GL}" stroke="${D}"/>` + ruch(y(790), D);
      else if (i % 3 === 0) o += `<path d="M${x} ${y(620)}h${m}M${x} ${y(380)}h${m}" stroke="${D}"/>` + ruch(y(800)) + ruch(y(560)) + ruch(y(320));
      else o += ruch(y(800));
      if (!opt.low && z.verh) { o += r(1450, 2170) + ruch(y(1510)); if (z.potolok) o += r(2170, top); }
    }
    const cw = w - pen * m;
    o += `<rect x="${X - 2}" y="${y(900)}" width="${cw + 4}" height="5" fill="${z.stol === 'kamen' ? D : GL}" stroke="${D}"/><path d="M${X - 4} ${F}H${X + w + 4}" stroke="${GR}" stroke-width="1.5"/>`;
    return fig(cap, '', X + w + 8, F + 40, o + hdim(X, X + w, F + 14, L) + vdim(6, F, X - 11, top));
  }
  function chert(z) {
    if (z.vid === 'okna') return z.proemy.map(proem);
    const a = z.steny.map((L, i) => stena(z.steny.length > 1 ? `Стена ${i + 1}` : 'Кухня', L, z, { pen: i === 0 ? z.penaly : 0, oven: i === 0 && z.tehnika }));
    if (z.ostrov) a.push(stena('Остров', z.ostrov, z, { low: true, pen: 0 }));
    return a;
  }

  /* ---------- КП ---------- */
  const fmt = d => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '');
  const chto = z => {
    if (z.vid === 'kuhni') { const m = kol(z.steny.reduce((a, b) => a + b, 0) / 1e3); return `Кухня ${['', 'прямая', 'угловая', 'П-образная'][z.steny.length]}, ${m} м, ${FAS[z.fasad]}${z.ostrov ? ', остров' : ''}`; }
    const w = z.proemy.reduce((a, x) => a + (x.okno ? x.qty : 0), 0), d = z.proemy.reduce((a, x) => a + (x.dver ? x.qty : 0), 0);
    return [w && `${w} ${plural(w, 'окно', 'окна', 'окон')}`, d && `${d} ${plural(d, 'дверь', 'двери', 'дверей')}`].filter(Boolean).join(' и ');
  };
  const nomer = () => { const r = saved && S.z[S.vid].find(x => x.id === saved); return (r && r.n) || S.n; };
  const okna = () => S.vid === 'okna';
  const zagol = z => { const t = okna() ? 'окна для вашего дома' : 'ваша новая кухня'; return z.klient ? `${z.klient}, ${t}` : t.charAt(0).toUpperCase() + t.slice(1); };
  const srok = () => fmt(new Date(Date.now() + 10 * 864e5));
  // лист А4 для PDF, на экране его не видно
  function kpList() {
    const z = cur, c = sum;
    $('kp').classList.toggle('dense', c.rows.length + (okna() ? Math.max(0, z.proemy.length - 3) * 2 : z.potolok ? 1 : 0) > 8);
    $('kp').innerHTML = c.itogo ? `<div class="kh"><b>${esc(name())}</b><p>КП № ${nomer()}<br>${fmt(new Date())}</p></div><h2 class="kt">${esc(zagol(z))}</h2><p class="ka">${esc(z.adres)}</p>
      <div class="kd"><div>${chert(z).map(figHtml).join('')}</div><p>${okna() ? 'Вид из комнаты, размеры в миллиметрах. Сторону открывания согласуем с вами.' : 'Размеры в миллиметрах. Расстановку шкафов согласуем на 3D-проекте.'}</p></div>
      <table><thead><tr><th>Что входит</th><th>Количество</th><th>Цена, ₸</th><th>Сумма, ₸</th></tr></thead><tbody>${c.rows.map(r => `<tr><td>${esc(r.n)}</td><td>${kol(r.k)} ${r.e}</td><td>${num(r.c)}</td><td>${num(r.sum)}</td></tr>`).join('')}</tbody></table>
      <div class="ki"><span>Всего</span><strong>${tg(c.itogo)}</strong></div>
      <div class="ko">${c.dop ? `<p><b>${c.dop.n}</b>${kol(c.dop.k)} ${c.dop.e}, плюс ${tg(c.dop.sum)} к сумме.</p>` : ''}<p><b>Условия</b>Предоплата 50%, остаток после монтажа. Цена действует до ${srok()}.</p></div>
      <p class="kf">Демо-расчёт, клиент и цены придуманы для примера</p>` : '';
  }
  // то же самое строками для ленты
  function kpLenta() {
    const z = cur, c = sum, R = '#D6281C';
    if (!c.itogo) return [['c', name(), 44, 600, 0, 1], ['-'], ['g', 6], ['c', 'Не расслышал размеры', 30, 500, R], ['g', 4], ['c', okna() ? 'Скажите, например: кухня, полтора на метр сорок, две створки, одна открывается' : 'Скажите, например: кухня прямая, три метра двадцать, фасады МДФ', 21], ['g', 14]];
    return [['c', name(), 50, 600, 0, 1], ['l', `КП № ${nomer()}`, new Date().toLocaleDateString('ru-RU')], ['-'], ['g', 4], ['c', zagol(z), 28, 500], ...(z.adres ? [['c', z.adres, 20]] : []), ['g', 6], ['f', chert(z)], ['-'],
      ...c.rows.flatMap(r => [['l', r.n, num(r.sum), 22, 500], ['m', `${kol(r.k)} ${r.e === 'м²' ? 'кв. м' : r.e} × ${num(r.c)}`]]), ['='], ['l', 'ВСЕГО', tg(c.itogo), 40, 600], ['='],
      ...(c.dop ? [['l', c.dop.n, `+${num(c.dop.sum)}`, 20], ['g', 6]] : []), ['l', `Предоплата 50%, остаток после монтажа. Цена до ${srok()}.`, '', 20], ['g', 18], ['b', String(nomer())], ['g', 8], ['c', 'демо, клиент и цены придуманы', 17, 400, '#6B675D']];
  }
  const L1 = new Lenta($('lenta1'), $('hod1')), L2 = new Lenta($('lenta2'), $('hod2')), shir = p => Math.round($(p).offsetWidth * .755);
  function kp(how) {
    const z = cur, ok = sum.itogo > 0;
    kpList(); if (shrift) L1.set(kpLenta(), shir('pr1'), how);
    $('ask').hidden = !ok || !z.ask.length;
    $('ask').innerHTML = `<h3>Спросите у клиента</h3><dl>${z.ask.slice(0, 6).map(a => `<div><dt>${esc(a[0])}</dt><dd>${esc(a[1])}</dd></div>`).join('')}</dl>`;
    ['send', 'barsend', 'pdf', 'save'].forEach(i => { $(i).setAttribute('aria-disabled', !ok); if ('disabled' in $(i)) $(i).disabled = !ok; });
    const hi = z.klient ? `${z.klient}, здравствуйте!` : 'Здравствуйте!';
    ['send', 'barsend'].forEach(i => { if (ok) $(i).href = `https://wa.me/${z.tel && !/0000000$/.test(z.tel) ? z.tel : ''}?text=` + encodeURIComponent(`${hi} Посчитали ${okna() ? 'ваши окна' : 'вашу кухню'}, вышло ${num(sum.itogo).replace(/\u00a0/g, ' ')} ₸ с монтажом${z.dostavka ? ' и доставкой' : ''}. КП отправляю следом. Когда удобно обсудить?`); else $(i).removeAttribute('href'); });
    $('zamer').style.setProperty('--lh', document.querySelector('.l2').offsetHeight + 'px');
    $('srsum').textContent = ok ? `КП готово, всего ${tg(sum.itogo)}` : 'В замере нет размеров';
    $('bartotal').textContent = ok ? tg(sum.itogo) : ''; itog(); bar();
  }
  // табло принтера: пока говорят, бегут слова, потом стоит сумма
  function tablo(t, bezhit) { $('ledt').textContent = t; $('led').classList.toggle('bezhit', !!bezhit); }
  const itog = () => { if (!typing && !listening) tablo(sum && sum.itogo ? tg(sum.itogo) : 'Нет размеров'); };
  const gorit = on => $('pr1').classList.toggle('on', on);
  function hl() {
    const kind = Array(text.length).fill('');
    ['h', 'q', 'x'].forEach(k => cur.marks.filter(m => m[2] === k).forEach(m => { for (let i = m[0]; i < m[1]; i++) kind[i] = k; }));
    let o = '', i = 0;
    while (i < text.length) { let j = i; while (j < text.length && kind[j] === kind[i]) j++; const s = esc(text.slice(i, j)); o += kind[i] ? `<mark class="${kind[i]}">${s}</mark>` : s; i = j; }
    $('txt').innerHTML = o || 'Здесь появится то, что вы скажете';
  }
  function calc(how, keepSaved) { cur = razbor(S.vid, text); sum = schet(cur, S.p[S.vid]); if (!keepSaved) saved = null; hl(); kp(how); saveBtn(); }
  const saveBtn = () => { $('save').textContent = saved ? 'Открыть заявки' : 'В заявки'; };

  /* ---------- ввод: текст, примеры, голос ---------- */
  let typing = 0, listening = false, shrift = false;
  function setText(t) { stopType(); text = t; $('area').value = t; }
  function stopType() { clearInterval(typing); typing = 0; if (!listening) gorit(false); }
  function play(t, sam) {   // sam: первый показ при заходе, страницу не двигаем
    edit(false); stopRec(); setText(t);
    if (calm) return calc();
    const p = $('pr1').getBoundingClientRect(); if (!sam && (p.top < 60 || p.bottom > innerHeight * .72)) scrollTo({ top: scrollY + p.top - 72, behavior: 'smooth' });
    if (L1.f > 0) L1.otryv();
    const w = t.split(' '); let i = 0; gorit(true); micText('Замерщик говорит'); $('txt').textContent = '';
    const step = Math.max(1, Math.ceil(w.length / 52));
    typing = setInterval(() => { i += step; const s = w.slice(0, i).join(' '); $('txt').textContent = s; tablo(s.slice(-60), true); if (i >= w.length) { stopType(); micText(); calc('pechat'); } }, 34);
  }
  function edit(on) {
    $('area').hidden = !on; $('txt').hidden = on; $('edit').textContent = on ? 'Готово' : 'Править текст';
    if (on) { if (typing) { stopType(); micText(); calc('pechat'); } stopRec(); $('area').value = text; $('area').focus(); }
  }
  $('edit').onclick = () => edit($('area').hidden);
  let deb; $('area').oninput = e => { clearTimeout(deb); deb = setTimeout(() => { text = e.target.value; calc(); }, 250); };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, back = null;   // back: прежний текст, пока ничего не услышали
  const micText = m => { $('mictext').textContent = m || 'Замерщик сказал'; };
  function stopRec() { if (rec) { const r = rec; rec = null; r.onend = r.onresult = r.onerror = null; try { r.stop(); } catch (e) { /* уже остановлен */ } } if (back != null) { text = back; back = null; }
    if (listening) { listening = false; $('mic').setAttribute('aria-pressed', 'false'); gorit(false); micText(); } }
  $('mic').onclick = () => {
    if (listening) { stopRec(); calc('rost', true); return; }
    if (!SR) { edit(true); micText('Этот браузер не слышит речь. Впишите замер текстом'); $('area').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return; }
    edit(false); stopType(); rec = new SR(); rec.lang = 'ru-RU'; rec.continuous = true; rec.interimResults = true;
    let got = false;
    rec.onresult = e => {
      let f = [], tail = '';
      for (let i = 0; i < e.results.length; i++) { const t = e.results[i][0].transcript.trim(); if (!t) continue; if (e.results[i].isFinal) { const l = f[f.length - 1]; if (l && t.startsWith(l)) f[f.length - 1] = t; else f.push(t); } else tail += ' ' + t; }   // Android повторяет начало фразы
      const first = !got; got = true; back = null; text = (f.join('. ') + tail).trim().slice(0, 1500); $('area').value = text; calc(first ? 'pechat' : 'rost'); tablo(text.slice(-60), true);
    };
    const tiho = 'Ничего не услышал, нажмите ещё раз';
    rec.onerror = e => { const m = { 'not-allowed': 'Нет доступа к микрофону. Разрешите его или выберите готовый замер', 'service-not-allowed': 'Браузер не распознаёт речь. Выберите готовый замер или впишите текст', 'no-speech': tiho, network: 'Нет связи с распознаванием. Впишите текст' }[e.error]; stopRec(); calc('rost', true); micText(m); };
    rec.onend = () => { stopRec(); calc('rost', true); if (!got) micText(tiho); };
    try { rec.start(); } catch (e) { micText('Микрофон занят, попробуйте ещё раз'); rec = null; return; }
    back = text; listening = true; $('mic').setAttribute('aria-pressed', 'true'); gorit(true); L1.otryv(); tablo('Говорите'); micText('Слушаю. Нажмите кнопку ещё раз, когда закончите'); $('txt').textContent = 'Текст появится здесь';
  };

  /* ---------- рейка с заявками ---------- */
  const hours = r => (Date.now() - r.at) / H, zhdet = r => r.s === 'Ждёт КП', molch = r => /^(КП|Думает)/.test(r.s);
  const ago = h => (h < 1 ? 'только что' : h < 48 ? `${Math.floor(h)} ч` : `${Math.floor(h / 24)} ${plural(Math.floor(h / 24), 'день', 'дня', 'дней')}`);
  const rows = () => S.z[S.vid].map(r => { const z = razbor(S.vid, r.t); return { r, z, sum: schet(z, S.p[S.vid]).itogo, h: hours(r) }; });
  const mesto = x => (zhdet(x.r) ? (x.h < 1 ? 0 : 1) : molch(x.r) ? 2 : x.r.s === 'Договор' ? 3 : 4);
  const kach = new Map();   // id: угол и скорость чека
  const mix = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join() + ')';
  function list(nov) {
    const a = rows().sort((x, y) => mesto(x) - mesto(y) || y.h - x.h), wait = a.filter(x => zhdet(x.r)), old = {}; for (const e of $('list').children) old[e.dataset.id] = e.offsetLeft;
    $('zsum').textContent = wait.length ? `Сейчас ждут КП: ${wait.length}, на ${tg(wait.reduce((q, x) => q + x.sum, 0))}` : 'Сейчас КП никто не ждёт';
    $('list').innerHTML = a.map(({ r, z, sum, h }) => {
      const st = zhdet(r) || molch(r), k = st ? Math.min(1, h / 96) : r.s === 'Отказ' ? 1 : 0, hot = (zhdet(r) && h >= 24) || (molch(r) && h >= 72), w = !st ? '' : h < 1 ? 'только что' : `${zhdet(r) ? 'ждёт' : 'молчит'} ${ago(h)}`;
      return `<article class="ch" data-id="${r.id}"><div class="chek${r.s === 'Отказ' ? ' off' : ''}" style="--p:${mix([244, 241, 231], [230, 214, 170], k)};--i:${mix([27, 27, 30], [98, 84, 56], k)}"><i class="w${hot ? ' hot' : ''}">${w || `№ ${r.n}`}</i><button type="button" data-open="${r.id}"><b>${esc(z.klient || 'Без имени')}</b><span>${esc(z.adres || 'адрес не назвали')}</span></button><p>${esc(chto(z))}</p><strong>${tg(sum)}</strong><select data-st="${r.id}" aria-label="Статус: ${esc(z.klient || 'без имени')}">${STAT.map(s => `<option${s === r.s ? ' selected' : ''}>${s}</option>`).join('')}</select>${r.s === 'Договор' ? '<em aria-hidden="true">договор</em>' : ''}</div></article>`;
    }).join('');
    for (const e of $('list').children) {
      const id = e.dataset.id, k = kach.get(id) || { a: 0, v: 0 }; k.el = e.firstChild; kach.set(id, k); if (calm) continue;
      if (id === nov) { e.animate([{ transform: 'translateY(-110%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1.12)' }); k.v = 2.6; }
      else if (id in old && old[id] !== e.offsetLeft) { const d = old[id] - e.offsetLeft; e.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,0,.1,1)' }); k.v += Math.sign(d) * 2.4; }
    }
    pyl = true; if (vidno2) utro();
  }
  $('list').onclick = e => { const b = e.target.closest('[data-open]'); if (b && !tyanul) open(b.dataset.open); };
  $('list').onchange = e => { const r = S.z[S.vid].find(x => x.id === e.target.dataset.st); if (r) { r.s = e.target.value; r.at = Date.now(); delete r.seed; keep(); list(); const f = document.querySelector(`[data-st="${r.id}"]`); if (f) { f.focus({ preventScroll: true }); const c = f.closest('.ch'), R = $('reika'); R.scrollTo({ left: c.offsetLeft - (R.clientWidth - c.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); } } };
  function open(id) { const r = S.z[S.vid].find(x => x.id === id); if (!r) return; edit(false); stopRec(); setText(r.t); micText(); saved = r.id; $('zamer').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); L1.f = 0; setTimeout(() => calc('pechat', true), calm ? 0 : 450); }
  $('save').onclick = () => {
    const go = () => $('zayavki').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    if (saved) return go();
    const r = { id: 'n' + Date.now(), n: S.n++, t: text, s: 'Ждёт КП', at: Date.now() }; S.z[S.vid].unshift(r); saved = r.id; keep(); saveBtn();
    L1.otryv(() => setTimeout(() => calc('srazu', true), 900)); $('reika').scrollLeft = 0; setTimeout(go, calm ? 0 : 260); setTimeout(() => { list(r.id); toast('Чек на рейке'); }, calm ? 0 : 900);
  };
  $('send').onclick = $('barsend').onclick = () => { const r = saved && S.z[S.vid].find(x => x.id === saved); if (r) { r.s = 'КП отправлено'; r.at = Date.now(); delete r.seed; keep(); list(); } };
  $('pdf').onclick = () => { const t = document.title; document.title = `КП ${nomer()} ${cur.klient || name()}`; window.print(); document.title = t; };
  // рейку можно тянуть мышью
  let tyanul = false; { const r = $('reika'); let x0 = null, s0 = 0; r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.target.closest('select')) return; x0 = e.clientX; s0 = r.scrollLeft; tyanul = false; }); addEventListener('pointermove', e => { if (x0 == null) return; if (Math.abs(e.clientX - x0) > 5) { tyanul = true; r.classList.add('tyn'); } if (tyanul) r.scrollLeft = s0 - (e.clientX - x0); }); addEventListener('pointerup', () => { x0 = null; r.classList.remove('tyn'); setTimeout(() => { tyanul = false; }, 0); });
    let l = 0; r.addEventListener('scroll', () => { const d = r.scrollLeft - l; l = r.scrollLeft; kach.forEach(k => { k.v += d * .02 * (.7 + Math.random() * .6); }); }, { passive: true }); }

  /* ---------- сводка в 9:00 ---------- */
  let pyl = true, vidno2 = false;   // pyl: заявки поменялись, сводку надо перепечатать
  function utro() {
    if (!shrift || !pyl) return; pyl = false;
    const a = rows(), top = l => l.slice().sort((x, y) => y.sum - x.sum)[0], S_ = l => l.reduce((q, x) => q + x.sum, 0), R = '#D6281C';
    const wait = a.filter(x => zhdet(x.r)), quiet = a.filter(x => molch(x.r) && x.h >= 72), deal = a.filter(x => x.r.s === 'Договор'), day = a.filter(x => x.h < 24 && zhdet(x.r)), who = x => x.z.klient || 'Без имени', f = top(wait) || top(quiet);
    const m = quiet.length && top(quiet), txt = m && `${m.z.klient || ''}${m.z.klient ? ', здравствуйте' : 'Здравствуйте'}! Отправляли вам расчёт ${okna() ? 'по окнам' : 'по кухне'}. По сумме всё понятно или что-то поменять?`;
    const ops = [['c', 'СВОДКА', 50, 600], ['l', name(), '9:00'], ['-'], ['g', 4]];
    if (f) ops.push(['c', 'Первым делом позвонить', 21, 500, R], ['c', who(f), 44, 600, R, 1], ['c', zhdet(f.r) ? (f.h < 1 ? 'только что оставил заявку' : `ждёт КП ${ago(f.h)}`) : `молчит ${ago(f.h)} после КП`, 21], ['c', tg(f.sum), 34, 500]);
    else ops.push(['c', 'Все получили КП, никто не ждёт. Хороший день, чтобы позвонить прошлым клиентам', 23, 500]);
    ops.push(['-'], ['l', 'Новых за сутки', String(day.length), 22, 500]); if (day.length) ops.push(['m', `на ${tg(S_(day))}`]);
    ops.push(['l', 'Ждут КП', String(wait.length), 22, 500]); wait.forEach(x => ops.push(['m', `${who(x)}, ${x.h < 1 ? 'только что' : ago(x.h)}`]));
    ops.push(['l', 'Молчат больше трёх дней', String(quiet.length), 22, 500]); if (quiet.length) ops.push(['m', `${quiet.map(who).join(', ')}, на ${tg(S_(quiet))}`]);
    ops.push(['='], ['l', 'В договоре', tg(S_(deal)), 28, 600], ['g', 16]);
    L2.set(ops, shir('pr2'), 'pechat');
    $('utrotext').textContent = ops.filter(o => o[1] && o[0] !== 'g').map(o => o[1] + (o[0] === 'l' && o[2] ? ' ' + o[2] : '')).join('. ');
    $('tgb').innerHTML = (txt ? `<blockquote>${esc(txt)}</blockquote>` : '') + `<div class="go">${txt ? '<button type="button" class="btn main" id="tgc">Скопировать сообщение</button>' : ''}${f ? `<button type="button" class="btn" id="tgo">${esc(who(f))}: открыть заявку</button>` : ''}</div>`;
    if (f) $('tgo').onclick = () => open(f.r.id);
    if (txt) $('tgc').onclick = () => navigator.clipboard.writeText(txt).then(() => toast('Сообщение скопировано'), () => toast('Не получилось скопировать'));
  }
  let bylo = false; $('chasy').textContent = '08:59'; $('led2').textContent = '08:59';
  new IntersectionObserver(e => {
    vidno2 = e[0].isIntersecting; if (!vidno2) return;
    if (bylo) return utro(); bylo = true;
    setTimeout(() => { $('chasy').textContent = $('led2').textContent = '09:00'; $('utro').classList.add('den'); $('pr2').classList.add('on'); setTimeout(() => { $('pr2').classList.remove('on'); utro(); }, calm ? 0 : 420); }, calm ? 0 : 700);
  }, { threshold: .3 }).observe($('pr2'));

  /* ---------- прайс ---------- */
  function prais() {
    $('pform').innerHTML = `<div class="pr f"><label for="pf">Название вашей фирмы</label><input id="pf" maxlength="40" placeholder="${esc(okna() ? 'Кең Терезе' : 'Кең Ас үй')}" value="${esc(S.firm)}"></div>` +
      PRAIS[S.vid].map(([k, n, e]) => `<div class="pr"><label for="p-${k}">${n}</label><i aria-hidden="true"></i><input id="p-${k}" data-k="${k}" inputmode="numeric" value="${num(S.p[S.vid][k])}"><span><s>₸ </s>за ${e}</span></div>`).join('');
    side();
  }
  function side() {
    const b = schet(cur, baza(S.vid)).itogo, d = sum.itogo - b;
    $('pside').innerHTML = `<p>${esc((t => cur.klient ? cur.klient + ', ' + t[0].toLowerCase() + t.slice(1) : t)(sum.itogo ? chto(cur) : 'в замере нет размеров'))}</p><div class="led"><span>${tg(sum.itogo)}</span></div><p>${d ? `${d > 0 ? 'на ' + tg(d) + ' больше' : 'на ' + tg(-d) + ' меньше'}, чем по ценам примера` : 'по ценам примера'}</p><button type="button" class="btn main" id="pech">Напечатать КП</button>${d || S.firm ? '<button type="button" class="link" id="reset">Вернуть цены примера</button>' : ''}`;
    $('pech').onclick = () => { $('zamer').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); L1.f = 0; L1.live = true; setTimeout(() => calc('pechat', true), calm ? 0 : 600); };
    if ($('reset')) $('reset').onclick = () => { S.p[S.vid] = baza(S.vid); S.firm = ''; keep(); brand(); calc('srazu', true); prais(); list(); };
  }
  $('pform').onsubmit = e => e.preventDefault();
  $('pform').oninput = e => {
    const t = e.target;
    if (t.id === 'pf') { S.firm = t.value.trim(); keep(); brand(); calc('srazu', true); side(); pyl = true; return; }
    const raw = t.value.replace(/[^\d]/g, ''), v = +raw; t.setAttribute('aria-invalid', !raw || v > 9999999);
    if (raw && v <= 9999999) { S.p[S.vid][t.dataset.k] = v; keep(); calc('srazu', true); side(); list(); }
  };
  $('pform').addEventListener('focusout', e => { const k = e.target.dataset.k; if (k) { e.target.value = num(S.p[S.vid][k]); e.target.setAttribute('aria-invalid', false); } });

  /* ---------- общее ---------- */
  let tt; function toast(t) { $('toast').textContent = t; $('toast').classList.add('v'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('v'), 2200); }
  function brand() {
    $('firm').textContent = name();
    document.querySelectorAll('[data-cta]').forEach(a => { a.href = 'https://wa.me/77064224589?text=' + encodeURIComponent(`Здравствуйте! Посмотрел демо расчёта ${okna() ? 'окон' : 'кухонь'}${S.firm ? `, мы ${S.firm}` : ''}. Хочу такое под свой прайс`); });
  }
  function vid(v, first) {
    S.vid = v; keep();
    document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.vid === v));
    $('examples').innerHTML = EX[v].map((e, i) => `<button type="button" data-ex="${i}">${e[0]}</button>`).join('');
    brand(); edit(false); stopRec(); setText(EX[v][0][1]); micText(); calc(first ? 'srazu' : 'pechat'); list(); prais();
  }
  document.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.vid !== S.vid) vid(b.dataset.vid); };
  $('examples').onclick = e => { const b = e.target.closest('button'); if (b) play(EX[S.vid][b.dataset.ex][1]); };

  let ledSeen = true, zSeen = true; const bar = () => $('bar').classList.toggle('v', !ledSeen && zSeen && sum && sum.itogo > 0 && !typing);
  new IntersectionObserver(e => { ledSeen = e[0].isIntersecting; bar(); }, { rootMargin: '-60px 0px 0px' }).observe($('led'));
  new IntersectionObserver(e => { zSeen = e[0].isIntersecting; bar(); }, { rootMargin: '-40% 0px -30% 0px' }).observe($('zamer'));
  const nav = [...document.querySelectorAll('.top nav a')];
  { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) nav.forEach(a => (a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }), { rootMargin: '-45% 0px -50% 0px' }); ['zamer', 'zayavki', 'utro', 'prais'].forEach(i => io.observe($(i))); }

  /* ---------- движение ---------- */
  let ly = scrollY, lt = 0;
  addEventListener('scroll', () => { const d = scrollY - ly; ly = scrollY; L1.veter(-d * 1.5); L2.veter(-d * 1.5); kach.forEach(k => { k.v += d * .003 * (Math.random() - .5) * 6; }); }, { passive: true });
  [[$('hod1'), L1], [$('hod2'), L2]].forEach(([h, L]) => { let py = 0; h.addEventListener('pointermove', e => { const y = e.clientY - h.getBoundingClientRect().top, s = Math.hypot(e.movementX || 0, e.movementY || 0); py = y; L.palec(py, Math.min(60, s * 4) * ((e.movementX || 0) >= 0 ? 1 : -1)); }); });
  function kadr(t) {
    requestAnimationFrame(kadr); const dt = Math.min(.034, (t - lt) / 1000); lt = t;
    L1.tick(t); L2.tick(t);
    $('pr1').style.translate = L1.feed ? `0 ${(Math.random() * 1.4 - .7).toFixed(2)}px` : ''; $('pr2').style.translate = L2.feed ? `0 ${(Math.random() * 1.4 - .7).toFixed(2)}px` : '';
    kach.forEach(k => { if (Math.abs(k.v) < .02 && Math.abs(k.a) < .02) { if (k.a) { k.a = 0; k.v = 0; k.el.style.rotate = ''; } return; } k.v = Math.max(-40, Math.min(40, k.v * 1)); k.v += (-60 * k.a - 2.6 * k.v) * dt; k.a += k.v * dt * 6; k.el.style.rotate = k.a.toFixed(3) + 'deg'; });
  }
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw) return; lw = innerWidth; L1.feed = false; kp('srazu'); if (bylo) { pyl = true; utro(); L2.f = L2.L; L2.feed = false; } });
  vid(S.vid, true);
  const start = () => {
    if (shrift) return; shrift = true; const h = location.hash.slice(1);
    if (calm || (h && h !== 'zamer') || scrollY > 300) kp('srazu'); else { kp('srazu'); L1.f = 0; L1.live = true; tablo('Готов'); setTimeout(() => { if (!typing && !listening && L1.f === 0) play(EX[S.vid][0][1], true); }, 650); }
    if (calm) { bylo = true; $('chasy').textContent = $('led2').textContent = '09:00'; $('utro').classList.add('den'); utro(); } else { if (pyl) { utro(); L2.pusto(); pyl = true; } requestAnimationFrame(kadr); }   // место под сводку занято заранее, печать не сдвигает страницу
    if (h && $(h)) $(h).scrollIntoView();
  };
  Promise.all(['400', '500', '600'].map(w => document.fonts.load(`${w} 22px Handjet`, 'Кең Терезе 129 ₸ ×'))).then(start, start); setTimeout(start, 2500);
})();
