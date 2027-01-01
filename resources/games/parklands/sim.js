// How the car, paraglider, boat and walker move, and what they bump into. No drawing here, so the tests can run it.
// Heading 0 faces south (+z); forward is (sin yaw, cos yaw); steering right lowers yaw.
import { clamp, mix, smooth, noise, random } from './world.js';
export const MODES = { drive: 'Drive', fly: 'Paraglide', boat: 'Speedboat', walk: 'On foot' };
const LIMIT = [4850, 6400];

export function start(mode, x, y, z, yaw) { return { mode, x, y, z, yaw, v: mode === 'fly' ? 22 : 0, vy: 0, turn: 0, pitch: 0, roll: 0, lift: 0, on: false, touch: 0, hit: 0, sx: 0, sz: 0, far: 0 }; }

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

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// The ground under a wheel or a boot: a road or bridge deck when level with it, otherwise the land
export function floor(world, x, z, y) { const q = world.road(x, z); return q && q.d < 5.6 && Math.abs(y - q.y) < 4 ? q.y + .06 : world.height(x, z); }

// Run into something whose surface faces (nx, nz): lose the speed that went into it, glance off along it
function strike(s, nx, nz, bounce, dt) {
  const e = Math.sign(s.v) || 1, fx = Math.sin(s.yaw) * e, fz = Math.cos(s.yaw) * e, into = -(fx * nx + fz * nz); if (into <= 0) return 0;
  const hard = Math.abs(s.v) * into; s.hit = Math.max(s.hit, hard); s.touch = 1;
  if (into > .72) s.v *= -bounce; else { s.v *= 1 - into * .55; const side = Math.sign(fx * -nz + fz * nx) || 1, want = Math.atan2(-nz * side * e, nx * side * e); s.yaw += wrap(want - s.yaw) * Math.min(1, into * .35 + dt * 2); }
  return hard;
}
// Trunks, boulders, rock towers and walls, each [x, z, radius, bottom, top], filed by 256 m square
function bump(s, world, ahead, r, tall, bounce, dt) {
  const px = s.x + Math.sin(s.yaw) * ahead, pz = s.z + Math.cos(s.yaw) * ahead, a0 = Math.floor((px - 9) / 256), a1 = Math.floor((px + 9) / 256), b0 = Math.floor((pz - 9) / 256), b1 = Math.floor((pz + 9) / 256);
  const near = [world.movers || []]; for (const set of [world.things, world.fixed]) for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) near.push(set.get(a + ',' + b) || []);
  for (const set of near) for (const [x, z, R, lo, hi, who] of set) {
    const dx = px - x, dz = pz - z, m = R + r; if (dx > m || dx < -m || dz > m || dz < -m || s.y > hi || s.y + tall < lo) continue;
    const d = Math.hypot(dx, dz) || .01; if (d >= m) continue; const nx = dx / d, nz = dz / d; s.x += nx * (m - d); s.z += nz * (m - d); if (strike(s, nx, nz, bounce, dt) > 1 && who) who.hurt = 1.5; // someone else: they stop too
  }
}

export function step(s, k, dt, world) {
  s.touch = Math.max(0, s.touch - dt * 2); s.turn += (k.steer - s.turn) * Math.min(1, dt * (s.mode === 'fly' ? 2.2 : 6)); s.time = (s.time || 0) + dt;
  if (s.mode === 'drive') drive(s, k, dt, world); else if (s.mode === 'fly') fly(s, k, dt, world); else if (s.mode === 'walk') walk(s, k, dt, world); else boat(s, k, dt, world);
  const [LX, LZ] = world.limit || LIMIT; if (Math.abs(s.x) > LX || Math.abs(s.z) > LZ) { s.x = clamp(s.x, -LX, LX); s.z = clamp(s.z, -LZ, LZ); const home = Math.atan2(-s.x, -s.z); s.yaw += Math.atan2(Math.sin(home - s.yaw), Math.cos(home - s.yaw)) * dt; }
  return s;
}

// Steering that follows the road by itself, keeping right
export function cruise(s, world) {
  const look = 12 + s.v * .75, f = [Math.sin(s.yaw), Math.cos(s.yaw)], r = world.road(s.x + f[0] * look, s.z + f[1] * look) || world.road(s.x, s.z); if (!r) return null;
  const e = r.dx * f[0] + r.dz * f[1] < 0 ? -1 : 1, tx = r.x - r.dz * e * 2.1, tz = r.z + r.dx * e * 2.1, d = Math.atan2(tx - s.x, tz - s.z) - s.yaw, a = Math.atan2(Math.sin(d), Math.cos(d));
  const line = world.roads[r.a], last = e > 0 ? line.length - 1 : 0; let top = 25 - Math.min(16, Math.abs(a) * 34);
  if (world.dead.has(r.a + ',' + last)) top = Math.min(top, Math.max(0, Math.hypot(line[last][0] - s.x, line[last][2] - s.z) - 9) * .55); // stop where the road ends
  for (const [x, z, , lo, hi] of world.movers || []) { const a = (x - s.x) * f[0] + (z - s.z) * f[1], b = (x - s.x) * -f[1] + (z - s.z) * f[0]; if (a > 0 && a < 12 + s.v * 2 && Math.abs(b) < 1.9 + a * .02 && s.y > lo - 3 && s.y < hi + 3) top = Math.min(top, Math.max(0, a - 6.5) * .75); } // keep behind slower cars
  return { steer: clamp(-a * 3.2, -1, 1), gas: top < .5 ? (s.v > .3 ? -1 : 0) : s.v < top ? 1 : s.v > top + (top < 9 ? 1 : 4) ? -.5 : 0 };
}

function drive(s, k, dt, world) {
  const r = world.road(s.x, s.z); s.on = !!r && r.d < 5.6 && Math.abs(s.y - r.y) < 5;
  const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), at = (x, z) => { const q = s.on ? world.road(x, z) : null; return q && q.d < 5.6 ? q.y + .06 : world.height(x, z); };
  const here = at(s.x, s.z), front = at(s.x + fx * 1.6, s.z + fz * 1.6), back = at(s.x - fx * 1.6, s.z - fz * 1.6), right = at(s.x - fz * .9, s.z + fx * .9), left = at(s.x + fz * .9, s.z - fx * .9), grade = clamp((front - back) / 3.2, -1.5, 1.5);
  const [gx, gz] = s.on ? [0, 0] : world.slope(s.x, s.z, 3), steep = Math.hypot(gx, gz), grip = 1 - smooth(.78, 1.15, steep), top = s.on ? 36 : 23;
  if (!s.air) {
    s.v += (k.gas > 0 ? k.gas * 10.5 * grip * (1 - Math.max(0, s.v) / top) : k.gas < 0 ? k.gas * (s.v > 0 ? 20 : 7) * Math.max(.25, grip) : 0) * dt - 9.8 * grade / Math.hypot(1, grade) * dt;
    s.v -= s.v * (s.on ? .06 : .16) * dt + Math.sign(s.v) * Math.min(Math.abs(s.v), (k.gas ? 0 : s.on ? 1.6 : 3 + Math.min(steep, .75) * 9) * grip * dt); if (s.on && Math.abs(s.v) > top) s.v = mix(s.v, Math.sign(s.v) * top, Math.min(1, dt * 1.5)); s.v = clamp(s.v, -8, 42);
    // too steep to hold: the tyres let go and the car slides downhill
    const pull = 9.8 / (1 + steep * steep) * (1 - grip), hold = Math.exp(-dt * (.4 + 6 * grip)); s.sx = (s.sx - gx * pull * dt) * hold; s.sz = (s.sz - gz * pull * dt) * hold;
    s.yaw -= s.turn * s.v / (5.5 + Math.abs(s.v) * .62 + s.v * s.v * .012) * .62 * (s.on ? 1 : .5 + grip * .5) * dt;
  }
  const mx = Math.sin(s.yaw) * s.v + s.sx, mz = Math.cos(s.yaw) * s.v + s.sz, nx = s.x + mx * dt, nz = s.z + mz * dt;
  if (s.on) {
    const q = world.road(nx, nz); s.x = nx; s.z = nz;
    if (q && q.y - world.height(q.x, q.z) > 3 && q.d > 3.5) { const e = 3.5 / q.d; if (!s.touch) s.hit = Math.max(s.hit, 3); s.x = q.x + (nx - q.x) * e; s.z = q.z + (nz - q.z) * e; const along = Math.sin(s.yaw) * q.dx + Math.cos(s.yaw) * q.dz > 0 ? 1 : -1; s.yaw += wrap(Math.atan2(q.dx * along, q.dz * along) - s.yaw) * Math.min(1, dt * 3); s.v *= 1 - dt * .4; s.touch = 1; } // bridge wall
  } else {
    // bumper against a rock face, or nose in deep water
    const l = Math.hypot(mx, mz) || 1, bx = nx + mx / l * 2.1, bz = nz + mz / l * 2.1, ahead = world.height(bx, bz), rise = (ahead - Math.max(s.y - .2, world.height(nx, nz))) / 2.1;
    if (rise > 1.25 || ahead < -.5) { const [sx, sz] = world.slope(bx, bz, 3), n = (ahead < -.5 ? 1 : -1) / (Math.hypot(sx, sz) || 1); strike(s, sx * n, sz * n, .22, dt); s.sx = s.sz = 0; s.x += sx * n * dt * 1.5; s.z += sz * n * dt * 1.5; } else { s.x = nx; s.z = nz; }
    if (world.height(s.x, s.z) < -.55) { const [sx, sz] = world.slope(s.x, s.z, 6), n = Math.hypot(sx, sz) || 1; s.x += sx / n * 3 * dt; s.z += sz / n * 3 * dt; s.sx = s.sz = 0; }
  }
  for (const e of [1.3, -1.3]) bump(s, world, e, 1, 1.5, .25, dt);
  // wheels: follow the ground, leave it over a crest, come down again
  const y = s.on ? at(s.x, s.z) : world.height(s.x, s.z), thrown = s.y + s.vy * dt - 6 * dt * dt;
  if (thrown > y + (s.air ? 0 : s.on ? .4 : .05)) { s.air = true; s.y = thrown; s.vy -= 12 * dt; }
  else { const rate = clamp((y - s.y) / dt, -25, 12); if (s.air && rate - s.vy > 5) { s.hit = Math.max(s.hit, (rate - s.vy) * .7); s.v *= .94; } s.vy = s.air || s.on ? Math.min(0, rate) * .5 : mix(s.vy, rate, .3); s.air = false; s.y = y; }
  if (!s.air) { s.pitch += (Math.atan(grade) - s.pitch) * Math.min(1, dt * 7); s.roll += (Math.atan(clamp((left - right) / 1.8, -1.2, 1.2)) - s.turn * Math.abs(s.v) * .0014 - s.roll) * Math.min(1, dt * 6); }
  s.far += s.v * dt;
}
// Is this point inside something solid? The camera asks, so that it stays out of rock.
export function inside(world, x, y, z, r) {
  if (world.height(x, z) + r > y) return true; const k = Math.floor(x / 256) + ',' + Math.floor(z / 256);
  for (const set of [world.things, world.fixed]) for (const [X, Z, R, lo, hi] of set.get(k) || []) if (y > lo && y < hi && R > 1 && Math.hypot(X - x, Z - z) < R + r) return true;
  return false;
}
// Put the car back on the nearest road
export function rescue(s, world) {
  let b = 1e9, q = null; world.roads.forEach(r => r.forEach((p, i) => { const d = Math.hypot(p[0] - s.x, p[2] - s.z); if (d < b && r[i + 1]) { b = d; q = [p, r[i + 1]]; } }));
  const [p, n] = q; return start('drive', p[0], p[1] + .06, p[2], Math.atan2(n[0] - p[0], n[2] - p[2]));
}

const AROUND = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)]);
// Glide to the chosen spot and flare
function comeDown(s, dt, world) {
  const p = s.landing, dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), turn = wrap(Math.atan2(dx, dz) - s.yaw), near = Math.max(0, world.height(s.x, s.z)) + 1.15; s.lift = 0;
  if (d > 1.5) s.yaw += clamp(turn, -1, 1) * Math.min(1, dt * 2.4); s.v += (clamp(d * .45, 2, 11) * Math.max(.25, Math.cos(turn)) - s.v) * Math.min(1, dt * 1.6);
  s.vy += (clamp((p.y + 1 - s.y) * .5 + (d > 8 ? 2 : -1.2), -9, 3) - s.vy) * Math.min(1, dt * 2.4); s.roll += (-clamp(turn, -1, 1) * .4 - s.roll) * Math.min(1, dt * 2.5); s.pitch += (.05 - s.pitch) * Math.min(1, dt * 1.2);
  s.x += Math.sin(s.yaw) * s.v * dt; s.z += Math.cos(s.yaw) * s.v * dt; bump(s, world, 0, .6, 1.5, 0, dt); s.y += s.vy * dt; s.on = s.y < near + .3;
  if (s.y < near) { s.y = Math.min(near, s.y + 7 * dt); if (d < 9 || Math.hypot(...world.slope(s.x, s.z, 3)) < .6) touchdown(s, world); }
}
function fly(s, k, dt, world) {
  s.launch = Math.max(0, (s.launch || 0) - dt); const rise = k.rise || s.launch > 0; if (k.rise || k.gas > 0) s.landing = null; // changed your mind
  if (s.landing) return comeDown(s, dt, world);
  const under = world.height(s.x, s.z), want = 24 + (k.gas > 0 ? k.gas * 14 : k.gas * 12); s.v += (want - s.v) * Math.min(1, dt * .7);
  s.yaw -= s.turn * .62 * dt; s.roll += (s.turn * .5 - s.roll) * Math.min(1, dt * 2.5); s.pitch += ((k.gas > 0 ? -.1 : k.gas < 0 ? .05 : 0) + clamp(s.vy * .012, -.08, .12) - s.pitch) * Math.min(1, dt * 1.2);
  s.lift = rising(world, s.x, s.y, s.z); const top = smooth(1250, 1050, s.y);
  const vy = ((s.lift > 0 ? s.lift * top : s.lift) + (rise ? 8.5 * top : 0)) - (k.sink && !rise ? 10 * smooth(2, 45, s.y - Math.max(under, 0)) : 0) - 1.2 - Math.max(0, s.v - 28) * .14 - Math.abs(s.turn) * .5;
  s.vy += (vy - s.vy) * Math.min(1, dt * 1.4); s.y += s.vy * dt; s.x += Math.sin(s.yaw) * s.v * dt; s.z += Math.cos(s.yaw) * s.v * dt;
  // a rock face within the wing's reach pushes the glider off; meeting it head-on folds the wing for a moment
  for (let n = 0; n < 5; n++) {
    let nx = 0, nz = 0; for (const [a, b] of AROUND) for (const R of [2.5, 5]) { const o = world.height(s.x + a * R, s.z + b * R) - s.y - 1; if (o > 0) { nx -= a * Math.min(o, 6); nz -= b * Math.min(o, 6); } }
    const l = Math.hypot(nx, nz); if (l < .01) break; nx /= l; nz /= l; if (!n) { const v = s.v; if (strike(s, nx, nz, 0, dt) > 8) s.vy = Math.min(s.vy, -2); s.v = Math.max(s.v, Math.min(v, 6)); s.yaw += wrap(Math.atan2(nx, nz) - s.yaw) * Math.min(1, dt * 1.5); } s.x += nx * .9; s.z += nz * .9;
  }
  bump(s, world, 0, 2.2, 1.5, 0, dt); if (s.v < 4) s.v = 4;
  const q = world.road(s.x, s.z); if (q && q.d < 5 && q.y - under > 5 && s.y < q.y + 1.2 && s.y > q.y - 3.4) { if (s.y > q.y - .8) { if (!rise) { s.y = q.y + .06; return touchdown(s, world); } s.y = q.y + 1.2; s.vy = Math.max(s.vy, 0); } else { s.y = q.y - 3.4; s.vy = Math.min(s.vy, -1); } } // a bridge deck: land on it, or stay under it
  const h = world.height(s.x, s.z), g = Math.max(h, 0) + 1.15; s.on = s.y < g + .3;
  if (s.y < g) {
    const [sx, sz] = world.slope(s.x, s.z, 3), steep = Math.hypot(sx, sz);
    if (h > .1 && steep < 1.35 && !rise) return touchdown(s, world);
    s.y = Math.max(g, 0); s.vy = Math.max(s.vy, h > .1 ? 1.5 : 0); if (steep > 1.35) { s.x -= sx / steep * 5 * dt; s.z -= sz / steep * 5 * dt; }
  }
}
// The best place to come down within reach: near, a little ahead and as flat as possible. Null over water and sheer cliffs.
export function canLand(s, world) {
  if (s.mode !== 'fly') return null; const cx = s.x + Math.sin(s.yaw) * 20, cz = s.z + Math.cos(s.yaw) * 20; let best = 90, spot = null;
  for (let a = -44; a <= 44; a += 4) for (let b = -44; b <= 44; b += 4) { const d = Math.hypot(a, b); if (d > 46 || d >= best) continue; const x = cx + a, z = cz + b, y = world.height(x, z); if (y < .6 || s.y - y > 80 || y > s.y + 1) continue; const steep = Math.hypot(...world.slope(x, z, 3)), cost = d + steep * 45; if (steep < 1 && cost < best) { best = cost; spot = { x, y, z }; } }
  return spot;
}
export function land(s, world) { const p = canLand(s, world); if (p) s.landing = p; return !!p; }
function touchdown(s, world) { s.hit = Math.max(s.hit, -s.vy * .8); Object.assign(s, { mode: 'walk', from: 'fly', v: Math.min(s.v, 5.5), y: floor(world, s.x, s.z, s.y), vy: 0, pitch: 0, roll: 0, landing: null, air: false, sx: 0, sz: 0 }); }
export function takeOff(s) { Object.assign(s, { mode: 'fly', from: null, v: 13, vy: 5, y: s.y + 2.2, launch: 2.2, landing: null }); }
export function getOut(s, world) {
  for (const e of [1, -1]) { const x = s.x + Math.cos(s.yaw) * 2 * e, z = s.z - Math.sin(s.yaw) * 2 * e, y = floor(world, x, z, s.y); if (Math.abs(y - s.y) < 2 && y > -.5) { Object.assign(s, { car: { x: s.x, y: s.y, z: s.z, yaw: s.yaw, pitch: s.pitch, roll: s.roll }, mode: 'walk', from: 'drive', x, y, z, v: 0, vy: 0, turn: 0, pitch: 0, roll: 0, sx: 0, sz: 0, air: false }); return true; } }
  return false;
}
export const nearCar = s => s.mode === 'walk' && s.car && Math.hypot(s.car.x - s.x, s.car.z - s.z) < 5 && Math.abs(s.car.y - s.y) < 4;
export function getIn(s) { const c = s.car; Object.assign(s, start('drive', c.x, c.y, c.z, c.yaw), { pitch: c.pitch, roll: c.roll, car: null, from: null }); }

function walk(s, k, dt, world) {
  if (k.rise && s.from === 'fly') return takeOff(s);
  const base = floor(world, s.x, s.z, s.y); s.on = !s.air; s.yaw -= s.turn * 2.5 * dt;
  const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), e = k.gas < 0 ? -1 : 1, climb = (floor(world, s.x + fx * e * .9, s.z + fz * e * .9, s.y) - base) / .9, want = k.gas > 0 ? (k.run ? 8.5 : 4.8) * k.gas : k.gas * 2.4;
  if (!s.air) s.v += (want * clamp(1 - Math.max(0, climb) * .5, .5, 1) - s.v) * Math.min(1, dt * 7);
  const [gx, gz] = s.air ? [0, 0] : world.slope(s.x, s.z, 1.5), steep = base > world.height(s.x, s.z) + .3 ? 0 : Math.hypot(gx, gz), slip = smooth(1.35, 1.9, steep), hold = Math.exp(-dt * (1 + 9 * (1 - slip)));
  s.sx = (s.sx - gx / (1 + steep) * 12 * slip * dt) * hold; s.sz = (s.sz - gz / (1 + steep) * 12 * slip * dt) * hold;
  const mx = fx * s.v + s.sx, mz = fz * s.v + s.sz, l = Math.hypot(mx, mz) || 1, bx = s.x + mx * dt + mx / l * .6, bz = s.z + mz * dt + mz / l * .6, ahead = floor(world, bx, bz, s.y), rise = (ahead - Math.max(s.y, base)) / .6;
  if (rise > 1.7 || ahead < -.75) { const [a, b] = world.slope(bx, bz, 1.5), g = Math.hypot(a, b) || 1, n = ahead < -.75 ? 1 : -1, nx = a / g * n, nz = b / g * n, into = mx * nx + mz * nz; s.x += (mx - nx * Math.min(0, into)) * dt * .8 + nx * .4 * dt; s.z += (mz - nz * Math.min(0, into)) * dt * .8 + nz * .4 * dt; if (Math.abs(into) > .7 * l) s.v *= .6; } else { s.x += mx * dt; s.z += mz * dt; }
  bump(s, world, 0, .35, 1.7, 0, dt); if (Math.abs(s.v) < 5.5) s.hit = 0;
  if (s.car) for (const o of [1.1, -1.1]) { const x = s.x - s.car.x - Math.sin(s.car.yaw) * o, z = s.z - s.car.z - Math.cos(s.car.yaw) * o, d = Math.hypot(x, z) || .01; if (d < 1.4 && Math.abs(s.y - s.car.y) < 2) { s.x += x / d * (1.4 - d); s.z += z / d * (1.4 - d); } }
  if (world.height(s.x, s.z) < -.8 && base < 0) { const [a, b] = world.slope(s.x, s.z, 6), g = Math.hypot(a, b) || 1; s.x += a / g * 3 * dt; s.z += b / g * 3 * dt; }
  if (k.rise && !s.air) { s.air = true; s.vy = 5; s.y += .05; }
  const y = floor(world, s.x, s.z, s.y); if (!s.air && s.y - y > .7) { s.air = true; s.vy = 0; }
  if (s.air) { s.vy -= 12 * dt; s.y += s.vy * dt; if (s.y <= y) { if (s.vy < -7) s.hit = -s.vy * .6; s.y = y; s.vy = 0; s.air = false; } } else s.y = y;
  s.far += s.v * dt;
}

function boat(s, k, dt, world) {
  s.v += (k.gas > 0 ? k.gas * 8 * (1 - s.v / 31) : k.gas < 0 ? k.gas * (s.v > 0 ? 13 : 4) : 0) * dt - s.v * .13 * dt; s.v = clamp(s.v, -6, 31);
  s.yaw -= s.turn * clamp(Math.abs(s.v) / 9, .12, 1) * Math.sign(s.v || 1) * (.95 - s.v * .012) * dt;
  const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw); s.x += fx * s.v * dt; s.z += fz * s.v * dt;
  for (let n = 0; n < 4; n++) { // the bow, the stern and both sides must stay afloat
    let nx = 0, nz = 0; for (const [a, b] of [[5.2, 0], [1.5, 1.1], [1.5, -1.1], [-1.8, 0]]) { const x = s.x + fx * a + fz * b, z = s.z + fz * a - fx * b, o = world.height(x, z) + 1; if (o > 0) { const [p, q] = world.slope(x, z, 6), g = Math.hypot(p, q) || 1; nx -= p / g; nz -= q / g; } }
    const l = Math.hypot(nx, nz); if (l < .01) break; nx /= l; nz /= l; if (!n) strike(s, nx, nz, .2, dt); s.x += nx * .5; s.z += nz * .5;
  }
  for (const e of [4.4, 2, -.6]) bump(s, world, e, 1.1, 1.6, .25, dt);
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
