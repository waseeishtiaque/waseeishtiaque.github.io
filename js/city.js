// The night city: buildings with lit windows, street lamps, stars and a dusk sky.
// Everything here is made in code, there are no 3D model files to download.
import * as THREE from './vendor/three.module.min.js';
import { SPOTS, TOWER } from './shapes.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Dusk sky: a vertical colour gradient
function skyTexture() {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#070B17');
  grad.addColorStop(0.45, '#121A33');
  grad.addColorStop(0.78, '#23305A');
  grad.addColorStop(1, '#3B3F66');
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// A soft round glow, used for street lamps
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,214,150,1)');
  grad.addColorStop(0.25, 'rgba(242,165,65,0.55)');
  grad.addColorStop(1, 'rgba(242,165,65,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Building material: dark concrete, with windows drawn by the graphics card.
// About a third of the windows are lit, mostly warm, a few cool.
function buildingMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#2A3352', roughness: 0.85, metalness: 0.05 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWorld; varying vec3 vNorm;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp = vec4(transformed, 1.0);
        mat3 nm = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp;
          nm = nm * mat3(instanceMatrix);
        #endif
        vWorld = (modelMatrix * wp).xyz;
        vNorm = normalize(nm * normal);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWorld; varying vec3 vNorm;
        float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          float wall = 1.0 - step(0.5, abs(vNorm.y));
          vec2 uv = abs(vNorm.x) > 0.5 ? vec2(vWorld.z, vWorld.y) : vec2(vWorld.x, vWorld.y);
          vec2 grid = uv * vec2(4.2, 3.4);
          vec2 cell = floor(grid);
          vec2 f = fract(grid);
          float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.28, f.y) * step(f.y, 0.72);
          float side = sign(vNorm.x + vNorm.z * 2.0);
          float lit = step(0.8, hash21(cell + side * 17.0));
          vec3 warm = vec3(1.0, 0.68, 0.32);
          vec3 cool = vec3(0.62, 0.76, 1.0);
          vec3 col = mix(warm, cool, step(0.88, hash21(cell + 3.1)));
          float above = step(0.35, vWorld.y);
          totalEmissiveRadiance += col * win * lit * wall * above * (0.75 + 0.5 * hash21(cell + 9.0));
          diffuseColor.rgb *= 1.0 - win * wall * 0.45;
        }`);
  };
  return m;
}

export function buildCity(scene) {
  const rand = seeded(21);
  scene.background = skyTexture();
  scene.fog = new THREE.Fog('#1B2342', 26, 120);

  // Ground and the main avenue
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: '#0F1528', roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const avenue = new THREE.Mesh(new THREE.PlaneGeometry(160, 9),
    new THREE.MeshStandardMaterial({ color: '#17203A', roughness: 0.7, metalness: 0.1 }));
  avenue.rotation.x = -Math.PI / 2;
  avenue.position.set(25, 0.01, 0);
  avenue.receiveShadow = true;
  scene.add(avenue);

  // Buildings: one object holding hundreds of boxes
  const spots = [...SPOTS, TOWER];
  const boxes = [];
  const clear = (x, z) => spots.some(([sx, , sz]) => Math.abs(x - sx) < 4.4 && z > sz - 8.5 && z < sz + 7);
  for (let x = -40; x <= 84; x += 2.5) {
    for (let z = -7; z >= -46; z -= 2.7) addBox(x, z, 1 + (-z - 7) / 22);
    for (let z = 19; z <= 40; z += 2.7) addBox(x, z, 0.5);
  }
  function addBox(x, z, tall) {
    if (rand() < 0.28) return; // small gaps, like streets and parks
    const px = x + (rand() - 0.5) * 0.6, pz = z + (rand() - 0.5) * 0.5;
    if (clear(px, pz)) return;
    const h = (0.8 + Math.pow(rand(), 2.2) * 8) * tall;
    boxes.push([px, pz, 1.2 + rand() * 0.9, h, 1.2 + rand() * 0.9]);
  }
  const mat = buildingMaterial();
  const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, boxes.length + 1);
  const m4 = new THREE.Matrix4();
  boxes.forEach(([x, z, w, h, d], i) => {
    m4.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d));
    city.setMatrixAt(i, m4);
  });
  // the tall tower the ring floats around
  m4.compose(new THREE.Vector3(TOWER[0], 5.5, TOWER[2]), new THREE.Quaternion(), new THREE.Vector3(2, 11, 2));
  city.setMatrixAt(boxes.length, m4);
  city.castShadow = true;
  city.receiveShadow = true;
  scene.add(city);

  // Street lamps along both sides of the avenue
  const lampPos = [];
  for (let x = -30; x <= 80; x += 3.4) lampPos.push(x, 1.6, 4.6, x + 1.7, 1.6, -4.6);
  const lampGeo = new THREE.BufferGeometry();
  lampGeo.setAttribute('position', new THREE.Float32BufferAttribute(lampPos, 3));
  scene.add(new THREE.Points(lampGeo, new THREE.PointsMaterial({
    map: glowTexture(), size: 1.6, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, color: '#ffffff',
  })));
  // lamp posts
  const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 1.6, 0.06),
    new THREE.MeshStandardMaterial({ color: '#39425F' }), lampPos.length / 3);
  for (let i = 0; i < lampPos.length / 3; i++) {
    m4.makeTranslation(lampPos[i * 3], 0.8, lampPos[i * 3 + 2]);
    posts.setMatrixAt(i, m4);
  }
  scene.add(posts);

  // Stars
  const starPos = [];
  for (let i = 0; i < 900; i++) {
    const a = rand() * Math.PI * 2, up = 0.12 + rand() * 0.88, rr = 160;
    starPos.push(25 + Math.cos(a) * rr * Math.sqrt(1 - up * up), up * rr, Math.sin(a) * rr * Math.sqrt(1 - up * up));
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: '#DCE3FF', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.8, fog: false,
  })));
}
