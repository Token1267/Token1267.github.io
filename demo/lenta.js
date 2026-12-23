/* Лента принтера: набор строк на холсте и живая бумага. Текст печатается шрифтом, чертежи точками 2×2. */
(function () {
  'use strict';
  const PAP = '#F4F1E7', INK = '#1B1B1E', RED = '#D6281C', SER = '#6B675D', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const dpr = () => Math.min(2, Math.max(1, devicePixelRatio || 1)), F = (s, w) => `${w || 400} ${s}px Handjet, monospace`;
  const C39 = { 0: 'nnnwwnwnn', 1: 'wnnwnnnnw', 2: 'nnwwnnnnw', 3: 'wnwwnnnnn', 4: 'nnnwwnnnw', 5: 'wnnwwnnnn', 6: 'nnwwwnnnn', 7: 'nnnwnnwnw', 8: 'wnnwnnwnn', 9: 'nnwwnnwnn', '*': 'nwnnwnwnn' };
  const wrap = (x, t, w) => { const out = []; let l = ''; String(t).split(/ /).forEach(q => { const n = l ? l + ' ' + q : q; if (l && x.measureText(n).width > w) { out.push(l); l = q; } else l = n; }); out.push(l); return out; };

  // Чертёж приходит как SVG из фигур. Каждую линию ставим точно на сетку точек принтера, размеры печатаем шрифтом
  function chertezh(f, k) {
    const P = 2, u = k / P, w = Math.ceil(f.w * u) + 3, h = Math.ceil(f.h * u) + 3, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), txt = [], n = v => Math.round(v * u) + 1.5;
    c.width = w; c.height = h;
    const put = d => { const q = d.match(/[a-z]|-?[\d.]+/gi), p = new Path2D(); let i = 0, X = 0, Y = 0, a = ''; while (i < q.length) { if (/[a-z]/i.test(q[i])) a = q[i++]; const g = () => +q[i++]; if (a === 'M') { X = g(); Y = g(); p.moveTo(n(X), n(Y)); a = 'L'; continue; } if (a === 'L') { X = g(); Y = g(); } else if (a === 'H') X = g(); else if (a === 'h') X += g(); else if (a === 'V') Y = g(); else Y += g(); p.lineTo(n(X), n(Y)); } return p; };
    const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${f.body}</svg>`, 'image/svg+xml').documentElement;
    for (const e of doc.children) {
      const a = t => e.getAttribute(t), v = t => +a(t) || 0;
      if (e.tagName === 'text') { const t = (a('transform') || '').match(/-?[\d.]+/); txt.push({ t: e.textContent, x: v('x') * k + 2, y: v('y') * k + 2, r: t ? +t[0] : 0 }); continue; }
      const op = t => { x.globalCompositeOperation = t === '#fff' ? 'destination-out' : 'source-over'; }, st = a('stroke'), fl = a('fill') || 'none', lw = v('stroke-width') >= 2.5 ? 2 : 1;
      let p; if (e.tagName === 'rect') { const l = n(v('x')), t = n(v('y')), r = n(v('x') + v('width')), b = n(v('y') + v('height')); p = new Path2D(); p.rect(l, t, r - l, b - t); if (fl !== 'none') { op(fl); x.fillStyle = fl; if (st) x.fillRect(l - .5, t - .5, r - l + 1, b - t + 1); else x.fillRect(l - .5, t - .5, Math.max(2, r - l), b - t); } } else p = put(a('d'));
      if (st && st !== 'none') { op(st); x.strokeStyle = st; x.lineWidth = lw; x.setLineDash((a('stroke-dasharray') || '').split(' ').filter(Boolean).map(t => t * u * 1.2)); x.stroke(p); }
    }
    const im = x.getImageData(0, 0, w, h), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const q = i / 4, a = d[i + 3], on = a > 105 || (a > 30 && a < 60 && (q % w) % 4 === 0 && Math.floor(q / w) % 4 === 0), r = d[i] > 130; d[i] = on ? (r ? 214 : 27) : 0; d[i + 1] = on ? (r ? 40 : 27) : 0; d[i + 2] = on ? (r ? 28 : 30) : 0; d[i + 3] = on ? 255 : 0; }
    x.putImageData(im, 0, 0); return { c, w: w * P, h: h * P, txt };
  }

  /* строки: ['c', текст, кегль, жирность, цвет] по центру; ['l', слева, справа, кегль, жирность, цвет]; ['m', мелкий серый]; ['-'] черта; ['=']; ['g', отступ]; ['f', чертежи]; ['b', номер] */
  function nabor(W, ops) {
    const D = dpr(), c = document.createElement('canvas'), x = c.getContext('2d'), pad = W < 340 ? 15 : 22, I = W - pad * 2, sm = W < 340 ? .92 : 1; let H = 0;
    const run = draw => {
      let y = 24; x.textBaseline = 'alphabetic';
      const put = (t, px, py, al, col) => { if (!draw) return; x.fillStyle = col || INK; x.textAlign = al; x.fillText(t, px, py); };
      const dots = (yy, n) => { if (draw) { x.fillStyle = INK; for (let k = 0; k < n; k++) for (let i = 0; i < I - 4; i += 9) x.fillRect(pad + i, yy + k * 5, 5, 2); } };
      ops.forEach(o => {
        const k = o[0];
        if (k === 'g') y += o[1];
        else if (k === '-') { y += 9; dots(y, 1); y += 13; }
        else if (k === '=') { y += 9; dots(y, 2); y += 18; }
        else if (k === 'c') { let s = o[2] * sm; x.font = F(s, o[3]); if (o[5]) while (s > 20 && x.measureText(o[1]).width > I) x.font = F(--s, o[3]); wrap(x, o[1], I).forEach(t => { y += s * .82; put(t, W / 2, y, 'center', o[4]); y += s * .2; }); y += 3; }
        else if (k === 'l') {
          const s = (o[3] || 21) * sm; x.font = F(s, o[4] || 400); const rw = o[2] ? x.measureText(o[2]).width + 14 : 0;
          wrap(x, o[1], I - rw).forEach((t, i) => { y += s * .82; put(t, pad, y, 'left', o[5]); if (!i && o[2]) put(o[2], W - pad, y, 'right', o[5]); y += s * .24; });
        } else if (k === 'm') { const s = 18 * sm; x.font = F(s, 400); wrap(x, o[1], I).forEach(t => { y += s * .8; put(t, pad, y, 'left', SER); y += s * .22; }); y += 6; }
        else if (k === 'f') {
          const big = Math.max(...o[1].map(f => f.w)); let q = Math.min(W < 340 ? .74 : .84, I / big); const row = []; let cx = 0, rh = 0; y += 6;
          const flush = () => { if (!row.length) return; const gap = row.length > 1 ? Math.min(26, (I - cx) / (row.length - 1)) : 0, full = cx + gap * (row.length - 1); let px = pad + (I - full) / 2;
            row.forEach(r => { x.font = F(18, 500); if (draw) { put(r.f.cap + (r.f.small ? ', ' + r.f.small : ''), px + 24 * q, y + 13, 'left'); x.imageSmoothingEnabled = false; x.drawImage(r.g.c, Math.round(px), Math.round(y + 22), r.g.w, r.g.h); x.font = F(16, 400); r.g.txt.forEach(t => { x.save(); x.translate(px + t.x, y + 22 + t.y); x.rotate(t.r * Math.PI / 180); put(t.t, 0, 0, 'center', SER); x.restore(); }); } px += r.w + gap; });
            y += rh + 32; row.length = 0; cx = 0; rh = 0; };
          o[1].forEach(f => { const g = draw ? chertezh(f, q) : { w: Math.ceil(f.w * q / 2) * 2 + 6, h: Math.ceil(f.h * q / 2) * 2 + 6 }; x.font = F(18, 500); const w = Math.max(g.w, x.measureText(f.cap + (f.small ? ', ' + f.small : '')).width + 24 * q); if (cx + w + (row.length ? 10 * row.length : 0) > I) flush(); row.push({ f, g, w }); cx += w; rh = Math.max(rh, g.h); }); flush();
        } else if (k === 'b') { const s = `*${o[1]}*`, u = 1.5, wd = [...s].reduce((a, ch) => a + [...C39[ch]].reduce((q, e) => q + (e === 'w' ? 3 : 1), 0) + 1, 0) * u; let px = W / 2 - wd / 2; if (draw) { x.fillStyle = INK; [...s].forEach(ch => { [...C39[ch]].forEach((e, i) => { const w = (e === 'w' ? 3 : 1) * u; if (i % 2 === 0) x.fillRect(px, y, w, 38); px += w; }); px += u; }); } y += 46; }
      });
      return y + 20;
    };
    H = Math.ceil(run(false)); c.width = Math.round(W * D); c.height = Math.round(H * D); x.setTransform(D, 0, 0, D, 0, 0);
    x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); const n = Math.round(W / 7), t = W / n; x.lineTo(W, H - 5); for (let i = 0; i < n; i++) { x.lineTo(W - (i + .5) * t, H); x.lineTo(W - (i + 1) * t, H - 5); } x.closePath(); x.clip();
    x.fillStyle = PAP; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(120,110,85,.05)'; for (let y = 0; y < H; y += 3) if ((y * 7919) % 11 < 5) x.fillRect(0, y, W, 1);
    run(true); return { c, W, H, D };
  }

  class Lenta {
    constructor(cv, hod) { this.cv = cv; this.x = cv.getContext('2d'); this.hod = hod; this.M = 34; this.f = 0; this.L = 0; this.N = 0; this.z = new Float32Array(260); this.v = new Float32Array(260); this.off = null; this.feed = false; this.live = false; this.last = 0; this.onend = null; }
    // печать: лента выезжает заново; иначе бумага только дёргается и меняет текст
    set(ops, W, how) {
      this.t = nabor(W, ops); const M = this.M, D = this.t.D; this.L = this.t.H; const h = this.L + 46;
      this.cv.width = Math.round((W + M * 2) * D); this.cv.height = Math.round(h * D); this.cv.style.cssText = `width:${W + M * 2}px;height:${h}px;margin-left:${-W / 2 - M}px`; this.hod.style.height = h + 'px';
      this.off = null; if (calm || how === 'srazu') { this.f = this.L; this.feed = false; } else if (how === 'pechat') { this.f = 0; this.z.fill(0); this.v.fill(0); this.feed = true; } else if (this.f < this.L - 1 && this.feed) { /* печать идёт дальше */ } else if (how === 'rost' && this.f < this.L) this.feed = true; else { this.f = this.L; this.kick(-60); }
      this.f = Math.min(this.f, this.L); this.live = true; this.draw(); if (!this.feed && this.onend) this.onend();
    }
    pusto() { this.f = 0; this.feed = this.live = false; this.z.fill(0); this.v.fill(0); this.x.clearRect(0, 0, this.cv.width, this.cv.height); }
    kick(p) { if (calm) return; for (let i = 1; i < 14; i++) this.v[i] += p * (1 - i / 14); this.live = true; }
    veter(p) { if (calm || !this.L) return; const n = this.f / 12; for (let i = 1; i < n; i++) this.v[i] += p * (i / n); this.live = true; }
    palec(y, p) { if (calm) return; const c = y / 12; for (let i = Math.max(1, c - 9 | 0); i < Math.min(this.f / 12, c + 9); i++) this.v[i] += p * Math.exp(-((i - c) ** 2) / 22); this.live = true; }
    otryv(cb) { if (calm) { cb && cb(); return; } this.off = { y: 0, v: -90, r: 0, w: (Math.random() < .5 ? -1 : 1) * .22, a: 1, cb }; this.kick(420); this.live = true; }
    tick(now) {
      if (!this.live || !this.t) { this.last = now; return; }
      const dt = Math.min(.034, (now - this.last) / 1000 || .016); this.last = now;
      if (this.feed) { const sp = Math.min(980, Math.max(440, this.L / 1.75)); this.f += sp * dt * (.45 + Math.abs(Math.sin(now * .021) + Math.sin(now * .0137)) * .62); if (Math.random() < .5) for (let i = 1; i < 6; i++) this.v[i] += (Math.random() - .42) * 40; if (this.f >= this.L) { this.f = this.L; this.feed = false; this.kick(-160); this.onend && this.onend(); } }
      const n = Math.max(2, Math.min(255, Math.ceil(this.f / 12))), z = this.z, v = this.v, st = 4, h = dt / st; let E = 0;
      for (let s = 0; s < st; s++) {
        for (let i = 1; i <= n; i++) { const g = 2600 * Math.max(12, (n - i) * 12), a = i < n ? z[i - 1] - 2 * z[i] + z[i + 1] : z[i - 1] - z[i]; v[i] += (g * a / 144 - 9 * z[i] - 2.1 * v[i] + 26 * ((v[i - 1] || 0) - 2 * v[i] + (i < n ? v[i + 1] : v[i]))) * h; }
        for (let i = 1; i <= n; i++) { z[i] += v[i] * h; if (z[i] > 90) z[i] = 90; if (z[i] < -90) z[i] = -90; }
      }
      for (let i = 1; i <= n; i++) E = Math.max(E, Math.abs(v[i]) * .06 + Math.abs(z[i]));
      if (this.off) { const o = this.off; o.v += 2300 * dt; o.y += o.v * dt; o.r += o.w * dt; o.a = Math.max(0, 1 - Math.max(0, o.y - 160) / 420); if (o.a <= 0) { const cb = o.cb; this.f = 0; this.live = false; this.x.clearRect(0, 0, this.cv.width, this.cv.height); this.off = null; cb && cb(); return; } }
      else if (!this.feed && E < .35) { z.fill(0); v.fill(0); this.live = false; }
      this.draw();
    }
    draw() {
      const { c, W, D } = this.t, x = this.x, M = this.M, f = this.f, h = 12; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W + M * 2, this.cv.height / D); if (f < 1) return;
      const o = this.off; if (o) { x.globalAlpha = o.a; x.translate(M + W / 2, o.y); x.rotate(o.r); x.translate(-M - W / 2, 0); }
      const Z = s => { const i = s / h, a = Math.floor(i), k = i - a, q = Math.max(0, (s - f + 84) / 84); return (this.z[a] || 0) * (1 - k) + (this.z[a + 1] || 0) * k + q * q * 9; };
      const step = 6; let y = 0;
      for (let s = 0; s < f; s += step) {
        const l = Math.min(step, f - s), a = Z(s), t = (Z(Math.min(f, s + 21)) - Z(Math.max(0, s - 15))) / (Math.min(f, s + 21) - Math.max(0, s - 15)), ch = l / Math.sqrt(1 + t * t), k = 1 + a / 1500, w = W * k, px = M + (W - w) / 2;
        x.drawImage(c, 0, Math.round((this.L - f + s) * D), c.width, Math.max(1, Math.ceil(l * D)), px, y, w, ch + .7);
        const sh = t > 0 ? Math.min(.16, t * .5) : Math.min(.5, -t * .85); if (sh > .012) { x.fillStyle = t > 0 ? `rgba(255,255,255,${sh})` : `rgba(30,26,18,${sh})`; x.fillRect(px, y, w, ch + (s + l < f - 6 ? .7 : -5 * (s + l >= f))); }
        y += ch;
      }
      if (!o) { const g = x.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, 'rgba(15,13,10,.62)'); g.addColorStop(1, 'rgba(15,13,10,0)'); x.fillStyle = g; x.fillRect(M, 0, W, Math.min(34, f - 5)); }
      x.globalAlpha = 1;
    }
  }
  window.Lenta = Lenta;
})();
