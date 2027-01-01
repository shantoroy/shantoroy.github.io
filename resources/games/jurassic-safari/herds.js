// Life in a group: who feeds together, who keeps watch, which hunters shadow which herd, what animals do when nothing happens, and the weather.
// No drawing here, so the tests can run it. Much of this is a guess from living birds, crocodiles and elephants; bones say little about behaviour.
import { clamp } from './world.js';

// Two kinds that feed together: [the herd, the kind that joins it]
export const TOGETHER = [['plateosaurus', 'placerias'], ['massospondylus', 'scelidosaurus'], ['camarasaurus', 'stegosaurus'], ['iguanodon', 'sauropelta'], ['edmontosaurus', 'triceratops']];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), bare = b => b.sp.plan !== 'sauropod' && b.sp.plan !== 'brachio' && b.sp.L < 13; // light enough to roll over

// Fair weather, heat, fair weather, heavy rain, and round again. rain and heat go from 0 to 1.
export class Weather {
  constructor() { this.rain = this.heat = 0; this.i = 0; this.t = 0; }
  static PLAN = [['fair', 75], ['hot', 80], ['fair', 40], ['rain', 75]];
  get kind() { return Weather.PLAN[this.i][0]; }
  set kind(k) { this.i = Weather.PLAN.findIndex(p => p[0] === k); this.t = 0; }
  update(dt) { this.t += dt; if (this.t > Weather.PLAN[this.i][1]) { this.t = 0; this.i = (this.i + 1) % Weather.PLAN.length; } for (const [k, n] of [['rain', 'rain'], ['heat', 'hot']]) this[k] = clamp(this[k] + (this.kind === n ? dt : -dt) / 9); }
}

// A group of animals that stay together. Each has its own place around the middle; the middle moves from one feeding ground to the next.
export class Herd {
  constructor(list, home) { this.home = home; this.goal = [...home]; this.x = home[0]; this.z = home[1]; this.wide = 10; this.t = 20; this.alarm = 0; this.watchT = 0; this.guard = null; this.stray = null; this.by = null; this.add(list); }
  add(list) {
    this.list = [...(this.list || []), ...list]; const gap = this.list.reduce((n, b) => n + b.sp.L * b.size, 0) / this.list.length * .75 + 3; // room for everybody
    this.list.forEach((b, i) => { b.herd = this; b.spot = [i * 2.4, Math.sqrt(i + .3) * gap * (b.young ? .7 : 1)]; });
  }
  get mixed() { return this.list.some(b => b.sp !== this.list[0].sp); }
  place(b, rain) { const tight = 1 - .5 * Math.max(this.alarm, rain), d = b.spot[1] * (b === this.stray && !this.alarm && rain < .3 ? 2.4 : 1) * tight; return [this.goal[0] + Math.cos(b.spot[0]) * d, this.goal[1] + Math.sin(b.spot[0]) * d]; }
  update(dt, life) {
    const r = life.r, n = this.list.length; let x = 0, z = 0; for (const b of this.list) { x += b.x / n; z += b.z / n; } this.x = x; this.z = z; this.wide = this.list.reduce((m, b) => Math.max(m, Math.hypot(b.x - x, b.z - z)), 4);
    this.t -= dt; this.watchT -= dt;
    if (this.watchT < 0) { const up = this.list.filter(b => !b.young && !b.act && b !== this.guard); this.guard = up[r() * up.length | 0] || this.list[0]; this.watchT = 10 + r() * 12; }
    if (this.by && !this.by.list.some(b => b.state === 'stalk' || b.state === 'rush')) this.by = null;
    const close = this.by ? Math.min(...this.by.list.map(b => this.list.reduce((m, q) => Math.min(m, Math.hypot(b.x - q.x, b.z - q.z)), 1e9))) : 1e9, was = this.alarm;
    this.alarm = clamp(this.alarm + (close < 34 || this.by?.list.some(b => b.state === 'rush') ? dt * 1.5 : -dt * .12)); if (was < .5 && this.alarm >= .5 && this.guard) { this.guard.jaw = 1.1; this.guard.rear = 1; life.say('call', this.guard); }
    if (this.t < 0 && this.alarm < .2) {
      const mud = life.sky.heat > .5 && life.mud.find(m => Math.hypot(m[0] - this.home[0], m[1] - this.home[1]) < 160); this.t = 40 + r() * 50; this.stray = r() < .65 ? this.list[r() * n | 0] : null;
      for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = mud ? 14 + r() * 8 : 20 + r() * 95, o = mud || this.home, X = o[0] + Math.cos(a) * d, Z = o[1] + Math.sin(a) * d; if (life.firm(X, Z, .45) && life.pad(X, Z) > 90) { this.goal = [X, Z]; break; } }
    }
  }
}

const drop = b => { const a = b.act; b.act = null; if (a?.mate?.act?.mate === b) a.mate.act = null; };
export const stopAct = drop;

// Something to do while standing about. Returns true when it found something.
export function pickAct(b, life) {
  const h = b.herd, r = life.r, { rain, heat } = life.sky; if (!h || h.alarm > .2 || rain > .25 || h.list.length < 2) return false;
  const free = (q, d) => q !== b && q.sp === b.sp && !q.act && q.state === 'idle' && Math.hypot(q.x - b.x, q.z - b.z) < d, size = b.sp.L * b.size;
  if (heat > .5 && !b.sp.big && bare(b) && r() < .6) { const m = life.mud.find(m => Math.hypot(m[0] - b.x, m[1] - b.z) < 120); if (m && (m[3] = (m[3] || []).filter(q => q.act?.kind === 'wallow')).length < 3) { const a = m[3].length * 2.1 + r(); m[3].push(b); b.act = { kind: 'wallow', t: 0, end: 60, x: m[0] + Math.cos(a) * 3.6, z: m[1] + Math.sin(a) * 3.6 }; return true; } }
  const luck = r();
  if (b.young && luck < .6) { const q = h.list.find(q => q.young && free(q, 60)); if (q) { b.act = { kind: 'play', t: 0, end: 15, mate: q, first: true }; q.act = { kind: 'play', t: 0, end: 15, mate: b }; return true; } }
  if (luck < .2 && bare(b) && !b.sp.big) { b.act = { kind: 'dust', t: 0, end: 9 + r() * 5 }; return true; }
  if (luck < .42) { const q = h.list.find(q => free(q, 14 + size * 1.6)); if (q) { b.act = { kind: 'groom', t: 0, end: 22, mate: q, first: true }; q.act = { kind: 'groom', t: 0, end: 22, mate: b }; return true; } }
  if (luck < .55) { const q = h.list.filter(q => free(q, 200)).sort((p, q) => Math.hypot(q.x - b.x, q.z - b.z) - Math.hypot(p.x - b.x, p.z - b.z))[0]; b.act = { kind: 'call', t: 0, end: 3.5, mate: null, to: q }; return true; }
  return false;
}

// One step of it: where to go (want, v), or which way to face, and how to hold the body
export function doAct(b, life, dt) {
  const a = b.act, was = a.t, m = a.mate, size = b.sp.L * b.size, o = { want: b.yaw, v: 0, head: .2, face: null, down: 0, roll: 0, look: 0 }, beat = s => Math.floor(was / s) !== Math.floor(a.t / s); a.t += dt;
  if (a.t > a.end || (m && m.act?.mate !== b)) { drop(b); b.t = 3 + life.r() * 6; return o; }
  const to = (x, z) => Math.atan2(x - b.x, z - b.z), dist = m ? Math.hypot(m.x - b.x, m.z - b.z) : 0;
  if (a.kind === 'dust') { o.down = 1; o.roll = Math.sin(a.t * 1.9) * .55; o.head = .35; if (beat(.3)) life.say('dust', b); }
  else if (a.kind === 'wallow') {
    if (!a.there) { const d = Math.hypot(a.x - b.x, a.z - b.z); o.want = to(a.x, a.z); o.v = b.sp.walk * 1.2; if (d < 2.2 + size * .15) { a.there = true; a.end = a.t + 16; } }
    else { o.down = 1; o.roll = Math.sin(a.t * 1.1) * .4; o.head = .45; if (beat(.5)) life.say('mud', b); }
  } else if (a.kind === 'groom') {
    const near = b.sp.R * b.size + m.sp.R * m.size + (b.sp.L + m.sp.L) * .12 + .8;
    if (dist > near + 1.5 && a.first) { o.want = to(m.x, m.z); o.v = b.sp.walk; } // one walks up, the other waits; then they stand side by side and nibble
    else if (dist < near + 3) { const side = a.first ? 1 : -1, t = to(m.x, m.z); o.face = t - side * .75; o.look = clamp(wrap(t - b.yaw), -.85, .85); o.head = .12 + .14 * Math.sin(a.t * 2.3 + side); b.jaw = Math.max(b.jaw, .22 * Math.abs(Math.sin(a.t * 7))); a.close = true; }
  } else if (a.kind === 'play') {
    const runs = a.t < 5 ? a.first : a.t < 10 ? !a.first : null;
    if (runs === null) { o.face = to(m.x, m.z); o.head = .1; if (dist > size * 1.1 + 1) { o.want = o.face; o.v = b.sp.walk * 1.6; } else { o.up = Math.max(0, Math.sin(a.t * 3.2 + (a.first ? 0 : 3.1))); if (beat(1.9)) life.say('squeak', b); } } // heads together, pushing
    else if (runs) { o.want = to(b.herd.x, b.herd.z) + 1.35 * (b.seed < .5 ? 1 : -1); if (Math.hypot(b.x - b.herd.x, b.z - b.herd.z) > b.herd.wide + 14) o.want = to(b.herd.x, b.herd.z); o.v = b.sp.run * .5; }
    else { o.want = to(m.x, m.z); o.v = dist > size * 1.3 ? b.sp.run * .52 : b.sp.walk * .6; }
  } else if (a.kind === 'call') { o.up = a.t < 2.4 ? 1 : 0; o.head = -.1; if (was === 0) { b.jaw = 1.2; life.say('call', b); } if (was < 2 && a.t >= 2 && a.to && !a.to.act && a.to.state === 'idle') a.to.act = { kind: 'call', t: 0, end: 3 }; if (a.to) o.look = clamp(wrap(to(a.to.x, a.to.z) - b.yaw), -.8, .8); }
  return o;
}

// Hunters in a pair walk along the edge of a herd and wait for one that strays. They never get it: it runs back and the herd closes up.
export function shadow(b, life, dt) {
  const pack = b.herd, r = life.r, o = { want: b.yaw, v: 0, head: .1, face: null, look: 0 };
  if (b.state !== 'stalk' && b.state !== 'rush') {
    pack.rest = (pack.rest ?? 4 + r() * 10) - dt / pack.list.length; if (pack.rest > 0 || life.sky.rain > .6) return null;
    let best = null, d = 420; for (const h of life.herds) { if (h === pack || h.list[0].sp.big || h.list[0].sp.eats !== 'plants' || h.list[0].sp.land !== b.sp.land || h.by || h.list.length < 3) continue; const l = Math.hypot(h.x - b.x, h.z - b.z); if (l < d && life.pad(h.x, h.z) > 130) { d = l; best = h; } }
    if (!best) { pack.rest = 20; return null; } pack.prey = best; best.by = pack; pack.wait = 22 + r() * 20; pack.side = Math.atan2(b.z - best.z, b.x - best.x); for (const q of pack.list) if (q.state === 'idle' || q.state === 'roam') { drop(q); q.state = 'stalk'; q.t = 120; }
    if (b.state !== 'stalk') return null;
  }
  const h = pack.prey, i = pack.list.indexOf(b), over = () => { for (const q of pack.list) if (q.state === 'stalk' || q.state === 'rush') { q.state = 'idle'; q.t = 2 + r() * 4; } pack.rest = 45 + r() * 50; pack.prey = null; };
  if (!h || b.t < 0) { over(); return o; }
  if (b.state === 'stalk') {
    if (i === 0) { pack.side += dt * .025; pack.wait -= dt; }
    const a = pack.side + i * .42, d = h.wide + 16 + b.sp.L, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d, l = Math.hypot(x - b.x, z - b.z); o.look = clamp(wrap(Math.atan2(h.x - b.x, h.z - b.z) - b.yaw), -.8, .8); o.head = .3;
    if (l > 4 + b.sp.L * .3) { o.want = Math.atan2(x - b.x, z - b.z); o.v = b.sp.walk * (l > 60 ? 1.9 : 1.15); } else o.face = Math.atan2(h.x - b.x, h.z - b.z);
    if (i === 0 && pack.wait < 0) { // the one that stands furthest out, on this side
      let stray = null, far = Math.max(7, h.wide * .55); for (const q of h.list) { const out = Math.hypot(q.x - h.x, q.z - h.z), gap = Math.hypot(q.x - b.x, q.z - b.z); if (out > far && gap < 75 + b.sp.L) { far = out; stray = q; } }
      if (!stray) pack.wait = 8; else { pack.target = stray; drop(stray); stray.state = 'rejoin'; stray.t = 9; h.alarm = Math.max(h.alarm, .6); b.jaw = 1.1; life.say('call', b); for (const q of pack.list) if (q.state === 'stalk') { q.state = 'rush'; q.t = 7; } }
    }
  } else {
    const q = pack.target, l = Math.hypot(q.x - b.x, q.z - b.z), stop = b.sp.L * .8 + q.sp.L * q.size * .6 + 3; o.want = Math.atan2(q.x - b.x, q.z - b.z); o.v = b.sp.run * (i ? .72 : .85); b.jaw = Math.max(b.jaw, .5); if (l < stop + 6) o.v *= .4;
    if (b.t < 0 || l < stop || Math.hypot(b.x - h.x, b.z - h.z) < b.sp.L + 6) { b.jaw = 1.1; life.say('call', b); const big = h.list.filter(p => !p.young).sort((p, g) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(g.x - b.x, g.z - b.z))[0]; if (big) { big.rear = 1; big.jaw = 1.1; big.face = { b, t: 5 }; life.say('call', big); } h.alarm = 1; over(); pack.failed = 6; }
  }
  return o;
}

// What is this animal doing, in one word? For the guide and the binoculars
export function doing(b, life) {
  if (b.state === 'leap') return b.out ? 'leap' : ''; if (b.sp.kind !== 'land') return ''; if (b.state === 'hunt') return 'hunt'; if (b.state === 'rush' || b.state === 'rejoin') return 'rush'; if (b.state === 'stalk') return Math.hypot(b.herd.prey?.x - b.x, b.herd.prey?.z - b.z) < (b.herd.prey?.wide || 0) + 60 ? 'shadow' : '';
  const a = b.act; if (a) return a.kind === 'wallow' && !a.there ? '' : a.kind === 'groom' && !a.close ? '' : a.kind;
  const h = b.herd; if (!h || h.list.length < 2) return ''; if (life.sky.rain > .7 && b.state === 'idle') return 'huddle'; if (h.guard === b && b.state === 'idle' && !b.sp.big) return 'guard'; return h.mixed ? 'mixed' : '';
}
