// Who lives where, and how they behave. No drawing here, so the tests can run it.
// Hunters go for anything they can see. In or on something (car, boat, paraglider, helicopter) you only get knocked about. On foot you get eaten.
// Nobody hunts at a helipad: the lights and the noise keep them away.
import { ISLANDS, clamp, smooth, random } from './world.js';
import { SPECIES, speciesOf } from './species.js';
import { TOGETHER, Weather, Herd, pickAct, doAct, stopAct, shadow } from './herds.js';
export { SPECIES, speciesOf };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), FAR = 950, SAFE = 58;
const LEAPS = sp => sp.kind === 'sea' && !sp.shallow && sp.plan !== 'turtle' && !(sp.shape.neck > 2); // not the crocodiles of the shallows, turtles or long necks
const RIDES = new Set(['drive', 'boat', 'fly', 'heli']);

export class Life {
  constructor(world, seed = 11) {
    this.world = world; this.r = random(seed); this.list = []; this.events = []; this.calm = 0; this.threat = null; this.far = 1; this.hop = 5;
    this.herds = []; this.sky = new Weather(); this.mud = []; const r = this.r, packs = new Map();
    for (const sp of SPECIES) { const p = ISLANDS.find(i => i.id === sp.land), size = sp.herd || 1, mine = []; let lead = null;
      for (let i = 0; i < sp.n; i++) { const first = i % size === 0, q = sp.kind === 'sea' ? this.seaSpot(p, sp) : this.landSpot(p, sp, first ? null : lead), b = this.born(sp, q); if (first) { lead = q; mine.push([]); } mine.at(-1).push(b); this.list.push(b); }
      if (sp.kind !== 'land' || size < 2) continue;
      for (const l of mine) if (!sp.big && l.length > 2) for (const b of l.slice(l.length > 3 ? -2 : -1)) { b.young = true; b.size = .42 + r() * .12; } // the young ones
      packs.set(sp.id, mine.filter(l => l.length > 1).map(l => { const h = new Herd(l, l[0].home); this.herds.push(h); return h; })); }
    const move = (b, q) => { [b.x, b.z] = b.home = b.goal = q; b.y = this.world.height(...q); };
    for (const [host, guest] of TOGETHER) packs.get(guest).slice(0, packs.get(host).length).forEach((g, i) => { const h = packs.get(host)[i]; for (const b of g.list) move(b, this.landSpot(ISLANDS.find(p => p.id === b.sp.land), b.sp, h.home)); h.add(g.list); this.herds.splice(this.herds.indexOf(g), 1); });
    packs.get('allosaurus').forEach((g, i) => { const h = packs.get('camarasaurus')[i]; for (let n = 0; h && n < 60; n++) { const a = r() * 6.28, d = 110 + r() * 110, x = h.home[0] + Math.cos(a) * d, z = h.home[1] + Math.sin(a) * d; if (this.pad(x, z) < 380 || !this.firm(x, z) || !this.open(x, z)) continue; g.home = [x, z]; g.goal = [x, z]; for (const b of g.list) move(b, [x + r() * 14, z + r() * 14]); break; } }); // a pair beside each of those herds
    for (const h of this.herds) if (!h.list[0].sp.big) for (let n = 0; n < 40; n++) { const a = r() * 6.28, d = 30 + r() * 80, x = h.home[0] + Math.cos(a) * d, z = h.home[1] + Math.sin(a) * d; if (!this.firm(x, z, .13) || this.pad(x, z) < 110 || this.mud.some(m => Math.hypot(m[0] - x, m[1] - z) < 40)) continue; this.mud.push([x, z, 6 + r() * 2.5]); break; }
    world.mud = this.mud;
  }
  born(sp, [x, z]) { const r = this.r, y = sp.kind === 'sea' ? -2 : this.world.height(x, z) + (sp.kind === 'air' ? 40 + r() * 60 : 0); return { sp, x, y, z, yaw: r() * 6.28, v: 0, vy: 0, home: [x, z], goal: [x, z], state: 'idle', t: r() * 12, cool: 0, tired: 0, phase: r() * 6.28, amp: 0, jaw: 0, neck: 0, look: 0, bank: 0, pitch: 0, hurt: 0, rear: 0, down: 0, roll: 0, act: null, herd: null, young: false, seed: r(), size: .94 + r() * .12, ring: 50 + r() * 110, high: 30 + r() * 50, spin: r() < .5 ? 1 : -1, near: 1e9 }; }
  pad(x, z) { let d = 1e9; for (const p of this.world.stops) d = Math.min(d, Math.hypot(x - p.x, z - p.z)); return d; }
  quay(x, z) { let d = 1e9; for (const p of this.world.stops) d = Math.min(d, Math.hypot(x - p.water.x, z - p.water.z)); return d; }
  firm(x, z, steep = .62) { return this.world.height(x, z) > .9 && Math.hypot(...this.world.slope(x, z, 6)) < steep; }
  open(x, z) { for (const r of [18, 45]) { let n = 0; for (let i = 0; i < 8; i++) if (this.firm(x + Math.cos(i * .785) * r, z + Math.sin(i * .785) * r)) n++; if (n < 6) return false; } return true; } // not a ledge
  landSpot(p, sp, near) { const r = this.r, away = sp.big ? 380 : 150; for (let i = 0; i < 4000; i++) { const a = r() * 6.28, d = near ? 12 + r() * 45 : Math.sqrt(r()) * p.r * .88, x = (near ? near[0] : p.x) + Math.cos(a) * d, z = (near ? near[1] : p.z) + Math.sin(a) * d; if (this.firm(x, z) && this.world.height(x, z) < p.line && this.open(x, z) && ((near && !sp.big) || this.pad(x, z) > away * (near ? .85 : 1))) return [x, z]; } /* a tight spot: stand close, step apart later */ if (near) return [near[0] + r() * 4 - 2, near[1] + r() * 4 - 2]; throw new Error('no room for ' + sp.id); }
  seaSpot(p, sp) { const r = this.r, [lo, hi] = sp.shallow ? [-9, -3.5] : [-33, -8]; for (let i = 0; i < 4000; i++) { const a = r() * 6.28, d = p.r * (sp.shallow ? .5 + r() * .7 : .9 + r() * .65), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, h = this.world.height(x, z); if (h < hi && h > lo && this.quay(x, z) > 130) return [x, z]; } throw new Error('no sea near ' + p.id); }

  // Move everything near the player. s is the player's state; it is only changed when something hits it.
  update(dt, s) {
    this.events.length = 0; this.clock = (this.clock || 0) + dt; this.calm = Math.max(0, this.calm - dt); this.charge = this.threat?.sp.kind === 'land' && this.threat.v > 4 ? this.threat : null; this.threat = null; const near = [], movers = [];
    s.safe = this.pad(s.x, s.z) < SAFE || (s.mode === 'boat' && this.quay(s.x, s.z) < 60);
    this.sky.update(dt); const busy = new Set();
    for (const b of this.list) {
      b.near = Math.hypot(b.x - s.x, b.z - s.z); if (b.near > FAR * this.far) continue; near.push(b); if (b.herd && !busy.has(b.herd)) { busy.add(b.herd); b.herd.update(dt, this); }
      b.t -= dt; b.cool = Math.max(0, b.cool - dt); b.tired = Math.max(0, b.tired - dt); b.jaw += (0 - b.jaw) * Math.min(1, dt * (b.sp.L > 3 ? .9 : 3));
      if (b.sp.kind === 'land') this.walker(b, dt, s); else if (b.sp.kind === 'air') this.flyer(b, dt, s); else if (b.state === 'leap') this.leaper(b, dt, s); else { b.roll *= 1 - Math.min(1, dt * 1.5); this.swimmer(b, dt, s); }
      if ((b.state === 'hunt' || b.state === 'lunge') && (!this.threat || b.near < this.threat.near)) this.threat = b;
      if (this.r() < dt * (b.sp.big ? .012 : .006)) { b.jaw = 1.1; this.say('call', b); }
    }
    this.show(dt, s, near);
    for (let i = 0; i < near.length; i++) { const a = near[i]; if (a.sp.kind === 'air') continue; // nobody stands inside anybody else
      for (let j = i + 1; j < near.length; j++) { const b = near[j]; if (b.sp.kind !== a.sp.kind) continue; const dx = a.x - b.x, dz = a.z - b.z, m = a.sp.R + b.sp.R + (a.sp.L + b.sp.L) * .12; if (Math.abs(dx) > m || Math.abs(dz) > m) continue; const d = Math.hypot(dx, dz) || .01; if (d < m) { const f = (m - d) * .5 * Math.min(1, dt * 4) / d; a.x += dx * f; a.z += dz * f; b.x -= dx * f; b.z -= dz * f; } }
      if (a.near < 70 && a.sp.kind === 'land') for (const e of a.sp.L > 4 ? [-.2, .02, .22] : [0]) movers.push([a.x + Math.sin(a.yaw) * a.sp.L * e, a.z + Math.cos(a.yaw) * a.sp.L * e, a.sp.R * a.size, a.y - .5, a.y + a.sp.tall * a.size, a]); }
    this.world.movers = movers; return near;
  }
  say(type, b) { this.events.push({ type, b }); }
  calmDown(b, sec) { b.state = 'idle'; b.t = 0; b.tired = sec; }
  // Somebody has been reached
  strike(b, s, push) {
    b.jaw = 1; b.cool = 2.4; b.bites = (b.bites || 0) + 1; if (!RIDES.has(s.mode)) { this.say('eaten', b); this.calm = 6; this.calmDown(b, 30); return; }
    const a = b.yaw, k = clamp(b.sp.L / 10, .5, 1.3); s.hit = Math.max(s.hit || 0, push * k); this.say('bite', b);
    if (s.mode === 'fly') { s.vy = Math.min(s.vy, -5 * k); s.yaw += (this.r() - .5) * 1.2; s.roll += (this.r() < .5 ? -1 : 1) * .5; s.landing = null; } else if (s.mode === 'heli') { s.vy -= 3 * k; s.roll += (this.r() < .5 ? -1 : 1) * .3; s.yaw += (this.r() - .5) * .5; }
    else if (s.mode === 'boat') { s.v *= .55; s.roll += (this.r() < .5 ? -1 : 1) * .4; s.pitch += .15; s.yaw += (this.r() - .5) * .7; } else { s.v *= .6; s.sx = (s.sx || 0) + Math.sin(a) * 5 * k; s.sz = (s.sz || 0) + Math.cos(a) * 5 * k; s.roll += (this.r() < .5 ? -1 : 1) * .12; }
    if (b.bites >= 3) { b.bites = 0; this.calmDown(b, 22 + this.r() * 15); } // loses interest: this thing cannot be eaten
  }
  turnTo(b, want, rate, dt) { const d = wrap(want - b.yaw), q = clamp(d, -rate * dt, rate * dt); b.yaw += q; b.bank += (clamp(d, -1, 1) - b.bank) * Math.min(1, dt * 3); return Math.abs(d); }

  walker(b, dt, s) {
    const sp = b.sp, w = this.world, up = s.y - w.height(s.x, s.z), foot = s.mode === 'walk', low = up < 22 && (s.mode === 'fly' || s.mode === 'heli'), r = this.r;
    if (b.hurt > 0) { b.hurt = 0; if (!sp.big && sp.L < 15) { b.state = 'flee'; b.t = 4; } }
    // choose what to do
    const fair = !s.safe && !this.calm && s.mode !== 'boat' && (foot || (s.mode === 'drive' && b.near < 85) || (s.mode === 'fly' && up < 14));
    if (sp.big && b.state !== 'hunt' && fair && !b.tired && b.near < sp.sense * (foot && Math.abs(s.v) > 6 ? 1.25 : 1)) { b.state = 'hunt'; b.t = 22; b.bites = 0; b.stuck = 0; b.jaw = 1; this.say('seen', b); }
    if (!sp.big && sp.L < 12 && b.state !== 'flee' && this.charge && this.charge !== b && Math.hypot(b.x - this.charge.x, b.z - this.charge.z) < 22 + this.charge.sp.L) { b.state = 'flee'; b.t = 4; }
    if (!sp.big && sp.L < 12 && b.state !== 'flee' && (foot ? b.near < 7 + sp.L * .4 : b.near < (low ? 45 : Math.abs(s.v) > 3 ? 24 : 0) && up < 25)) { b.state = 'flee'; b.t = 3 + r() * 3; }
    let want = b.yaw, v = 0, head = 0, face = null, down = 0, roll = 0, watching = null; const h = b.herd, rain = this.sky.rain, near = h && !sp.big ? h.place(b, rain) : null;
    if (b.act && (b.state !== 'idle' || (h.alarm > .5 && !sp.big) || rain > .4)) stopAct(b);
    const pair = sp.big && h && b.state !== 'hunt' && !b.act && !this.calm ? shadow(b, this, dt) : null;
    if (b.state === 'hunt') {
      if (!fair || b.t < 0 || b.near > sp.sense * 1.8 || b.stuck > 3) this.calmDown(b, foot ? 9 : 16);
      else { const lead = clamp(b.near / 30, 0, .8); want = Math.atan2(s.x + Math.sin(s.yaw) * s.v * lead - b.x, s.z + Math.cos(s.yaw) * s.v * lead - b.z); v = sp.run; const mx = b.x + Math.sin(b.yaw) * sp.L * .38, mz = b.z + Math.cos(b.yaw) * sp.L * .38, reach = Math.min(Math.hypot(mx - s.x, mz - s.z), b.near), grab = (foot ? 1.1 : 2.4) + sp.L * .09;
        if (b.near < sp.L * .5) v *= .45; b.look = clamp(wrap(want - b.yaw), -.7, .7); head = b.near < sp.L ? .35 : .1; if (b.near < 14) b.jaw = Math.max(b.jaw, .55);
        if (reach < grab && up < sp.tall + 2 && !b.cool) this.strike(b, s, 4.5); }
    } else if (b.state === 'flee') { want = Math.atan2(b.x - s.x, b.z - s.z) + Math.sin(b.phase * .1) * .3; v = sp.run; if (b.t < 0) { b.state = 'idle'; b.t = 3; } }
    else if (pair) { ({ want, v, head, face } = pair); watching = pair.look; }
    else if (b.state === 'stalk' || b.state === 'rush') { b.state = 'idle'; b.t = 3; }
    else if (b.state === 'rejoin') { want = Math.atan2(h.x - b.x, h.z - b.z); v = sp.run * .9; if (b.t < 0 || Math.hypot(h.x - b.x, h.z - b.z) < h.wide * .45 + 3) { b.state = 'idle'; b.t = 4; } }
    else if (b.act) { const o = doAct(b, this, dt); ({ want, v, head, face, down, roll } = o); watching = o.look; if (o.up) b.rear += (o.up - b.rear) * Math.min(1, dt * 6); }
    else if (b.face) { b.face.t -= dt; face = Math.atan2(b.face.b.x - b.x, b.face.b.z - b.z); if (b.face.t < 0) b.face = null; }
    else if (near && b.state === 'roam') { const dx = near[0] - b.x, dz = near[1] - b.z, d = Math.hypot(dx, dz); want = Math.atan2(dx, dz); v = d > 45 || h.alarm > .5 || rain > .3 ? Math.min(sp.walk * 1.9, sp.run) : sp.walk; if (b.t < 0 || d < 2.5 + sp.L * .2) { b.state = 'idle'; b.t = 5 + r() * 12; } }
    else if (near) { const d = Math.hypot(near[0] - b.x, near[1] - b.z), hurry = h.alarm > .4 || rain > .4; // feeding, with one of them on watch
      if (d > 7 + sp.L * .45 && (b.t < 0 || hurry || d > 30 + sp.L)) { b.state = 'roam'; b.t = 50; } else if (b.t < 0) { b.t = 4 + r() * 9; pickAct(b, this); }
      if (h.alarm > .3 && h.by) { const e = h.by.list[0]; face = b.young ? null : Math.atan2(e.x - b.x, e.z - b.z); head = .05; } else if (rain > .5) { face = Math.atan2(h.x - b.x, h.z - b.z); head = .3; } else if (b === h.guard) { head = -.06; watching = Math.sin(this.clock * .5 + b.seed * 6) * .8; } else head = sp.eats === 'plants' ? 1 : .2; }
    else if (b.state === 'roam') { const dx = b.goal[0] - b.x, dz = b.goal[1] - b.z; want = Math.atan2(dx, dz); v = sp.walk; if (b.t < 0 || Math.hypot(dx, dz) < 4 + sp.L * .3) { b.state = 'idle'; b.t = 5 + r() * 14; } }
    else if (b.t < 0 && !(h && pickAct(b, this))) { for (let i = 0; i < 6; i++) { const a = r() * 6.28, d = 15 + r() * 85, x = b.home[0] + Math.cos(a) * d, z = b.home[1] + Math.sin(a) * d; if (this.firm(x, z)) { b.goal = [x, z]; break; } } b.state = 'roam'; b.t = 50; } else head = sp.eats === 'plants' ? 1 : 0;
    if (watching !== null) b.look += (watching - b.look) * Math.min(1, dt * 2); else if (b.state !== 'hunt') { const toYou = wrap(Math.atan2(s.x - b.x, s.z - b.z) - b.yaw), watch = b.near < 25 + sp.L * 2 && Math.abs(toYou) < 1.5 && s.mode !== 'none'; if (watch && b.state === 'idle') head = Math.min(head, .1); b.look += ((watch ? clamp(toYou, -.8, .8) : Math.sin(b.seed * 9 + b.t * .25) * .25) - b.look) * Math.min(1, dt * 1.5); }
    b.neck += (head - b.neck) * Math.min(1, dt * 1.6); b.rear += ((b.jaw > .45 && sp.L > 3 && b.state !== 'hunt' ? 1 : 0) - b.rear) * Math.min(1, dt * 3);
    // find a way: no cliffs, no water, and for hunters no helipad
    const ok = (x, z) => this.firm(x, z, b.state === 'hunt' ? 1 : .62) && (!sp.big || this.pad(x, z) > SAFE - 6);
    if (v > 0) { const far = 2 + sp.L * .45 + b.v * .5; let free = false; for (const a of [0, .45, -.45, .95, -.95, 1.6, -1.6, 2.4, -2.4, 3.1]) if (ok(b.x + Math.sin(want + a) * far, b.z + Math.cos(want + a) * far)) { want += a; free = true; break; } if (!free) v = 0;
      const off = this.turnTo(b, want, (sp.turn || clamp(2.1 - sp.L * .075, .35, 2)) * (b.state === 'hunt' ? 1.5 : 1), dt); if (off > 1) v *= .4; } else if (face !== null && !down) { if (this.turnTo(b, face, .7, dt) > .15) v = Math.min(.5, sp.walk * .3); }
    b.down += (down - b.down) * Math.min(1, dt * 1.6); b.roll += (roll * b.down - b.roll) * Math.min(1, dt * 4);
    b.v += (v - b.v) * Math.min(1, dt * (v > b.v ? 1.1 : 2.4)); const nx = b.x + Math.sin(b.yaw) * b.v * dt, nz = b.z + Math.cos(b.yaw) * b.v * dt;
    if (ok(nx, nz) || (!ok(b.x, b.z) && w.height(nx, nz) > .5)) { b.x = nx; b.z = nz; if (b.state === 'hunt') b.stuck = b.v > .8 || b.near < sp.L ? 0 : b.stuck + dt; } else { b.v *= .5; b.stuck = (b.stuck || 0) + dt; if (b.state === 'roam' && b.stuck > 2) { b.state = 'idle'; b.t = 2; b.stuck = 0; } }
    if (b.near < 260) for (const [x, z, R, lo, hi] of w.things.get(Math.floor(b.x / 256) + ',' + Math.floor(b.z / 256)) || []) { const dx = b.x - x, dz = b.z - z, m = R + sp.R; if (Math.abs(dx) > m || Math.abs(dz) > m || hi < b.y + .6) continue; const d = Math.hypot(dx, dz) || .01; if (d < m) { const k = Math.min(m - d, 6 * dt) / d; b.x += dx * k; b.z += dz * k; } } // round the trunks
    const e = sp.L * .2, f = w.height(b.x + Math.sin(b.yaw) * e, b.z + Math.cos(b.yaw) * e), g = w.height(b.x - Math.sin(b.yaw) * e, b.z - Math.cos(b.yaw) * e); b.y += ((f + g) / 2 - b.y) * Math.min(1, dt * 10); b.pitch += (Math.atan((f - g) / (2 * e)) - b.pitch) * Math.min(1, dt * 5);
    const old = b.phase; { const reach = sp.eats === 'meat' ? .5 : .36, stride = 4 * sp.hip * Math.sin(reach * Math.max(.5, b.amp)) * (1 + .5 * smooth(sp.walk, sp.run, b.v)); b.phase += dt * 6.283 * Math.min(b.v / stride, 2.6 / Math.sqrt(sp.hip)); } b.amp += (clamp(b.v / sp.walk, 0, 1) * (.55 + .45 * smooth(sp.walk, sp.run, b.v)) - b.amp) * Math.min(1, dt * 5);
    if (sp.L > 7 && b.v > .5 && Math.floor(old / Math.PI) !== Math.floor(b.phase / Math.PI)) this.say('step', b);
  }

  flyer(b, dt, s) {
    const sp = b.sp, w = this.world, r = this.r, ground = Math.max(0, w.height(b.x, b.z)), reachY = s.y + (s.mode === 'walk' ? 1 : .5), d3 = Math.hypot(b.near, b.y - reachY), fair = sp.big && !s.safe && !this.calm; let want, v = sp.walk, climb;
    const range = s.mode === 'fly' ? 260 : s.mode === 'heli' ? 170 : sp.sense;
    if (b.state !== 'hunt' && fair && !b.tired && d3 < range && r() < dt * .22) { b.state = 'hunt'; b.t = 13; b.bites = 0; b.jaw = 1; this.say('seen', b); }
    if (b.state === 'hunt') {
      if (!fair || b.t < 0 || d3 > range * 1.8) { this.calmDown(b, 14 + r() * 12); }
      const time = clamp(d3 / sp.run, 0, 1.2), X = s.x + Math.sin(s.yaw) * s.v * time, Z = s.z + Math.cos(s.yaw) * s.v * time; want = Math.atan2(X - b.x, Z - b.z); v = sp.run; climb = clamp((reachY - b.y) / Math.max(.4, b.near / sp.run), -16, 12); if (d3 < 40) b.jaw = Math.max(b.jaw, .6);
      if (d3 < 2 + sp.L * .17 && !b.cool) { this.strike(b, s, 5); this.calmDown(b, 15 + r() * 14); b.vy = 6; }
    } else { const dx = b.x - b.home[0], dz = b.z - b.home[1], d = Math.hypot(dx, dz) || 1, a = Math.atan2(dx, dz); want = a + b.spin * (Math.PI / 2 + clamp((d - b.ring) / b.ring, -1, 1) * 1.1); climb = clamp((ground + b.high * (sp.big ? 1.5 : 1) + Math.sin(b.phase * .03) * 12 - b.y) * .4, -5, 5); if (sp.big && b.tired > 10) climb = 6; }
    this.turnTo(b, want, b.state === 'hunt' ? 1.9 : .8, dt); b.v += (v - b.v) * Math.min(1, dt * 1.2); b.vy += (climb - b.vy) * Math.min(1, dt * 2.2); b.x += Math.sin(b.yaw) * b.v * dt; b.z += Math.cos(b.yaw) * b.v * dt; b.y = Math.max(Math.max(0, w.height(b.x, b.z)) + 1 + sp.L * .05, b.y + b.vy * dt);
    b.pitch += (clamp(b.vy / 20, -.7, .5) - b.pitch) * Math.min(1, dt * 3); const beat = b.vy > .5 || b.state === 'hunt' ? 1 : .3 + .3 * Math.sin(b.phase * .07); b.amp += (beat - b.amp) * Math.min(1, dt * 2); b.phase += dt * 6.283 * (3.4 / Math.sqrt(1 + sp.L)) * (b.state === 'hunt' ? 1.4 : 1); b.neck = b.look = 0;
  }

  swimmer(b, dt, s) {
    const sp = b.sp, w = this.world, r = this.r, shore = w.height(s.x, s.z), wade = s.mode === 'walk' && shore < 1.5, skim = (s.mode === 'fly' || s.mode === 'heli') && shore < -2 && s.y < 9, fair = !s.safe && !this.calm && (s.mode === 'boat' || wade || skim), deep = b.state === 'hunt' ? -1.5 : sp.shallow ? -2.2 : -5;
    if (b.state !== 'hunt' && b.state !== 'lunge' && fair && !b.tired && b.near < (wade ? 85 : sp.sense)) { b.state = 'hunt'; b.t = wade ? 30 : 20; b.bites = 0; this.say('seen', b); }
    let want, v = sp.walk * (sp.shallow ? .45 : 1), y = sp.shallow ? -.25 : -1.1 - sp.L * .06 - (Math.sin(b.phase * .11) * .5 + .5) * 2.6; const to = Math.atan2(s.x - b.x, s.z - b.z), mouth = Math.hypot(b.x + Math.sin(b.yaw) * sp.L * .4 - s.x, b.z + Math.cos(b.yaw) * sp.L * .4 - s.z), hull = s.mode === 'boat' ? [-3, -1, 1, 3].map(e => [s.x + Math.sin(s.yaw) * e, s.z + Math.cos(s.yaw) * e]) : null, near = hull ? Math.min(...hull.map(([x, z]) => Math.hypot(b.x + Math.sin(b.yaw) * sp.L * .4 - x, b.z + Math.cos(b.yaw) * sp.L * .4 - z))) : Math.min(mouth, b.near);
    if (b.state === 'lunge') { want = to; v = 15; y = .2; b.jaw = 1; if (fair && near < 2.2 + sp.L * .06) this.strike(b, s, 5); else if (b.t < 0 || !fair) { this.calmDown(b, 12); b.back = 3; } }
    else if (b.state === 'hunt') {
      want = to; v = sp.run * (wade && b.near < 40 ? .55 : 1); y = b.near < 45 ? .1 : -1.6; if (near < 30) b.jaw = Math.max(b.jaw, .6);
      if (!fair || b.t < 0 || b.near > sp.sense * 2) this.calmDown(b, 12); else if (wade && near < 24) { b.state = 'lunge'; b.t = 1.8; } else if (!wade && !b.cool && near < 2.6 + sp.L * .12) { this.strike(b, s, 6); b.vy = 5; }
    } else { const dx = b.goal[0] - b.x, dz = b.goal[1] - b.z; want = Math.atan2(dx, dz); if (Math.hypot(dx, dz) < 25 || b.t < 0) { b.state = 'roam'; b.t = 60; for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = 60 + r() * 200, x = b.home[0] + Math.cos(a) * d, z = b.home[1] + Math.sin(a) * d; if (w.height(x, z) < (sp.shallow ? -3 : -8)) { b.goal = [x, z]; break; } } } }
    const wet = (x, z) => w.height(x, z) < deep, far = 4 + sp.L * .5; if (b.state !== 'lunge') for (const a of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.6, -2.6]) if (wet(b.x + Math.sin(want + a) * far, b.z + Math.cos(want + a) * far)) { want += a; break; }
    this.turnTo(b, want, b.state === 'hunt' ? 1.3 : b.state === 'lunge' ? 2.5 : .6, dt); b.v += (v - b.v) * Math.min(1, dt * (b.state === 'lunge' ? 5 : 1.2)); const nx = b.x + Math.sin(b.yaw) * b.v * dt, nz = b.z + Math.cos(b.yaw) * b.v * dt, h = w.height(nx, nz);
    if (b.state === 'lunge' ? h < 1.2 : h < deep * .8 || h < w.height(b.x, b.z)) { b.x = nx; b.z = nz; } else b.v *= .6;
    this.solid(b, s);
    const floor = Math.min(.4, w.height(b.x, b.z) + sp.L * .05); b.vy += ((Math.max(y, b.state === 'lunge' ? floor : Math.min(.1, floor)) - b.y) * 2.5 - b.vy) * Math.min(1, dt * 2.5); b.y += b.vy * dt; b.pitch += (clamp(b.vy * .06, -.4, .4) - b.pitch) * Math.min(1, dt * 3); b.phase += dt * (1.2 + b.v * .42); b.amp += (clamp(.45 + b.v / sp.run * .6, 0, 1) - b.amp) * Math.min(1, dt * 2); b.neck = b.look = 0;
  }
  solid(b, s) {
    const sp = b.sp; if (s.mode !== 'boat') return; const hull = [-3, -1, 1, 3].map(e => [s.x + Math.sin(s.yaw) * e, s.z + Math.cos(s.yaw) * e]); if (b.near < sp.L + 6 && b.y > -2 - sp.R * 2) for (const e of [-.3, -.1, .1, .3, .44]) for (const [x, z] of hull) { const dx = b.x + Math.sin(b.yaw) * sp.L * e - x, dz = b.z + Math.cos(b.yaw) * sp.L * e - z, d = Math.hypot(dx, dz) || .01, m = 1.5 + sp.R * (Math.abs(e) > .25 ? .6 : 1); if (d < m) { b.x += dx * (m - d) / d; b.z += dz * (m - d) / d; } } // the boat is solid
  }

  // ---- Leaping. Every few seconds one of the big swimmers throws itself out of the water, where you are likely to see it
  deepWay(b, yaw, s) { // deep water all the way, and nobody in the way where it comes down
    const sp = b.sp, v = this.pace(sp), low = s.mode === 'boat' || (s.mode !== 'walk' && s.y < 22), sx = Math.sin(yaw), sz = Math.cos(yaw);
    for (let d = -sp.L * .5; d < sp.L * .5 + 52; d += 7) { const x = b.x + sx * d, z = b.z + sz * d, t = Math.max(0, d / v); if (this.world.height(x, z) > -(7 + sp.L * .16)) return false; if (low) for (const q of [0, t]) if (Math.hypot(x - s.x - Math.sin(s.yaw) * s.v * q, z - s.z - Math.cos(s.yaw) * s.v * q) < 14 + sp.L * .3) return false; } return true;
  }
  pace(sp) { return clamp(sp.run * .55, 6, 9); }
  show(dt, s, near) {
    if (s.mode === 'none' || (this.hop -= dt) > 0) return; this.hop = 1.5; const r = this.r, fits = b => LEAPS(b.sp) && (b.state === 'idle' || b.state === 'roam') && !(b.rest > this.clock), away = b => Math.abs(wrap(Math.atan2(b.x - s.x, b.z - s.z) - s.yaw));
    let pick = null, most = 0; for (const b of near) if (b.near > 55 && b.near < 270 && fits(b) && away(b) < .75) { const q = r() * (s.y > 20 ? b.sp.L ** 2 : 6 + b.sp.L); if (q > most) { most = q; pick = b; } }
    if (!pick) { // nobody there: one from further away swims in, deep down where you cannot see it
      const home = ISLANDS.reduce((m, p) => Math.hypot(p.x - s.x, p.z - s.z) - p.r < Math.hypot(m.x - s.x, m.z - s.z) - m.r ? p : m).id, far = this.list.filter(b => fits(b) && b.sp.land === home && b.sp.L > (s.y > 20 ? 8 : 4) && b.near > 480); if (!far.length) return; const b = far[r() * far.length | 0], was = [b.x, b.z];
      for (let i = 0; i < 24 && !pick; i++) { const a = s.yaw + (r() - .5) * 1.1, d = 65 + r() * 130 + Math.abs(s.v) * 3; b.x = s.x + Math.sin(a) * d; b.z = s.z + Math.cos(a) * d; if (this.world.height(b.x, b.z) < -9 && this.quay(b.x, b.z) > 70 && this.deepWay(b, a + Math.PI / 2, s)) { pick = b; b.near = d; b.y = -7 - b.sp.L * .12; b.yaw = a + Math.PI / 2; b.vy = 0; b.home = b.goal = [b.x, b.z]; } } if (!pick) { [b.x, b.z] = was; return; } }
    if (!this.leap(pick, s)) return; this.hop = 7 + r() * 9; let n = 0; for (const b of near) if (b !== pick && b.sp === pick.sp && fits(b) && n < 3 && Math.hypot(b.x - pick.x, b.z - pick.z) < 70 && this.leap(b, s, pick.goTo)) b.t += .5 + ++n * .6; // its friends follow
  }
  leap(b, s, yaw) { // sideways to you looks best
    const across = Math.atan2(b.x - s.x, b.z - s.z) + Math.PI / 2; for (const a of yaw !== undefined ? [yaw] : [b.yaw, across, across + Math.PI, across + .6, across - .6, across + 2.5, across - 2.5]) if (this.deepWay(b, a, s)) { b.state = 'leap'; b.stage = 0; b.goTo = a; b.t = 1.5; b.rest = this.clock + 35 + this.r() * 30; return true; } return false;
  }
  leaper(b, dt, s) {
    const sp = b.sp, v = this.pace(sp), high = clamp(sp.L * .48, 2.2, 9), up = Math.sqrt(19.6 * (high + .5)), bed = this.world.height(b.x, b.z) + sp.R;
    if (!b.stage) { // deep first, to get up speed
      const off = this.turnTo(b, b.goTo, 1.3, dt); b.v += (v - b.v) * Math.min(1, dt * 1.5); b.vy += ((Math.max(bed, -5 - sp.L * .12) - b.y) * 1.6 - b.vy) * Math.min(1, dt * 3); b.pitch += (clamp(b.vy * .06, -.5, .4) - b.pitch) * Math.min(1, dt * 3);
      if (b.t < 0 && off < .25) { if (this.deepWay(b, b.yaw, s)) b.stage = 1; else b.state = 'roam'; } else if (b.t < -4) b.state = 'roam';
    } else {
      if (b.stage === 1 && b.y < -.5) b.vy += (up - b.vy) * Math.min(1, dt * 7); else { if (b.stage === 1) b.stage = 2; b.vy -= 9.8 * dt; }
      b.v += (v - b.v) * Math.min(1, dt * 3); b.pitch += (clamp(Math.atan2(b.vy, b.v * 1.1), -.95, 1.05) - b.pitch) * Math.min(1, dt * (b.vy > 0 ? 6 : 2.6)); if (b.y > 0) { b.roll += b.spin * dt * .55; b.jaw = Math.max(b.jaw, sp.eats === 'meat' ? .45 : 0); }
      const nose = b.y + Math.sin(b.pitch) * sp.L * .42; if (!b.out && nose > .3) { b.out = true; this.say('breach', b); } if (b.out && b.vy < 0 && nose < 0 && !b.hitWater) { b.hitWater = true; this.say('crash', b); }
      if (b.vy < 0 && b.y < -2.2 - sp.L * .05) { b.state = 'roam'; b.t = 20; b.stage = 0; b.out = b.hitWater = false; b.tired = Math.max(b.tired, 9); b.vy *= .4; }
    }
    b.x += Math.sin(b.yaw) * b.v * dt; b.z += Math.cos(b.yaw) * b.v * dt; b.y = Math.max(bed, b.y + b.vy * dt); this.solid(b, s);
    b.phase += dt * (b.y > 0 ? 3 : 7); b.amp += ((b.y > 0 ? .55 : 1) - b.amp) * Math.min(1, dt * 3); b.neck = b.look = 0;
  }
}
