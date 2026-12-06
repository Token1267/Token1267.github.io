import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const cv = document.getElementById('pole');
const hero = document.getElementById('hero');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let r;
try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { r = null; }

if (r) {
  const mobile = () => innerWidth < 901;
  r.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.5 : 2));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  r.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  cam.position.set(0, 0, 12);

  /* stripe texture: diagonal bands, seamless (period divides 512) */
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const bands = [['#E3342B', 46], ['#F8F6F2', 18], ['#2B3BFF', 46], ['#F8F6F2', 18]]; // = 128
  g.fillStyle = '#F8F6F2'; g.fillRect(0, 0, 512, 512);
  for (let s = -1024; s < 1024; s += 128) {
    let o = s;
    for (const [col, w] of bands) {
      g.fillStyle = col; g.beginPath();
      g.moveTo(o, 0); g.lineTo(o + w, 0); g.lineTo(o + w + 512, 512); g.lineTo(o + 512, 512); g.closePath(); g.fill();
      o += w;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.5, 0.9);
  tex.anisotropy = r.capabilities.getMaxAnisotropy();

  const pole = new THREE.Group();
  const H = 3.4;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, H, 96, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0 }));
  pole.add(inner);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, H + 0.04, 96, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2, depthWrite: false }));
  pole.add(glass);
  const chrome = new THREE.MeshStandardMaterial({ color: 0xeeeef2, metalness: 1, roughness: 0.14 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1b1b20, metalness: 0.6, roughness: 0.35 });
  const add = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; pole.add(m); return m; };
  // top
  add(new THREE.CylinderGeometry(0.68, 0.68, 0.16, 64), chrome, H / 2 + 0.06);
  add(new THREE.CylinderGeometry(0.6, 0.66, 0.1, 64), dark, H / 2 + 0.18);
  add(new THREE.SphereGeometry(0.6, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), chrome, H / 2 + 0.22);
  add(new THREE.CylinderGeometry(0.05, 0.09, 0.22, 24), chrome, H / 2 + 0.9);
  add(new THREE.SphereGeometry(0.15, 32, 16), chrome, H / 2 + 1.08);
  // bottom
  add(new THREE.CylinderGeometry(0.68, 0.68, 0.16, 64), chrome, -H / 2 - 0.06);
  add(new THREE.CylinderGeometry(0.62, 0.26, 0.5, 64), chrome, -H / 2 - 0.39);
  add(new THREE.SphereGeometry(0.17, 32, 16), chrome, -H / 2 - 0.72);
  // wall bracket arms
  const arm = new THREE.BoxGeometry(0.1, 0.1, 0.9);
  const a1 = add(arm, dark, H / 2 - 0.35); a1.position.z = -0.75;
  const a2 = add(arm, dark, -H / 2 + 0.35); a2.position.z = -0.75;
  scene.add(pole);

  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 4, 6); scene.add(key);
  const redL = new THREE.PointLight(0xff3a2e, 26, 12); redL.position.set(-3, 1, 2); scene.add(redL);
  const blueL = new THREE.PointLight(0x3b4bff, 30, 12); blueL.position.set(3, -1.5, 2); scene.add(blueL);

  let W = 0, Hh = 0, baseX = 0, baseY = 0, baseS = 1;
  function size() {
    const b = hero.getBoundingClientRect(); W = b.width; Hh = b.height;
    r.setSize(W, Hh, false);
    cam.aspect = W / Hh; cam.updateProjectionMatrix();
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
    const vw = vh * cam.aspect;
    if (mobile()) { baseX = vw * 0.3; baseY = vh * 0.16; baseS = Math.min(0.56, vh / 11.5); }
    else { baseX = vw * 0.08; baseY = 0; baseS = Math.min(1.25, vh / 6.4); }
    pole.scale.setScalar(baseS);
  }
  size(); addEventListener('resize', size);

  let px = 0, py = 0, tx = 0, ty = 0, spin = 0, boost = 0, visible = true, first = true;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  hero.addEventListener('click', e => { if (!e.target.closest('button,a')) boost = 9; });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);

  const clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    if (!visible && !first) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const vel = window.__lenis ? Math.abs(window.__lenis.velocity || 0) : 0;
    boost *= 0.95;
    spin += dt * ((reduce ? 0.3 : 1.1) + Math.min(vel * 0.12, 6) + boost);
    inner.rotation.y = -spin;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    const p = Math.min(1, Math.max(0, scrollY / (Hh || 1)));
    pole.position.x = baseX + px * 0.25;
    pole.position.y = baseY + Math.sin(t * 0.9) * 0.08 + p * 2.2;
    pole.rotation.z = -0.13 + px * 0.08;
    pole.rotation.x = py * 0.12 + p * 0.3;
    pole.rotation.y = px * 0.35 - 0.25;
    r.render(scene, cam);
    if (first) { first = false; cv.classList.add('on'); }
  }
  loop();
}
