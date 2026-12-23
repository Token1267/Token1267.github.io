/* Вырезка банки из фотографии прямо в браузере.
   Фон на снимках ровный, поэтому идём от краёв кадра по гладким участкам
   и останавливаемся на резком крае банки. Тень и блик на полу срезаем
   вручную обведёнными границами, надпись на этикетке затираем соседними пикселями.
   Все координаты — в пикселях кадра шириной 1200. */
window.Cut = (() => {
  const src = (id, w) => `https://images.unsplash.com/${id}?w=${w}&q=82&auto=format`;

  function load(url) {
    return new Promise((res, rej) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.decoding = 'async';
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
  }

  // быстрый размыв: два прохода скользящим окном
  function blur(a, W, H, r) {
    const t = new Float32Array(a.length), o = new Float32Array(a.length), n = 2 * r + 1;
    for (let y = 0; y < H; y++) {
      let s = 0; const row = y * W;
      for (let x = -r; x <= r; x++) s += a[row + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) {
        t[row + x] = s / n;
        s += a[row + Math.min(W - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += t[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) {
        o[y * W + x] = s / n;
        s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x];
      }
    }
    return o;
  }

  function inPoly(x, y, P) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], [xj, yj] = P[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }

  // затираем надпись: яркие штрихи внутри повёрнутого прямоугольника
  function clean(p, W, H, f, r) {
    const N = W * H, L = new Float32Array(N);
    for (let i = 0; i < N; i++) L[i] = p[i * 4] * .3 + p[i * 4 + 1] * .55 + p[i * 4 + 2] * .15;
    const base = blur(L, W, H, 7);
    const ca = Math.cos(r.a * Math.PI / 180), sa = Math.sin(r.a * Math.PI / 180);
    let M = new Uint8Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = x / f - r.x, dy = y / f - r.y;
      const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
      if (Math.abs(u) < r.l / 2 && Math.abs(v) < r.w / 2) {
        const i = y * W + x;
        if (L[i] > base[i] + r.t) M[i] = 1;
      }
    }
    for (let k = 0; k < 2; k++) {
      const D = M.slice();
      for (let i = W; i < N - W; i++) if (!M[i] && (M[i - 1] || M[i + 1] || M[i - W] || M[i + W])) D[i] = 1;
      M = D;
    }
    for (let pass = 0; pass < 3; pass++) {
      const w = new Float32Array(N);
      for (let i = 0; i < N; i++) w[i] = M[i] ? 0 : 1;
      const wb = blur(w, W, H, 5 + pass * 3);
      for (let ch = 0; ch < 3; ch++) {
        const a = new Float32Array(N);
        for (let i = 0; i < N; i++) a[i] = p[i * 4 + ch] * w[i];
        const ab = blur(a, W, H, 5 + pass * 3);
        for (let i = 0; i < N; i++) if (M[i] && wb[i] > .05) p[i * 4 + ch] = ab[i] / wb[i];
      }
      for (let i = 0; i < N; i++) if (M[i] && wb[i] > .05) M[i] = 0;
    }
  }

  /* cfg: crop [x0,y0,x1,y1], floor (срез тени снизу), parts {имя: функция(x,y) → true}, label */
  function cut(img, W, cfg) {
    const f = W / 1200;
    const [cx0, cy0, cx1, cy1] = cfg.crop.map(v => Math.round(v * f));
    const w = cx1 - cx0, h = cy1 - cy0, N = w * h;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, cx0 / f * img.naturalWidth / 1200, cy0 / f * img.naturalWidth / 1200,
      w / f * img.naturalWidth / 1200, h / f * img.naturalWidth / 1200, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h), p = d.data;
    if (cfg.label) clean(p, w, h, f, { ...cfg.label, x: cfg.label.x - cfg.crop[0], y: cfg.label.y - cfg.crop[1] });

    const L = new Float32Array(N), C = new Float32Array(N);
    for (let i = 0; i < N; i++) { const k = i * 4; L[i] = p[k] * .3 + p[k + 1] * .55 + p[k + 2] * .15; C[i] = p[k] - p[k + 2]; }
    const rb = Math.max(2, Math.round(2 * f)), bl = blur(L, w, h, rb), bc = blur(C, w, h, rb);
    const G = new Float32Array(N), s = Math.max(2, Math.round(2 * f));
    for (let y = s + 2; y < h - s - 2; y++) for (let xx = s + 2; xx < w - s - 2; xx++) {
      const i = y * w + xx;
      const gx = bl[i + s] - bl[i - s], gy = bl[i + s * w] - bl[i - s * w];
      const qx = bc[i + s] - bc[i - s], qy = bc[i + s * w] - bc[i - s * w];
      G[i] = Math.max(Math.hypot(gx, gy), Math.hypot(qx, qy) * .6);
    }
    const bg = new Uint8Array(N), q = new Int32Array(N); let a = 0, b = 0;
    const push = i => { if (!bg[i] && G[i] < cfg.g) { bg[i] = 1; q[b++] = i; } };
    for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (a < b) { const i = q[a++], xx = i % w; if (xx > 0) push(i - 1); if (xx < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < N - w) push(i + w); }

    let A = new Float32Array(N);
    for (let i = 0; i < N; i++) A[i] = bg[i] ? 0 : 1;
    // поджимаем край на пиксель, чтобы не осталось бежевой каймы
    const B = A.slice();
    for (let i = w; i < N - w; i++) if (A[i] && (!A[i - 1] || !A[i + 1] || !A[i - w] || !A[i + w])) B[i] = 0;
    A = B;
    for (let k = 0; k < 2; k++) {
      const F = A.slice();
      for (let i = w + 1; i < N - w - 1; i++) F[i] = (A[i] * 4 + A[i - 1] + A[i + 1] + A[i - w] + A[i + w]) / 8;
      A = F;
    }

    const out = {};
    for (const [name, test] of Object.entries(cfg.parts)) {
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      const M = new Float32Array(N);
      for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
        const i = y * w + xx, ux = xx / f + cfg.crop[0], uy = y / f + cfg.crop[1];
        if (A[i] > 0 && uy < cfg.floor && test(ux, uy)) {
          M[i] = A[i];
          if (A[i] > .5) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
      }
      x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + 2); y1 = Math.min(h - 1, y1 + 2);
      const pw = x1 - x0 + 1, ph = y1 - y0 + 1;
      const pc = document.createElement('canvas'); pc.width = pw; pc.height = ph;
      const px = pc.getContext('2d'), pd = px.createImageData(pw, ph);
      for (let y = 0; y < ph; y++) for (let xx = 0; xx < pw; xx++) {
        const i = (y + y0) * w + xx + x0, k = (y * pw + xx) * 4;
        pd.data[k] = p[i * 4]; pd.data[k + 1] = p[i * 4 + 1]; pd.data[k + 2] = p[i * 4 + 2]; pd.data[k + 3] = M[i] * 255;
      }
      px.putImageData(pd, 0, 0);
      out[name] = { canvas: pc, x: cfg.crop[0] + x0 / f, y: cfg.crop[1] + y0 / f, w: pw / f, h: ph / f };
    }
    return out;
  }

  // открытая банка и крышка, прислонённая слева
  const LID = [[425, 336], [531, 394], [374, 632], [304, 601]];
  const OPEN = {
    id: 'photo-1631438420064-8f1b2b52b2e6',
    crop: [290, 320, 850, 662], floor: 645, g: 6,
    label: { x: 628, y: 534, l: 168, w: 42, a: 90, t: 20 },
    parts: {
      lid: (x, y) => inPoly(x, y, LID),
      body: (x, y) => x >= 487 && !inPoly(x, y, LID)
    }
  };
  // та же банка закрытой, в полёте
  const FLY = {
    id: 'photo-1631438414076-16e1c4fb438d',
    crop: [372, 186, 800, 620], floor: 606, g: 6,
    label: { x: 596, y: 361, l: 170, w: 58, a: 37, t: 20 },
    // под нижним краем банки тянется тень — срезаем её по линии края
    parts: { jar: (x, y) => !(x < 605 && y > 497 + (x - 440) * .63) }
  };

  async function jars(width) {
    const [a, b] = await Promise.all([load(src(OPEN.id, width)), load(src(FLY.id, width))]);
    const o = cut(a, width, OPEN), f = cut(b, width, FLY);
    return { body: o.body, lid: o.lid, fly: f.jar };
  }

  return { jars, load, src };
})();
