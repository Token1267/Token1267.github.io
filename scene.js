import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('street');
const stageEl = document.getElementById('streetStage');
const label = document.getElementById('streetLabel');
const hint = document.getElementById('streetHint');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(window.innerWidth, window.innerHeight) < 700;

/* ---------- the tour: scroll position → which stop of the street we are at ---------- */
const tourEl = document.querySelector('.tour');
const steps = [...document.querySelectorAll('.tour .step')];
const dots = [...document.querySelectorAll('.dots button')];
const STOPS = 6;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
let progress = 0;          // 0 = overview, 1..6 = building stops
let activeStep = -1;

const tourTotal = () => Math.max(1, tourEl.offsetHeight - window.innerHeight);
const readProgress = () => {
  const r = tourEl.getBoundingClientRect();
  progress = clamp01(-r.top / tourTotal()) * STOPS;
  const s = Math.min(STOPS, Math.floor(progress + 0.5));
  if (s !== activeStep) {
    activeStep = s;
    steps.forEach((el, i) => {
      el.classList.toggle('is-on', i === s);
      el.classList.toggle('is-past', i < s);
      el.inert = i !== s;
    });
    dots.forEach((d, i) => d.classList.toggle('on', i + 1 === s));
  }
  if (hint) hint.classList.toggle('gone', progress > 0.3);
};

let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new window.Lenis({ lerp: 0.09 });
  document.documentElement.classList.add('lenis');
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
const scrollToY = (y) => {
  if (lenis) lenis.scrollTo(y, { duration: 1.3 });
  else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
};
const stopY = (i) => tourEl.offsetTop + (i / STOPS) * tourTotal() + 2;
const goTo = (url) => {
  if (url.startsWith('#')) { const el = document.querySelector(url); if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - 8); }
  else window.location.href = url;
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  e.preventDefault();
  if (id === '#top' || id === '#') scrollToY(0);
  else if (id === '#work') scrollToY(stopY(1));
  else goTo(id);
});
dots.forEach((d) => d.addEventListener('click', () => scrollToY(stopY(+d.dataset.go))));
window.addEventListener('scroll', readProgress, { passive: true });
window.addEventListener('resize', readProgress);
readProgress();

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

async function start() {
  if (!webglOK()) { stageEl.classList.add('no-webgl'); return; }
  try { await document.fonts.load('800 80px Archivo'); } catch (e) { /* system font is fine */ }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

  // soft studio light for reflections, one sun for shape and shadows
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xdde4ff, 0xffe0c2, 0.75));
  const sun = new THREE.DirectionalLight(0xfff1de, 2.3);
  sun.position.set(-6, 11, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 });
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const world = new THREE.Group();
  scene.add(world);

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...extra });
  const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2));
  const put = (parent, geo, m, x = 0, y = 0, z = 0, shadow = true) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = shadow;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };

  const tex = (draw, w = 512, h = 128) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const signTex = (text, bg, fg) => tex((g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = fg;
    g.font = '800 74px Archivo, "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4);
  });
  const stripeTex = (a, b) => tex((g, w, h) => {
    const n = 8;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((w / n) * i, 0, w / n, h); }
  }, 256, 64);

  // Base: a rounded block of city with a road and a pavement
  put(world, rbox(13.4, 0.7, 7.8, 0.3), mat(0xF2F3F9), 0, -0.35, 0, false);
  put(world, rbox(13.4, 0.06, 2.1, 0.03), mat(0x3A3F5E, { roughness: 0.95 }), 0, 0.03, 2.65, false);
  for (let x = -6.1; x <= 6.2; x += 1.25) put(world, new THREE.BoxGeometry(0.55, 0.02, 0.07), mat(0xffffff), x, 0.075, 2.65, false);
  put(world, rbox(13.4, 0.12, 1.5, 0.04), mat(0xDADFEC), 0, 0.06, 0.92, false);

  const glass = mat(0x2B3152, { roughness: 0.25, metalness: 0.2 });
  const lit = new THREE.MeshStandardMaterial({ color: 0xFFE5A3, emissive: 0xFFC163, emissiveIntensity: 0.85, roughness: 0.5 });
  const doorMat = mat(0x232842, { roughness: 0.4 });

  const shops = [
    { name: 'Shash', info: 'Barbershop · 3D chair, booking in 3 taps', url: 'work/shash/', w: 1.8, h: 2.0, d: 2.3, color: 0x2C7F93, sign: 'SHASH', sbg: '#14172B', sfg: '#DEDAD3', awning: ['#14172B', '#DEDAD3'], pole: true },
    { name: 'Күлкі', info: 'Dental clinic · 3D tooth, online booking', url: 'work/kulki/', w: 1.8, h: 2.7, d: 2.4, color: 0xCFF3E6, sign: 'KÜLKI +', sbg: '#2FD4A8', sfg: '#0E2A3B' },
    { name: 'Archa', info: 'Kitchens · 3D configurator, live price', url: 'https://token1267.github.io/archa-demo/', w: 2.0, h: 1.8, d: 2.3, color: 0xB4CDA8, sign: 'ARCHA', sbg: '#2F3B2C', sfg: '#F3E9D2', awning: ['#C79B6A', '#F3E9D2'] },
    { name: 'Rovno', info: 'Renovation · cost calculator, WhatsApp', url: 'https://token1267.github.io/rovno-demo/', w: 1.8, h: 2.3, d: 2.4, color: 0xFFD76E, sign: 'ROVNO', sbg: '#21264A', sfg: '#FFD76E', scaffold: true },
    { name: 'Tamshy', info: 'Hotel · 3D evening city, direct booking', url: 'https://token1267.github.io/hotel-demo/en/', w: 2.1, h: 3.7, d: 2.6, color: 0x4A55A8, sign: 'TAMSHY', sbg: '#14172B', sfg: '#FFD66B', litShare: 0.6 },
    { name: 'Your business', info: 'This lot is free · concept in a day', url: '#contact', w: 1.75, h: 1.7, d: 2.2, color: 0xFFFFFF, sign: 'YOURS?', sbg: '#FF5C8A', sfg: '#FFFFFF', litShare: 0, empty: true },
  ];

  const gap = 0.16;
  const total = shops.reduce((s, b) => s + b.w, 0) + gap * (shops.length - 1);
  let cursor = -total / 2;
  const frontZ = 0.2;
  const buildings = [];
  let poleTex = null;
  let rand = 3;
  const rnd = () => { rand = (rand * 16807) % 2147483647; return (rand - 1) / 2147483646; };

  shops.forEach((b) => {
    const g = new THREE.Group();
    g.position.x = cursor + b.w / 2;
    cursor += b.w + gap;
    g.userData = { name: b.name, info: b.info, url: b.url, w: b.w, h: b.h, lift: 0 };

    put(g, rbox(b.w, b.h, b.d, 0.07), mat(b.color), 0, b.h / 2, frontZ - b.d / 2);
    // roof parapet and a small unit on top
    put(g, rbox(b.w + 0.06, 0.1, b.d + 0.06, 0.04), mat(new THREE.Color(b.color).multiplyScalar(0.88)), 0, b.h + 0.03, frontZ - b.d / 2);
    put(g, rbox(0.42, 0.24, 0.36, 0.05), mat(0xE7EAF3), (rnd() - 0.5) * (b.w - 0.6), b.h + 0.18, frontZ - b.d / 2 - 0.2);

    // upper floors: windows
    const cols = Math.max(2, Math.floor((b.w - 0.25) / 0.46));
    const rows = Math.max(1, Math.floor((b.h - 1.35) / 0.56));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = -((cols - 1) * 0.46) / 2 + c * 0.46;
        const y = 1.45 + r * 0.56 + 0.18;
        put(g, new THREE.BoxGeometry(0.28, 0.34, 0.05), rnd() < (b.litShare || 0.3) ? lit : glass, x, y, frontZ + 0.01, false);
      }
    }
    // ground floor: shop window and door
    put(g, new THREE.BoxGeometry(b.w * 0.5, 0.55, 0.05), b.empty ? glass : lit, -b.w * 0.16, 0.48, frontZ + 0.01, false);
    put(g, new THREE.BoxGeometry(0.36, 0.72, 0.05), doorMat, b.w * 0.3, 0.5, frontZ + 0.01, false);
    // sign board
    const sign = put(g, new THREE.BoxGeometry(b.w * 0.82, 0.26, 0.06), [
      mat(b.sbg), mat(b.sbg), mat(b.sbg), mat(b.sbg),
      new THREE.MeshStandardMaterial({ map: signTex(b.sign, b.sbg, b.sfg), roughness: 0.6 }), mat(b.sbg),
    ], 0, 1.08, frontZ + 0.05);
    sign.castShadow = true;
    // striped awning
    if (b.awning) {
      const aw = put(g, new THREE.BoxGeometry(b.w * 0.86, 0.05, 0.45), new THREE.MeshStandardMaterial({ map: stripeTex(b.awning[0], b.awning[1]), roughness: 0.7 }), 0, 0.86, frontZ + 0.24);
      aw.rotation.x = 0.32;
    }
    // barber pole with turning stripes
    if (b.pole) {
      const pt = tex((ctx, w, h) => {
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
        const cols = ['#E8453C', '#ffffff', '#2D5BD8', '#ffffff'];
        for (let i = -4; i < 8; i++) {
          ctx.fillStyle = cols[((i % 4) + 4) % 4];
          ctx.beginPath(); ctx.moveTo(0, i * 32); ctx.lineTo(w, i * 32 - 40); ctx.lineTo(w, i * 32 - 8); ctx.lineTo(0, i * 32 + 32); ctx.fill();
        }
      }, 64, 128);
      pt.wrapS = pt.wrapT = THREE.RepeatWrapping;
      const pole = put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.52, 20), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.3 }), -b.w / 2 + 0.16, 0.95, frontZ + 0.13);
      put(g, new THREE.SphereGeometry(0.075, 16, 10), mat(0x14172B, { roughness: 0.3, metalness: 0.4 }), -b.w / 2 + 0.16, 1.24, frontZ + 0.13);
      poleTex = pt;
    }
    // renovation scaffolding
    if (b.scaffold) {
      const sm = mat(0xF2853D, { roughness: 0.5 });
      [-b.w / 2 + 0.1, 0, b.w / 2 - 0.1].forEach((x) => put(g, new THREE.CylinderGeometry(0.025, 0.025, b.h + 0.3, 8), sm, x, (b.h + 0.3) / 2, frontZ + 0.32));
      [1.35, 2.05].forEach((y) => {
        put(g, new THREE.BoxGeometry(b.w, 0.04, 0.26), mat(0xD9B98A), 0, y, frontZ + 0.24);
        put(g, new THREE.CylinderGeometry(0.02, 0.02, b.w, 8).rotateZ(Math.PI / 2), sm, 0, y + 0.32, frontZ + 0.36);
      });
    }
    world.add(g);
    buildings.push(g);
  });

  // trees and street lamps on the pavement
  const trunk = mat(0x8C6B4F);
  const leaves = [mat(0x5CC487, { flatShading: true }), mat(0x47AE72, { flatShading: true })];
  const tree = (x, z, s = 1) => {
    const t = new THREE.Group();
    put(t, new THREE.CylinderGeometry(0.05, 0.06, 0.5, 8), trunk, 0, 0.35, 0);
    put(t, new THREE.IcosahedronGeometry(0.34 * s, 0), leaves[Math.round(rnd())], 0, 0.78, 0);
    t.position.set(x, 0, z);
    world.add(t);
  };
  const lampHead = new THREE.MeshStandardMaterial({ color: 0xFFE7B0, emissive: 0xFFCF7A, emissiveIntensity: 1.1 });
  const lamp = (x, z) => {
    put(world, new THREE.CylinderGeometry(0.03, 0.035, 1.15, 8), mat(0x2B3152), x, 0.68, z);
    put(world, new THREE.SphereGeometry(0.08, 16, 12), lampHead, x, 1.28, z);
  };
  [-5.6, -2.5, 0.9, 4.2].forEach((x, i) => tree(x, 1.25, i % 2 ? 1.1 : 0.95));
  [-4.1, -0.8, 2.6, 5.8].forEach((x) => lamp(x, 1.5));

  // two little cars, one per lane
  const car = (color, z, dir) => {
    const c = new THREE.Group();
    put(c, rbox(0.92, 0.28, 0.46, 0.1), mat(color, { roughness: 0.4 }), 0, 0.27, 0);
    put(c, rbox(0.5, 0.24, 0.42, 0.09), mat(0xF4F6FF, { roughness: 0.2 }), -0.05 * dir, 0.5, 0);
    const wheel = new THREE.CylinderGeometry(0.1, 0.1, 0.06, 14);
    [[-0.28, 0.22], [0.28, 0.22], [-0.28, -0.22], [0.28, -0.22]].forEach(([x, wz]) => {
      const w = put(c, wheel, mat(0x1B1F38), x, 0.12, wz, false);
      w.rotation.x = Math.PI / 2;
    });
    c.position.set(dir > 0 ? -4 : 3, 0.03, z);
    c.rotation.y = dir > 0 ? 0 : Math.PI;
    c.userData = { dir, speed: 1.1 + rnd() * 0.4 };
    world.add(c);
    return c;
  };
  const cars = [car(0xFF5C6C, 2.32, 1), car(0x3D4BF2, 3.0, -1)];

  /* ---------- sizing: overview pose + one camera pose per building ---------- */
  const V = THREE.Vector3;
  let keys = [];
  const resize = () => {
    const w = stageEl.clientWidth, h = stageEl.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const far = camera.aspect < 0.8 ? 1.95 : camera.aspect < 1 ? 1.6 : camera.aspect < 1.3 ? 1.2 : 0.9;
    camera.fov = camera.aspect < 1 ? 30 : 26;
    camera.updateProjectionMatrix();
    const vf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 2;
    keys = [{ pos: new V(8.4 * far, 8.6 * far, 15 * far), look: new V(camera.aspect < 1 ? 0 : camera.aspect < 1.3 ? 0.45 : 0.7, 0.9, 0.3) }];
    buildings.forEach((g, i) => {
      const { w: bw, h: bh } = g.userData;
      const look = new V(g.position.x, bh * 0.5 + 0.3, frontZ - 0.4);
      const d = Math.max((bh + 2.4) / vf, (bw + 2.6) / (vf * camera.aspect), 7.5) * (camera.aspect < 1.3 ? 1.1 : 1.25);
      const dir = new V(i % 2 ? -0.42 : 0.42, 0.34, 1).normalize();
      keys.push({ pos: look.clone().addScaledVector(dir, d), look });
    });
  };
  new ResizeObserver(resize).observe(stageEl);
  resize();
  const camPos = keys[0].pos.clone();
  const camLook = keys[0].look.clone();

  /* ---------- pointer: parallax, lift and label on hover, click opens the site ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  let px = 0, py = 0, hovered = null;
  const pick = (cx, cy) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(buildings, true)[0];
    let g = hit ? hit.object : null;
    while (g && !buildings.includes(g)) g = g.parent;
    return g;
  };
  stageEl.addEventListener('pointermove', (e) => {
    const r = stageEl.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1;
    py = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (e.pointerType === 'mouse') { hovered = pick(e.clientX, e.clientY); canvas.style.cursor = hovered ? 'pointer' : ''; }
  });
  stageEl.addEventListener('pointerleave', () => { hovered = null; px = 0; py = 0; });
  stageEl.addEventListener('click', (e) => {
    const g = pick(e.clientX, e.clientY);
    if (g) goTo(g.userData.url);
  });

  const tmp = new V();
  const showLabel = () => {
    if (!hovered) { label.classList.remove('show'); return; }
    tmp.set(0, hovered.userData.h + 0.55, 0);
    hovered.localToWorld(tmp);
    tmp.project(camera);
    const x = (tmp.x * 0.5 + 0.5) * stageEl.clientWidth;
    const y = (-tmp.y * 0.5 + 0.5) * stageEl.clientHeight;
    label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    if (label.dataset.name !== hovered.userData.name) {
      label.dataset.name = hovered.userData.name;
      const own = hovered.userData.url.startsWith('#');
      label.innerHTML = `<strong>${hovered.userData.name}</strong><span>${hovered.userData.info}</span><em>${own ? 'Tell me about it' : 'Click to open the site'} →</em>`;
    }
    label.classList.add('show');
  };

  // ?demo: buildings take turns lifting up, for screen recordings
  let demoLift = null;
  if (new URLSearchParams(location.search).has('demo')) {
    let i = 0;
    setTimeout(() => { setInterval(() => { demoLift = buildings[i++ % buildings.length]; }, 1700); }, 1200);
  }

  /* ---------- loop: frame-rate independent easing (damp), paused off-screen ---------- */
  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(stageEl);
  const { damp } = THREE.MathUtils;
  const smooth = (f) => f * f * (3 - 2 * f);
  const tgtPos = new V(), tgtLook = new V();
  const clock = new THREE.Clock();
  let t = 0;
  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (visible) {
      t += dt;
      readProgress();
      // where the camera should be: hold at each building, glide between them
      const i0 = Math.min(Math.floor(progress), STOPS - 1);
      const e = smooth(clamp01((progress - i0 - 0.2) / 0.6));
      tgtPos.lerpVectors(keys[i0].pos, keys[i0 + 1].pos, e);
      tgtLook.lerpVectors(keys[i0].look, keys[i0 + 1].look, e);
      const inTour = clamp01(progress);
      tgtPos.x += px * 0.5 * inTour;
      tgtPos.y += -py * 0.3 * inTour;
      const k = reduce ? 1 : 1 - Math.exp(-3.2 * dt);
      camPos.lerp(tgtPos, k);
      camLook.lerp(tgtLook, k);
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      const sway = reduce ? 0 : Math.sin(t * 0.25) * 0.06;
      const rotY = (-0.12 + sway + px * 0.22) * (1 - inTour);
      world.rotation.y = damp(world.rotation.y, rotY, 4, dt);
      world.rotation.x = damp(world.rotation.x, py * 0.05 * (1 - inTour), 4, dt);

      const active = progress < 0.5 ? null : buildings[Math.min(STOPS, Math.round(progress)) - 1];
      buildings.forEach((b) => {
        const target = b === hovered || b === demoLift ? 0.32 : b === active ? 0.22 : 0;
        b.userData.lift = damp(b.userData.lift, target, 9, dt);
        b.position.y = b.userData.lift;
      });
      if (!reduce) {
        if (poleTex) poleTex.offset.y -= dt * 0.35;
        cars.forEach((c) => {
          c.position.x += c.userData.dir * c.userData.speed * dt;
          if (c.position.x > 6.3) c.position.x = -6.3;
          if (c.position.x < -6.3) c.position.x = 6.3;
          const edge = Math.min(1, (6.3 - Math.abs(c.position.x)) / 0.5);
          c.scale.setScalar(Math.max(0.001, edge));
        });
      }
      renderer.render(scene, camera);
      showLabel();
    }
    requestAnimationFrame(tick);
  };
  tick();
  stageEl.classList.add('ready');
}

start();
