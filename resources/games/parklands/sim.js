// How the three vehicles move. No drawing here, so the tests can run it.
// Heading 0 faces south (+z); forward is (sin yaw, cos yaw); steering right lowers yaw.
import { clamp, mix, smooth, noise, random } from './world.js';
export const MODES = { drive: 'Drive', fly: 'Paraglide', boat: 'Speedboat' };
const LIMIT = [4850, 6400];

export function start(mode, x, y, z, yaw) { return { mode, x, y, z, yaw, v: mode === 'fly' ? 22 : 0, vy: 0, turn: 0, pitch: 0, roll: 0, lift: 0, on: false, touch: 0 }; }

// Warm air: columns that rise over land, about one for every 800 m
export function columns(world, x, z) {
  const out = [], S = 800, a = Math.floor(x / S), b = Math.floor(z / S);
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const r = random((a + i) * 971 + (b + j) * 3571), X = (a + i + .2 + r() * .6) * S, Z = (b + j + .2 + r() * .6) * S, y = world.height(X, Z); if (y > 12) out.push({ x: X, y, z: Z, d: Math.hypot(X - x, Z - z) }); }
  return out.sort((p, q) => p.d - q.d);
}
export const WIND = [.8, -.6];
export function rising(world, x, y, z) {
  const g = Math.max(world.height(x, z), 0), [sx, sz] = world.slope(x, z, 24), up = y - g; let v = clamp((sx * WIND[0] + sz * WIND[1]) * 5, -.6, 5) * smooth(260, 40, up);
  for (const c of columns(world, x, z).slice(0, 2)) v += 5 * Math.exp(-((c.d / 90) ** 2)) * smooth(760, 480, y - c.y);
  return v;
}

// Move without entering land above `level`: slide along it instead. Returns true when it touched.
function slide(s, dx, dz, world, level, dt) {
  const nx = s.x + dx, nz = s.z + dz; if (world.height(nx, nz) <= level) { s.x = nx; s.z = nz; return false; }
  let [gx, gz] = world.slope(s.x + dx * 2, s.z + dz * 2, 14); const l = Math.hypot(gx, gz) || 1; gx /= l; gz /= l;
  const into = dx * gx + dz * gz, tx = dx - gx * into * 1.15, tz = dz - gz * into * 1.15;
  if (world.height(s.x + tx, s.z + tz) <= level + 1.5) { s.x += tx; s.z += tz; } else { s.x -= gx * 6 * dt; s.z -= gz * 6 * dt; }
  const side = Math.sin(s.yaw) * -gz + Math.cos(s.yaw) * gx, want = Math.atan2(side > 0 ? -gz : gz, side > 0 ? gx : -gx), d = Math.atan2(Math.sin(want - s.yaw), Math.cos(want - s.yaw));
  s.yaw += d * Math.min(1, dt * 1.6); s.touch = 1; return true;
}

export function step(s, k, dt, world) {
  s.touch = Math.max(0, s.touch - dt * 2); s.turn += (k.steer - s.turn) * Math.min(1, dt * (s.mode === 'fly' ? 2.2 : 6)); s.time = (s.time || 0) + dt;
  if (s.mode === 'drive') drive(s, k, dt, world); else if (s.mode === 'fly') fly(s, k, dt, world); else boat(s, k, dt, world);
  if (Math.abs(s.x) > LIMIT[0] || Math.abs(s.z) > LIMIT[1]) { s.x = clamp(s.x, -LIMIT[0], LIMIT[0]); s.z = clamp(s.z, -LIMIT[1], LIMIT[1]); const home = Math.atan2(-s.x, -s.z); s.yaw += Math.atan2(Math.sin(home - s.yaw), Math.cos(home - s.yaw)) * dt; }
  return s;
}

// Steering that follows the road by itself, keeping right
export function cruise(s, world) {
  const look = 12 + s.v * .75, f = [Math.sin(s.yaw), Math.cos(s.yaw)], r = world.road(s.x + f[0] * look, s.z + f[1] * look) || world.road(s.x, s.z); if (!r) return null;
  const e = r.dx * f[0] + r.dz * f[1] < 0 ? -1 : 1, tx = r.x - r.dz * e * 2.1, tz = r.z + r.dx * e * 2.1, d = Math.atan2(tx - s.x, tz - s.z) - s.yaw, a = Math.atan2(Math.sin(d), Math.cos(d));
  const top = 25 - Math.min(16, Math.abs(a) * 34); return { steer: clamp(-a * 3.2, -1, 1), gas: s.v < top ? 1 : s.v > top + 4 ? -.5 : 0 };
}

function drive(s, k, dt, world) {
  const r = world.road(s.x, s.z); s.on = !!r && r.d < 5.6 && Math.abs(s.y - r.y) < 5;
  const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), floor = (x, z) => { const q = s.on ? world.road(x, z) : null; return q && q.d < 5.6 ? q.y + .06 : world.height(x, z); };
  const here = floor(s.x, s.z), front = floor(s.x + fx * 1.6, s.z + fz * 1.6), back = floor(s.x - fx * 1.6, s.z - fz * 1.6), right = floor(s.x - fz * .9, s.z + fx * .9), left = floor(s.x + fz * .9, s.z - fx * .9), grade = clamp((front - back) / 3.2, -1.5, 1.5);
  const top = s.on ? 36 : 17, air = s.y > here + .25;
  if (!air) { s.v += (k.gas > 0 ? k.gas * 9 * (1 - Math.max(0, s.v) / top) : k.gas < 0 ? k.gas * (s.v > 0 ? 20 : 6) : 0) * dt - grade * 7 * dt; s.v -= s.v * (s.on ? .06 : .22) * dt + Math.sign(s.v) * Math.min(Math.abs(s.v), (k.gas ? 0 : 1.6) * dt); if (Math.abs(s.v) > top) s.v = mix(s.v, Math.sign(s.v) * top, Math.min(1, dt * 1.5)); s.v = Math.max(s.v, -7); }
  s.yaw -= s.turn * s.v / (5.5 + Math.abs(s.v) * .62 + s.v * s.v * .012) * .62 * dt;
  const dx = Math.sin(s.yaw) * s.v * dt, dz = Math.cos(s.yaw) * s.v * dt, nx = s.x + dx, nz = s.z + dz;
  if (s.on) {
    const q = world.road(nx, nz); s.x = nx; s.z = nz;
    if (q && q.y - world.height(q.x, q.z) > 3 && q.d > 3.5) { const e = 3.5 / q.d; s.x = q.x + (nx - q.x) * e; s.z = q.z + (nz - q.z) * e; const along = Math.sin(s.yaw) * q.dx + Math.cos(s.yaw) * q.dz > 0 ? 1 : -1, d = Math.atan2(q.dx * along, q.dz * along) - s.yaw; s.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3); s.v *= 1 - dt * .4; s.touch = 1; } // bridge wall
  } else {
    const [sx, sz] = world.slope(nx, nz, 4), climb = (sx * dx + sz * dz) / (Math.hypot(dx, dz) || 1);
    if (climb > .85 || world.height(nx, nz) < .5) { s.v *= Math.max(0, 1 - dt * 6); s.touch = 1; if (world.height(s.x, s.z) < .8 || climb > .85) { const g = Math.hypot(sx, sz) || 1, d = world.height(nx, nz) < .5 ? 1 : -1; s.x += sx / g * d * 2 * dt; s.z += sz / g * d * 2 * dt; } } else { s.x = nx; s.z = nz; }
  }
  const q = world.road(s.x, s.z), y = s.on && q && q.d < 5.6 ? q.y + .06 : world.height(s.x, s.z);
  if (s.y > y + .02) { s.vy -= 14 * dt; s.y = Math.max(y, s.y + s.vy * dt); if (s.y === y) s.vy = 0; } else { s.vy = clamp((y - s.y) / dt, 0, 6) * .3; s.y = y; }
  s.pitch += (Math.atan(grade) - s.pitch) * Math.min(1, dt * 7); s.roll += (Math.atan(clamp((left - right) / 1.8, -1, 1)) - s.turn * Math.abs(s.v) * .0014 - s.roll) * Math.min(1, dt * 6);
}

function fly(s, k, dt, world) {
  const want = 24 + (k.gas > 0 ? k.gas * 14 : k.gas * 9); s.v += (want - s.v) * Math.min(1, dt * .7);
  s.yaw -= s.turn * .62 * dt; s.roll += (s.turn * .5 - s.roll) * Math.min(1, dt * 2.5); s.pitch += ((k.gas > 0 ? -.1 : k.gas < 0 ? .05 : 0) + clamp(s.vy * .012, -.08, .12) - s.pitch) * Math.min(1, dt * 1.2);
  s.lift = rising(world, s.x, s.y, s.z); const top = smooth(1250, 1050, s.y), vy = ((s.lift > 0 ? s.lift * top : s.lift) + (k.rise ? 8.5 * top : 0)) - 1.2 - Math.max(0, s.v - 28) * .14 - Math.abs(s.turn) * .5;
  s.vy += (vy - s.vy) * Math.min(1, dt * 1.4); s.y += s.vy * dt;
  slide(s, Math.sin(s.yaw) * s.v * dt, Math.cos(s.yaw) * s.v * dt, world, s.y + 3, dt);
  const g = Math.max(world.height(s.x, s.z), 0) + 3.2; s.on = s.y < g + 1.5; if (s.y < g) { s.y = Math.max(mix(s.y, g, Math.min(1, dt * 5)), g - 1.6); s.vy = Math.max(s.vy, 0); }
}

function boat(s, k, dt, world) {
  s.v += (k.gas > 0 ? k.gas * 8 * (1 - s.v / 31) : k.gas < 0 ? k.gas * (s.v > 0 ? 13 : 4) : 0) * dt - s.v * .13 * dt; s.v = clamp(s.v, -6, 31);
  s.yaw -= s.turn * clamp(Math.abs(s.v) / 9, .12, 1) * Math.sign(s.v || 1) * (.95 - s.v * .012) * dt;
  if (slide(s, Math.sin(s.yaw) * s.v * dt, Math.cos(s.yaw) * s.v * dt, world, -1.1, dt)) s.v *= 1 - dt * .9;
  for (const [x, z, r] of world.ice || []) { const d = Math.hypot(s.x - x, s.z - z), m = r * 1.35 + 2; if (d < m && d > 0) { s.x = x + (s.x - x) / d * m; s.z = z + (s.z - z) / d * m; s.v *= 1 - dt * 2; s.touch = 1; } }
  const chop = .25 + Math.abs(s.v) * .012, t = s.time; s.y = .25 + Math.sin(t * 1.3) * .08 + noise(s.x * .05, s.z * .05) * chop * .7 + s.v * .012;
  s.pitch += (.02 + s.v * .0035 + noise(t * 1.4, 3) * chop * .045 - s.pitch) * Math.min(1, dt * 5); s.roll += (s.turn * clamp(s.v / 26, 0, 1) * .3 + noise(t * .9, 8) * .03 - s.roll) * Math.min(1, dt * 3.5);
}

// The balloon stop you are at, if any, and what you can change to there
export function stopAt(s, stops) {
  for (const p of stops) { const wet = p.gap < 220, d = s.mode === 'boat' ? (wet ? Math.hypot(s.x - p.water.x, s.z - p.water.z) : 1e9) : Math.hypot(s.x - p.x, s.z - p.z); if (d < (s.mode === 'fly' ? (s.y < p.y + 200 ? 190 : 0) : s.mode === 'boat' ? 85 : 45)) return p; }
  return null;
}
export const choices = p => p.gap < 220 ? ['drive', 'fly', 'boat'] : ['drive', 'fly'];
export function depart(p, mode, world) {
  if (mode === 'boat') return start('boat', p.water.x, 0, p.water.z, p.water.dir);
  if (mode === 'drive') { const r = world.road(p.x, p.z), c = Math.cos(p.dir), s = Math.sin(p.dir); return start('drive', p.x - c * 2.1, r.y + .06, p.z + s * 2.1, p.dir); }
  let best = p.dir, most = -1e9; for (let a = 0; a < 16; a++) { const d = a * Math.PI / 8; let room = 0; for (let l = 80; l < 1300; l += 60) { const c = p.y + 120 - l * .02 - world.height(p.x + Math.sin(d) * l, p.z + Math.cos(d) * l); if (c < 25) break; room += 1 + Math.min(c, 200) / 200; } if (room > most) { most = room; best = d; } }
  return start('fly', p.x, p.y + 120, p.z, best);
}
