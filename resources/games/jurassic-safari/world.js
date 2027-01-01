// The sea and its islands, one for each age of the dinosaurs. Shaped by rules when the game starts, so there is nothing to download.
// x runs east, z runs south, metres. The sea is at y = 0. No drawing here, so the tests can run it.
import { clamp, mix, smooth, random, noise, fbm, ridged } from '../parklands/world.js';
export { clamp, mix, smooth, random, noise, fbm, ridged };
export const CELL = 8, NX = 1408, NZ = 1408, X0 = -5632, Z0 = -5632, SX = NX * CELL, SZ = NZ * CELL, EDGE = 6000;
const K = 1.4, grow = p => ({ ...p, x: p.x * K, z: p.z * K, r: p.r * K, line: p.line * 1.15, river: p.river?.map(q => q.map(v => v * K)) }); // the islands are drawn small below and made this much larger

// trees: [kind, share]; dense: how much of the land they cover; fern: how green the undergrowth is. There was no grass yet.
export const ISLANDS = [
  { id: 'triassic', name: 'Late Triassic', when: '237 to 201 million years ago', note: 'Red deserts, and some of the earliest dinosaurs', x: -2250, z: 1850, r: 1050, ground: '#b9794c', cliff: '#b0522f', strata: .9, water: '#3a8a86', trees: [['conifer', .3], ['cycad', .45], ['horsetail', .25]], dense: .32, line: 150,
    river: [[-2250, 1700, 14], [-2050, 1950, 20], [-1950, 2300, 26], [-2050, 2700, 34], [-2000, 3200, 60]] },
  { id: 'early-jurassic', name: 'Early Jurassic', when: '201 to 174 million years ago', note: 'Torn land, black lava cliffs and long lakes', x: -2450, z: -1350, r: 1050, ground: '#58703a', cliff: '#56504a', strata: .35, water: '#2a7480', trees: [['conifer', .45], ['ginkgo', .3], ['treefern', .25]], dense: .6, line: 230,
    river: [[-2650, -1750, 50], [-2560, -1500, 60], [-2480, -1250, 55], [-2400, -1000, 40], [-2350, -700, 26], [-2300, -200, 60]] },
  { id: 'late-jurassic', name: 'Late Jurassic', when: '164 to 145 million years ago', note: 'Fern plains, the land of the giants', x: 100, z: -2550, r: 1200, ground: '#7f8a42', cliff: '#a98a68', strata: .5, water: '#3b8570', trees: [['araucaria', .6], ['cycad', .25], ['treefern', .15]], dense: .3, line: 190,
    river: [[-250, -2950, 16], [-100, -2700, 24], [150, -2500, 30], [200, -2200, 34], [420, -1900, 40], [520, -1300, 80]] },
  { id: 'early-cretaceous', name: 'Early Cretaceous', when: '145 to 100 million years ago', note: 'Green towers of rock, and the first flowers', x: 2600, z: -750, r: 1100, ground: '#47702f', cliff: '#8b8a7a', strata: .15, water: '#1f8f8a', trees: [['treefern', .35], ['magnolia', .3], ['conifer', .35]], dense: .75, line: 300,
    river: [[2850, -1100, 16], [2700, -850, 24], [2500, -600, 28], [2450, -300, 34], [2200, 50, 44], [1900, 400, 90]] },
  { id: 'late-cretaceous', name: 'Late Cretaceous', when: '100 to 66 million years ago', note: 'Warm swamps, and the last great hunters', x: 1500, z: 2250, r: 1250, ground: '#5a7436', cliff: '#7d7163', strata: .25, water: '#4a7a58', trees: [['redwood', .25], ['palm', .35], ['magnolia', .4]], dense: .6, line: 260,
    river: [[1900, 2500, 18], [1650, 2350, 26], [1400, 2400, 30], [1150, 2200, 34], [850, 2150, 44], [300, 2000, 90]] },
].map(grow);
// The fire mountain in the middle: nothing lives there
export const VOLCANO = grow({ id: 'volcano', name: 'The volcano', when: 'Still awake', note: 'Nothing lives here', x: -150, z: 50, r: 520, ground: '#3d3835', cliff: '#2b2726', strata: .1, water: '#2a6d78', trees: [], dense: 0, line: 0 });
export const LANDS = [...ISLANDS, VOLCANO];

const ragged = (p, x, z) => 1 - Math.hypot(x - p.x, z - p.z) / p.r + fbm(x / 620 / K + p.x / K, z / 620 / K, 4) * .34; // 1 in the middle, 0 at the shore
// How the land rises inside each island: m is 0 at the shore, about 1 in the middle
const RELIEF = {
  triassic(x, z, m) { // flat-topped red mesas above dunes
    const n = fbm(x / 430, z / 430, 4) + .1, rough = fbm(x / 60, z / 60, 3) * 5, inner = smooth(.1, .3, m);
    return inner * (smooth(.06, .13, n) * 62 + smooth(.24, .3, n) * 54 + smooth(.42, .47, n) * 46 + Math.abs(rough)) + 5 * Math.abs(noise(x / 70 + z / 240, z / 90)) * smooth(.04, .12, m);
  },
  'early-jurassic'(x, z, m) { // long ridges, steep on one side, with a lake between
    const u = (x * .95 + z * .3) / 560 + fbm(x / 700, z / 700, 2) * .5, f = u - Math.floor(u), ridge = smooth(0, .68, f) * smooth(1, .9, f);
    return smooth(.1, .35, m) * (ridge * (120 + 90 * noise(x / 500, z / 500)) + ridged(x / 260, z / 260, 4) * 34);
  },
  'late-jurassic'(x, z, m) { // wide plains, mountains along the north
    const far = smooth(-2650, -3150, z + 160 * noise(x / 400, 3));
    return smooth(.08, .3, m) * (10 + 16 * fbm(x / 300, z / 300, 3) + far * (ridged(x / 520, z / 520, 5) * 330 + 20));
  },
  'early-cretaceous'(x, z, m) { // steep rock towers standing in flat green valleys
    const v = noise(x / 175, z / 175) * .7 + noise(x / 90 + 40, z / 90) * .3, far = smooth(2500, 3000, x + 200 * noise(z / 300, 7));
    return smooth(.1, .25, m) * (6 + smooth(.16, .42, v) * (95 + 85 * noise(x / 400 + 9, z / 400)) + far * ridged(x / 480, z / 480, 4) * 200);
  },
  'late-cretaceous'(x, z, m) { // low wet ground with ponds, high mountains in the east
    const far = smooth(1750, 2300, x + 180 * noise(z / 330, 5)), creek = smooth(.3, .48, noise(x / 190 + 5, z / 190)) * (1 - far) * smooth(.08, .2, m);
    return smooth(.08, .3, m) * (7 + 9 * fbm(x / 260, z / 260, 3) + far * ridged(x / 560, z / 560, 5) * 400) - creek * 15;
  },
  volcano(x, z, m) { const d = Math.hypot(x + 150, z - 50), cone = 430 * Math.pow(clamp(1 - d / 560), 1.55); return cone * (1 + .1 * ridged(x / 90, z / 90, 3)) * smooth(0, .1, m) - smooth(78, 20, d) * 105; },
};
const toLine = (pts, x, z) => { let best = 1e9, w = 0; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c] = pts[i], [d, e, f] = pts[i + 1], X = d - a, Z = e - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z)), q = Math.hypot(x - a - X * t, z - b - Z * t); if (q - mix(c, f, t) < best - w) { best = q; w = mix(c, f, t); } } return [best, w]; };

function shape(x, z) {
  let top = -34;
  for (const p of LANDS) {
    if (Math.abs(x - p.x) > p.r * 1.75 || Math.abs(z - p.z) > p.r * 1.75) continue; const m = ragged(p, x, z); if (m < -.45) continue;
    let h = m < 0 ? Math.max(-34, m * 95 * K) : Math.min(m * 60 * K, 5) + RELIEF[p.id](x / K, z / K, m) * 1.15;
    if (p.river) { const wig = fbm(x / 180, z / 180, 2) * 70, [d, w] = toLine(p.river, x + wig, z - wig), bed = -5.5; if (h > bed) h = mix(bed, h, smooth(w * .7, w + 26 + Math.max(0, h) * .9, d)); }
    if (h > top) top = h;
  }
  return top;
}

export class World {
  constructor() {
    const h = this.h = new Float32Array(NX * NZ); for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) h[k] = shape(X0 + i * CELL, Z0 + j * CELL);
    this.limit = [EDGE, EDGE]; this.roads = []; this.dead = new Set(); this.things = new Map(); this.fixed = new Map(); this.movers = []; this.stops = ISLANDS.map(p => this.pad(p));
  }
  // Height of the land; below 0 is under water. Each 8 m square is two flat triangles, exactly as land.js draws it.
  height(x, z) {
    const u = clamp((x - X0) / CELL, 0, NX - 1.001), v = clamp((z - Z0) / CELL, 0, NZ - 1.001), i = u | 0, j = v | 0, k = j * NX + i, h = this.h, fx = u - i, fz = v - j;
    const b = h[k + 1], c = h[k + NX]; if (fx + fz <= 1) return h[k] + (b - h[k]) * fx + (c - h[k]) * fz; const d = h[k + NX + 1]; return d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
  }
  slope(x, z, e = 8) { return [(this.height(x + e, z) - this.height(x - e, z)) / (2 * e), (this.height(x, z + e) - this.height(x, z - e)) / (2 * e)]; }
  road() { return null; } // nobody has paved anything yet; the Parklands rules ask
  solid(x, z, R, lo, hi) { for (let a = Math.floor((x - R) / 256); a <= Math.floor((x + R) / 256); a++) for (let b = Math.floor((z - R) / 256); b <= Math.floor((z + R) / 256); b++) { const k = a + ',' + b; if (!this.fixed.has(k)) this.fixed.set(k, []); this.fixed.get(k).push([x, z, R, lo, hi]); } }
  // The helipad: on the shore that faces the middle of the map, on gentle ground close to deep water, then levelled
  pad(p) {
    const home = Math.atan2(-p.x, -p.z); let best = 1e9, spot = null;
    for (let a = -1.1; a <= 1.1; a += .05) { const dir = home + a, fx = Math.sin(dir), fz = Math.cos(dir); let wet = 0;
      for (let l = p.r * 1.7; l > 150; l -= 8) { const x = p.x + fx * l, z = p.z + fz * l, y = this.height(x, z); if (y < -3.5) { wet = l; continue; } if (!wet || y < 3 || wet - l < 62) continue; if (wet - l > 190) break;
        let rough = 0; for (let i = 0; i < 8; i++) rough = Math.max(rough, Math.abs(this.height(x + Math.cos(i * .785) * 45, z + Math.sin(i * .785) * 45) - y)); const cost = rough * 4 + (wet - l) + Math.abs(a) * 60; if (cost < best) { best = cost; spot = { x, z, dir, wet: wet + 14, l }; } break; } }
    const { x, z, dir, wet, l } = spot, y = Math.max(4.5, this.height(x, z)), g = wet - l, s = { id: p.id, x, y, z, dir, gap: g, water: { x: x + Math.sin(dir) * g, z: z + Math.cos(dir) * g, dir } }, n = 14, ci = Math.round((x - X0) / CELL), cj = Math.round((z - Z0) / CELL);
    for (let j = cj - n; j <= cj + n; j++) for (let i = ci - n; i <= ci + n; i++) { const k = j * NX + i, d = Math.hypot(X0 + i * CELL - x, Z0 + j * CELL - z), t = smooth(88, 34, d); if (this.h[k] > -2) this.h[k] = mix(this.h[k], y, t); }
    return s;
  }
}
export const landAt = (x, z) => { let best = null, b = -.06; for (const p of LANDS) { const m = ragged(p, x, z); if (m > b) { b = m; best = p; } } return best; };
export const share = (p, x, z) => smooth(-.35, -.05, ragged(p, x, z)); // how much this island colours the ground here
