(function () {
  'use strict';
  const { razbor, schet, PRAIS, baza, FAS, plural } = window.KP;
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

  /* ---------- чертежи ---------- */
  const D = '#0B3440', SKY = '#DDEBF4', GL = '#F4FAFD', SUN = '#FFC22E', GR = '#4B5F67', K = .106;
  const logo = w => (S.firm
    ? `<svg width="${w * .74}" height="${w * .74}" viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" rx="8" fill="${SUN}"/><text x="23" y="33" text-anchor="middle" font-family="Onest" font-weight="800" font-size="28" fill="${D}">${esc(S.firm.charAt(0).toUpperCase())}</text></svg>`
    : S.vid === 'kuhni'
      ? `<svg width="${w}" height="${w * .71}" viewBox="0 0 62 44" aria-hidden="true"><rect x="2" y="2" width="58" height="40" rx="3" fill="${SUN}" stroke="${D}" stroke-width="4"/><path d="M2 20H60M22 2V20M41 20V42M29 30H34" stroke="${D}" stroke-width="4" fill="none"/></svg>`
      : `<svg width="${w}" height="${w * .71}" viewBox="0 0 62 44" aria-hidden="true"><rect x="2" y="2" width="58" height="40" rx="3" fill="${SUN}"/><path d="M2 42L38 2H60V10L31 42Z" fill="#FFE08A"/><rect x="2" y="2" width="58" height="40" rx="3" fill="none" stroke="${D}" stroke-width="4"/><path d="M40 2V42" stroke="${D}" stroke-width="4"/></svg>`);
  function box(x, y, w, h, sash) {
    const i = Math.min(7, w * .12);
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${D}" stroke-width="1.6"/><rect x="${x + i}" y="${y + i}" width="${w - 2 * i}" height="${h - 2 * i}" fill="${GL}" stroke="${D}"/><path d="M${x + w * .3} ${y + h * .84}L${x + w * .62} ${y + h * .16}M${x + w * .45} ${y + h * .84}L${x + w * .7} ${y + h * .36}" stroke="${SKY}" stroke-width="${Math.min(5, w * .07)}" stroke-linecap="round"/>`;
    if (sash) s += `<path d="M${x + w - i} ${y + i}L${x + i} ${y + h / 2}L${x + w - i} ${y + h - i}" fill="none" stroke="${D}" stroke-dasharray="5 4"/><rect x="${x + 1.8}" y="${y + h / 2 - 9}" width="3.6" height="18" rx="1.8" fill="${SUN}" stroke="${D}" stroke-width=".8"/>`;
    return s;
  }
  const hdim = (x1, x2, y, t) => `<path d="M${x1} ${y}H${x2}M${x1} ${y - 4}v8M${x2} ${y - 4}v8" stroke="${GR}" fill="none"/><text x="${(x1 + x2) / 2}" y="${y + 17}" text-anchor="middle">${t}</text>`;
  const vdim = (y1, y2, x, t, r) => { const l = r ? x + 16 : x - 7; return `<path d="M${x} ${y1}V${y2}M${x - 4} ${y1}h8M${x - 4} ${y2}h8" stroke="${GR}" fill="none"/><text x="${l}" y="${(y1 + y2) / 2}" transform="rotate(-90 ${l} ${(y1 + y2) / 2})" text-anchor="middle">${t}</text>`; };
  const fig = (cap, small, w, h, body) => `<figure><figcaption>${esc(cap)}${small ? `<small>${small}</small>` : ''}</figcaption><svg viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" style="width:calc(var(--k)*${w.toFixed(1)}px)" role="img" aria-label="Чертёж: ${esc(cap)}">${body}</svg></figure>`;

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
    if (!opt.low && z.fartuk) o += `<rect x="${X}" y="${y(1450)}" width="${w}" height="${56}" fill="#fff"/><path d="M${X} ${y(1170)}H${X + w}" stroke="${SKY}" stroke-width="2"/>`;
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
    o += `<rect x="${X - 2}" y="${y(900)}" width="${cw + 4}" height="5" fill="${z.stol === 'kamen' ? D : SUN}" stroke="${D}"/><path d="M${X - 4} ${F}H${X + w + 4}" stroke="${GR}" stroke-width="1.5"/>`;
    return fig(cap, '', X + w + 8, F + 40, o + hdim(X, X + w, F + 14, L) + vdim(6, F, X - 11, top));
  }
  function chert(z) {
    if (z.vid === 'okna') return z.proemy.map(proem).join('');
    const a = z.steny.map((L, i) => stena(z.steny.length > 1 ? `Стена ${i + 1}` : 'Кухня', L, z, { pen: i === 0 ? z.penaly : 0, oven: i === 0 && z.tehnika }));
    if (z.ostrov) a.push(stena('Остров', z.ostrov, z, { low: true, pen: 0 }));
    return a.join('');
  }

  /* ---------- КП ---------- */
  const fmt = d => d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '');
  const chto = z => {
    if (z.vid === 'kuhni') { const m = kol(z.steny.reduce((a, b) => a + b, 0) / 1e3); return `Кухня ${['', 'прямая', 'угловая', 'П-образная'][z.steny.length]}, ${m} м, ${FAS[z.fasad]}${z.ostrov ? ', остров' : ''}`; }
    const w = z.proemy.reduce((a, x) => a + (x.okno ? x.qty : 0), 0), d = z.proemy.reduce((a, x) => a + (x.dver ? x.qty : 0), 0);
    return [w && `${w} ${plural(w, 'окно', 'окна', 'окон')}`, d && `${d} ${plural(d, 'дверь', 'двери', 'дверей')}`].filter(Boolean).join(' и ');
  };
  const nomer = () => { const r = saved && S.z[S.vid].find(x => x.id === saved); return (r && r.n) || S.n; };
  function kp() {
    const z = cur, c = sum, ok = c.itogo > 0, d = new Date();
    const head = `<div class="kh">${logo(58)}<b>${esc(name())}</b><p>КП № ${nomer()}<br>${fmt(d)}</p></div>`;
    $('kp').classList.toggle('dense', c.rows.length + (z.vid === 'okna' ? Math.max(0, z.proemy.length - 3) * 2 : z.potolok ? 1 : 0) > 8);
    if (!ok) {
      $('kp').innerHTML = head + `<div class="empty"><b>Не нашёл размеров</b><p>Скажите, например: «${S.vid === 'okna' ? 'кухня, полтора на метр сорок, две створки, одна открывается' : 'кухня прямая, три метра двадцать, фасады МДФ'}».</p></div>`;
    } else {
      const t = S.vid === 'okna' ? 'окна для вашего дома' : 'ваша новая кухня', title = z.klient ? `${z.klient}, ${t}` : t.charAt(0).toUpperCase() + t.slice(1);
      const till = new Date(+d + 10 * 864e5);
      $('kp').innerHTML = head + `<h2 class="kt">${esc(title)}</h2><p class="ka">${esc(z.adres)}</p>
        <div class="kd"><div>${chert(z)}</div><p>${S.vid === 'okna' ? 'Вид из комнаты, размеры в миллиметрах. Сторону открывания согласуем с вами.' : 'Размеры в миллиметрах. Расстановку шкафов согласуем на 3D-проекте.'}</p></div>
        <table><thead><tr><th>Что входит</th><th>Количество</th><th>Цена, ₸</th><th>Сумма, ₸</th></tr></thead><tbody>${c.rows.map(r => `<tr><td>${esc(r.n)}<small>${kol(r.k)} ${r.e} × ${num(r.c)}</small></td><td>${kol(r.k)} ${r.e}</td><td>${num(r.c)}</td><td>${num(r.sum)}</td></tr>`).join('')}</tbody></table>
        <div class="ki"><span>Всего</span><strong id="total"></strong></div>
        <div class="ko">${c.dop ? `<p><b>${c.dop.n}</b>${kol(c.dop.k)} ${c.dop.e}, плюс ${tg(c.dop.sum)} к сумме.</p>` : ''}<p><b>Условия</b>Предоплата 50%, остаток после монтажа. Цена действует до ${fmt(till)}.</p></div>
        <p class="kf">Демо-расчёт, клиент и цены придуманы для примера</p>`;
    }
    $('ask').hidden = !ok || !z.ask.length;
    $('ask').innerHTML = `<h3>Спросите у клиента</h3><dl>${z.ask.slice(0, 6).map(a => `<div><dt>${esc(a[0])}</dt><dd>${esc(a[1])}</dd></div>`).join('')}</dl>`;
    ['send', 'pdf', 'save'].forEach(i => { $(i).setAttribute('aria-disabled', !ok); if ('disabled' in $(i)) $(i).disabled = !ok; });
    const hi = z.klient ? `${z.klient}, здравствуйте!` : 'Здравствуйте!';
    if (ok) $('send').href = `https://wa.me/${z.tel && !/0000000$/.test(z.tel) ? z.tel : ''}?text=` + encodeURIComponent(`${hi} Посчитали ${S.vid === 'okna' ? 'ваши окна' : 'вашу кухню'}, вышло ${num(c.itogo).replace(/\u00a0/g, ' ')} ₸ с монтажом${z.dostavka ? ' и доставкой' : ''}. КП отправляю следом. Когда удобно обсудить?`);
    else $('send').removeAttribute('href');
    $('bartotal').textContent = $('attotal').textContent = ok ? tg(c.itogo) : ''; $('at').classList.toggle('off', !ok); io.disconnect(); if (ok) io.observe($('total')); total(c.itogo); bar();
  }
  const io = new IntersectionObserver(e => { $('at').classList.toggle('off', e[e.length - 1].isIntersecting); }, { rootMargin: '0px 0px -70px' });
  let raf = 0;
  function total(to) {
    cancelAnimationFrame(raf);
    const el = $('total'); if (!el) { shown = 0; return; }
    const from = shown, t0 = performance.now(); shown = to;
    if (calm || from === to || document.hidden) { el.textContent = tg(to); return; }
    el.textContent = tg(from); setTimeout(() => { if (shown === to && $('total')) $('total').textContent = tg(to); }, 480);
    raf = requestAnimationFrame(function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / 420)), e = 1 - Math.pow(1 - k, 3); el.textContent = tg(from + (to - from) * e); if (k < 1) raf = requestAnimationFrame(f); });
  }
  function hl() {
    const kind = Array(text.length).fill('');
    ['h', 'q', 'x'].forEach(k => cur.marks.filter(m => m[2] === k).forEach(m => { for (let i = m[0]; i < m[1]; i++) kind[i] = k; }));
    let o = '', i = 0;
    while (i < text.length) { let j = i; while (j < text.length && kind[j] === kind[i]) j++; const s = esc(text.slice(i, j)); o += kind[i] ? `<mark class="${kind[i]}">${s}</mark>` : s; i = j; }
    $('txt').innerHTML = o || '<span style="color:var(--grey)">Здесь появится то, что вы скажете</span>';
  }
  function calc(quiet) { cur = razbor(S.vid, text); sum = schet(cur, S.p[S.vid]); if (!quiet) saved = null; hl(); kp(); saveBtn(); }
  const saveBtn = () => { $('save').textContent = saved ? 'Открыть заявки' : 'В заявки'; };

  /* ---------- ввод: текст, примеры, голос ---------- */
  let typing = 0;
  function setText(t) { stopType(); text = t; $('area').value = t; }
  function stopType() { clearInterval(typing); typing = 0; if (!listening) $('mic').parentNode.classList.remove('on'); }
  function play(t) {
    edit(false); stopRec(); setText(t);
    if (calm) return calc();
    const w = t.split(' '); let i = 0; $('mic').parentNode.classList.add('on'); $('mictext').textContent = 'Замерщик говорит'; $('txt').textContent = '';
    const step = Math.max(1, Math.ceil(w.length / 60));
    typing = setInterval(() => { i += step; $('txt').textContent = w.slice(0, i).join(' '); if (i >= w.length) { stopType(); micText(); calc(); } }, 32);
  }
  function edit(on) {
    $('area').hidden = !on; $('txt').hidden = on; $('edit').textContent = on ? 'Готово' : 'Править текст';
    if (on) { if (typing) { stopType(); micText(); calc(); } stopRec(); $('area').value = text; $('area').focus(); }
  }
  $('edit').onclick = () => edit($('area').hidden);
  let deb; $('area').oninput = e => { clearTimeout(deb); deb = setTimeout(() => { text = e.target.value; calc(); }, 250); };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, listening = false, back = null;   // back: прежний текст, пока ничего не услышали
  const micText = m => { $('mictext').textContent = m || (SR ? 'Нажмите и говорите' : 'Выберите пример или впишите замер'); };
  function stopRec() { if (rec) { const r = rec; rec = null; r.onend = r.onresult = r.onerror = null; try { r.stop(); } catch (e) { /* уже остановлен */ } } if (back != null) { text = back; back = null; }
    if (listening) { listening = false; $('mic').setAttribute('aria-pressed', 'false'); $('mic').parentNode.classList.remove('on'); micText(); } }
  $('mic').onclick = () => {
    if (listening) { stopRec(); calc(true); return; }
    if (!SR) { edit(true); return; }
    edit(false); stopType(); rec = new SR(); rec.lang = 'ru-RU'; rec.continuous = true; rec.interimResults = true;
    let got = false;
    rec.onresult = e => {
      let f = [], tail = '';
      for (let i = 0; i < e.results.length; i++) { const t = e.results[i][0].transcript.trim(); if (!t) continue; if (e.results[i].isFinal) { const l = f[f.length - 1]; if (l && t.startsWith(l)) f[f.length - 1] = t; else f.push(t); } else tail += ' ' + t; }   // Android повторяет начало фразы
      got = true; back = null; text = (f.join('. ') + tail).trim().slice(0, 1500); $('area').value = text; calc();
    };
    rec.onerror = e => { const m = { 'not-allowed': 'Нет доступа к микрофону. Разрешите его или выберите пример', 'service-not-allowed': 'Браузер не распознаёт речь. Выберите пример или впишите текст', 'no-speech': 'Ничего не услышал, нажмите ещё раз', network: 'Нет связи с распознаванием. Впишите текст' }[e.error]; stopRec(); calc(true); micText(m); };
    rec.onend = () => { stopRec(); calc(true); if (!got) micText('Ничего не услышал, нажмите ещё раз'); };
    try { rec.start(); } catch (e) { micText('Микрофон занят, попробуйте ещё раз'); rec = null; return; }
    back = text; text = ''; calc(true);
    listening = true; $('mic').setAttribute('aria-pressed', 'true'); $('mic').parentNode.classList.add('on'); micText('Слушаю. Нажмите, когда закончите');
    $('txt').innerHTML = '<span style="color:var(--grey)">Говорите, текст появится здесь</span>';
  };

  /* ---------- заявки ---------- */
  const hours = r => (Date.now() - r.at) / H;
  const ago = h => (h < 1 ? 'только что' : h < 48 ? `${Math.floor(h)} ч` : `${Math.floor(h / 24)} ${plural(Math.floor(h / 24), 'день', 'дня', 'дней')}`);
  const rows = () => S.z[S.vid].map(r => { const z = razbor(S.vid, r.t); return { r, z, sum: schet(z, S.p[S.vid]).itogo, h: hours(r) }; });
  function list() {
    const a = rows(), wait = a.filter(x => x.r.s === 'Ждёт КП');
    $('cnt').textContent = wait.length || '';
    $('zsum').textContent = wait.length ? `Ждут КП: ${wait.length}, на ${tg(wait.reduce((q, x) => q + x.sum, 0))}` : 'Сейчас КП никто не ждёт';
    $('list').innerHTML = a.map(({ r, z, sum, h }) => {
      const hot = (r.s === 'Ждёт КП' && h >= 24) || (/^(КП|Думает)/.test(r.s) && h >= 72);
      const w = r.s === 'Ждёт КП' ? (h < 1 ? 'только что' : `ждёт ${ago(h)}`) : /^(КП|Думает)/.test(r.s) ? (h < 1 ? 'только что' : `молчит ${ago(h)}`) : '';
      return `<div class="z${r.s === 'Отказ' ? ' off' : ''}"><button type="button" data-open="${r.id}"><b>${esc(z.klient || 'Без имени')}</b><span>${esc(z.adres || 'адрес не назвали')}</span></button><span class="w">${esc(chto(z))}</span><span class="s">${tg(sum)}</span><select data-st="${r.id}" aria-label="Статус: ${esc(z.klient || 'без имени')}">${STAT.map(s => `<option${s === r.s ? ' selected' : ''}>${s}</option>`).join('')}</select><span class="t${hot ? ' hot' : ''}">${w}</span></div>`;
    }).join('');
  }
  $('list').onclick = e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); };
  $('list').onchange = e => { const r = S.z[S.vid].find(x => x.id === e.target.dataset.st); if (r) { r.s = e.target.value; r.at = Date.now(); delete r.seed; keep(); list(); const f = document.querySelector(`[data-st="${r.id}"]`); if (f) f.focus(); } };
  function open(id) { const r = S.z[S.vid].find(x => x.id === id); if (!r) return; edit(false); stopRec(); setText(r.t); micText(); saved = r.id; calc(true); location.hash = 'zamer'; }
  $('save').onclick = () => {
    if (saved) { location.hash = 'zayavki'; return; }
    const r = { id: 'n' + Date.now(), n: S.n++, t: text, s: 'Ждёт КП', at: Date.now() }; S.z[S.vid].unshift(r); saved = r.id; keep(); list(); saveBtn(); toast('Заявка добавлена');
  };
  $('send').onclick = () => { const r = saved && S.z[S.vid].find(x => x.id === saved); if (r) { r.s = 'КП отправлено'; r.at = Date.now(); delete r.seed; keep(); list(); } };
  $('pdf').onclick = () => { const t = document.title; document.title = `КП ${nomer()} ${cur.klient || name()}`; window.print(); document.title = t; };

  /* ---------- сводка ---------- */
  function utro() {
    const a = rows(), top = l => l.slice().sort((x, y) => y.sum - x.sum)[0], S_ = l => l.reduce((q, x) => q + x.sum, 0);
    const wait = a.filter(x => x.r.s === 'Ждёт КП'), quiet = a.filter(x => /^(КП|Думает)/.test(x.r.s) && x.h >= 72), deal = a.filter(x => x.r.s === 'Договор'), day = a.filter(x => x.h < 24 && x.r.s === 'Ждёт КП');
    const who = x => esc(x.z.klient || 'Клиент без имени'), f = top(wait) || top(quiet);
    const first = !f ? 'Все получили КП, никто не ждёт. Хороший день, чтобы позвонить прошлым клиентам.' : f.r.s === 'Ждёт КП' ? `<b>Первым делом: ${who(f)}</b><br>${f.h < 1 ? 'Только что оставил заявку' : `Ждёт КП ${ago(f.h)}`}, на кону ${tg(f.sum)}` : `<b>Первым делом: ${who(f)}</b><br>Молчит ${ago(f.h)} после КП на ${tg(f.sum)}`;
    const m = quiet.length && top(quiet), txt = m && `${m.z.klient || ''}${m.z.klient ? ', здравствуйте' : 'Здравствуйте'}! Отправляли вам расчёт ${S.vid === 'okna' ? 'по окнам' : 'по кухне'}. По сумме всё понятно или что-то поменять?`;
    $('tg').innerHTML = `<div class="msg"><h3>${esc(name())}, сводка<time>9:00</time></h3><div class="first">${first}</div>
      <p>Новых заявок за сутки: <b>${day.length}</b>${day.length ? ` на ${tg(S_(day))}` : ''}</p>
      <p>Ждут КП: <b>${wait.length}</b>${wait.length ? `. ${wait.map(x => `${who(x)}, ${x.h < 1 ? 'только что' : ago(x.h)}`).join('; ')}` : ''}</p>
      <p>Молчат больше трёх дней: <b>${quiet.length}</b>${quiet.length ? ` на ${tg(S_(quiet))}. ${quiet.map(who).join(', ')}` : ''}</p>
      <p>В договоре: <b>${tg(S_(deal))}</b></p></div>
      <div class="mb">${f ? `<button type="button" id="tgo">Открыть заявку: ${who(f)}</button>` : ''}${txt ? `<button type="button" id="tgc">Скопировать сообщение для ${who(m)}</button>` : ''}</div>`;
    if (f) $('tgo').onclick = () => open(f.r.id);
    if (txt) $('tgc').onclick = () => navigator.clipboard.writeText(txt).then(() => toast('Сообщение скопировано'), () => toast('Не получилось скопировать'));
  }

  /* ---------- прайс ---------- */
  function prais() {
    $('pform').innerHTML = `<div class="pr f"><label for="pf">Название вашей фирмы</label><input id="pf" maxlength="40" placeholder="${esc(S.vid === 'kuhni' ? 'Кең Ас үй' : 'Кең Терезе')}" value="${esc(S.firm)}"></div>` +
      PRAIS[S.vid].map(([k, n, e]) => `<div class="pr"><label for="p-${k}">${n}</label><input id="p-${k}" data-k="${k}" inputmode="numeric" value="${num(S.p[S.vid][k])}"><span>₸ за ${e === 'проём' ? 'проём' : e}</span></div>`).join('');
    side();
  }
  function side() {
    const b = schet(cur, baza(S.vid)).itogo, d = sum.itogo - b;
    $('pside').innerHTML = `<p>${esc(cur.klient ? cur.klient + ', ' : '')}${esc(sum.itogo ? chto(cur) : 'в замере нет размеров')}</p><strong>${tg(sum.itogo)}</strong><p>${d ? `${d > 0 ? 'на ' + tg(d) + ' больше' : 'на ' + tg(-d) + ' меньше'}, чем по ценам примера` : 'по ценам примера'}</p><a class="btn main" href="#zamer">Открыть КП</a>${d || S.firm ? '<button type="button" class="link" id="reset">Вернуть цены примера</button>' : ''}`;
    if ($('reset')) $('reset').onclick = () => { S.p[S.vid] = baza(S.vid); S.firm = ''; keep(); brand(); calc(true); prais(); };
  }
  $('pform').onsubmit = e => e.preventDefault();
  $('pform').oninput = e => {
    const t = e.target;
    if (t.id === 'pf') { S.firm = t.value.trim(); keep(); brand(); calc(true); side(); return; }
    const raw = t.value.replace(/[^\d]/g, ''), v = +raw; t.setAttribute('aria-invalid', !raw || v > 9999999);
    if (raw && v <= 9999999) { S.p[S.vid][t.dataset.k] = v; keep(); calc(true); side(); list(); }
  };
  $('pform').addEventListener('focusout', e => { const k = e.target.dataset.k; if (k) { e.target.value = num(S.p[S.vid][k]); e.target.setAttribute('aria-invalid', false); } });

  /* ---------- общее ---------- */
  let tt; function toast(t) { $('toast').textContent = t; $('toast').classList.add('v'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('v'), 2200); }
  function brand() {
    $('logo').innerHTML = logo(40); $('firm').textContent = name();
    $('cta').href = 'https://wa.me/77064224589?text=' + encodeURIComponent(`Здравствуйте! Посмотрел демо расчёта ${S.vid === 'okna' ? 'окон' : 'кухонь'}${S.firm ? `, мы ${S.firm}` : ''}. Хочу такое под свой прайс`);
  }
  function vid(v, first) {
    S.vid = v; keep();
    document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.vid === v));
    $('examples').innerHTML = EX[v].map((e, i) => `<button type="button" data-ex="${i}">${e[0]}</button>`).join('');
    brand(); edit(false); stopRec(); setText(EX[v][0][1]); shown = 0; calc(); list(); micText();
    if (first) total(sum.itogo);
  }
  document.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.vid !== S.vid) vid(b.dataset.vid); };
  $('examples').onclick = e => { const b = e.target.closest('button'); if (b) play(EX[S.vid][b.dataset.ex][1]); };

  const TABS = ['zamer', 'zayavki', 'utro', 'prais'];
  function route() {
    const h = location.hash.slice(1); if (h === 'kp') return;
    const t = TABS.includes(h) ? h : 'zamer';
    if (t !== 'zamer') stopRec();
    TABS.forEach(x => { $('v-' + x).hidden = x !== t; });
    document.querySelectorAll('.tabs a').forEach(a => { if (a.hash === '#' + t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (t === 'zayavki') list(); if (t === 'utro') utro(); if (t === 'prais') prais();
    window.scrollTo(0, 0); bar();
  }
  let kpSeen = false;
  const bar = () => $('bar').classList.toggle('v', !kpSeen && !$('v-zamer').hidden && sum && sum.itogo > 0);
  $('bar').onclick = e => { e.preventDefault(); $('kp').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
  new IntersectionObserver(e => { kpSeen = e[0].isIntersecting; bar(); }, { rootMargin: '0px 0px -160px' }).observe($('kp'));
  $('wave').innerHTML = [.3, .55, .9, .45, .7, 1, .6, .35, .8, .5, .95, .4, .65, .3, .75, .5, .9, .35, .6, .45].map((h, i) => `<i style="--h:${h};--d:-${(i * 137) % 700}ms"></i>`).join('');
  addEventListener('hashchange', route);
  vid(S.vid, true); route();
})();
