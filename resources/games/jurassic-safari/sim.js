// How you move. Car, paraglider, boat and walking follow the Parklands rules; the helicopter and changing between rides are new. No drawing here.
import * as P from '../parklands/sim.js';
import { EDGE, clamp, smooth } from './world.js';
export const { start, canLand, land, takeOff, floor, inside, columns } = P;
export const MODES = { heli: 'Helicopter', drive: 'Drive', fly: 'Paraglide', boat: 'Speedboat', walk: 'Walk' };
const RIDE = { drive: [2.2, 'the car'], heli: [3.4, 'the helicopter'], boat: [2.6, 'the boat'] };
const AROUND = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]);

export function step(s, k, dt, world) {
  if (s.mode === 'walk') s.car = s.rides?.drive || null; // the rules for walking keep you out of a parked car
  if (s.mode === 'heli') { s.turn += (k.steer - s.turn) * Math.min(1, dt * 3.5); s.time = (s.time || 0) + dt; heli(s, k, dt, world); } else P.step(s, k, dt, world);
  if (s.mode === 'walk') for (const m of ['heli', 'boat']) { const c = s.rides?.[m]; if (!c) continue; const dx = s.x - c.x, dz = s.z - c.z, d = Math.hypot(dx, dz) || .01, r = m === 'heli' ? 1.5 : 1.8; if (d < r && Math.abs(s.y - c.y) < 3) { s.x += dx / d * (r - d); s.z += dz / d * (r - d); } }
  const l = Math.hypot(s.x, s.z); if (l > EDGE) { s.x *= EDGE / l; s.z *= EDGE / l; const home = Math.atan2(-s.x, -s.z); s.yaw += Math.atan2(Math.sin(home - s.yaw), Math.cos(home - s.yaw)) * dt; }
  return s;
}

// s.y is the height of the skids. Let go of everything and it hovers.
function heli(s, k, dt, world) {
  const h = world.height(s.x, s.z), G = h > .2 ? h : Math.max(h, 0) + 2, up = s.y - G;
  if (s.on) {
    const [sx, sz] = world.slope(s.x, s.z, 3), f = [Math.sin(s.yaw), Math.cos(s.yaw)]; s.v = s.vy = 0; s.y = G; s.pitch += (Math.atan(sx * f[0] + sz * f[1]) - s.pitch) * Math.min(1, dt * 5); s.roll += (Math.atan(sx * f[1] - sz * f[0]) - s.roll) * Math.min(1, dt * 5);
    if (!k.rise) return; s.on = false; s.vy = 2;
  }
  const want = (k.gas > 0 ? 46 : 13) * k.gas * (.25 + .75 * smooth(1, 14, up)); s.v += (want - s.v) * Math.min(1, dt * (k.gas ? .6 : .8)); s.yaw -= s.turn * (1.1 - Math.abs(s.v) * .009) * dt;
  let vy = k.rise ? 11 * smooth(950, 850, s.y) : k.sink ? -1.4 - 9 * smooth(0, 22, up) : 0;
  if (s.v > 8 && !k.sink) { let high = 0; for (const t of [.7, 1.4, 2.2]) high = Math.max(high, world.height(s.x + Math.sin(s.yaw) * s.v * t, s.z + Math.cos(s.yaw) * s.v * t)); vy = Math.max(vy, clamp((high + 16 - s.y) * .7, 0, 13)); } // climb over the hill in front
  s.vy += (vy - s.vy) * Math.min(1, dt * 2); s.y += s.vy * dt; s.x += Math.sin(s.yaw) * s.v * dt; s.z += Math.cos(s.yaw) * s.v * dt;
  s.pitch += (-s.v * .0052 - (k.gas > 0 ? .05 : k.gas < 0 ? -.07 : 0) - s.pitch) * Math.min(1, dt * 2); s.roll += (s.turn * (.1 + Math.abs(s.v) * .0075) - s.roll) * Math.min(1, dt * 2.4);
  for (let n = 0; n < 5; n++) { let nx = 0, nz = 0; for (const [a, b] of AROUND) for (const R of [3, 5.5]) { const o = world.height(s.x + a * R, s.z + b * R) - s.y - 1.6 - R * .35; if (o > 0) { nx -= a * o; nz -= b * o; } } const l = Math.hypot(nx, nz); if (l < .01) break; if (!n && Math.abs(s.v) > 6) { s.hit = Math.max(s.hit, Math.abs(s.v) * .3); s.v *= .5; } s.x += nx / l; s.z += nz / l; }
  solids(s, world, 2.6, 3.4);
  const g = world.height(s.x, s.z), L = g > .2 ? g : Math.max(g, 0) + 2; if (s.y > L) return; const steep = Math.hypot(...world.slope(s.x, s.z, 3));
  if (g > .2 && steep < .45 && Math.abs(s.v) < 9 && !k.rise) { s.hit = Math.max(s.hit, -s.vy * .6); Object.assign(s, { y: g, v: 0, vy: 0, on: true }); return; }
  s.y = L; s.vy = Math.max(s.vy, 0); s.v *= 1 - dt * 1.5; if (g > .2 && steep >= .45) { const [a, b] = world.slope(s.x, s.z, 3); s.x -= a / steep * 4 * dt; s.z -= b / steep * 4 * dt; }
}
// Trees, rocks and animals push you aside
function solids(s, world, r, tall) {
  const near = [world.movers || []]; for (const set of [world.things, world.fixed]) for (let a = Math.floor((s.x - 9) / 256); a <= Math.floor((s.x + 9) / 256); a++) for (let b = Math.floor((s.z - 9) / 256); b <= Math.floor((s.z + 9) / 256); b++) near.push(set.get(a + ',' + b) || []);
  for (const set of near) for (const [x, z, R, lo, hi] of set) { const dx = s.x - x, dz = s.z - z, m = R + r; if (Math.abs(dx) > m || Math.abs(dz) > m || s.y > hi || s.y + tall < lo) continue; const d = Math.hypot(dx, dz) || .01; if (d >= m) continue; s.x += dx / d * (m - d); s.z += dz / d * (m - d); if (Math.abs(s.v) > 5) s.hit = Math.max(s.hit, Math.abs(s.v) * .25); s.v *= .9; }
}

const onFoot = (s, x, y, z) => Object.assign(s, { mode: 'walk', from: null, x, y, z, v: 0, vy: 0, turn: 0, pitch: 0, roll: 0, sx: 0, sz: 0, air: false, on: true, landing: null });
// Dry ground beside what you are in: two steps from a car, up to a boat's length and a bit from a boat
export function wayOut(s, world) {
  if (s.mode === 'heli' ? !s.on : Math.abs(s.v) > (s.mode === 'boat' ? 5 : 2.5) || s.air) return null; const boat = s.mode === 'boat'; let best = 1e9, spot = null;
  for (const r of boat ? [4, 7, 10, 13, 16, 19] : [s.mode === 'heli' ? 2.8 : 2]) { for (let i = 0; i < (boat ? 16 : 8); i++) { const a = s.yaw + Math.PI / 2 + i * Math.PI / (boat ? 8 : 4), x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r, y = world.height(x, z), steep = Math.hypot(...world.slope(x, z, 3)); if (y < (boat ? .35 : -.4) || steep > 1.1 || Math.abs(y - s.y) > (boat ? 5 : 2)) continue; const cost = r * 3 + i * (boat ? .01 : 1) + steep; if (cost < best) { best = cost; spot = { x, y, z }; } } if (spot) break; }
  return spot;
}
export function getOut(s, world) { const p = wayOut(s, world); if (!p) return false; (s.rides ||= {})[s.mode] = { x: s.x, y: s.y, z: s.z, yaw: s.yaw, pitch: s.pitch, roll: s.roll }; const yaw = s.mode === 'boat' ? Math.atan2(p.x - s.x, p.z - s.z) : s.yaw; onFoot(s, p.x, p.y, p.z); s.yaw = yaw; return true; }
// The parked ride you can step into from here
export function nearRide(s) { let best = null, b = 1; for (const m in s.rides || {}) { const c = s.rides[m], d = Math.hypot(c.x - s.x, c.z - s.z) / (m === 'boat' ? 21 : m === 'heli' ? 7 : 5); if (c && d < b && Math.abs(c.y - s.y) < 6) { b = d; best = m; } } return best; }
export const rideName = m => RIDE[m][1];
export function getIn(s, m) { const c = s.rides[m], rides = { ...s.rides }; delete rides[m]; Object.assign(s, start(m, c.x, c.y, c.z, c.yaw), { pitch: c.pitch, roll: c.roll, from: null, car: null, rides, on: m === 'heli', landing: null, air: false }); }

// The helipad you are at, if any
export function stopAt(s, stops) { for (const p of stops) { const d = s.mode === 'boat' ? Math.hypot(s.x - p.water.x, s.z - p.water.z) : Math.hypot(s.x - p.x, s.z - p.z); if (d < (s.mode === 'boat' ? 60 : s.mode === 'heli' ? (s.on ? 40 : 0) : s.mode === 'fly' ? (s.y < p.y + 70 ? 110 : 0) : 42)) return p; } return null; }
export const choices = (p, mode) => Object.keys(MODES).filter(m => m !== mode);
export function depart(p, mode, world) {
  const f = [Math.sin(p.dir), Math.cos(p.dir)], at = (a, b) => [p.x + f[0] * a + f[1] * b, p.z + f[1] * a - f[0] * b]; // a towards the sea, b to the side
  if (mode === 'heli') return Object.assign(start('heli', p.x, p.y, p.z, p.dir), { on: true });
  if (mode === 'boat') return start('boat', p.water.x, 0, p.water.z, p.water.dir);
  if (mode === 'drive') { const [x, z] = at(-4, 19); return start('drive', x, world.height(x, z), z, p.dir + Math.PI); }
  if (mode === 'walk') { const [x, z] = at(-16, 0); return Object.assign(start('walk', x, world.height(x, z), z, p.dir + Math.PI), { on: true }); }
  return P.depart(p, 'fly', world);
}
// How a visit begins: out over the sea, flying in
export function arrive(p) { const d = 620; return Object.assign(start('heli', p.x + Math.sin(p.dir) * d, 105, p.z + Math.cos(p.dir) * d, p.dir + Math.PI), { v: 24 }); }
