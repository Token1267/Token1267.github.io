const $ = i => document.getElementById(i), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, map = (v, a, b) => clamp((v - a) / (b - a)), sm = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const tiho = matchMedia('(prefers-reduced-motion:reduce)').matches, N = 108, cv = $('cv'), c = cv.getContext('2d'), tel = () => innerWidth <= 900, P = innerWidth * devicePixelRatio <= 1300 && tel() ? 'm' : 'f';
let W, H, Q, pin, poz = 0, mx = 0, my = 0, px = 0, py = 0; const F = Array(N);
// сначала грубая сетка кадров, потом остальные
const ord = [...Array(N).keys()].sort((a, b) => (a % 8 ? a % 4 ? a % 2 ? 3 : 2 : 1 : 0) - (b % 8 ? b % 4 ? b % 2 ? 3 : 2 : 1 : 0) || a - b); let oi = 0;
function gruz() { const i = ord[oi++]; if (i == null) return; const im = new Image(); im.src = `${P}/${String(i).padStart(3, '0')}.webp`; im.decode().then(() => { F[i] = im; if (i == 0) nado = 1; }).catch(() => {}).finally(gruz); }
let nado = 1; for (let i = 0; i < 6; i++) gruz();
function razmer() { W = $('st').clientWidth; H = $('st').clientHeight; Q = Math.min(2, devicePixelRatio || 1); cv.width = W * Q; cv.height = H * Q; pin = $('scena').offsetHeight - H; nado = 1; }
new ResizeObserver(razmer).observe($('st')); razmer();
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
$('ris').innerHTML = [...Array(60)].map((_, i) => `<path d="M0-${i % 5 ? 478 : 462}V-494" transform="rotate(${i * 6})" stroke="#191a1c" stroke-width="${i % 5 ? 1.4 : 3}"/>`).join('');
function kadrN(p) { // положение прокрутки 0..1 в номер кадра
  const t = [[0, 0], [.08, 0], [.3, 59], [.4, 59], [.6, 107], [.72, 107], [.86, 59], [.97, 0], [1, 0]]; for (let i = 1; i < t.length; i++) if (p <= t[i][0]) return mix(t[i - 1][1], t[i][1], sm(map(p, t[i - 1][0], t[i][0]))); return 0; }
const SL = [...$('slova').children], TX = [...$('tx').children], OK = [[-1, .13], [.25, .44], [.5, .74], [.89, 2]], w = (p, [a, b]) => map(p, a, a + .05) * (1 - map(p, b, b + .05));
let last = -1, lp = -1, temno = false;
function kadr(t) {
  requestAnimationFrame(kadr); const y = scrollY; if (y < pin + H) {
    const p = clamp(y / pin), m = tel(), n = tiho ? [0, 59, 107, 0][Math.min(3, Math.floor(p * 4))] : kadrN(p); px += (mx - px) * .08; py += (my - py) * .08;
    let i = Math.round(n); while (i > 0 && !F[i]) i--; if (!F[i]) i = F.findIndex(Boolean);
    const key = i + px.toFixed(3) + py.toFixed(3); if (i >= 0 && (key != last || nado)) { last = key; nado = 0; const im = F[i], bl = map(n, 59, 107); c.setTransform(Q, 0, 0, Q, 0, 0); c.clearRect(0, 0, W, H); let h = m ? W * (1.72 - .3 * bl) : H * 1.04, wd = h * im.width / im.height, x = (W - wd) / 2 + px * -26, yy = m ? H * .36 - h / 2 : (H - h) / 2 + py * -14; c.drawImage(im, x, yy, wd, h);
      if (m) { const g = c.createLinearGradient(0, H * .56, 0, H * .7); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(0, H * .56, W, H); c.globalCompositeOperation = 'source-over'; } }
    if (p != lp || nado) { lp = p; OK.forEach((o, k) => { const v = w(p, o), a = TX[k].style; a.opacity = v; a.visibility = v ? 'visible' : 'hidden'; a.transform = `translateY(${(1 - v) * 26}px)`; const s = SL[k].style; s.opacity = v; s.transform = `${m ? '' : 'translateY(-50%) '}translateX(${(p - (k ? k == 3 ? 1 : (o[0] + o[1]) / 2 : 0)) * -46}vw)`; }); }
    if (!tiho) { const b = Math.floor(t / 1000 * 6) / 6 % 60, a = b * 6 * Math.PI / 180, r = 486, A = a - .5; $('duga').setAttribute('d', `M${Math.sin(A) * r} ${-Math.cos(A) * r}A${r} ${r} 0 0 1 ${Math.sin(a) * r} ${-Math.cos(a) * r}`); }
  }
  const g = $('hod').getBoundingClientRect(), tm = g.top < 40 && g.bottom > 40; if (tm != temno) { temno = tm; document.querySelector('header').style.color = tm ? '#fff' : ''; }
  lenta(t);
}
// Хронокомпаратор: каждая точка это удар баланса
const L = $('lenta'), l = L.getContext('2d'), T = []; let vis = 0, tb = 0, faza = .5, rate = 38; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(L);
function shag() { faza -= rate / 5200; T.push([faza, (Math.random() - .5) * .012, T.length % 2]); if (T.length > 900) T.shift(); }
for (let i = 0; i < 420; i++) shag();
function lenta(t) { if (!vis) return; const w = L.clientWidth, h = L.clientHeight; if (L.width != w * Q || L.height != h * Q) { L.width = w * Q; L.height = h * Q; } if (!tiho && t - tb > 1000 / 24) { tb = t; shag(); }
  l.setTransform(Q, 0, 0, Q, 0, 0); l.clearRect(0, 0, w, h); l.fillStyle = '#3a3c41'; for (let x = 0; x < w; x += w / 24) l.fillRect(x, 0, 1, h); for (let k = 0; k <= 6; k++) l.fillRect(0, Math.min(h - 1, k * h / 6), w, 1);
  const st = 4.2, r = w < 700 ? 1.9 : 2.6, n = Math.min(T.length, Math.ceil(w / st)); for (let i = 0; i < n; i++) { const q = T[T.length - 1 - i], x = w - 6 - i * st, y = (((q[0] + q[1] + (q[2] ? .07 : 0)) % 1) + 1) % 1 * h; l.fillStyle = i < 3 ? '#e3342b' : '#fff'; l.beginPath(); l.arc(x, y, i < 3 ? r * 1.8 : r, 0, 7); l.fill(); } }
const mn = (n, a, b, d) => { const k = n % 100, j = n % 10; return k > 10 && k < 20 ? d : j == 1 ? a : j > 1 && j < 5 ? b : d; };
$('rg').oninput = e => { rate = +e.target.value; const a = Math.abs(rate), s = Math.round(a * 30 / 60); $('d1').textContent = (rate > 0 ? '+' : rate < 0 ? '−' : '') + a + ' с/сут'; $('d1').style.color = a <= 6 ? '#fff' : '#ff6a61'; $('d2').textContent = 286 - Math.round(a / 6) + '°'; $('d3').textContent = a <= 6 ? 'Поймали. Так часы и отдаём' : (rate > 0 ? 'Убегут на ' : 'Отстанут на ') + s + ' ' + mn(s, 'минуту', 'минуты', 'минут') + ' за\u00a0месяц'; if (tiho) { T.length = 0; faza = .5; for (let i = 0; i < 420; i++) shag(); } }; $('rg').oninput({ target: $('rg') });
// Заявка
let bed = ''; $('ch').onclick = e => { const b = e.target.closest('button'); if (!b) return; bed = b.textContent; for (const x of $('ch').children) x.setAttribute('aria-pressed', x == b); };
$('forma').p.oninput = e => { let d = e.target.value.replace(/\D/g, ''); if (d[0] == '8') d = '7' + d.slice(1); if (d && d[0] != '7') d = '7' + d; d = d.slice(0, 11); e.target.value = d ? '+7' + (d.length > 1 ? ' ' + d.slice(1, 4) : '') + (d.length > 4 ? ' ' + d.slice(4, 7) : '') + (d.length > 7 ? ' ' + d.slice(7, 9) : '') + (d.length > 9 ? ' ' + d.slice(9) : '') : ''; };
$('forma').onsubmit = e => { e.preventDefault(); const f = e.target, n = f.n.value.trim(), o = $('otv'); if (!bed) { o.textContent = 'Выберите, что с часами.'; return; } if (n.length < 2) { o.textContent = 'Напишите имя.'; f.n.focus(); return; } if (f.p.value.replace(/\D/g, '').length < 11) { o.textContent = 'Нужны все цифры номера.'; f.p.focus(); return; } o.textContent = `${n}, приносите часы, проверим ход при вас. В рабочем сайте заявка сразу уходит мастеру в WhatsApp.`; };
requestAnimationFrame(kadr);
