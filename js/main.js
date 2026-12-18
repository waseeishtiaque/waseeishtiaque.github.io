import * as THREE from './vendor/three.module.min.js';
import Lenis from './vendor/lenis.mjs';
import { projects } from './content.js';
import { buildPage } from './page.js';
import { N, GLOBE, SPOTS, RING, MOON2, cubeRand, globe, sculptures, ring } from './shapes.js';
import { buildCity } from './city.js';

// ---------- 1. Page text ----------
const page = document.getElementById('page');
buildPage(page);
const sections = [...page.querySelectorAll('[data-key]')];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isPhone = () => innerWidth <= 760 || innerWidth / innerHeight < 1;

// ---------- 2. Smooth scrolling (Lenis) ----------
const lenis = reduceMotion ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
const scrollPos = () => (lenis ? lenis.animatedScroll : scrollY);

// ---------- 3. 3D scene ----------
const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  document.body.classList.add('no-webgl'); // no 3D here: the page still reads as a normal page
}
if (renderer) start();
else if (lenis) requestAnimationFrame(function loop(t) { lenis.raf(t); requestAnimationFrame(loop); });

function start() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const AMBER = new THREE.Color('#F2A541');

  const scene = new THREE.Scene();
  buildCity(scene); // sky, fog, ground, buildings, lamps, stars
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);

  // Night light: a cool moonlight that casts shadows, plus a soft blue fill
  scene.add(new THREE.HemisphereLight('#6E7FB8', '#0A0F1E', 0.7));
  const sun = new THREE.DirectionalLight('#B9C6FF', 1.25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  // a warm light that travels with the cubes, so they light up the street around them
  const glow = new THREE.PointLight('#F2A541', 6, 14, 1.6);
  scene.add(glow);

  // ---------- 4. The cubes, moved by the graphics card ----------
  // Each cube knows where it is in the "from" shape and the "to" shape.
  // The graphics card mixes the two by uMix (0 to 1), so the computer's main processor does almost nothing per frame.
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const aFrom = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  const aTo = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
  aFrom.setUsage(THREE.DynamicDrawUsage);
  aTo.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aFrom', aFrom);
  geo.setAttribute('aTo', aTo);
  geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(cubeRand, 4));

  const U = {
    uMix: { value: 0 }, uTime: { value: 0 },
    uFromC: { value: new THREE.Vector3() }, uToC: { value: new THREE.Vector3() },
    uFromSpin: { value: new THREE.Vector4(0, 1, 0, 0) }, uToSpin: { value: new THREE.Vector4(0, 1, 0, 0) },
    uFromFace: { value: 0 }, uToFace: { value: 0 },
    uMouse: { value: new THREE.Vector3(999, 999, 999) }, uPush: { value: 0 },
  };

  const HEAD = /* glsl */ `
    attribute vec4 aFrom; attribute vec4 aTo; attribute vec4 aRand;
    uniform float uMix, uTime, uFromFace, uToFace, uPush;
    uniform vec3 uFromC, uToC, uMouse;
    uniform vec4 uFromSpin, uToSpin;
    vec3 spinAround(vec3 v, vec3 k, float a) {
      float c = cos(a), s = sin(a);
      return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
    }
    mat3 facing(vec3 n) {
      n = normalize(n);
      vec3 up = abs(n.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 t = normalize(cross(up, n));
      return mat3(t, cross(n, t), n);
    }
    vec3 morph(vec3 p, vec3 nIn, out vec3 nOut) {
      // cubes don't all leave at once
      float t = clamp((uMix - aRand.w * 0.35) / 0.65, 0.0, 1.0);
      t = t * t * (3.0 - 2.0 * t);
      vec3 of = spinAround(aFrom.xyz - uFromC, uFromSpin.xyz, uTime * uFromSpin.w);
      vec3 ot = spinAround(aTo.xyz - uToC, uToSpin.xyz, uTime * uToSpin.w);
      mat3 Rf = uFromFace > 0.5 ? facing(of + 1e-4) : mat3(1.0);
      mat3 Rt = uToFace > 0.5 ? facing(ot + 1e-4) : mat3(1.0);
      vec3 base = uFromC + of;
      // the cursor pushes globe cubes outwards on the first screen
      float push = uPush * pow(max(0.0, 1.0 - distance(base, uMouse) / 1.2), 2.0);
      vec3 pf = base + normalize(of + 1e-4) * push * 0.9 + Rf * (p * aFrom.w);
      vec3 pt = uToC + ot + Rt * (p * aTo.w);
      vec3 pos = mix(pf, pt, t);
      // while flying, each cube takes its own curved path
      float arc = sin(t * 3.14159);
      pos += vec3((aRand.x - 0.5) * 2.4, 0.8 + aRand.z * 2.2, (aRand.y - 0.5) * 2.4) * arc;
      nOut = normalize(mix(Rf * nIn, Rt * nIn, t));
      return pos;
    }
  `;

  const material = new THREE.MeshStandardMaterial({ color: AMBER, emissive: AMBER, emissiveIntensity: 0.32, roughness: 0.4, metalness: 0.1 });
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal; vec3 mPos = morph(position, normal, objectNormal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = mPos;');
  };
  // the shadow needs the same movement, or shadows would stay behind
  const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depthMaterial.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <begin_vertex>', 'vec3 nUnused; vec3 transformed = morph(position, vec3(0.0, 0.0, 1.0), nUnused);');
  };

  const cubes = new THREE.InstancedMesh(geo, material, N);
  cubes.customDepthMaterial = depthMaterial;
  cubes.castShadow = true;
  cubes.frustumCulled = false;
  const identity = new THREE.Matrix4();
  for (let i = 0; i < N; i++) cubes.setMatrixAt(i, identity);
  scene.add(cubes);

  // ---------- 5. Shapes and camera spots, one per section ----------
  const kinds = projects.map((p) => p.sculpture);
  let keys = [];
  let camPath, lookPath;
  const V = (a, b = [0, 0, 0]) => new THREE.Vector3(a[0] + b[0], a[1] + b[1], a[2] + b[2]);

  function buildKeys() {
    const phone = isPhone();
    const moon = globe(GLOBE, phone ? 2.0 : 2.4, 0.13, 0.16);
    const sculpt = sculptures(kinds);
    const planetRing = ring(RING);
    const moon2 = globe(MOON2, 1.8, 0.12, 0.16);
    const K = (shape, cam, look) => ({ shape, cam, look });

    keys = [];
    // first screen: standing on the avenue, the cube moon above the skyline
    keys.push(phone ? K(moon, V([-3.5, 2.4, 20]), V([-2, 7.4, -6]))
                    : K(moon, V([-11, 2.2, 15]), V([-8.2, 6.2, -6])));
    // about: the camera rises and turns towards the moon
    keys.push(phone ? K(moon, V([-1, 6, 15]), V([-1.5, 5.4, -10]))
                    : K(moon, V([-12, 6.5, 7]), V([-4.5, 7.6, -10])));
    // one stop per project, along the avenue
    SPOTS.forEach((s) => {
      keys.push(phone ? K(sculpt, V(s, [0.8, 3.6, 10.5]), V(s, [0, -1.0, 0]))
                      : K(sculpt, V(s, [1.6, 2.6, 8.6]), V(s, [2.25, 1.25, 0])));
    });
    // smaller things: fly up over the city and look down
    keys.push(phone ? K(sculpt, V([20, 30, 30]), V([20, -6, -6]))
                    : K(sculpt, V([10, 18, 24]), V([22, 0, -6])));
    // experience, study, skills: the camera circles the tower and its ring
    if (phone) {
      keys.push(K(planetRing, V(RING, [1.5, 1.5, 15]), V(RING, [0, -2.8, 0])));
      keys.push(K(planetRing, V(RING, [-8, 3.5, 12]), V(RING, [0, -2.8, 0])));
      keys.push(K(planetRing, V(RING, [8, 5, 12]), V(RING, [0, -2.8, 0])));
    } else {
      keys.push(K(planetRing, V(RING, [5.5, 0.4, 11]), V(RING, [3.3, 0, 0])));
      keys.push(K(planetRing, V(RING, [-9.5, 3.4, 8]), V(RING, [-3.3, 0.2, 0])));
      keys.push(K(planetRing, V(RING, [10, 6.5, 7]), V(RING, [3.3, 0.6, 0])));
    }
    // contact: the cubes become a moon again, above the tower
    keys.push(phone ? K(moon2, V(RING, [0, -1.5, 19]), V(RING, [0, 2.4, 0]))
                    : K(moon2, V(RING, [0, -1.8, 17]), V(RING, [0, 2.6, 0])));

    // smooth curved paths through all the camera spots, like a film camera on a track
    camPath = new THREE.CatmullRomCurve3(keys.map((k) => k.cam), false, 'centripetal');
    lookPath = new THREE.CatmullRomCurve3(keys.map((k) => k.look), false, 'centripetal');
    loaded = -1; // reload the shapes
  }

  // Put the "from" and "to" shapes for one step into the graphics card
  let loaded = -1;
  function setStep(i) {
    if (i === loaded) return;
    loaded = i;
    const A = keys[i].shape, B = keys[Math.min(keys.length - 1, i + 1)].shape;
    aFrom.array.set(A.pos); aTo.array.set(B.pos);
    aFrom.needsUpdate = true; aTo.needsUpdate = true;
    U.uFromC.value.fromArray(A.center); U.uToC.value.fromArray(B.center);
    U.uFromSpin.value.fromArray(A.spin); U.uToSpin.value.fromArray(B.spin);
    U.uFromFace.value = A.face; U.uToFace.value = B.face;
  }

  // ---------- 6. Scroll position to section ----------
  let anchors = [];
  function measure() {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    anchors = sections.map((s, i) => (i === 0 ? 0
      : Math.max(0, Math.min(maxScroll, s.offsetTop + s.offsetHeight / 2 - innerHeight / 2))));
  }
  function scrollToValue(y) {
    for (let i = 0; i < anchors.length - 1; i++) {
      if (y <= anchors[i + 1]) {
        const span = anchors[i + 1] - anchors[i];
        return i + (span > 0 ? Math.max(0, (y - anchors[i]) / span) : 1);
      }
    }
    return anchors.length - 1;
  }

  // ---------- 7. Mouse ----------
  const mouse = { x: 0, y: 0, active: false, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / innerHeight) * 2 + 1;
    mouse.active = e.pointerType === 'mouse';
  });
  document.addEventListener('pointerleave', () => { mouse.active = false; });
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane();
  const hit = new THREE.Vector3();
  const globeCentre = V(GLOBE);

  // ---------- 8. Menu: jump to a section, and show where you are ----------
  const navEl = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  const menuLinks = [...document.querySelectorAll('.nav-links a')];
  const jumpTo = (id) => {
    const target = id === 'top' ? 0 : document.getElementById(id);
    if (target === null) return;
    if (lenis) lenis.scrollTo(target, { duration: 2.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else (id === 'top' ? scrollTo(0, 0) : target.scrollIntoView());
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-jump]');
    if (!a) return;
    e.preventDefault();
    jumpTo(a.dataset.jump);
    navEl.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    history.replaceState(null, '', a.dataset.jump === 'top' ? location.pathname : `#${a.dataset.jump}`);
  });
  toggle.addEventListener('click', () => {
    const open = navEl.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  // which menu item matches each section
  const owner = sections.map((sec) => {
    let current = null;
    for (const m of menuLinks) {
      const t = document.getElementById(m.dataset.jump);
      if (t && t.offsetTop <= sec.offsetTop) current = m;
    }
    return current;
  });
  let activeLink;
  function updateMenu() {
    const link = owner[Math.min(owner.length - 1, Math.round(value))] || null;
    if (link === activeLink) return;
    activeLink?.classList.remove('active');
    link?.classList.add('active');
    activeLink = link;
  }

  // ---------- 9. Every frame ----------
  const smooth = (t) => t * t * (3 - 2 * t);
  const camPos = new THREE.Vector3(), lookPos = new THREE.Vector3(), tmp = new THREE.Vector3();
  let value = 0, push = 0, last = performance.now();

  function frame(now) {
    if (lenis) lenis.raf(now);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    U.uTime.value = reduceMotion ? 0 : now / 1000;

    const target = scrollToValue(scrollPos());
    value += (target - value) * Math.min(1, dt * 9);
    const n = keys.length;
    const i0 = Math.min(n - 1, Math.floor(value));
    const f = Math.min(1, Math.max(0, value - i0));
    setStep(Math.min(i0, n - 2));
    U.uMix.value = i0 >= n - 1 ? 1 : f;

    // camera rests at each section and glides between them
    const u = Math.min(1, (Math.min(i0, n - 1) + (i0 >= n - 1 ? 0 : smooth(f))) / (n - 1));
    camPath.getPoint(u, camPos);
    lookPath.getPoint(u, lookPos);
    mouse.sx += ((mouse.active ? mouse.x : 0) - mouse.sx) * Math.min(1, dt * 2.5);
    mouse.sy += ((mouse.active ? mouse.y : 0) - mouse.sy) * Math.min(1, dt * 2.5);
    if (!reduceMotion) {
      // a gentle drift with the mouse, so the scene feels deep
      tmp.subVectors(lookPos, camPos).normalize();
      const side = new THREE.Vector3().crossVectors(tmp, camera.up).normalize();
      camPos.addScaledVector(side, mouse.sx * 0.45).y += mouse.sy * 0.3;
    }
    camera.position.copy(camPos);
    camera.lookAt(lookPos);
    camera.updateMatrixWorld();

    // the sun keeps the shadow sharp wherever the camera looks
    sun.target.position.copy(lookPos);
    sun.position.copy(lookPos).add(tmp.set(-7, 15, 8));
    glow.position.copy(lookPos).add(tmp.set(0, 1.5, 2.5));

    updateMenu();

    // cursor push, first screen only
    const wantPush = !reduceMotion && mouse.active && value < 0.6 ? 1 : 0;
    push += (wantPush - push) * Math.min(1, dt * 4);
    U.uPush.value = push * Math.max(0, 1 - value * 1.6);
    if (U.uPush.value > 0.001) {
      ray.setFromCamera({ x: mouse.x, y: mouse.y }, camera);
      plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp).negate(), globeCentre);
      if (ray.ray.intersectPlane(plane, hit)) U.uMouse.value.copy(hit);
    }

    renderer.render(scene, camera);
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    buildKeys();
    measure();
  }
  addEventListener('resize', resize);
  document.fonts?.ready.then(measure);
  addEventListener('load', measure);
  resize();
  value = scrollToValue(scrollPos());
  if (location.hash) setTimeout(() => jumpTo(location.hash.slice(1)), 300);

  renderer.setAnimationLoop(frame);
  // Used only by my automatic tests: jump straight to the current scroll position.
  window.__site = { jump() { if (lenis) lenis.scrollTo(scrollY, { immediate: true }); value = scrollToValue(scrollY); } };
}
