// Разбор замера, сказанного словами, и расчёт по прайсу.
// Работает в браузере и в node (проверка: node test.js). Суммы считаются только здесь, целыми числами.
(function (root) {
  'use strict';

  /* ---------- числа и размеры ---------- */
  const N = {};
  const put = (c, list) => list.split(' ').forEach(p => { const [w, v] = p.split(':'); N[w] = { v: +v, c }; });
  put(1, 'один:1 одна:1 одно:1 одну:1 одной:1 два:2 две:2 двух:2 три:3 трех:3 четыре:4 четырех:4 пять:5 пяти:5 шесть:6 семь:7 восемь:8 девять:9 десять:10 одиннадцать:11 двенадцать:12 тринадцать:13 четырнадцать:14 пятнадцать:15 шестнадцать:16 семнадцать:17 восемнадцать:18 девятнадцать:19');
  put(2, 'двадцать:20 тридцать:30 сорок:40 пятьдесят:50 шестьдесят:60 семьдесят:70 восемьдесят:80 девяносто:90');
  put(3, 'сто:100 двести:200 триста:300 четыреста:400 пятьсот:500 шестьсот:600 семьсот:700 восемьсот:800 девятьсот:900');
  const NA = /^(на|x|х|×|\*)$/;

  function tokens(text) {
    const src = text.replace(/(\d):(\d\d)/g, '$1.$2');          // «2:10» так браузер пишет «два десять»
    const out = [], re = /\d+(?:[.,]\d+)?|[a-zа-яёәғқңөұүһі]+(?:-[a-zа-яё]+)*|[^\s]/giu;
    let m;
    while ((m = re.exec(src))) {
      const s = m[0].toLowerCase().replace(/ё/g, 'е'), t = { s, raw: m[0], a: m.index, b: m.index + m[0].length };
      if (/^\d/.test(s)) { t.d = parseFloat(s.replace(',', '.')); t.dec = /[.,]/.test(s); }
      else if (N[s]) t.w = N[s];
      t.p = !/[\p{L}\p{N}×*]/u.test(s);
      out.push(t);
    }
    // речь без пауз: «метр сорок две створки», «на 141 открывается» это 40 и 2, 140 и 1
    const after = /^(створ|открыв|глухая|глухие|пенал|ящик)/, count = /^(окн|окон|штук|шт$|таки)/, size = /^(метр|метра|м|на|х|x|×|сто|тысяча)$/;
    for (let i = 0; i < out.length; i++) {
      const t = out[i], q = out[i + 1], pr = out[i - 1]; if (!q) break;
      if (t.d != null && !t.dec && t.d % 10 >= 1 && t.d % 10 <= 5 && (t.d >= 100 || (t.d > 20 && t.d % 100 > 20)) && (after.test(q.s) || (count.test(q.s) && pr && size.test(pr.s)))) {
        const u = t.d % 10, c = t.b - 1;
        out.splice(i, 1, { ...t, s: t.s.slice(0, -1) + '0', d: t.d - u, b: c }, { s: String(u), raw: String(u), a: c, b: t.b, d: u, dec: false, p: false, cut: true }); i++;
      } else if (t.w && t.w.c === 1 && t.w.v <= 5 && pr && pr.w && pr.w.c >= 2 && (after.test(q.s) || (count.test(q.s) && out[i - 2] && size.test(out[i - 2].s)))) t.cut = true;
    }
    return out;
  }

  function reader(T, bigMm) {
    const s = i => (T[i] ? T[i].s : '');
    function num(i) {
      const t = T[i]; if (!t) return null;
      if (t.d != null) return { v: t.d, n: i + 1, dec: t.dec, zero: /^0\d/.test(t.s) };
      if (!t.w) return null;
      let v = 0, cls = 4, j = i, th = false;
      while (T[j]) {
        if (/^тысяч/.test(T[j].s) && !th && v < 1000 && j > i) { v *= 1000; th = true; cls = 4; j++; continue; }
        if (!T[j].w || T[j].w.c >= cls || (T[j].cut && j > i)) break;
        v += T[j].w.v; cls = T[j].w.c; j++;
      }
      return { v, n: j, dec: false };
    }
    // сантиметры после метров: «метр сорок», «два ноль пять»
    function minor(j) {
      if (s(j) === 'ноль') { const u = num(j + 1); if (u && u.v < 10) return { v: u.v * 10, n: cm(u.n) }; return { v: 0, n: j }; }
      const r = num(j);
      if (r && !r.dec && r.v < 100 && !(T[j] && T[j].cut) && (r.v >= 10 || r.zero) && !NA.test(s(j)) && !/^(створ|шт|окн|пенал|ящик|сет)/.test(s(r.n))) return { v: r.v * 10, n: cm(r.n) };
      return { v: 0, n: j };
    }
    const cm = j => (/^(см|сантиметр\p{L}*)$/u.test(s(j)) ? j + 1 : j);
    function measure(i) {
      const w = s(i); let v, n;
      if (/^тысяча$/.test(w)) { const r = num(i + 1); v = 1000 + (r && r.v < 1000 ? r.v : 0); n = r && r.v < 1000 ? r.n : i + 1; return { v, n }; }
      if (w === 'полтора') { n = /^(м|метра)$/.test(s(i + 1)) ? i + 2 : i + 1; return { v: 1500, n }; }
      if (w === 'полметра') return { v: 500, n: i + 1 };
      if (w === 'метр') { const m = minor(i + 1); return { v: 1000 + m.v, n: m.n }; }
      const r = num(i); if (!r) return null;
      const u = s(r.n);
      if (/^(мм|миллиметр\p{L}*)$/u.test(u)) { v = r.v; n = r.n + 1; }
      else if (/^(см|сантиметр\p{L}*)$/u.test(u)) { v = r.v * 10; n = r.n + 1; }
      else if (/^(м|метра|метров)$/.test(u) || (u === 'метр' && r.v % 10 === 1)) { const m = minor(r.n + 1); v = r.v * 1000 + m.v; n = m.n; }
      else if (r.dec) { v = r.v < 20 ? r.v * 1000 : r.v * 10; n = r.n; }
      else if (r.v >= bigMm) { v = r.v; n = r.n; }
      else if (r.v >= 10) { v = r.v * 10; n = r.n; }
      else if (r.v >= 1) { const m = minor(r.n); v = r.v * 1000 + m.v; n = m.n; }
      else return null;
      v = Math.round(v);
      return v >= 100 && v <= 30000 ? { v, n } : null;
    }
    return { s, num, measure };
  }

  /* ---------- общее: клиент, телефон, адрес, срок ---------- */
  const STREETS = 'Сатпаева Абая Достык Назарбаева Байтурсынова Жандосова Тимирязева Розыбакиева Гагарина Сейфуллина Райымбека Кунаева Рыскулова Момышулы Ауэзова Манаса Муканова Жарокова Богенбая Кабанбая Валиханова Иманова Кенесары Сарайшык Тауелсиздик'.split(' ');
  function lev(a, b) {
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  const cap = w => w.charAt(0).toUpperCase() + w.slice(1);
  const L = 'A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі';

  function common(text, marks, ask) {
    const r = { klient: '', adres: '', tel: '' };
    let clean = text, m;
    const blank = (a, b) => { clean = clean.slice(0, a) + clean.slice(a, b).replace(/[^\s]/g, '.') + clean.slice(b); };
    if ((m = /(?:\+?7|8)[\s\-(]*7\d\d[\s\-)]*\d{3}[\s-]*\d\d[\s-]*\d\d(?!\d)/.exec(text))) {
      const d = m[0].replace(/\D/g, ''); r.tel = '7' + d.slice(1); marks.push([m.index, m.index + m[0].length, 'h']); blank(m.index, m.index + m[0].length);
    }
    let from = 0;
    if ((m = new RegExp(`(?:клиент(?:ка|а)?|заказчи(?:к|ца)|зовут)[\\s:,]+([${L}]{3,})`, 'i').exec(clean))) {
      r.klient = cap(m[1]); from = m.index + m[0].length; marks.push([from - m[1].length, from, 'h']);
    }
    // адрес: слово и номер дома до первого окна или комнаты, либо после слов «адрес», «улица»
    const T = tokens(clean), { s, num } = reader(T, 400);
    const said = T.findIndex(t => /^(адрес|улиц|ул$|проспект|микрорайон|мкр)/.test(t.s));
    const stop = T.findIndex(t => t.a >= from && (/^(кухн|спальн|гостин|детск|балкон|лоджи|окн|окон|двер|комнат|углов|прям|фасад)/.test(t.s) || /^зал(е|а)?$/.test(t.s)));
    const lo = said >= 0 ? said + 1 : T.findIndex(t => t.a >= from), hi = said >= 0 ? Math.min(T.length, said + 9) : stop >= 0 ? stop : T.length;
    const notStreet = /^(квартир|кв$|дом|этаж|метр|высот|ширин|длин|потол|подокон|створ|нужн|делаем|скидк|срок|до$|на$|не$|уже$|клиент|заказчи|тысяч|полтор)/;
    for (let i = Math.max(lo, 0); lo >= 0 && i < hi; i++) {
      if (T[i].p || T[i].d != null || T[i].w || T[i].s.length < 4 || notStreet.test(s(i))) continue;
      let j = i + 1, st = T[i].raw; if (/^(батыра|би|ел|жолы)$/.test(s(j))) st += ' ' + T[j++].raw;
      const nameEnd = j; while (T[j] && (T[j].p || /^дом$/.test(s(j)))) j++;
      const h = num(j); if (!h || h.dec || h.v > 999 || /^(на|х|x|×|м|мм|см|метр\S*|штук\S*|окн\S*|окон|створ\S*|января|декабря|февраля|марта)$/.test(s(h.n))) continue;
      let e = h.n, house = String(h.v); if (/^[а-г]$/.test(s(e)) && T[e].a === T[e - 1].b) house += T[e++].s;
      let k = e; while (T[k] && T[k].p) k++;
      let kv = ''; if (/^(квартир|кв$|офис)/.test(s(k))) { let q = k + 1; while (T[q] && T[q].p) q++; const n = num(q); if (n) { kv = `, кв. ${n.v}`; e = n.n; } }
      st = cap(st); const near = st.length > 4 && !STREETS.includes(st) && STREETS.find(x => lev(x.toLowerCase(), st.toLowerCase()) <= 2);
      r.adres = `${near || st} ${house}${kv}`;
      if (near) { marks.push([T[i].a, T[nameEnd - 1].b, 'q'], [T[nameEnd].a, T[e - 1].b, 'h']); ask.push(['Адрес', `похоже на улицу ${near}, проверьте`]); }
      else marks.push([T[i].a, T[e - 1].b, 'h']);
      blank(T[i].a, T[e - 1].b); break;
    }
    if ((m = /скидк\S*/i.exec(text))) { marks.push([m.index, m.index + m[0].length, 'q']); ask.push(['Скидка', 'клиент просит, решает менеджер']); }
    if ((m = /(?:успеть\s+)?(?:до\s+(?:нового\s+года|праздник\S*|конца\s+\S+|\d{1,2}\s+[а-я]+|понедельника|вторника|среды|четверга|пятницы|субботы|наурыза)|к\s+(?:новому\s+году|праздник\S*|наурызу|пятнице))|(?<![а-я])срочно/i.exec(text))) {
      const f = m[0].replace(/[.,]$/, '').replace(/^успеть\s+/i, '').replace(/нового года/i, 'Нового года').replace(/новому году/i, 'Новому году');
      marks.push([m.index, m.index + m[0].length, 'q']); ask.push(['Срок', /срочно/i.test(f) ? 'просит срочно, назовите дату' : `хочет ${f}, успеете?`]);
    }
    if (!r.klient) ask.push(['Клиент', 'имя не назвали']);
    if (!r.adres) ask.push(['Адрес', 'в замере его нет']);
    if (!r.tel) ask.push(['Телефон', 'в замере его нет']);
    return { r, clean };
  }

  /* ---------- окна ---------- */
  const ROOM = [[/^кухн/, 'Кухня'], [/^спальн/, 'Спальня'], [/^зал(а|е|у)?$/, 'Зал'], [/^гостин/, 'Гостиная'], [/^детск/, 'Детская'], [/^лоджи/, 'Лоджия'], [/^балкон(а|е|у)?$/, 'Балкон'], [/^коридор/, 'Коридор'], [/^кабинет/, 'Кабинет'], [/^ванн/, 'Ванная'], [/^прихож/, 'Прихожая'], [/^веранд/, 'Веранда'], [/^комнат/, 'Комната'], [/^офис/, 'Офис']];
  const room = w => { const x = ROOM.find(r => r[0].test(w)); return x && x[1]; };
  const GLOBAL = /^(сетк|сеток|подокон|откос|стары|демонтаж|доставк|скидк|монтаж)/;
  const OOPS = /^(нет|точнее|вернее|ой|подожди|подождите|стоп|ошибся|ошиблась)$/;

  function okna(text) {
    const marks = [], ask = [], { r, clean } = common(text, marks, ask);
    const T = tokens(clean), { s, num, measure } = reader(T, 400);
    const mark = (i, j, k = 'h') => { if (j > i) marks.push([T[i].a, T[j - 1].b, k]); };
    const skipP = i => { while (T[i] && (T[i].p || /^(и|а|в|по)$/.test(s(i)))) i++; return i; };

    const back = i => { const a = i > 1 && num(i - 2); return a && a.n === i ? a : num(i - 1) || (T[i - 2] && !T[i - 1].p && a) || null; };   // число перед словом
    // пары «ширина на высоту»
    let P = [];
    for (let i = 0; i < T.length; i++) {
      let m = /^(ширин|высот)/.exec(s(i));
      if (m) {
        const a = measure(skipP(i + 1)); const k = a && skipP(a.n);
        if (a && /^(ширин|высот)/.test(s(k)) && s(k).slice(0, 5) !== m[1]) { const b = measure(skipP(k + 1)); if (b) { const sw = m[1] === 'высот'; P.push({ s: i, e: b.n, w: sw ? b.v : a.v, h: sw ? a.v : b.v }); i = b.n - 1; continue; } }
      }
      const a = measure(i);
      if (a && NA.test(s(a.n))) { const b = measure(a.n + 1); if (b) { P.push({ s: i, e: b.n, w: a.v, h: b.v }); i = b.n - 1; } }
    }
    // поправки: «полтора на метр сорок, нет, полтора на метр тридцать»
    P = P.filter((p, k) => {
      const q = P[k + 1]; if (!q) return true;
      const mid = T.slice(p.e, q.s).map(t => t.s);
      const fix = mid.some(w => OOPS.test(w)) && !mid.some(w => room(w) || /^(окно|двер|блок)/.test(w));
      if (fix) mark(p.s, q.s, 'x');
      return !fix;
    });

    const items = []; let last = '', prevEnd = 0;
    P.forEach((p, k) => {
      let start = p.s, type = 'okno', rm = '', qty = 1;
      for (let i = p.s - 1; i >= prevEnd; i--) {
        const w = s(i);
        if (room(w)) { if (rm) break; rm = room(w); }
        if (/^же$/.test(w)) break;
        if (/^(окно|окна|окон|двер|блок|балконн)/.test(w) || room(w) || (/створчат/.test(w))) start = i;
      }
      for (let i = p.s - 1; i >= prevEnd; i--) { if (/^окн|^окон/.test(s(i))) break; if (/^двер/.test(s(i))) { type = 'dver'; break; } }
      for (let i = prevEnd; i < p.s; i++) if (/^(окна|окон|таких|одинаков)/.test(s(i))) { const n = back(i); if (n && n.v >= 2 && n.v <= 30 && !n.dec) { const nx = T.slice(i + 1, p.s).findIndex(t => room(t.s)); if (k && nx >= 0 && !/^(в|на)$/.test(s(i + nx)) && !T.slice(prevEnd, i).some(t => room(t.s))) { P[k - 1].qty = n.v; continue; } qty = T.slice(i + 1, p.s).some(t => /^(одно|первое)$/.test(t.s)) ? 1 : n.v; start = Math.min(start, i - 1); } }
      p.start = start; p.type = type; p.room = rm || last; p.qty = qty; if (p.room) last = p.room; prevEnd = p.e;
    });
    P.forEach((p, k) => {
      let end = P[k + 1] ? P[k + 1].start : T.length;
      for (let i = p.e; i < end; i++) {
        if (GLOBAL.test(s(i)) && !/^с$/.test(s(i - 1))) { end = i; break; }
        if (room(s(i))) { end = i; break; }
      }
      let st = null, op = null, glu = false;
      for (let i = p.start; i < end; i++) {
        if (i >= p.s && i < p.e) continue;
        const w = s(i);
        if (/^(двух|дву)створ/.test(w)) st = 2; else if (/^трехств/.test(w)) st = 3; else if (/^одноств/.test(w)) st = 1; else if (/^четырехств/.test(w)) st = 4;
        else if (/^створ/.test(w)) {
          const b = num(i - 1), a = num(i + 1);
          if (b && b.v <= 8 && b.n === i) { st = b.v; mark(i - 1, i + 1); } else if (st == null && a && a.v <= 8) { st = a.v; mark(i, i + 2); }
        }
        else if (/^(открыв|поворот)/.test(w)) {
          let f = null;
          for (const j of [i - 1, i - 2, i + 1, i + 2]) {
            if (j < p.e && j >= p.s) continue; if (j < p.start || j >= end) continue;
            if (/^(обе|оба|все)$/.test(s(j))) { f = 'all'; mark(Math.min(i, j), Math.max(i, j) + 1); break; }
            const n = num(j); if (n && n.v <= 8 && !/^створ/.test(s(n.n))) { f = n.v; mark(Math.min(i, j), Math.max(i, j) + 1); break; }
          }
          op = f == null ? (op == null ? 1 : op) : f; if (f == null) mark(i, i + 1);
        }
        else if (/^глух/.test(w)) { glu = true; mark(i, i + 1); }
        else if (/^(штук|штуки|шт|таких)$/.test(w)) { const n = back(i); if (n && n.v >= 2 && n.v <= 30) p.qty = n.v; }
        else if (/^сетк/.test(w)) p.setka = true;
      }
      const h = p.type === 'dver' ? Math.max(p.w, p.h) : p.h, w = p.type === 'dver' ? Math.min(p.w, p.h) : p.w;
      if (st == null) st = glu && op == null ? 1 : w < 1000 ? 1 : w < 2000 ? 2 : 3;
      const said = op != null || glu;
      if (op === 'all') op = st; if (op == null) op = glu ? 0 : 1; op = Math.min(op, st);
      mark(p.s, p.e);
      items.push({ room: p.room, type: p.type, w, h, st, op, said, qty: p.qty, setka: p.setka });
    });
    // «детская такая же»
    for (let i = 0; i < T.length; i++) {
      if (!room(s(i))) continue;
      let j = i + 1; while (j < T.length && !room(s(j)) && !P.some(p => p.start <= j && j < p.e)) j++;
      const seg = T.slice(i, j).map(t => t.s), same = seg.findIndex((w, k) => (/^так(ой|ое|ая|ие)$/.test(w) && seg[k + 1] === 'же') || /^аналогич/.test(w));
      if (same < 0) continue;
      const rm = room(s(i)), given = P.some(p => p.room === rm && p.s > i);
      if (given) { if (seg.some(w => OOPS.test(w))) mark(i + same, i + 1 + seg.reduce((a, w, k) => (OOPS.test(w) ? k : a), 0), 'x'); continue; }
      const before = P.filter(p => p.e <= i).length, src = items.slice(0, before).reverse().find(x => x.type === 'okno') || items.find(x => x.type === 'okno');
      if (src) { items.splice(before + items.filter(x => x.copy).length, 0, { ...src, room: rm, copy: true }); mark(i, i + same + 2); }
    }
    // дверь и соседнее окно в одной комнате это балконный блок
    const proemy = [];
    items.forEach(x => {
      const l = proemy[proemy.length - 1], o = { w: x.w, h: x.h, st: x.st, op: x.op };
      if (l && l.mesto === (x.room || l.mesto) && x.qty === 1 && l.qty === 1 && ((x.type === 'okno' && l.dver && !l.okno) || (x.type === 'dver' && l.okno && !l.dver))) { l[x.type] = o; l.said = l.said && x.said; }
      else proemy.push({ mesto: x.room || `Проём ${proemy.length + 1}`, [x.type]: o, qty: x.qty, said: x.said || x.type === 'dver' });
      if (x.setka) (proemy[proemy.length - 1].setka = true);
    });

    if (/все\s+(окна\s+)?глухие/i.test(text)) proemy.forEach(x => { if (x.okno) { x.okno.op = 0; x.said = true; } });
    const find = re => T.findIndex(t => re.test(t.s)), no = i => /^(без|не)$/.test(s(i - 1));
    const z = { ...r, vid: 'okna', proemy, setki: 0, podokonnik: 0, demontazh: false, dostavka: !/самовывоз/i.test(text), otkosy: 'net', ask, marks };
    const win = proemy.filter(x => x.okno), openN = win.reduce((a, x) => a + x.okno.op * x.qty, 0);
    let i = T.findIndex((t, k) => /^(сетк|сеток)/.test(t.s) && !/^с$/.test(s(k - 1)));
    if (i >= 0 && !no(i)) {
      const a = num(i - 1), b = num(i + 1), near = T.slice(i, i + 6).map(t => t.s);
      if (a && a.v < 40) z.setki = a.v; else if (b && b.v < 40) z.setki = b.v; else if (near.some(w => /^(все|всех|каждое)$/.test(w))) z.setki = win.reduce((q, x) => q + x.qty, 0); else z.setki = openN;
      mark(i, i + 1);
    } else if (i < 0) z.setki = proemy.reduce((a, x) => a + (x.setka ? x.qty * Math.max(1, x.okno ? x.okno.op : 1) : 0), 0);
    i = find(/^подокон/);
    if (i >= 0 && !no(i)) {
      z.podokonnik = 250; let e = i + 1;
      for (let j = i + 1; j < i + 6 && j < T.length; j++) { if (GLOBAL.test(s(j))) break; const n = num(j); if (n && n.v >= 10 && n.v <= 800) { z.podokonnik = n.v < 100 ? n.v * 10 : n.v; e = n.n; break; } }
      mark(i, e);
    }
    i = find(/^(демонтаж|вынести|вынос|снять|убрать)/);
    if (i >= 0 && !no(i)) { z.demontazh = true; const a = find(/^стары/); mark(a >= 0 && a < i && i - a < 5 ? a : i, i + 1); }
    i = find(/^откос/);
    if (i >= 0) { const near = T.slice(Math.max(0, i - 3), i + 6).map(t => t.s).join(' '); z.otkosy = no(i) ? 'net' : /дума|реш|знает|уточн|возможно|может/.test(near) ? 'dumaet' : 'da'; mark(i, i + 1); }
    else z.otkosy = 'ne_skazano';

    if (proemy.some(x => !x.said)) ask.push(['Створки', `${[...new Set(proemy.filter(x => !x.said).map(x => x.mesto))].join(', ')}: сколько открывается? Взял одну`]);
    if (z.otkosy === 'ne_skazano') ask.push(['Откосы', 'не сказано, делать ли']);
    if (openN && !/лев|прав/i.test(text)) ask.push(['Сторона', 'куда открываются створки?']);
    proemy.forEach(x => ['okno', 'dver'].forEach(k => { const o = x[k]; if (o && (o.w > 4500 || o.h > 3500 || o.w < 300 || o.h < 300)) ask.unshift(['Размер', `${x.mesto}: ${o.w} на ${o.h} мм похоже на ошибку`]); }));
    return z;
  }

  /* ---------- кухни ---------- */
  const FAS = { ldsp: 'ЛДСП', mdf: 'МДФ', kras: 'крашеный МДФ', shpon: 'шпон' };
  function kuhni(text) {
    const marks = [], ask = [], { r, clean } = common(text, marks, ask);
    const T = tokens(clean), { s, num, measure } = reader(T, 1000);
    const mark = (i, j, k = 'h') => { if (j > i) marks.push([T[i].a, T[j - 1].b, k]); };
    const z = { ...r, vid: 'kuhni', steny: [], ostrov: 0, vysota: 0, fasad: '', verh: true, potolok: false, stol: '', fartuk: null, penaly: 0, dovod: false, svet: false, tehnika: 0, dostavka: !/самовывоз/i.test(text), ask, marks };
    for (let i = 0; i < T.length; i++) {
      const a = measure(i); if (!a) continue;
      const v = [a.v]; let e = a.n, b;
      while (NA.test(s(e)) && (b = measure(e + 1))) { v.push(b.v); e = b.n; }
      let lab = '';
      for (let j = i - 1; j >= Math.max(0, i - 4) && !lab; j--) {
        if (/^остров/.test(s(j))) lab = 'o'; else if (/^(высот|потол)/.test(s(j))) lab = 'h'; else if (/^(кухн|прям|углов|длин|стен|буквой|г-обр|п-обр|образн)/.test(s(j))) lab = 'k'; else if (/^(столеш|фартук|пенал|квартир)/.test(s(j))) lab = '-';
      }
      const unit = T.slice(i, e).some(t => /^(м|метр|метра|метров|полтора)$/.test(t.s));
      if (lab === 'o' && v[0] >= 700) { z.ostrov = Math.max(...v); mark(i, e); }
      else if (lab === 'h' && !z.vysota && v[0] >= 2000 && v[0] <= 4500) { z.vysota = v[0]; mark(i, e); }
      else if (lab !== '-' && !z.steny.length && v.every(x => x >= 1000 && x <= 12000) && (v.length > 1 || lab === 'k' || unit)) { z.steny = v.slice(0, 3); mark(i, e); }
      i = e - 1;
    }
    const find = re => T.findIndex(t => re.test(t.s)), no = i => /^(без|не)$/.test(s(i - 1)); let i;
    const f = [[/^(крашен|эмал)/, 'kras'], [/^шпон/, 'shpon'], [/^мдф/, 'mdf'], [/^(лдсп|дсп)/, 'ldsp']].find(x => (i = find(x[0])) >= 0);
    if (f) { z.fasad = f[1]; mark(i, i + 1); }
    if (/без\s+верх|только\s+низ/i.test(text)) { z.verh = false; const m = /без\s+верх\S*|только\s+низ\S*/i.exec(text); marks.push([m.index, m.index + m[0].length, 'h']); }
    const pt = /до\s+(?:самого\s+)?потолка/i.exec(text); if (pt && z.verh) { z.potolok = true; marks.push([pt.index, pt.index + pt[0].length, 'h']); }
    i = find(/^столешниц/); if (i >= 0) { const near = T.slice(i, i + 5).map(t => t.s).join(' '); z.stol = /камен|камн|кварц|акрил/.test(near) ? 'kamen' : 'plastik'; mark(i, i + 1); const k = T.findIndex((t, j) => j > i && j < i + 5 && /^(камен|камн|кварц|акрил)/.test(t.s)); if (k > 0) mark(k, k + 1); }
    i = find(/^фартук/); if (i >= 0) { z.fartuk = !no(i); mark(i, i + 1); }
    i = find(/^пенал/); if (i >= 0 && !no(i)) { const a = num(i - 1), b = num(i + 1); z.penaly = a && a.v < 7 ? a.v : b && b.v < 7 ? b.v : 1; mark(a && a.v < 7 ? i - 1 : i, i + 1); }
    i = find(/^(доводчик|blum|блюм|хеттих)/); if (i >= 0 && !no(i)) { z.dovod = true; mark(i, i + 1); }
    i = find(/^подсветк/); if (i >= 0 && !no(i)) { z.svet = true; mark(i, i + 1); }
    T.forEach((t, k) => { if (/^(духовк|духовой|посудомо|варочн|вытяжк|микроволнов|холодильник)/.test(t.s) && !/^(свой|без)$/.test(s(k - 1))) { z.tehnika++; mark(k, k + 1); } });
    if (!z.fasad) { z.fasad = 'ldsp'; ask.push(['Фасады', 'материал не назвали, взял ЛДСП']); }
    if (!z.stol) { z.stol = 'plastik'; ask.push(['Столешница', 'не назвали, взял обычную']); }
    if (z.fartuk == null) ask.push(['Фартук', 'не сказано, делать ли']);
    if (!z.tehnika) ask.push(['Техника', 'какую встраиваем?']);
    if (z.potolok && !z.vysota) ask.push(['Потолок', 'какая высота?']);
    return z;
  }

  /* ---------- прайс и расчёт ---------- */
  const PRAIS = {
    okna: [['okno_m2', 'Окно ПВХ, двойной стеклопакет', 'м²', 45000], ['dver_m2', 'Балконная дверь', 'м²', 52000], ['stvorka', 'Открывающаяся створка', 'шт', 24000], ['setka', 'Москитная сетка', 'шт', 9000], ['podokonnik_m', 'Подоконник', 'м', 8500], ['otkos_m', 'Откосы', 'м', 6500], ['montazh_m2', 'Монтаж', 'м²', 10000], ['demontazh', 'Снять и вынести старое', 'проём', 8000], ['dostavka', 'Доставка', 'выезд', 12000]],
    kuhni: [['niz_ldsp', 'Нижние шкафы, ЛДСП', 'м', 65000], ['verh_ldsp', 'Верхние шкафы, ЛДСП', 'м', 45000], ['niz_mdf', 'Нижние шкафы, МДФ', 'м', 100000], ['verh_mdf', 'Верхние шкафы, МДФ', 'м', 70000], ['niz_kras', 'Нижние, крашеный МДФ', 'м', 135000], ['verh_kras', 'Верхние, крашеный МДФ', 'м', 95000], ['niz_shpon', 'Нижние шкафы, шпон', 'м', 170000], ['verh_shpon', 'Верхние шкафы, шпон', 'м', 120000], ['antresol', 'Антресоль до потолка', 'м', 35000], ['ostrov', 'Остров', 'м', 150000], ['stol_plastik', 'Столешница обычная', 'м', 22000], ['stol_kamen', 'Столешница, камень', 'м', 95000], ['fartuk', 'Фартук', 'м', 18000], ['penal', 'Пенал, доплата', 'шт', 90000], ['dovod', 'Доводчики', 'м', 14000], ['svet', 'Подсветка', 'м', 9000], ['tehnika', 'Врезка техники', 'шт', 8000], ['montazh', 'Монтаж', 'м', 20000], ['dostavka', 'Доставка', 'выезд', 15000]],
  };
  const baza = vid => Object.fromEntries(PRAIS[vid].map(x => [x[0], x[3]]));
  const div = (a, b) => Math.floor((a + b / 2) / b);
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);

  function schet(z, p) {
    const rows = [], add = (n, k, e, c, sum) => { if (k > 0) rows.push({ n, k, e, c, sum }); };
    let dop = null;
    if (z.vid === 'okna') {
      let so = 0, sd = 0, stv = 0, pod = 0, ot = 0, pr = 0;
      z.proemy.forEach(({ okno: o, dver: d, qty: q }) => {
        pr += q;
        if (o) { so += o.w * o.h * q; stv += o.op * q; pod += (o.w + 100) * q; }
        if (d) sd += d.w * d.h * q;
        ot += q * (o && d ? o.w + d.w + o.h + d.h : o ? o.w + 2 * o.h : d.w + 2 * d.h);
      });
      add('Окна ПВХ, двойной стеклопакет', so / 1e6, 'м²', p.okno_m2, div(so * p.okno_m2, 1e6));
      add(z.proemy.some(x => x.okno && x.dver) ? 'Балконная дверь' : 'Двери', sd / 1e6, 'м²', p.dver_m2, div(sd * p.dver_m2, 1e6));
      add('Открывающиеся створки', stv, 'шт', p.stvorka, stv * p.stvorka);
      add('Москитные сетки', z.setki, 'шт', p.setka, z.setki * p.setka);
      if (z.podokonnik) add(`Подоконники, ${z.podokonnik / 10} см`, pod / 1e3, 'м', p.podokonnik_m, div(pod * p.podokonnik_m, 1e3));
      const otk = div(ot * p.otkos_m, 1e3);
      if (z.otkosy === 'da') add('Откосы', ot / 1e3, 'м', p.otkos_m, otk);
      else if (z.otkosy !== 'net') dop = { n: 'Откосы, если решите делать', k: ot / 1e3, e: 'м', sum: otk };
      add('Монтаж', (so + sd) / 1e6, 'м²', p.montazh_m2, div((so + sd) * p.montazh_m2, 1e6));
      if (z.demontazh) add('Снять и вынести старые окна', pr, plural(pr, 'проём', 'проёма', 'проёмов'), p.demontazh, pr * p.demontazh);
      if (z.dostavka && pr) add('Доставка по городу', 1, 'выезд', p.dostavka, p.dostavka);
    } else {
      const m = z.steny.reduce((a, b) => a + b, 0), o = z.ostrov, F = FAS[z.fasad], x = (n, mm, c) => add(n, mm / 1e3, 'м', c, div(mm * c, 1e3));
      x(`Нижние шкафы, ${F}`, m, p['niz_' + z.fasad]);
      if (z.verh) x(`Верхние шкафы, ${F}`, m, p['verh_' + z.fasad]);
      if (z.potolok) x('Антресоль до потолка', m, p.antresol);
      x('Остров', o, p.ostrov);
      x(z.stol === 'kamen' ? 'Столешница, камень' : 'Столешница', m + o, p['stol_' + z.stol]);
      if (z.fartuk) x('Фартук', m, p.fartuk); else if (z.fartuk == null && m) dop = { n: 'Фартук, если решите делать', k: m / 1e3, e: 'м', sum: div(m * p.fartuk, 1e3) };
      add('Пеналы, доплата', z.penaly, 'шт', p.penal, z.penaly * p.penal);
      if (z.dovod) x('Доводчики', m + o, p.dovod);
      if (z.svet) x('Подсветка', m, p.svet);
      add('Врезка техники', z.tehnika, 'шт', p.tehnika, z.tehnika * p.tehnika);
      x('Монтаж', m + o, p.montazh);
      if (z.dostavka && m) add('Доставка по городу', 1, 'выезд', p.dostavka, p.dostavka);
    }
    return { rows, dop, itogo: rows.reduce((a, r) => a + r.sum, 0) };
  }

  const API = { razbor: (vid, t) => (vid === 'kuhni' ? kuhni : okna)(t), schet, PRAIS, baza, FAS, plural };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.KP = API;
})(typeof window !== 'undefined' ? window : this);
