import * as THREE from 'three';

/* ============================================================
   The wall: a round tunnel of screens, each one a recording of
   a site I built. Scroll takes the camera down into it, then the
   screens step off the wall one by one.
   ============================================================ */

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = document.getElementById('stage');
const canvas = document.getElementById('wall');
const story = document.querySelector('.story');
const beats = [...document.querySelectorAll('.beat')];
const projs = [...document.querySelectorAll('.proj')];
const indexEl = document.querySelector('.index');
const indexBtns = [...indexEl.querySelectorAll('button')];
const cue = document.getElementById('cue');

const N = projs.length;            // 6 projects
const P0 = 0.3, PSTEP = 0.09;      // project phase: 0.30 … 0.84 of the story
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (x) => x * x * (3 - 2 * x);
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/* ---------- smooth scroll + anchors ---------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.085 });
  document.documentElement.classList.add('lenis');
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
const storyTotal = () => Math.max(1, story.offsetHeight - window.innerHeight);
const yAt = (p) => story.offsetTop + p * storyTotal();
const scrollToY = (y) => {
  if (lenis) lenis.scrollTo(y, { duration: 1.6 });
  else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
};
const webgl = (() => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
})();
const goProject = (k) => scrollToY(yAt(P0 + PSTEP * (k + 0.5)));

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  e.preventDefault();
  if (id === '#top' || id === '#') scrollToY(0);
  else if (id === '#work' && webgl) goProject(0);
  else { const el = document.querySelector(id); if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY); }
});
indexBtns.forEach((b) => b.addEventListener('click', () => goProject(+b.dataset.k)));

/* ---------- story progress → which beat / project is on ---------- */
let progress = 0;
let active = -2;
function readProgress() {
  const r = story.getBoundingClientRect();
  progress = clamp01(-r.top / storyTotal());
  const p = progress;
  beats.forEach((b) => {
    const on = p >= +b.dataset.from && p < +b.dataset.to;
    if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.inert = !on; }
    b.classList.toggle('past', !on && p >= +b.dataset.to);
  });
  const k = p >= P0 && p < P0 + PSTEP * N ? Math.min(N - 1, Math.floor((p - P0) / PSTEP)) : -1;
  if (k !== active) {
    active = k;
    projs.forEach((el, i) => { el.classList.toggle('on', i === k); el.classList.toggle('past', k > i); el.inert = i !== k; });
    indexBtns.forEach((b, i) => b.classList.toggle('on', i === k));
  }
  indexEl.classList.toggle('on', k >= 0);
  cue.classList.toggle('on', p < 0.03);
}

if (!webgl) {
  document.documentElement.classList.add('no-webgl');
} else {
  readProgress();
  start();
}

function start() {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const BG = new THREE.Color('#160c0e');
  renderer.setClearColor(BG);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 14, 60);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- one video holds all six sites (3 × 2 grid) ---------- */
  const video = document.createElement('video');
  video.src = '/assets/wall.mp4';
  video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
  video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
  const vtex = new THREE.VideoTexture(video);
  vtex.colorSpace = THREE.SRGBColorSpace;
  vtex.minFilter = THREE.LinearFilter;
  vtex.generateMipmaps = false;
  const play = () => video.play().catch(() => {});
  play();
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach((ev) => window.addEventListener(ev, play, { once: true, passive: true }));

  /* ---------- the wall ---------- */
  const R = 9, COLS = 18, ROWS = 11;
  const ARC = (Math.PI * 2 / COLS) * 0.9;
  const TW = 2 * R * Math.sin(ARC / 2);         // chord width of one screen
  const TH = TW / 1.6;                           // 16:10 screens
  const PITCH = TH + 0.24;

  function tileGeometry() {
    const segs = 12, pos = [], uv = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const a = -ARC / 2 + (ARC * i) / segs;
      for (let j = 0; j <= 1; j++) {
        pos.push(R * Math.sin(a), (j - 0.5) * TH, R * Math.cos(a));
        uv.push(1 - i / segs, j);
      }
    }
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  const count = COLS * ROWS;
  const geo = tileGeometry();
  const cells = new Float32Array(count * 2);
  const shades = new Float32Array(count);
  const instPhi = [], instY = [], instRow = [], instK = [];
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const cellOf = (k) => [(k % 3) / 3, (1 - Math.floor(k / 3)) * 0.5];

  const wallMat = new THREE.MeshBasicMaterial({ map: vtex, side: THREE.DoubleSide });
  wallMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 cell;\nattribute float shade;\nvarying float vShade;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = cell + vMapUv * vec2(1.0 / 3.0, 0.5);\n#endif\nvShade = shade;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vShade;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= vShade;');
  };
  const wall = new THREE.InstancedMesh(geo, wallMat, count);
  wall.frustumCulled = false;
  const m = new THREE.Matrix4();
  for (let r = 0, i = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++, i++) {
      const phi = (c * Math.PI * 2) / COLS + r * 0.11;
      const y = 0.32 + TH / 2 + r * PITCH;
      m.makeRotationY(phi).setPosition(0, y, 0);
      wall.setMatrixAt(i, m);
      // a different site than the left and lower neighbours
      let k;
      do { k = Math.floor(rnd() * N); } while ((c > 0 && k === instK[i - 1]) || (r > 0 && k === instK[i - COLS]));
      instK[i] = k; instPhi[i] = phi; instY[i] = y; instRow[i] = r;
      const [u0, v0] = cellOf(k);
      cells[i * 2] = u0; cells[i * 2 + 1] = v0;
      shades[i] = 0.62 + rnd() * 0.38;
    }
  }
  geo.setAttribute('cell', new THREE.InstancedBufferAttribute(cells, 2));
  geo.setAttribute('shade', new THREE.InstancedBufferAttribute(shades, 1));
  const tunnel = new THREE.Group();
  tunnel.add(wall);
  scene.add(tunnel);

  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const hideInst = (i) => { wall.setMatrixAt(i, zero); wall.instanceMatrix.needsUpdate = true; };
  const showInst = (i) => { m.makeRotationY(instPhi[i]).setPosition(0, instY[i], 0); wall.setMatrixAt(i, m); wall.instanceMatrix.needsUpdate = true; };

  /* ---------- glowing blue floor ---------- */
  const canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const floorTex = canvasTex(512, 512, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, '#7d95ff'); gr.addColorStop(0.18, '#4b67ff'); gr.addColorStop(0.62, '#2a42e6');
    gr.addColorStop(0.9, '#1a27a8'); gr.addColorStop(1, '#0d1250');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.05, 96), new THREE.MeshBasicMaterial({ map: floorTex, fog: false }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const blobTex = canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(5,8,40,.85)'); gr.addColorStop(0.45, 'rgba(5,8,40,.35)'); gr.addColorStop(1, 'rgba(5,8,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.01;
  scene.add(blob);

  /* ---------- the man in the middle (a silhouette, back to us) ---------- */
  const figMat = new THREE.MeshStandardMaterial({ color: 0x050407, roughness: 0.62, metalness: 0.05 });
  const figure = new THREE.Group();
  const add = (g, x, y, z, rz = 0) => { const o = new THREE.Mesh(g, figMat); o.position.set(x, y, z); o.rotation.z = rz; figure.add(o); return o; };
  const coat = add(new THREE.LatheGeometry([
    [0.0, 0.5], [0.26, 0.5], [0.235, 0.74], [0.2, 1.0], [0.2, 1.18], [0.235, 1.34], [0.255, 1.43], [0.2, 1.5], [0.08, 1.55], [0.0, 1.56],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 36), 0, 0, 0);
  coat.scale.z = 0.55;
  add(new THREE.CapsuleGeometry(0.066, 0.46, 4, 10), -0.085, 0.3, 0);
  add(new THREE.CapsuleGeometry(0.066, 0.46, 4, 10), 0.085, 0.3, 0);
  const armL = add(new THREE.CapsuleGeometry(0.052, 0.56, 4, 10), -0.265, 1.1, 0, -0.06);
  const armR = add(new THREE.CapsuleGeometry(0.052, 0.56, 4, 10), 0.265, 1.1, 0, 0.06);
  add(new THREE.CylinderGeometry(0.046, 0.052, 0.12, 12), 0, 1.6, 0);
  const head = add(new THREE.SphereGeometry(0.105, 24, 18), 0, 1.72, 0);
  head.scale.set(0.92, 1.1, 1);
  scene.add(figure);

  scene.add(new THREE.HemisphereLight(0x8a8fff, 0x1a0c10, 0.25));
  const under = new THREE.PointLight(0x4a68ff, 2.2, 4, 1.8);
  under.position.set(0, 0.25, -0.8);
  scene.add(under);
  const rim = new THREE.DirectionalLight(0xffe2cf, 0.35);
  rim.position.set(3, 5, -4);
  scene.add(rim);
  const screenLight = new THREE.PointLight(0xffffff, 0, 7, 1.4);
  scene.add(screenLight);

  /* ---------- dust in the light ---------- */
  const DUST = small ? 140 : 260;
  const dpos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 7;
    dpos[i * 3] = Math.cos(a) * rr; dpos[i * 3 + 1] = rnd() * 9; dpos[i * 3 + 2] = Math.sin(a) * rr;
  }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0xfff0e2, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  /* ---------- the screens that step off the wall ---------- */
  const accents = projs.map((p) => getComputedStyle(p).getPropertyValue('--acc').trim() || '#ffffff');
  const links = projs.map((p) => p.querySelector('.links a').getAttribute('href'));
  const glowTex = canvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, w * 0.18, w / 2, w / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  function makeScreen() {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(TW, TH), new THREE.MeshBasicMaterial({ map: vtex, fog: false }));
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(TW + 0.07, TH + 0.07), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false }));
    frame.position.z = -0.006;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(TW * 1.9, TH * 2.3), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    glow.position.z = -0.03;
    g.add(glow, frame, mesh);
    g.visible = false;
    scene.add(g);
    return { g, mesh, frame, glow, k: -1, slot: -1, f: 0, target: 0 };
  }
  const screens = [makeScreen(), makeScreen()];
  const taken = new Set();
  const setCell = (s, k) => {
    const [u0, v0] = cellOf(k);
    const uv = s.mesh.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + (i % 2) / 3, v0 + (i < 2 ? 0.5 : 0));
    uv.needsUpdate = true;
  };
  const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function pickSlot(k) {
    const want = Math.PI + (k % 2 ? 0.5 : -0.5);
    let best = -1, bd = 1e9;
    for (let i = 0; i < count; i++) {
      if (taken.has(i) || instRow[i] < 1 || instRow[i] > 2) continue;
      const d = Math.abs(angDiff(instPhi[i] + tunnel.rotation.y, want)) + (instK[i] === k ? 0 : 0.25);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function release(s) {
    if (s.slot >= 0) { showInst(s.slot); taken.delete(s.slot); }
    s.k = -1; s.slot = -1; s.f = 0; s.target = 0; s.g.visible = false;
  }
  function assign(s, k) {
    s.k = k; s.slot = pickSlot(k); s.f = 0; s.target = 1;
    if (s.slot >= 0) { taken.add(s.slot); hideInst(s.slot); }
    setCell(s, k);
    s.frame.material.color.set(accents[k]);
    s.glow.material.color.set(accents[k]);
  }
  function syncScreens() {
    screens.forEach((s) => { if (s.k >= 0) s.target = s.k === active ? 1 : 0; });
    if (active >= 0 && !screens.some((s) => s.k === active)) {
      let s = screens.find((x) => x.k < 0);
      if (!s) { s = screens.reduce((a, b) => (a.f < b.f ? a : b)); release(s); }
      assign(s, active);
    }
  }
  const dummy = new THREE.Object3D();
  const slotPos = new THREE.Vector3(), slotQ = new THREE.Quaternion();
  function slotPose(i) {
    const phi = instPhi[i] + tunnel.rotation.y, rc = R * Math.cos(ARC / 2) * 0.99, y = instY[i];
    slotPos.set(rc * Math.sin(phi), y, rc * Math.cos(phi));
    dummy.position.copy(slotPos); dummy.lookAt(0, y, 0);
    slotQ.copy(dummy.quaternion);
  }

  /* ---------- camera path, per screen shape ---------- */
  let K = [];
  const presPos = new THREE.Vector3(), presQ = new THREE.Quaternion();
  let presScale = 0.74, portrait = false, figTurn = 0.42;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    portrait = camera.aspect < 0.85;
    camera.fov = portrait ? 60 : 45;
    camera.updateProjectionMatrix();
    const end = portrait ? { pos: V(0, 2.4, 8.4), look: V(0, 3.0, -6) } : { pos: V(0, 1.75, 7.2), look: V(0, 2.35, -6) };
    const top = { pos: V(0, portrait ? 40 : 35, 1.2), look: V(0, 0, -0.4) };
    const mid = { pos: V(0, 11, 4.2), look: V(0, 1.5, -4.5) };
    K = [[0, top], [0.12, mid], [0.24, end], [0.86, end], [0.93, mid], [1, top]];
    if (portrait) { presPos.set(0, 3.95, 2.4); presScale = 0.6; figTurn = 0; }
    else { presPos.set(-1.05, 2.85, 2.45); presScale = 0.74; figTurn = 0.42; }
    dummy.position.copy(presPos); dummy.lookAt(end.pos); presQ.copy(dummy.quaternion);
  }
  new ResizeObserver(resize).observe(stage);
  resize();
  const tp = new THREE.Vector3(), tl = new THREE.Vector3();
  function camAt(p) {
    let i = 0;
    while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const [a, A] = K[i], [b, B] = K[i + 1];
    const e = smooth(clamp01((p - a) / (b - a || 1)));
    tp.lerpVectors(A.pos, B.pos, e);
    tl.lerpVectors(A.look, B.look, e);
  }
  camAt(progress);
  const cp = tp.clone(), cl = tl.clone();

  /* ---------- pointer: tiny parallax, click a screen to open the site ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let px = 0, py = 0;
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const live = screens.filter((s) => s.k >= 0 && s.f > 0.7).map((s) => s.mesh);
    const h1 = live.length ? ray.intersectObjects(live, false)[0] : null;
    if (h1) return { open: links[screens.find((s) => s.mesh === h1.object).k] };
    const h2 = ray.intersectObject(wall, false)[0];
    if (h2 && h2.instanceId !== undefined) return { jump: instK[h2.instanceId] };
    return null;
  };
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1;
    py = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (e.pointerType === 'mouse' && !e.target.closest('a,button')) canvas.style.cursor = hit(e) ? 'pointer' : '';
  });
  stage.addEventListener('click', (e) => {
    if (e.target.closest('a,button')) return;
    const h = hit(e);
    if (!h) return;
    if (h.open) window.location.href = h.open;
    else goProject(h.jump);
  });

  /* ---------- loop, paused when the wall is off screen ---------- */
  let visible = true;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible) play(); else video.pause();
  }).observe(stage);
  const clock = new THREE.Clock();
  let t = 0, readyDone = false;
  const markReady = () => { if (!readyDone) { readyDone = true; stage.classList.add('ready'); } };
  video.addEventListener('loadeddata', () => setTimeout(markReady, 150), { once: true });
  setTimeout(markReady, 3500);
  const A = new THREE.Vector3(), Q = new THREE.Quaternion();

  const tick = () => {
    requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible) return;
    t += dt;
    readProgress();
    syncScreens();

    camAt(progress);
    const atFloor = clamp01((progress - 0.2) / 0.04) * (1 - clamp01((progress - 0.86) / 0.04));
    tp.x += px * 0.35 * atFloor; tp.y -= py * 0.18 * atFloor;
    const k = reduce ? 1 : 1 - Math.exp(-5 * dt);
    cp.lerp(tp, k); cl.lerp(tl, k);
    camera.position.copy(cp); camera.lookAt(cl);
    scene.fog.near = Math.max(9, cp.y * 0.75);
    scene.fog.far = scene.fog.near + 42;

    tunnel.rotation.y = (reduce ? 0 : t * 0.035) + progress * 1.4;

    // the man turns toward the screen he took off the wall
    const lit = screens.reduce((a, s) => (s.k >= 0 && s.f > a.f ? s : a), { f: 0, k: -1 });
    const turn = lit.k >= 0 ? figTurn * easeIO(clamp01(lit.f)) : 0;
    figure.rotation.y += (turn - figure.rotation.y) * k;
    head.rotation.y = turn * 0.6;
    if (!reduce) {
      const br = Math.sin(t * 1.6) * 0.008;
      coat.scale.x = 1 + br; armL.rotation.z = -0.07 - br * 2; armR.rotation.z = 0.07 + br * 2;
      const p = dgeo.attributes.position;
      for (let i = 0; i < DUST; i++) { let y = p.getY(i) + dt * 0.12; if (y > 9) y = 0; p.setY(i, y); }
      p.needsUpdate = true;
    }

    screenLight.intensity = 0;
    screens.forEach((s) => {
      if (s.k < 0) return;
      const step = reduce ? 1 : dt / 0.95;
      s.f = s.target > s.f ? Math.min(s.target, s.f + step) : Math.max(s.target, s.f - step);
      if (s.target === 0 && s.f <= 0) { release(s); return; }
      const e = easeIO(s.f);
      if (s.slot >= 0) slotPose(s.slot); else { slotPos.copy(presPos); slotQ.copy(presQ); }
      A.lerpVectors(slotPos, presPos, e);
      A.y += Math.sin(Math.PI * e) * 0.6;
      Q.slerpQuaternions(slotQ, presQ, e);
      s.g.position.copy(A); s.g.quaternion.copy(Q);
      s.g.scale.setScalar(1 + (presScale - 1) * e);
      s.frame.material.opacity = e;
      s.glow.material.opacity = 0.5 * e;
      s.g.visible = true;
      if (s.f > 0.05) { screenLight.position.copy(A); screenLight.color.set(accents[s.k]); screenLight.intensity = Math.max(screenLight.intensity, 5 * e); }
    });

    renderer.render(scene, camera);
  };
  tick();
}
