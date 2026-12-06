// Чертёж из фотографии: контуры по яркости, синие линии на светлой бумаге
window.Blueprint = (() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sm = t => t * t * (3 - 2 * t);

  function blur(src, w, h, r) {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) {
      let s = 0; const o = y * w;
      for (let x = -r; x <= r; x++) s += src[o + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        tmp[o + x] = s / n;
        s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += tmp[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        out[y * w + x] = s / n;
        s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
      }
    }
    return out;
  }

  // img уже загружен с crossorigin; W, H — размер холста в пикселях устройства
  function prepare(img, W, H, fx = .5, fy = .5) {
    const k = Math.min(1, 1100 / Math.max(W, H));
    const w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    x.drawImage(img, (w - dw) * fx, (h - dh) * fy, dw, dh);
    const d = x.getImageData(0, 0, w, h).data;
    let L = new Float32Array(w * h);
    for (let i = 0, j = 0; i < w * h; i++, j += 4) L[i] = .3 * d[j] + .59 * d[j + 1] + .11 * d[j + 2];
    L = blur(L, w, h, 1);
    const G = new Float32Array(w * h), D = new Uint8Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x2 = 1; x2 < w - 1; x2++) {
      const i = y * w + x2;
      const gx = L[i - w + 1] + 2 * L[i + 1] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - 1] - L[i + w - 1];
      const gy = L[i + w - 1] + 2 * L[i + w] + L[i + w + 1] - L[i - w - 1] - 2 * L[i - w] - L[i - w + 1];
      G[i] = Math.hypot(gx, gy);
      const a = (Math.atan2(gy, gx) * 4 / Math.PI + 8) % 4;   // 0: поперёк x, 1: диагональ, 2: поперёк y, 3: другая диагональ
      D[i] = Math.round(a) % 4;
    }
    // тонкие линии: только максимумы вдоль направления градиента
    const T = new Float32Array(w * h), OFF = [1, w + 1, w, w - 1];
    for (let y = 1; y < h - 1; y++) for (let x2 = 1; x2 < w - 1; x2++) {
      const i = y * w + x2, g = G[i], o = OFF[D[i]];
      T[i] = g >= G[i - o] && g >= G[i + o] ? g : g * .12;
    }
    const smp = [];
    for (let i = 0; i < T.length; i += 7) smp.push(T[i]);
    smp.sort((a, b) => a - b);
    const t1 = smp[Math.floor(smp.length * .84)], t2 = smp[Math.floor(smp.length * .985)] || t1 + 1;
    const A = new Float32Array(w * h);
    for (let i = 0; i < A.length; i++) A[i] = Math.pow(clamp((T[i] - t1) / (t2 - t1)), .75);
    return { w, h, A, c, x };
  }

  // level 0..1: сначала проступают сильные линии, потом слабые
  function paint(canvas, P, level) {
    const { w, h, A, c, x } = P;
    const o = x.createImageData(w, h), d = o.data;
    const pr = 247, pg = 248, pb = 248, br = 43, bg = 75, bb = 219;
    for (let i = 0, j = 0; i < A.length; i++, j += 4) {
      const n = A[i];
      const a = n * sm(clamp((level - (1 - n) * .7) / .3));
      d[j] = pr + (br - pr) * a; d[j + 1] = pg + (bg - pg) * a; d[j + 2] = pb + (bb - pb) * a; d[j + 3] = 255;
    }
    x.putImageData(o, 0, 0);
    const g = canvas.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, 0, 0, canvas.width, canvas.height);
    const step = Math.round(canvas.width / 24);
    g.strokeStyle = 'rgba(43,75,219,.09)'; g.lineWidth = 1;
    g.beginPath();
    for (let X = step; X < canvas.width; X += step) { g.moveTo(X + .5, 0); g.lineTo(X + .5, canvas.height); }
    for (let Y = step; Y < canvas.height; Y += step) { g.moveTo(0, Y + .5); g.lineTo(canvas.width, Y + .5); }
    g.stroke();
  }

  return { prepare, paint };
})();
