// Other people out for the day: cars on the roads, boats on the rivers, paragliders in the warm air. No drawing here.
// Cars and boats run along a line and keep to the right of it, so they cannot leave the road or run aground.
import { RIVERS, trace, clamp, smooth } from './world.js';
import { columns } from './sim.js';
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), WANT = { car: 6, boat: 4, glider: 4 }, FAR = 1250;
const LOOKS = { car: ['jeep0', 'suv0', 'camper0', 'suv1', 'jeep1', 'suv2', 'camper1'], boat: ['boat0', 'boat1', 'boat2'], glider: ['glider0', 'glider1', 'glider2', 'glider3'] };

function rail(points, lane) { const cum = [0]; for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][2] - points[i - 1][2])); return { points, cum, lane, len: cum.at(-1) }; }
// A river's middle line has a few sharp corners and folds: round them off
function soften(p) { for (let n = 0; n < 14; n++) p = p.map((v, i) => i && i < p.length - 1 ? v.map((c, j) => (p[i - 1][j] + c * 2 + p[i + 1][j]) / 4) : v); return p.filter((v, i) => !i || Math.hypot(v[0] - p[i - 1][0], v[2] - p[i - 1][2]) > .5); }
function on(r, d) { // the place at distance d along the line
  d = clamp(d, 0, r.len - .001); let a = 0, b = r.cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (r.cum[m] <= d) a = m; else b = m; }
  const p = r.points[a], q = r.points[a + 1], t = (d - r.cum[a]) / (r.cum[a + 1] - r.cum[a] || 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
}
const along = (r, d, dir) => { const p = on(r, d - 6), q = on(r, d + 6), l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1; return [(q[0] - p[0]) / l * dir, (q[2] - p[2]) / l * dir, (q[1] - p[1]) / l * dir]; };

export function others(world, rnd = Math.random) {
  const rails = { car: world.roads.map(r => rail(r, 2.1)), boat: RIVERS.map(r => rail(soften(trace(r, 20).map(p => [p[0], 0, p[1]])), 5)) }, list = []; let on_ = true, clock = 0, next = 0;
  const afloat = (x, z) => { if (world.height(x, z) > -1.3) return false; for (const [X, Z, R] of world.fixed.get(Math.floor(x / 256) + ',' + Math.floor(z / 256)) || []) if (Math.hypot(X - x, Z - z) < R + 2.4) return false; return true; };

  function add(kind, s, near, far) {
    const spots = kind === 'glider' ? null : rails[kind].flatMap(r => r.points.flatMap((p, i) => { const d = Math.hypot(p[0] - s.x, p[2] - s.z); return d > near && d < far && r.cum[i] > 60 && r.cum[i] < r.len - 60 ? [[r, r.cum[i]]] : []; })); if (spots && !spots.length) return;
    for (let n = 0; n < 24; n++) {
      const o = { kind, look: LOOKS[kind][rnd() * LOOKS[kind].length | 0], v: 0, yaw: 0, pitch: 0, roll: 0, far: 0, bx: 0, by: 0, bz: 0, wait: 0, calm: 0, hurt: 0, seed: rnd() * 9 };
      if (kind === 'glider') { const c = columns(world, s.x + (rnd() - .5) * 1800, s.z + (rnd() - .5) * 1800)[0]; if (!c) continue; o.home = c; o.a = rnd() * 6.28; o.x = c.x + Math.cos(o.a) * 60; o.z = c.z + Math.sin(o.a) * 60; o.y = Math.max(c.y, world.height(o.x, o.z)) + 70 + rnd() * 190; o.top = o.y + 40 + rnd() * 160; o.yaw = -o.a; o.v = 13; o.spin = rnd() < .5 ? 1 : -1; }
      else { const [r, d] = spots[rnd() * spots.length | 0]; o.r = r; o.d = d; o.dir = rnd() < .5 ? 1 : -1; o.side = o.lane = r.lane; o.top = kind === 'car' ? 13 + rnd() * 6 : 9 + rnd() * 7; o.v = o.top * .8; const t = along(r, o.d, o.dir); o.yaw = Math.atan2(t[0], t[1]); place(o, 0); if (kind === 'boat' && !afloat(o.x, o.z)) continue; }
      const d = Math.hypot(o.x - s.x, o.z - s.z); if (d < near || d > far || list.some(q => q.kind === kind && Math.hypot(q.x - o.x, q.z - o.z) < 110)) continue; list.push(o); return;
    }
  }
  function place(o, dt) {
    const p = on(o.r, o.d), t = along(o.r, o.d, o.dir), fade = Math.exp(-dt * 1.7), X = o.x, Z = o.z; o.bx *= fade; o.by *= fade; o.bz *= fade; o.x = p[0] - t[1] * o.side + o.bx; o.z = p[2] + t[0] * o.side + o.bz;
    if (dt) { const l = Math.hypot(o.x - X, o.z - Z), most = (o.v * 1.4 + 1.5) * dt; if (l > most) { const f = 1 - most / l, a = (X - o.x) * f, b = (Z - o.z) * f; o.x += a; o.z += b; o.bx += a; o.bz += b; } } // no sudden steps sideways
    if (o.kind === 'car') { o.y = p[1] + .06 + o.by; o.pitch += (Math.atan(t[2]) - o.pitch) * Math.min(1, dt * 6 || 1); } else { o.y = .25 + Math.sin(clock * 1.2 + o.seed) * .08 + o.v * .01; o.pitch = .01 + o.v * .003 + Math.sin(clock * 1.5 + o.seed) * .012; o.roll = Math.sin(clock * .9 + o.seed) * .03; }
    const turn = clamp(wrap(Math.atan2(t[0], t[1]) - o.yaw), -1.5 * dt, 1.5 * dt); o.yaw += turn;
  }
  // The end of a line: carry on along another one that meets it, or turn round
  function onward(o) {
    const p = on(o.r, o.d), t = [Math.sin(o.yaw), Math.cos(o.yaw)]; let best = 40, to = null;
    for (const r of rails[o.kind]) r.points.forEach((q, i) => { if (r === o.r && Math.abs(r.cum[i] - o.d) < 200) return; const d = Math.hypot(q[0] - p[0], q[2] - p[2]); if (d < best) { best = d; to = [r, r.cum[i]]; } });
    if (to) { o.r = to[0]; o.d = to[1]; const f = along(o.r, o.d, 1), straight = f[0] * t[0] + f[1] * t[1]; o.dir = o.d < 80 ? 1 : o.d > o.r.len - 80 ? -1 : Math.abs(straight) < .5 ? (rnd() < .5 ? 1 : -1) : Math.sign(straight); o.d += o.dir * 6; } else { o.dir *= -1; o.d += o.dir * 2; }
    o.side = o.lane = o.r.lane; const x = o.x, z = o.z, q = on(o.r, o.d), g = along(o.r, o.d, o.dir); o.bx = x - (q[0] - g[1] * o.side); o.bz = z - (q[2] + g[0] * o.side); o.by = o.kind === 'car' ? o.y - q[1] - .06 : 0;
  }
  function ride(o, dt, things) {
    const car = o.kind === 'car', gap = car ? 7.5 : 14, look = gap + 6 + o.v * 1.9, t = along(o.r, o.d, o.dir), t2 = along(o.r, o.d + o.dir * 28, o.dir), end = o.dir > 0 ? o.r.len - o.d : o.d; let go = o.top - Math.min(o.top - 5, Math.acos(clamp(t[0] * t2[0] + t[1] * t2[1], -1, 1)) * 17); if (end < 50) go = Math.min(go, 3 + end * .22);
    // who is in the way? Measured along the bend of the road, in my lane or the other one
    let mine = 1e9, other = false, person = false; const base = on(o.r, o.d);
    for (const b of things) { if (b === o) continue; const dx = b.x - base[0], dz = b.z - base[2]; if (dx * dx + dz * dz > 6400) continue; const f = dx * t[0] + dz * t[1]; if (f < -14 || f > 70) continue; const q = on(o.r, o.d + o.dir * f), g = along(o.r, o.d + o.dir * f, o.dir), l = (b.x - q[0]) * -g[1] + (b.z - q[2]) * g[0], w = car ? 2 : 3.6;
      if (Math.abs(l - o.r.lane) < w && f > (o.lane < 0 ? -12 : 0) && f < mine) { mine = f; person = !b.kind; } if (Math.abs(l + o.r.lane) < w && f > -12) other = true;
      if (f > 0 && f < look && Math.abs(l - o.side) < w && o.calm <= 0) go = Math.min(go, Math.max(0, (f - gap) * .7)); }
    if (go < 1 && o.v < 1.5) o.wait += dt; else if (o.v > 3) o.wait = 0;
    if (o.wait > 3 && !other && mine < 40) { o.lane = -o.r.lane; o.wait = 0; } else if (o.lane < 0 && (mine > 24 || (other && mine > 14))) o.lane = o.r.lane; // overtake what stands still, then come back
    if (o.wait > 10) { if (!person) o.calm = 3; o.wait = 0; } o.calm -= dt;
    let lane = o.lane; if (!car) { const a = o.d + o.dir * (12 + o.v), q = on(o.r, a), g = along(o.r, a, o.dir), ok = [lane, 3, 1, -1, -3, -5, 8].find(l => afloat(q[0] - g[1] * l, q[2] + g[0] * l)); if (ok === undefined) { go = 0; o.stuck = (o.stuck || 0) + dt; if (o.stuck > 2) { o.stuck = 0; const x = o.x, z = o.z; o.dir *= -1; const p = on(o.r, o.d), n = along(o.r, o.d, o.dir); o.bx = x - (p[0] - n[1] * o.side); o.bz = z - (p[2] + n[0] * o.side); } } else lane = ok; }
    o.side += clamp(lane - o.side, -1, 1) * Math.min(1, dt * 2) * Math.min(1, o.v * .3 + .2);
    if (o.hurt > 0) { o.hurt -= dt; go = 0; } o.v += clamp(go - o.v, -(o.hurt > 0 ? 30 : 11) * dt, (car ? 3 : 2.4) * dt); o.d += o.dir * o.v * dt; o.far += o.v * dt; if (o.d < 3 || o.d > o.r.len - 3) onward(o); place(o, dt);
  }
  function soar(o, dt, s) {
    const dx = o.home.x - o.x, dz = o.home.z - o.z, d = Math.hypot(dx, dz); let want; if (d > 130) want = Math.atan2(dx, dz); else want = Math.atan2(dx, dz) - o.spin * (Math.PI / 2 - clamp((d - 62) / 70, -.7, .7)); // go there, then circle
    if (d < 130 && o.y > o.top) { const c = columns(world, o.x + Math.sin(o.yaw) * 500, o.z + Math.cos(o.yaw) * 500).filter(c => Math.hypot(c.x - o.home.x, c.z - o.home.z) > 200); if (c.length) { o.home = c[rnd() * Math.min(3, c.length) | 0]; o.top = o.home.y + 170 + rnd() * 160; } else o.top = o.y + 30; }
    let ridge = 0, side = 0; for (const l of [0, 40, 90, 150]) for (const a of [-.5, 0, .5]) { const h = Math.max(0, world.height(o.x + Math.sin(o.yaw + a) * l, o.z + Math.cos(o.yaw + a) * l)); ridge = Math.max(ridge, h - l * .12); if (h + 22 > o.y) side += a || .1; }
    if (side) want = o.yaw - Math.sign(side) * 1.2; for (const q of [s, ...list]) if (q !== o && (q.kind === 'glider' || q.mode === 'fly') && Math.hypot(q.x - o.x, q.z - o.z) < 45 && Math.abs(q.y - o.y) < 25) want = Math.atan2(o.x - q.x, o.z - q.z); // steer clear of cliffs and of each other
    const turn = clamp(wrap(want - o.yaw), -1, 1) * (side ? .8 : .42); o.yaw += turn * dt; o.turn = -turn; o.roll += (-turn * .8 - o.roll) * Math.min(1, dt * 1.5); const goal = Math.max(d < 130 ? o.top + 10 : o.home.y + 90, ridge + 45), rise = clamp((goal - o.y) * .25, -2, d < 130 || goal > o.y + 20 ? 4 : 1.5); o.vy = (o.vy || 0) + (rise - (o.vy || 0)) * Math.min(1, dt);
    o.x += Math.sin(o.yaw) * o.v * dt; o.z += Math.cos(o.yaw) * o.v * dt; o.y = Math.max(o.y + o.vy * dt, Math.max(0, world.height(o.x, o.z)) + 9);
  }
  // What the player can bump into. The last value is told about it.
  function solidify() {
    const m = []; for (const o of list) { const a = Math.sin(o.yaw), b = Math.cos(o.yaw); if (o.kind === 'glider') m.push([o.x, o.z, 2.2, o.y - 1.5, o.y + 8, o]); else for (const e of o.kind === 'car' ? [1.35, -1.35] : [4, 1.4, -1]) m.push([o.x + a * e, o.z + b * e, o.kind === 'car' ? 1 : 1.15, o.y - 1, o.y + 2, o]); } world.movers = m;
  }
  const api = {
    list, get on() { return on_; }, set on(v) { on_ = v; if (!v) { list.length = 0; world.movers = []; } },
    // people for a new place; `stay` keeps those already here, except right on top of you
    gather(s, stay) { if (stay && list.length) { for (let i = list.length; i--;) if (Math.hypot(list[i].x - s.x, list[i].z - s.z) < 30) list.splice(i, 1); return solidify(); } list.length = 0; world.movers = []; if (!on_) return; for (const k in WANT) { for (let n = 0; n < WANT[k]; n++) add(k, s, n < 2 ? 60 : 120, n < 2 ? 420 : 1000); } solidify(); },
    update(dt, s) {
      if (!on_) return; clock += dt; const cars = list.filter(o => o.kind === 'car'), boats = list.filter(o => o.kind === 'boat'); if (s.mode === 'drive' || s.mode === 'walk') cars.push(s); if (s.car) cars.push(s.car); if (s.mode === 'boat') boats.push(s);
      for (const o of list) o.kind === 'glider' ? soar(o, dt, s) : ride(o, dt, o.kind === 'car' ? cars : boats);
      if ((next -= dt) < 0) { next = .8; for (let i = list.length; i--;) if (Math.hypot(list[i].x - s.x, list[i].z - s.z) > FAR + (list[i].kind === 'glider' ? 500 : 0)) list.splice(i, 1); for (const k in WANT) if (list.filter(o => o.kind === k).length < WANT[k]) add(k, s, 560, FAR - 100); }
      solidify();
    },
    // how loud the nearest engine is, 0 to 1
    near(s) { let n = 0; for (const o of list) if (o.kind !== 'glider') n = Math.max(n, smooth(95, 6, Math.hypot(o.x - s.x, o.y - s.y, o.z - s.z)) * (.35 + o.v * .035)); return n; },
  };
  return api;
}
