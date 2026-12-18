// Where every cube goes, for each shape on the page.
// The world is a night city: the ground is at height 0 (y = 0).
// Each shape gives every cube a position (x, y, z) and a size.
// A shape can also spin around a centre (the globe and the ring do).

export const N = 2500;      // cubes in total
export const PER = 500;     // cubes per project sculpture (5 x 500 = 2500)

// Where things stand in the world
export const GLOBE = [-1.5, 8.4, -10];              // the cube moon over the city
export const SPOTS = [[0, 0, 0], [9, 0, -3], [18, 0, 0], [27, 0, -3], [36, 0, 0]]; // project sculptures
export const TOWER = [48, 0, -2];                   // a tall tower near the end of the avenue
export const RING = [48, 5.5, -2];                  // the ring floats around the tower
export const MOON2 = [48, 12.6, -2];                // the moon again, above the tower, for contact
const EARTH_TILT = (23.4 * Math.PI) / 180;
export const EARTH_AXIS = [Math.sin(EARTH_TILT), Math.cos(EARTH_TILT), 0];

// Same random numbers every time, so the shapes never change between visits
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

const r = seeded(7);
// four random numbers per cube: used for the flight path and the order cubes move in
export const cubeRand = new Float32Array(N * 4).map(() => r());

function blank(center, spin = [0, 1, 0, 0], face = 0) {
  return { pos: new Float32Array(N * 4), center, spin, face };
}
function put(s, i, x, y, z, size) {
  s.pos[i * 4] = x; s.pos[i * 4 + 1] = y; s.pos[i * 4 + 2] = z; s.pos[i * 4 + 3] = size;
}

// ---------- The moon: cubes on the surface of a ball, facing outwards ----------
export function globe(c, radius, cubeSize = 0.13, speed = 0.22) {
  const s = blank(c, [...EARTH_AXIS, speed], 1);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const rand = seeded(3);
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const rr = Math.sqrt(1 - y * y);
    const a = i * golden;
    const lift = radius + rand() * 0.07; // a little bumpy, like land
    put(s, i, c[0] + Math.cos(a) * rr * lift, c[1] + y * lift, c[2] + Math.sin(a) * rr * lift, cubeSize);
  }
  return s;
}

// ---------- Project sculptures ----------
// Each maker returns points around (0, 0, 0) with the bottom at y = 0.
const G = 0.16; // gap between cube centres

function waveShape() {
  // Thesis: two time series rising together (mobile money and remittance)
  const pts = [];
  const cols = 55;
  for (const [base, phase, depth] of [[1.25, 0, -0.35], [0.45, 0.8, 0.35]]) {
    for (let i = 0; i < cols; i++) {
      const x = -1.9 + (3.8 * i) / (cols - 1);
      const y = base + 0.34 * (x + 1.9) + 0.22 * Math.sin(2.4 * x - phase);
      for (let d = 0; d < 4; d++) pts.push([x, y, depth + (d - 1.5) * G * 0.8]);
    }
  }
  // small posts holding the lines up, so they stand on the ground
  for (let i = 0; i < cols; i += 9) {
    const x = -1.9 + (3.8 * i) / (cols - 1);
    for (let h = 0.08; h < 0.4 + 0.34 * (x + 1.9); h += G) pts.push([x, h, 0]);
  }
  return pts;
}

function barsShape() {
  // Payments: monthly volume bars getting taller
  const pts = [];
  const heights = [2, 3, 5, 4, 6, 8, 7, 9, 11];
  heights.forEach((h, b) => {
    const x0 = -1.9 + b * 0.47;
    for (let level = 0; level < h; level++)
      for (let w = 0; w < 3; w++)
        for (let d = 0; d < 3; d++)
          pts.push([x0 + w * G * 0.85, 0.07 + level * G, (d - 1) * G * 0.85]);
  });
  return pts;
}

function lineShape() {
  // Stocks: three price lines at different depths, each a thick tube
  const pts = [];
  const rand = seeded(42);
  for (let k = 0; k < 3; k++) {
    let y = 0.9 + k * 0.35;
    for (let i = 0; i < 80; i++) {
      y += (rand() - 0.46) * 0.17;
      y = Math.max(0.4, Math.min(2.4, y));
      const x = -1.9 + (3.8 * i) / 79;
      pts.push([x, y, (k - 1) * 0.6], [x, y + G * 0.8, (k - 1) * 0.6]);
    }
  }
  return pts;
}

function tableShape() {
  // Bank SQL: a grid of results; each cell is a column as tall as its value
  const pts = [];
  const rand = seeded(9);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 10; col++) {
      const h = 1 + Math.floor(rand() * rand() * 7);
      for (let level = 0; level < h; level++)
        pts.push([-1.8 + col * 0.4, 0.07 + level * G, -1.3 + row * 0.37]);
    }
  }
  return pts;
}

function scatterShape() {
  // Football: price against prediction; the few far below the trend are "undervalued"
  const pts = [];
  const rand = seeded(5);
  for (let i = 0; i < 420; i++) {
    const x = -1.9 + rand() * 3.8;
    let y = 1.3 + 0.42 * x + (rand() + rand() - 1) * 0.35;
    if (i % 35 === 0) y -= 0.85;
    pts.push([x, Math.max(0.1, y), (rand() - 0.5) * 1.6]);
  }
  return pts;
}

const makers = { wave: waveShape, bars: barsShape, line: lineShape, table: tableShape, scatter: scatterShape };

// All five sculptures at their spots. Spare cubes shrink to nothing.
export function sculptures(kinds) {
  const s = blank([0, 0, 0]);
  kinds.forEach((kind, k) => {
    const pts = (makers[kind] || scatterShape)();
    const [sx, sy, sz] = SPOTS[k];
    for (let j = 0; j < PER; j++) {
      const p = pts[j];
      if (p) put(s, k * PER + j, sx + p[0], sy + p[1], sz + p[2], 0.13);
      else put(s, k * PER + j, sx, sy + 0.8, sz, 0);
    }
  });
  return s;
}

// ---------- The ring: a tilted band of cubes, like a planet's ring ----------
export function ring(c, radius = 2.9) {
  const tilt = 0.45;
  const axis = [Math.sin(tilt), Math.cos(tilt), 0];
  const s = blank(c, [...axis, 0.12], 1);
  const rand = seeded(11);
  for (let i = 0; i < N; i++) {
    const lane = Math.floor(rand() * 6);
    const rr = radius + lane * 0.16 + rand() * 0.05;
    const a = (i / N) * Math.PI * 2 * 7 + lane; // spread around, several times
    // a flat ring in the x-z plane, then tilted
    let x = Math.cos(a) * rr, y = (rand() - 0.5) * 0.1, z = Math.sin(a) * rr;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    [x, y] = [x * ct + y * st, -x * st + y * ct];
    put(s, i, c[0] + x, c[1] + y, c[2] + z, 0.085 + rand() * 0.04);
  }
  return s;
}
