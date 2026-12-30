// All 3D objects on the site. Each one draws into a <canvas>.
// Every object turns slowly by itself, and you can drag it to spin it.
import * as THREE from './vendor/three.module.min.js';

const ACCENT = 0xE4572E;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Shared set-up: renderer, camera, lights, drag-to-spin, and pausing when off screen.
function stage(canvas, { camPos = [0, 1, 10], look = [0, 0, 0], fov = 32, speed = 0.3, angle0 = 0.4 } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.display = 'none'; // no 3D on this device; the page still works
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(...camPos);
  camera.lookAt(...look);

  scene.add(new THREE.HemisphereLight(0x9a9a92, 0x080807, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 7, 7);
  scene.add(key);
  const rim = new THREE.PointLight(ACCENT, 2.4, 30);
  rim.position.set(-5, 3, -4);
  scene.add(rim);
  const fill = new THREE.PointLight(0xffffff, 0.7, 30);
  fill.position.set(5, -2, 5);
  scene.add(fill);

  const spin = new THREE.Group();
  scene.add(spin);

  const still = reduceMotion();
  let angle = angle0, vel = speed, drag = false, lastX = 0, visible = true, last = performance.now();
  const tick = [];

  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', (e) => { drag = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    angle += dx * 0.01;
    vel = dx * 0.6;
    if (still) draw(performance.now());
  });
  const end = () => { drag = false; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  function resize() {
    const w = canvas.clientWidth || 300, h = canvas.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    api.onResize?.(w, h);
  }
  new ResizeObserver(resize).observe(canvas);
  // only draw while the canvas is on screen, to save battery
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);

  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!drag && !still) { vel += (speed - vel) * Math.min(1, dt * 1.5); angle += vel * dt; }
    spin.rotation.y = angle;
    tick.forEach((f) => f(now / 1000, still ? 0 : dt));
    renderer.render(scene, camera);
  }
  function loop(now) {
    if (visible) draw(now);
    requestAnimationFrame(loop);
  }

  const api = {
    THREE, scene, camera, spin, still, tick, onResize: null,
    start() { resize(); if (still) draw(performance.now()); else requestAnimationFrame(loop); },
  };
  return api;
}

const darkMetal = () => new THREE.MeshStandardMaterial({ color: 0x34342F, roughness: 0.36, metalness: 0.55 });
const darkerMetal = () => new THREE.MeshStandardMaterial({ color: 0x242421, roughness: 0.45, metalness: 0.5 });
const accentMat = () => new THREE.MeshStandardMaterial({ color: ACCENT, roughness: 0.4, emissive: ACCENT, emissiveIntensity: 0.35 });

// ---------------------------------------------------------------
// Home: "Wasee" drawn by flowing dots on a 3D chart grid
// ---------------------------------------------------------------
export function wasee(canvas) {
  const s = stage(canvas, { camPos: [0, 1.4, 10], look: [0, 0.2, 0], speed: 0.3, angle0: -0.2 });
  if (!s) return;
  const V = (x, y) => new THREE.Vector2(x, y);
  const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return V(cx + r * Math.cos(a), cy + r * Math.sin(a));
  });

  // the letters, as strokes the dots travel along
  const strokes = [];
  const W = [V(0, 2.4), V(0.55, 0), V(1.1, 1.45), V(1.65, 0), V(2.2, 2.4)];
  for (let i = 0; i < 4; i++) strokes.push({ pts: [W[i], W[i + 1]], w: 0.13, big: true });
  let x = 2.62;
  strokes.push({ pts: arc(x + 0.45, 0.55, 0.47, 0.25, Math.PI * 2 + 0.25, 40), w: 0.075 });
  strokes.push({ pts: [V(x + 0.93, 1.1), V(x + 0.93, 0)], w: 0.075 });
  x = 3.78;
  strokes.push({ pts: new THREE.SplineCurve([V(x + 0.78, 0.95), V(x + 0.45, 1.14), V(x + 0.08, 0.94), V(x + 0.22, 0.66), V(x + 0.6, 0.5), V(x + 0.8, 0.24), V(x + 0.45, 0), V(x + 0.04, 0.16)]).getPoints(40), w: 0.075 });
  for (const ex of [4.88, 5.98]) {
    strokes.push({ pts: [V(ex + 0.02, 0.58), V(ex + 0.94, 0.58)], w: 0.075 });
    strokes.push({ pts: arc(ex + 0.48, 0.58, 0.47, 0, Math.PI * 1.72, 40), w: 0.075 });
  }
  strokes.forEach((st) => {
    st.cum = [0];
    for (let i = 1; i < st.pts.length; i++) st.cum.push(st.cum[i - 1] + st.pts[i].distanceTo(st.pts[i - 1]));
    st.len = st.cum[st.cum.length - 1];
  });
  const at = (st, u, out, nrm) => {
    const L = u * st.len;
    let i = 1;
    while (i < st.cum.length - 1 && st.cum[i] < L) i++;
    const a = st.pts[i - 1], b = st.pts[i];
    const t = (L - st.cum[i - 1]) / (st.cum[i] - st.cum[i - 1] || 1);
    out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
    nrm.set(-(b.y - a.y), b.x - a.x).normalize();
  };

  const root = new THREE.Group();
  s.spin.parent.remove(s.spin);
  s.scene.add(root);
  root.add(s.spin);
  const g = new THREE.Group();
  s.spin.add(g);
  g.position.set(-3.45, -1.2, 0);

  // the chart box: floor, back wall and side wall grids
  const X0 = -0.6, X1 = 7.5, Y1 = 3.0, Z0 = -1.2, Z1 = 1.2;
  const gm = new THREE.LineBasicMaterial({ color: 0xEDEDE6, transparent: true, opacity: 0.07 });
  const am = new THREE.LineBasicMaterial({ color: 0xEDEDE6, transparent: true, opacity: 0.28 });
  const line = (pts, m) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(...p))), m));
  for (let i = 0; i <= 10; i++) { const xx = X0 + ((X1 - X0) * i) / 10; line([[xx, 0, Z0], [xx, 0, Z1]], gm); line([[xx, 0, Z0], [xx, Y1, Z0]], gm); }
  for (let i = 0; i <= 4; i++) { const zz = Z0 + ((Z1 - Z0) * i) / 4; line([[X0, 0, zz], [X1, 0, zz]], gm); line([[X0, 0, zz], [X0, Y1, zz]], gm); }
  for (let i = 0; i <= 6; i++) { const yy = (Y1 * i) / 6; line([[X0, yy, Z0], [X1, yy, Z0]], gm); line([[X0, yy, Z0], [X0, yy, Z1]], gm); }
  line([[X0, Y1, Z0], [X0, 0, Z0], [X1, 0, Z0]], am);
  line([[X0, 0, Z0], [X0, 0, Z1]], am);

  // the dots
  const total = strokes.reduce((a, st) => a + st.len, 0);
  const COUNT = 1300;
  const parts = [];
  strokes.forEach((st) => {
    const n = Math.max(18, Math.round(((COUNT * st.len) / total) * (st.big ? 1.5 : 1)));
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * 0.95;
      parts.push({ st, u: Math.random(), v: (0.05 + Math.random() * 0.07) / st.len, lat: Math.cos(ang) * rr, dz: Math.sin(ang) * rr, ph: Math.random() * 6.28, acc: Math.random() < 0.08 });
    }
  });
  const nA = parts.filter((p) => p.acc).length;
  const geo = new THREE.SphereGeometry(1, 10, 10);
  const dark = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x2E2E2B, roughness: 0.32, metalness: 0.55 }), parts.length - nA);
  const acc = new THREE.InstancedMesh(geo, accentMat(), nA);
  g.add(dark, acc);
  const p2 = V(0, 0), n2 = V(0, 0), dm = new THREE.Object3D();

  let tilt = 0.16, ttilt = 0.16;
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    ttilt = 0.16 + ((e.clientY - r.top) / r.height - 0.5) * 0.4;
  });
  s.onResize = (w, h) => {
    const vis = Math.tan((16 * Math.PI) / 180) * 10 * (w / h);
    root.scale.setScalar(Math.min(1.1, (vis * 2.25) / 7.6));
  };
  s.tick.push((t, dt) => {
    tilt += (ttilt - tilt) * 0.05;
    root.rotation.x = tilt;
    let a = 0, b = 0;
    parts.forEach((p) => {
      p.u = (p.u + p.v * dt) % 1;
      at(p.st, p.u, p2, n2);
      const wob = s.still ? 0 : Math.sin(t * 1.4 + p.ph) * 0.08;
      const off = (p.lat + wob) * p.st.w;
      dm.position.set(p2.x + n2.x * off, p2.y + n2.y * off, (p.dz + wob) * p.st.w);
      dm.scale.setScalar(p.st.big ? 0.036 : 0.028);
      dm.updateMatrix();
      if (p.acc) acc.setMatrixAt(a++, dm.matrix); else dark.setMatrixAt(b++, dm.matrix);
    });
    dark.instanceMatrix.needsUpdate = true;
    acc.instanceMatrix.needsUpdate = true;
  });
  s.start();
}

// ---------------------------------------------------------------
// Thesis: a dark mobile phone tower sending out signal waves
// ---------------------------------------------------------------
export function tower(canvas) {
  const s = stage(canvas, { camPos: [0, 3.6, 16.5], look: [0, 3.4, 0], fov: 30, speed: 0.28 });
  if (!s) return;
  const T = s.spin;
  const dark = darkMetal(), darker = darkerMetal();
  const H = 6, b0 = 1.1, b1 = 0.28;
  const legAt = (y, sx, sz) => { const k = b0 + (b1 - b0) * (y / H); return new THREE.Vector3(sx * k, y, sz * k); };
  const up = new THREE.Vector3(0, 1, 0);
  const beam = (p, q, r, m = dark) => {
    const d = new THREE.Vector3().subVectors(q, p);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), m);
    mesh.position.copy(p).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(up, d.clone().normalize());
    T.add(mesh);
  };
  const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  corners.forEach((c) => beam(legAt(0, ...c), legAt(H, ...c), 0.05));
  for (let l = 0; l < 8; l++) {
    const y0 = (H * l) / 8, y1 = (H * (l + 1)) / 8;
    for (let c = 0; c < 4; c++) {
      const a = corners[c], b = corners[(c + 1) % 4];
      beam(legAt(y1, ...a), legAt(y1, ...b), 0.024);
      beam(legAt(y0, ...a), legAt(y1, ...b), 0.017, darker);
      beam(legAt(y0, ...b), legAt(y1, ...a), 0.017, darker);
    }
  }
  const plat = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 24), darker);
  plat.position.y = H * 0.82;
  T.add(plat);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 10), dark);
  mast.position.y = H + 0.8;
  T.add(mast);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const pan = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.09), dark);
    pan.position.set(Math.cos(a) * 0.55, H * 0.92, Math.sin(a) * 0.55);
    pan.lookAt(Math.cos(a) * 5, H * 0.92, Math.sin(a) * 5);
    T.add(pan);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20), darker);
    dish.position.set(Math.cos(a + 1) * 0.42, H * 0.62, Math.sin(a + 1) * 0.42);
    dish.lookAt(Math.cos(a + 1) * 5, H * 0.62, Math.sin(a + 1) * 5);
    dish.rotateX(Math.PI / 2);
    T.add(dish);
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: ACCENT }));
  beacon.position.y = H + 1.65;
  T.add(beacon);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 2.8), darker);
  pad.position.y = -0.06;
  T.add(pad);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshStandardMaterial({ color: 0x161615, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.12;
  s.scene.add(floor);
  const waves = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 8, 64), new THREE.MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0 }));
    m.rotation.x = Math.PI / 2;
    s.scene.add(m);
    return m;
  });
  s.tick.push((t) => {
    waves.forEach((w, i) => {
      const p = s.still ? 0.3 + i * 0.15 : (t * 0.45 + i / 4) % 1;
      w.scale.setScalar(0.3 + p * 5.5);
      w.position.y = H + 1.65 - p * 1.6;
      w.material.opacity = s.still ? 0.25 : 0.55 * (1 - p);
    });
    beacon.material.color.setHex(s.still || Math.sin(t * 4) > 0 ? ACCENT : 0x3a1a10);
  });
  s.start();
}

// ---------------------------------------------------------------
// Payments: a phone, with money dots flowing out and back in
// ---------------------------------------------------------------
export function phone(canvas) {
  const s = stage(canvas, { camPos: [0, 1.2, 9.5], look: [0, 0.4, 0], speed: 0.3, angle0: 0.3 });
  if (!s) return;
  const P = new THREE.Group();
  s.spin.add(P);
  const shape = new THREE.Shape();
  const w = 1.6, h = 3.2, r = 0.28;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2); shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }), darkMetal());
  body.position.set(0, 0.4, -0.08);
  P.add(body);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.32), new THREE.MeshStandardMaterial({ color: 0x121211, roughness: 0.2, metalness: 0.2, emissive: 0x1a0c08, emissiveIntensity: 0.6 }));
  screen.position.set(0, 0.4, 0.13);
  P.add(screen);
  // little bars on the screen, like a balance chart
  const bars = [0.3, 0.45, 0.4, 0.62, 0.8].map((v, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.02), i === 4 ? accentMat() : new THREE.MeshStandardMaterial({ color: 0x4a4a45, roughness: 0.5 }));
    m.position.set(-0.48 + i * 0.24, -0.3, 0.14);
    P.add(m);
    return [m, v];
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.26, 40), new THREE.MeshBasicMaterial({ color: ACCENT }));
  ring.position.set(0, 1.15, 0.14);
  P.add(ring);
  // money dots flying in loops out of the phone and back
  const N = 70;
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 10), new THREE.MeshStandardMaterial({ color: 0x3a3a36, roughness: 0.3, metalness: 0.6 }), N);
  const hot = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 10), accentMat(), 14);
  s.spin.add(dots, hot);
  const seeds = Array.from({ length: N + 14 }, (_, i) => ({ a: Math.random() * Math.PI * 2, rad: 1.6 + Math.random() * 1.3, tilt: (Math.random() - 0.5) * 1.6, sp: 0.25 + Math.random() * 0.3, y: (Math.random() - 0.5) * 2.6, ph: i }));
  const dm = new THREE.Object3D();
  s.tick.push((t) => {
    bars.forEach(([m, v], i) => { const k = v * (0.85 + 0.15 * Math.sin(t * 1.5 + i)); m.scale.y = k; m.position.y = -0.75 + k / 2; });
    seeds.forEach((d, i) => {
      const a = d.a + t * d.sp;
      dm.position.set(Math.cos(a) * d.rad, 0.4 + d.y + Math.sin(a) * d.tilt * 0.6, Math.sin(a) * d.rad * 0.8);
      dm.scale.setScalar(i < N ? 0.05 : 0.065);
      dm.updateMatrix();
      if (i < N) dots.setMatrixAt(i, dm.matrix); else hot.setMatrixAt(i - N, dm.matrix);
    });
    dots.instanceMatrix.needsUpdate = true;
    hot.instanceMatrix.needsUpdate = true;
  });
  s.start();
}

// ---------------------------------------------------------------
// Stocks: 3D candlesticks moving up and down
// ---------------------------------------------------------------
export function candles(canvas) {
  const s = stage(canvas, { camPos: [0, 3.2, 13.5], look: [0, 1.1, 0], speed: 0.25 });
  if (!s) return;
  const G = new THREE.Group();
  s.spin.add(G);
  const up = accentMat(), down = new THREE.MeshStandardMaterial({ color: 0x5A5A54, roughness: 0.35, metalness: 0.5 }), wick = new THREE.MeshStandardMaterial({ color: 0x6E6E67, roughness: 0.4 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 2.6), darkerMetal());
  floor.position.y = -0.03;
  G.add(floor);
  const items = [];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 9; i++) {
      const isUp = Math.random() > 0.7;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1, 0.28), isUp ? up : down);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6), wick);
      const x = -2.4 + i * 0.6, z = -0.8 + row * 0.8;
      body.position.set(x, 0, z);
      stick.position.set(x, 0, z);
      G.add(body, stick);
      items.push({ body, stick, base: 0.6 + i * 0.16 + row * 0.15 + Math.random() * 0.4, h: 0.3 + Math.random() * 0.6, ph: Math.random() * 6.28 });
    }
  }
  s.tick.push((t) => {
    items.forEach((c) => {
      const mid = c.base + (s.still ? 0 : Math.sin(t * 0.9 + c.ph) * 0.25);
      const h = c.h * (0.8 + 0.2 * Math.sin(t * 1.3 + c.ph));
      c.body.scale.y = h;
      c.body.position.y = mid;
      c.stick.scale.y = h + 0.5;
      c.stick.position.y = mid;
    });
  });
  s.start();
}

// ---------------------------------------------------------------
// Bank: a dark bank card turning slowly
// ---------------------------------------------------------------
export function card(canvas) {
  const s = stage(canvas, { camPos: [0, 1, 9.5], look: [0, 0.2, 0], speed: 0.35, angle0: 0.25 });
  if (!s) return;
  const C = new THREE.Group();
  s.spin.add(C);
  C.rotation.z = 0.12;
  const shape = new THREE.Shape();
  const w = 3.4, h = 2.15, r = 0.18;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2); shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), darkMetal());
  body.position.z = -0.025;
  C.add(body);
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.03), new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.3, metalness: 0.9 }));
  chip.position.set(-1.05, 0.25, 0.06);
  C.add(chip);
  // card number as small dots, the last four in the accent colour
  const dotGeo = new THREE.SphereGeometry(0.03, 8, 8);
  const dimMat = new THREE.MeshStandardMaterial({ color: 0x6a6a63, roughness: 0.4 });
  const accMat = accentMat();
  for (let gi = 0; gi < 4; gi++) for (let d = 0; d < 4; d++) {
    const m = new THREE.Mesh(dotGeo, gi === 3 ? accMat : dimMat);
    m.position.set(-1.35 + gi * 0.75 + d * 0.13, -0.38, 0.06);
    C.add(m);
  }
  const wave = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 32, Math.PI * 0.6), accMat);
  wave.position.set(1.25, 0.55, 0.06);
  wave.rotation.z = -Math.PI * 0.3;
  C.add(wave);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.34, 0.01), new THREE.MeshStandardMaterial({ color: 0x111110, roughness: 0.6 }));
  stripe.position.set(0, 0.55, -0.06);
  C.add(stripe);
  // spending bars rising from below the card
  const bars = [0.5, 0.9, 0.7, 1.4, 1.0, 0.6].map((v, i) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1, 0.22), i === 3 ? accMat : darkerMetal());
    m.position.set(-1.25 + i * 0.5, -1.9, 0);
    s.spin.add(m);
    return [m, v];
  });
  s.tick.push((t) => {
    C.position.y = 0.4 + (s.still ? 0 : Math.sin(t * 1.1) * 0.08);
    bars.forEach(([m, v], i) => { const k = v * (0.85 + 0.15 * Math.sin(t * 1.2 + i)); m.scale.y = k; m.position.y = -1.9 + k / 2; });
  });
  s.start();
}

// ---------------------------------------------------------------
// Football: a ball made of dots, a few in the accent colour
// ---------------------------------------------------------------
export function ball(canvas) {
  const s = stage(canvas, { camPos: [0, 0.8, 9], look: [0, 0.2, 0], speed: 0.4 });
  if (!s) return;
  const N = 900, R = 1.8;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N, rr = Math.sqrt(1 - y * y), a = i * golden;
    pts.push(new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr));
  }
  // the classic football pattern: 12 pentagon centres (an icosahedron's corners)
  const ico = new THREE.IcosahedronGeometry(1, 0).getAttribute('position');
  const centres = [];
  for (let i = 0; i < ico.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(ico, i).normalize();
    if (!centres.some((c) => c.distanceTo(v) < 0.01)) centres.push(v);
  }
  const isPatch = (p) => centres.some((c) => p.distanceTo(c) < 0.2);
  const dark = pts.filter((p) => !isPatch(p)), patch = pts.filter(isPatch);
  const geo = new THREE.SphereGeometry(1, 8, 8);
  const D = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0x3a3a36, roughness: 0.3, metalness: 0.55 }), dark.length);
  const A = new THREE.InstancedMesh(geo, accentMat(), patch.length);
  s.spin.add(D, A);
  const dm = new THREE.Object3D();
  const place = (mesh, list, t, size) => {
    list.forEach((p, i) => {
      const breathe = s.still ? 0 : Math.sin(t * 1.6 + i * 0.37) * 0.04;
      dm.position.copy(p).multiplyScalar(R + breathe).add(new THREE.Vector3(0, 0.3, 0));
      dm.scale.setScalar(size);
      dm.updateMatrix();
      mesh.setMatrixAt(i, dm.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  s.spin.rotation.x = 0.3;
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.75;
  s.scene.add(shadow);
  s.tick.push((t) => { place(D, dark, t, 0.05); place(A, patch, t, 0.06); });
  s.start();
}

// ---------------------------------------------------------------
// Subnet calculator: 256 addresses (x.x.x.0 to x.x.x.255) as a 16 x 16 grid.
// The addresses inside the network rise and light up; the network and
// broadcast addresses at each end of the block glow brightest.
// ---------------------------------------------------------------
export function subnet(canvas) {
  const s = stage(canvas, { camPos: [0, 10.5, 15], look: [0, 0.2, 0], fov: 34, speed: 0.12, angle0: 0.5 });
  if (!s) return;
  const N = 256, GAP = 0.42;
  const geo = new THREE.BoxGeometry(0.3, 1, 0.3);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.35 }), N);
  s.spin.add(mesh);
  const base = new THREE.Mesh(new THREE.BoxGeometry(16 * GAP + 0.4, 0.08, 16 * GAP + 0.4), darkerMetal());
  base.position.y = -0.04;
  s.spin.add(base);
  const DARK = new THREE.Color(0x34342F), ACC = new THREE.Color(ACCENT), EDGE = new THREE.Color(0xF3C2B0);
  const h = new Float32Array(N).fill(0.12), target = new Float32Array(N).fill(0.12);
  const col = Array.from({ length: N }, () => DARK.clone()), colT = Array.from({ length: N }, () => DARK.clone());
  const dm = new THREE.Object3D();

  // light up one block: start address (0-255) and how many addresses it has
  function show(start, size) {
    for (let i = 0; i < N; i++) {
      const inside = i >= start && i < start + size;
      const edge = inside && size > 2 && (i === start || i === start + size - 1);
      target[i] = edge ? 1.5 : inside ? 0.9 : 0.12;
      colT[i].copy(edge ? EDGE : inside ? ACC : DARK);
    }
  }
  // until someone uses the calculator, show a few example networks
  const demo = [[64, 64], [128, 32], [0, 128], [192, 16], [96, 32]];
  let demoIndex = 0, userSet = false;
  show(...demo[0]);
  const timer = setInterval(() => { if (userSet || s.still) return; demoIndex = (demoIndex + 1) % demo.length; show(...demo[demoIndex]); }, 2600);
  addEventListener('subnet:show', (e) => {
    const { network, prefix } = e.detail;
    if (!userSet && e.detail.fromDemo) return;
    userSet = true;
    clearInterval(timer);
    // the grid shows the last part of the address, so prefixes under /24 fill the whole grid
    if (prefix < 24) show(0, 256);
    else show(network & 255, 2 ** (32 - prefix));
  });

  s.tick.push((t, dt) => {
    const k = s.still ? 1 : Math.min(1, dt * 5);
    for (let i = 0; i < N; i++) {
      h[i] += (target[i] - h[i]) * k;
      col[i].lerp(colT[i], k);
      const r = Math.floor(i / 16), c = i % 16;
      const wave = s.still ? 0 : Math.sin(t * 2 + i * 0.15) * 0.04 * (target[i] > 0.2 ? 1 : 0);
      const hh = h[i] + wave;
      dm.position.set((c - 7.5) * GAP, hh / 2, (r - 7.5) * GAP);
      dm.scale.set(1, hh, 1);
      dm.updateMatrix();
      mesh.setMatrixAt(i, dm.matrix);
      mesh.setColorAt(i, col[i]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  });
  s.start();
}

export const objects = { tower, phone, subnet, candles, card, ball };
