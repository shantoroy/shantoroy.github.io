// Traffic simulation: no rendering here, so it can be tested in Node.
// Axes: s = metres travelled along the road, x = metres right of the carriageway centre.
// Bangladesh drives on the left: footpath on our left, divider on our right, then the oncoming road and its footpath.
export const ROAD = 6, FOOTPATH = -9.4, DIVIDER = 7, FAR_ROAD = 18, FAR_FOOTPATH = 20.9, TOP_SPEED = 19, REVERSE = 2.5;

// hw/hl = half width/length, cruise in m/s, n = share of the traffic
export const TYPES = {
  rickshaw: { hw: .6, hl: 1.3, cruise: 3.4, n: 24 },
  cng: { hw: .65, hl: 1.3, cruise: 8, n: 19 },
  car: { hw: .85, hl: 2.1, cruise: 8.5, n: 16 },
  bus: { hw: 1.25, hl: 4.5, cruise: 8, n: 15 },
  truck: { hw: 1.2, hl: 3.5, cruise: 6.5, n: 6 },
  bike: { hw: .38, hl: 1, cruise: 11, n: 12 },
  cycle: { hw: .32, hl: .9, cruise: 4.4, n: 8 },
  stall: { hw: .7, hl: .9, cruise: 0, n: 0 },
};

export const STOPS = [
  { s: 0, en: 'Uttara', bn: 'উত্তরা' },
  { s: 240, en: 'Airport', bn: 'বিমানবন্দর' },
  { s: 480, en: 'Banani', bn: 'বনানী' },
  { s: 700, en: 'Mohakhali', bn: 'মহাখালী' },
  { s: 940, en: 'Farmgate', bn: 'ফার্মগেট' },
  { s: 1200, en: 'Shahbag', bn: 'শাহবাগ' },
  { s: 1500, en: 'Motijheel', bn: 'মতিঝিল' },
];
export const FINISH = STOPS.at(-1).s;
const JUNCTIONS = STOPS.slice(1, -1);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const onFootpath = x => x < -ROAD || x > FAR_ROAD;
// The divider is open at junctions and broken in every third 20 m stretch. i = stretch number.
export const isGap = i => i % 3 === 1 || JUNCTIONS.some(j => j.s === i * 20);
const open = s => isGap(Math.round(s / 20));
export const bend = s => 7e-4 * Math.sin(s / 140) * Math.sin(s / 310);

export const LEVELS = [
  { name: 'Friday morning', note: 'Light traffic. A good day to learn.' },
  { name: 'Everybody crosses', note: 'Many more people walk out in front of you.' },
  { name: 'Wrong way, no problem', note: 'More riders come straight at you.' },
  { name: 'Office rush', note: 'Longer and slower jams before every junction.' },
  { name: 'Engine trouble', note: 'Broken-down vehicles block the road.' },
  { name: 'School’s out', note: 'Whole crowds cross at once.' },
  { name: 'Winter smog', note: 'You can only see half as far.' },
  { name: 'Monsoon', note: 'Wet road: brakes and steering are slow.' },
  { name: 'Everybody is late', note: 'Drivers swerve and stop without warning, in smog or rain.' },
  { name: 'Dhaka at 9 AM', note: 'Everything at once. Good luck.' },
];
export const PASS_RANK = 5; // this place or better, on time, opens the next level
// Difficulty rises smoothly with the level; each twist stays on from the level that introduces it.
export function tune(level, rand) {
  const f = (level - 1) / 9, mix = (easy, hard) => easy + (hard - easy) * f, storm = rand() < .5;
  return {
    limit: mix(225, 385), pace: mix(150, 232), traffic: mix(26, 55), damage: mix(.7, .75),
    people: mix(2.2, .85) * (level === 1 ? 1.3 : 1), wrongWay: level < 3 ? .02 : mix(.06, .15),
    jamLength: level < 4 ? 45 : mix(60, 115), jamSlow: mix(2.2, .6), jamWave: mix(4, 2.8),
    breakdowns: level >= 5, crowds: level >= 6, erratic: level >= 9,
    smog: level === 7 || level === 10 || (level === 9 && storm), rain: level === 8 || level === 10 || (level === 9 && !storm),
  };
}
// Points lost per collision, multiplied off your own road; just being there costs DRAIN points a second.
export const PENALTY = { scrape: 20, crash: 60, ped: 80 }, OFF_ROAD = 3, DRAIN = 10;
const RANK_BONUS = [2000, 1400, 1000, 700, 500, 300, 200, 100, 50, 0];
export const zoneOf = x => onFootpath(x) ? 'footpath' : x > DIVIDER ? 'wrong' : 'road';
const COLLEAGUES = ['Speedy Sumon', 'Sales Shuvo', 'HR Rupa', 'IT Tanvir', 'Jhontu Bhai', 'Accounts Mina', 'Admin Kabir', 'Intern Nabil', 'Late Latif'];

export class Sim {
  constructor(rand = Math.random, level = 1) {
    this.rand = rand;
    this.level = level;
    this.L = tune(level, rand);
    this.breakdownAt = 130;
    this.crowdT = 12;
    this.t = 0;
    this.events = [];
    this.vehicles = [];
    this.people = [];
    this.pedTimer = 1;
    this.stallAt = 30;
    this.nextJunction = 0;
    this.result = null;
    // For the licence at the end. hits: { who: { crash, scrape } }; off: times and seconds spent moving off your own road.
    this.report = { hits: {}, off: { footpath: { n: 0, t: 0, last: -9 }, wrong: { n: 0, t: 0, last: -9 } } };
    this.player = { s: 0, maxS: 0, stillT: 0, x: -2, v: 0, vx: 0, dir: 1, hw: .38, hl: .95, hp: 100, score: 0, lost: 0, combo: 0, comboT: 0, hurtT: 0, hornT: 0, chipa: 0 };
    this.rivals = COLLEAGUES.map((name, i) => this.add('bike', 4 + Math.floor(i / 3) * 3.2, [-4.6, .6, 4.2][i % 3] + this.r(-.4, .4),
      { rival: name, woman: /Rupa|Mina/.test(name), look: i, cruise: 12.6 - i * .35, pace: FINISH / (this.L.pace * (.9 + i * .055) * this.r(.94, 1.06)) }));
    for (let s = 16; s < 185; s += 135 / this.L.traffic) this.spawnTraffic(s, 1);
    for (let s = -20; s < 175; s += 14) this.spawnTraffic(s, -1);
    this.index();
  }
  r(lo, hi) { return lo + this.rand() * (hi - lo); }
  emit(type, data) { this.events.push({ type, ...data }); }

  add(type, s, x, extra) {
    const T = TYPES[type];
    const e = { type, s, x, tx: x, vx: 0, v: T.cruise * .6, dir: 1, hw: T.hw, hl: T.hl, cruise: T.cruise * this.r(.8, 1.2),
      lo: -ROAD + T.hw, hi: ROAD - T.hw, think: this.r(0, 3), stopT: 0, nextStop: this.r(4, 14), look: Math.floor(this.rand() * 1e6), ...extra };
    this.vehicles.push(e);
    return e;
  }
  free(s, x, hw, hl) {
    const hit = o => Math.abs(o.s - s) < o.hl + hl + 1 && Math.abs(o.x - x) < o.hw + hw + .3;
    return !this.vehicles.some(hit) && !this.people.some(hit) && !hit(this.player);
  }
  besideStall(s) { // where someone starting at s can step off without walking through a tea stall
    for (let i = 0; i < 4; i++) { const o = this.vehicles.find(o => o.type === 'stall' && Math.abs(o.s - s) < o.hl + .5); if (!o) break; s = o.s + o.hl + .6; }
    return s;
  }
  spawnTraffic(s, side) {
    let pick = this.r(0, 100), type;
    for (type in TYPES) if ((pick -= TYPES[type].n) < 0) break;
    const T = TYPES[type];
    if (!T.cruise) return;
    const opp = side < 0;
    const lo = (opp ? 8.2 : -ROAD) + T.hw, hi = (opp ? 17.5 : ROAD) - T.hw, x = this.r(lo, hi);
    if (!this.free(s, x, T.hw, T.hl)) return;
    // Some small vehicles on our side simply come the wrong way.
    const wrong = !opp && s > this.player.s + 60 && T.hw < .7 && this.rand() < this.L.wrongWay;
    this.add(type, s, x, { lo, hi, dir: opp || wrong ? -1 : 1, wrong });
  }

  // Bucket everything by 20 m of road and by carriageway, so nobody has to look at the whole city.
  index() {
    this.cells = new Map();
    const put = (o, opp) => { const k = Math.floor(o.s / 20) * 2 + opp; const c = this.cells.get(k); if (c) c.push(o); else this.cells.set(k, [o]); };
    for (const o of this.vehicles) put(o, +(o.x > 7));
    for (const o of this.people) {
      put(o, +(o.x > 7.8));
      if (o.kind === 'cross' && Math.abs(o.x - 7.5) < 2.2) put(o, +(o.x <= 7.8));
    }
  }
  near(s, x, from, to, fn) {
    const c = Math.floor(s / 20), opp = +(x > 7);
    for (let i = c + from; i <= c + to; i++) { const cell = this.cells.get(i * 2 + opp); if (cell) for (const o of cell) if (fn(o)) return true; }
    return false;
  }

  // How far o and e would overlap (metres, negative when apart) if e stood at s, x
  depth(o, e, s, x) { return Math.min(o.hw + e.hw - Math.abs(o.x - x), o.hl + e.hl - Math.abs(o.s - s)); }
  // Would going to s, x push e into something solid, or deeper into it? The one rule nobody in this city may break.
  clash(e, s, x) {
    const person = e.kind === 'person';
    const into = o => {
      if (o === e || (person && o.kind === 'person')) return false; // people do squeeze through a crowd
      const d = this.depth(o, e, s, x);
      return d > 0 && d > this.depth(o, e, e.s, e.x) + 1e-6;
    };
    return (!e.kind && into(this.player)) || this.near(s, 0, -1, 1, into) || this.near(s, 10, -1, 1, into);
  }

  // Distance to, and forward speed of, whatever is in front of e if it were at lateral position x
  ahead(e, x = e.x) {
    let gap = 60, v = 60;
    const look = (o, ov) => {
      if (o === e) return;
      const d = (o.s - e.s) * e.dir;
      if (d <= 0 || d > 40) return;
      const g = d - e.hl - o.hl, side = Math.abs(o.x - x) - e.hw - o.hw;
      if (side > .12 || (g < 0 && side > -.02)) return; // rubbing shoulders is not "in front", or both would wait forever
      if (g < gap) { gap = g; v = ov * e.dir; }
    };
    this.near(e.s, e.x, e.dir > 0 ? 0 : -2, e.dir > 0 ? 2 : 0, o => { look(o, o.kind ? 0 : o.v * o.dir); });
    look(this.player, this.player.v);
    return { gap, v };
  }

  stepVehicle(e, dt) {
    const T = TYPES[e.type], p = this.player, L = this.L;
    if (!T.cruise || e.broken) return;
    if (e.rival) e.away = e.s < p.s - 45 || e.s > p.s + 150 || (e.away && !this.comeBack(e));
    if (e.away) { // out of sight: cruise with mild rubber-banding
      e.v = e.pace * (e.s > p.s ? .85 : 1.2);
      e.s += e.v * dt;
      return;
    }
    let cap = e.cruise;
    if (!e.rival && JUNCTIONS.some(j => e.s > j.s - L.jamLength && e.s < j.s - 4)) cap = Math.min(cap, L.jamSlow + L.jamWave * Math.max(0, Math.sin(this.t * .7 + e.s * .06)));
    if ((e.nextStop -= dt) < 0 && !e.rival) { // stop anywhere, no indicator
      const bus = e.type === 'bus';
      if (bus || this.rand() < (L.erratic ? .5 : .25)) { e.stopT = this.r(1.5, bus ? 4.5 : 2.5); if (bus) e.tx = e.x > DIVIDER ? this.r(13, e.hi) : this.r(e.lo, 0); } // to its own kerb
      e.nextStop = this.r(7, 18);
    }
    if ((e.stopT -= dt) > 0) cap = 0;

    const a = this.ahead(e);
    const want = a.gap < .7 ? 0 : Math.min(cap, Math.max(0, a.v) + (a.gap - .7) * .9);
    e.braking = want < e.v - .4 || e.v < .3;
    e.v = Math.max(0, e.v + clamp(want - e.v, -9 * dt, 3 * dt));

    e.stuck = e.v < .1 ? (e.stuck || 0) + dt : 0;
    if (e.wrong && e.stuck > 4) { e.dir = 1; e.wrong = false; } // gives up and turns around
    if ((e.think -= dt) < 0) {
      const blocked = want < e.cruise * .6;
      e.think = e.rival ? .3 : blocked ? this.r(.4, 1.3) : this.r(1.5, 5) * (L.erratic ? .5 : 1);
      if (blocked || e.rival) { // hunt for a gap
        let best = a.gap;
        for (let i = 0; i < 5; i++) {
          const x = clamp(e.x + this.r(-3.5, 3.5), e.lo, e.hi), g = this.ahead(e, x).gap;
          if (g > best + 1) { best = g; e.tx = x; }
        }
      } else e.tx = clamp(e.x + this.r(-2.6, 2.6), e.lo, e.hi); // or just wander
    }
    let vx = clamp((e.tx - e.x) * 1.5, -1, 1) * Math.min(1.9, .15 + e.v * .28);
    const nx = e.x + vx * dt;
    const beside = o => o !== e && Math.abs(o.s - e.s) < o.hl + e.hl + .2 && Math.abs(o.x - nx) < o.hw + e.hw + .15 && Math.abs(o.x - nx) < Math.abs(o.x - e.x);
    if (vx && (beside(p) || this.near(e.s, e.x, -1, 1, beside))) vx = 0;
    e.vx += (vx - e.vx) * Math.min(1, dt * 5);
    if (!vx) e.vx = 0;
    if (this.clash(e, e.s, e.x + e.vx * dt)) { e.vx = 0; e.tx = e.x; } else e.x += e.vx * dt;
    if (this.clash(e, e.s + e.v * e.dir * dt, e.x)) e.v = 0; else e.s += e.v * e.dir * dt;
  }

  // A colleague riding back into view needs a free spot; without one they stay just out of sight.
  comeBack(e) {
    const p = this.player, room = x => ![...this.vehicles, ...this.people].some(o => o !== e && this.depth(o, e, e.s, x) > -.2);
    const x = [e.x, -4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].find(room);
    if (x === undefined) { e.s = e.s > p.s ? p.s + 150.1 : p.s - 45.1; return false; }
    e.x = e.tx = x;
    return true;
  }

  // Stalled in the road, with two people pushing
  breakdown(s) {
    const type = ['bus', 'truck', 'car', 'cng'][Math.floor(this.rand() * 4)], T = TYPES[type], x = (ROAD - T.hw) * (this.rand() < .5 ? -1 : 1); // hard against one edge, so there is always a way round
    if (!this.free(s, x, T.hw, T.hl + 1)) return false;
    this.add(type, s, x, { v: 0, broken: true, braking: true });
    for (const k of T.hw > .7 ? [-1, 1] : [0]) this.people.push({ kind: 'person', stroll: 1, s: s - T.hl - .45, x: x + k * (T.hw - .3), dir: 1, v: 1, hw: .25, hl: .22, look: 3 * Math.floor(this.r(0, 4)), waitT: 1e9 });
    return true;
  }
  walkOn(q) { if (!this.people.some(o => o.kind === 'cross' && this.depth(o, q, q.s, q.x) > -.3)) this.people.push(q); }
  spawnCrowd() {
    const p = this.player, s = p.s + this.r(55, 95), dir = this.rand() < .7 ? 1 : -1, n = 9 + Math.floor(this.r(0, 7));
    if (s > FINISH - 20) return;
    for (let i = 0; i < n; i++)
      this.walkOn({ kind: 'person', s: this.besideStall(s + this.r(-3.5, 3.5)), x: dir > 0 ? -9 - this.r(0, 3) : 6.8 + this.r(0, .3), dir, v: this.r(1, 1.8), hw: .25, hl: .22, look: Math.floor(this.r(0, 1e6)), waitT: 0 });
    this.emit('crowd');
  }

  spawnPeople() {
    const p = this.player, j = JUNCTIONS.find(j => j.s > p.s + 15 && j.s < p.s + 110);
    if (j && this.rand() < .5) { // a rickshaw or CNG cutting straight across the junction
      const s = j.s + this.r(-5, 5);
      if (this.free(s, 17, 1.3, .62)) this.people.push({ kind: 'cross', type: this.rand() < .6 ? 'rickshaw' : 'cng', s, x: 17, dir: -1, v: this.r(2, 3.4), hw: 1.3, hl: .62, look: Math.floor(this.r(0, 1e6)), waitT: 0 });
      return;
    }
    const s = p.s + (p.v > 4 ? this.r(45, 125) : this.r(25, 80));
    if (s > FINISH - 5) return;
    const far = this.rand() < (p.x > DIVIDER ? .75 : .2); // crossing the oncoming road instead of ours
    const dir = this.rand() < .6 ? 1 : -1, n = 1 + Math.floor(this.rand() ** 2 * 4);
    for (let i = 0; i < n; i++)
      this.walkOn({ kind: 'person', far, s: this.besideStall(s + i * .8), x: far ? (dir > 0 ? 7.1 : 19.4 + i * .2) : dir > 0 ? -9 - i * .3 : 6.8 + i * .2, dir, v: this.r(1, 1.7), hw: .25, hl: .22, look: Math.floor(this.r(0, 1e6)), waitT: 0, phone: this.rand() < .2 });
  }

  stepPerson(q, dt) {
    if ((q.waitT -= dt) > 0) return;
    const go = (s, x) => { if (this.clash(q, s, x)) return false; q.s = s; q.x = x; return true; };
    if (q.stroll && !q.fled) {
      if (go(q.s + q.stroll * q.v * dt, q.x)) { q.stuck = 0; return; }
      const lane = (q.x > DIVIDER ? 18.9 : -7.4) - q.x; // something in the way: step round it, or turn back
      go(q.s, q.x + clamp(lane, -.9 * dt, .9 * dt));
      if ((q.stuck = (q.stuck || 0) + dt) > 3) { q.stuck = 0; q.stroll *= -1; }
      return;
    }
    const nx = q.x + q.dir * q.v * dt;
    // They look out for moving metal they are about to step in front of, but never for the player.
    const entering = this.near(q.s, q.x, -1, 1, o => {
      if (o.kind) return false;
      const w = o.hw + q.hw + .15, d = (q.s - o.s) * o.dir;
      return Math.abs(o.x - q.x) >= w && Math.abs(o.x - nx) < w && d > -o.hl - q.hl - .2 && d < o.hl + q.hl + .5 + o.v * .6;
    });
    if (entering || !go(q.s, nx)) {
      q.waitT = .25;
      if ((q.stuck = (q.stuck || 0) + 1) > 14) { q.stuck = 0; q.dir *= -1; } // turn back, or everyone ends up waiting for everyone
      return;
    }
    if (q.kind === 'person') {
      if (Math.abs(q.x - (q.far ? 12.8 : 0)) < 4.5 && this.rand() < dt * .09) { q.waitT = this.r(.6, 2); if (this.rand() < .4) q.dir *= -1; } // second thoughts mid-road
      const [lo, hi] = q.far ? [7, 19.5] : [-8.8, 6.9];
      if (q.dir < 0 ? q.x < lo : q.x > hi) {
        q.fled = false; q.v = this.r(1, 1.7);
        if (q.far ? q.dir < 0 : q.dir > 0) { q.far = !q.far; q.waitT = this.r(1, 5); } // breather on the divider, then the other road
        else q.stroll = this.rand() < .5 ? 1 : -1; // made it: off along the footpath
      }
    }
  }

  horn() {
    const p = this.player;
    if (p.hornT > 0) return;
    p.hornT = .45;
    this.emit('horn');
    for (const o of this.vehicles) {
      const d = o.s - p.s;
      if (d > 0 && d < 16 && Math.abs(o.x - p.x) < 2 && this.rand() < .6) {
        const away = Math.sign(o.x - p.x) || 1;
        o.tx = clamp(o.x + (this.rand() < .8 ? away : -away) * this.r(1, 2.2), o.lo, o.hi);
        o.think = 2; o.stopT = Math.min(o.stopT, .4);
      }
    }
    for (const q of this.people) {
      const d = q.s - p.s;
      if (q.kind !== 'person' || q.phone || q.stroll || d < 0 || d > 22 || q.waitT > 1e6) continue;
      const r = this.rand();
      if (r < .55) { q.v = 3.4; q.waitT = 0; } else if (r < .75) q.waitT = 1.2; else { q.dir *= -1; q.v = 2.6; }
    }
  }

  hurt(kind, hp, by) { // by = whoever was hit, if anyone
    const p = this.player;
    p.combo = 0;
    if (p.hurtT > 0) return;
    p.hurtT = .8;
    p.hp = Math.max(0, p.hp - hp * this.L.damage);
    const zone = zoneOf(p.x), points = PENALTY[kind] * (zone === 'road' ? 1 : OFF_ROAD);
    this.lose(points);
    const who = !by ? 'divider' : by.kind === 'person' ? (onFootpath(by.x) ? 'pedPath' : 'pedRoad') : by.type;
    (this.report.hits[who] ??= { crash: 0, scrape: 0 })[kind === 'scrape' ? 'scrape' : 'crash']++;
    this.emit(kind, { hp, by, zone, points });
  }

  lose(points) {
    const p = this.player;
    p.lost += points; // reported in full, although the score itself never drops below zero
    p.score = Math.max(0, p.score - points);
  }

  collide() {
    const p = this.player;
    for (const o of [...this.vehicles, ...this.people]) {
      const person = o.kind === 'person', dx = p.x - o.x, ds = p.s - o.s;
      const ox = p.hw + o.hw - Math.abs(dx), os = p.hl + o.hl - Math.abs(ds);
      const ov = o.kind ? 0 : o.v * o.dir, rel = p.v - ov;
      if (os <= 0) { // no longer alongside: was that pass a tight one?
        if (o.near < .42 && ds > 0 && zoneOf(p.x) !== 'road') this.emit('brush', { by: o }); // people still yell, but there is nothing to be proud of
        else if (o.near < .42 && ds > 0) {
          p.combo = p.comboT > 0 ? p.combo + 1 : 1;
          p.comboT = 4; p.chipa++;
          p.score += 50 * p.combo;
          this.emit('chipa', { combo: p.combo, by: o });
        }
        o.near = undefined;
        continue;
      }
      if (ox <= 0) { if (rel > 3 && p.v > 5) o.near = Math.min(o.near ?? 9, -ox); continue; }
      o.near = -9; // touched: does not count as a close pass
      if (person) {
        if (o.fled) continue;
        o.fled = true; o.waitT = 0; o.v = 4.5; o.dir = Math.sign(o.x - p.x) || 1;
        if (Math.abs(p.v) > 1.5) { p.v *= .15; this.hurt('ped', 6, o); }
      } else if (ox < Math.max(.25, Math.min(os, .9))) {
        p.x += Math.sign(dx || 1) * ox;
        if (Math.abs(rel) > 2) { p.v *= .8; this.hurt('scrape', 2, o); }
      } else if (ds < 0) {
        p.s = o.s - p.hl - o.hl;
        if (rel > 2.5) this.hurt('crash', rel * 1.5, o);
        p.v = clamp(p.v, 0, Math.max(0, ov)) * .6;
      } else if (p.v < 0) { p.s = o.s + p.hl + o.hl; p.v = 0; } // backed into it
      else if (!o.kind) { if (this.clash(o, p.s - p.hl - o.hl, o.x)) p.s = o.s + p.hl + o.hl; else o.s = p.s - p.hl - o.hl; o.v = Math.min(o.v, Math.max(0, p.v)); }
    }
  }

  get rank() { return 1 + this.rivals.filter(r => r.s > this.player.s).length; }

  // input: { gas, brake, steer: -1..1, horn }
  step(dt, input) {
    if (this.result) return;
    const p = this.player, oldS = p.s, oldX = p.x;
    this.t += dt;
    p.comboT -= dt; p.hurtT -= dt; p.hornT -= dt;
    if (p.comboT < 0) p.combo = 0;
    if (input.horn) this.horn();

    const onPath = onFootpath(p.x);
    p.stillT = input.brake && p.v <= 0 ? p.stillT + dt : 0;
    if (input.brake) { // a short hold at standstill before rolling back, so stopping hard never reverses you by accident
      if (p.v > 0) p.v = Math.max(0, p.v - (this.L.rain ? 6.5 : 11) * dt);
      else if (p.stillT > .3) p.v = Math.max(-REVERSE, p.v - 3 * dt);
    } else if (onPath && p.v > 7) p.v -= 8 * dt;
    else if (input.gas) p.v += 5.5 * (1 - p.v / TOP_SPEED) * dt;
    else p.v = p.v > 0 ? Math.max(0, p.v - 1.6 * dt) : Math.min(0, p.v + 4 * dt);
    const vx = input.steer * Math.min(4.6, .8 + Math.abs(p.v) * .42) - bend(p.s) * p.v * p.v * 3;
    p.vx += (vx - p.vx) * Math.min(1, dt * (this.L.rain ? 4.5 : 8));
    p.x = clamp(p.x + p.vx * dt, FOOTPATH + p.hw, FAR_FOOTPATH - p.hw);
    p.s = Math.max(0, p.s + p.v * dt);
    const reach = .45 + p.hw, side = Math.sign(oldX - DIVIDER) || -1;
    if (Math.abs(p.x - DIVIDER) < reach && !(open(p.s + p.hl) && open(p.s - p.hl))) {
      if (Math.abs(oldX - DIVIDER) >= reach) { p.x = DIVIDER + side * reach; p.vx = 0; } // leaning on it from the side
      else { // the gap ran out: nose into the end of the divider
        p.s = oldS;
        if (p.v > 2.5) this.hurt('crash', p.v * 1.5);
        p.v = 0;
      }
    }
    if ((oldX > DIVIDER) !== (p.x > DIVIDER)) this.emit('side', { far: p.x > DIVIDER });
    if (onPath !== onFootpath(p.x)) this.emit('kerb', { up: !onPath });

    this.index();
    for (const e of this.vehicles) this.stepVehicle(e, dt);
    for (const q of this.people) this.stepPerson(q, dt);
    this.collide();
    // Only new ground counts, or reversing over a landmark would farm points and repairs.
    const stop = JUNCTIONS.find(j => p.maxS < j.s && p.s >= j.s);
    if (zoneOf(p.x) === 'road') p.score += Math.max(0, p.s - p.maxS);
    else if (Math.abs(p.v) > .5) {
      const off = this.report.off[zoneOf(p.x)];
      if (this.t - off.last > 2) off.n++; // wobbling over the kerb is one visit, not five
      off.last = this.t; off.t += dt;
      this.lose(DRAIN * dt);
    }
    p.maxS = Math.max(p.maxS, p.s);
    if (stop) { p.hp = Math.min(100, p.hp + 12); this.emit('stop', { stop }); } // quick fix by a roadside mechanic

    this.vehicles = this.vehicles.filter(e => e.rival || (e.s > p.s - 55 && e.s < p.s + 215));
    this.people = this.people.filter(q => q.s > p.s - 20 && q.s < p.s + 215 && q.x > -16 && q.x < 22);
    // Refill just inside the haze ahead, and behind so jams close in on you.
    const count = (lo, hi, opp) => this.vehicles.filter(e => e.type !== 'stall' && e.x > 7 === opp && e.s > p.s + lo && e.s < p.s + hi).length;
    if (count(0, 185, false) < this.L.traffic + 14 * p.s / FINISH) this.spawnTraffic(p.s + this.r(150, 185), 1);
    if (count(-45, 0, false) < 10) this.spawnTraffic(p.s - 42, 1);
    if (count(-50, 185, true) < 24) this.spawnTraffic(p.s + this.r(150, 185), -1);
    while (this.stallAt < p.s + 170) {
      if (!JUNCTIONS.some(j => Math.abs(j.s - this.stallAt) < 14)) this.add('stall', this.stallAt, this.rand() < .7 ? -8.6 : 20.1, { v: 0 });
      for (let i = 0; i < 6; i++) this.people.push({ kind: 'person', far: i > 3, stroll: this.rand() < .5 ? 1 : -1, s: this.stallAt + this.r(0, 35), x: i > 3 ? this.r(18.6, 20.6) : this.r(-9.1, -7), dir: 1, v: this.r(.8, 1.4), hw: .25, hl: .22, look: Math.floor(this.r(0, 1e6)), waitT: 0 });
      for (const q of this.people) if (q.stroll && this.vehicles.some(o => o.type === 'stall' && this.depth(o, q, q.s, q.x) > 0)) q.x = q.x > DIVIDER ? 18.9 : -7.4; // walk round the stall
      this.stallAt += this.r(22, 60);
    }
    const j = JUNCTIONS[this.nextJunction];
    if (j && j.s < p.s + 190) {
      this.nextJunction++;
      this.people.push({ kind: 'person', police: true, s: j.s + 8, x: DIVIDER, dir: 1, v: 0, hw: .25, hl: .22, look: 0, waitT: 1e9 });
    }
    if (this.L.breakdowns && this.breakdownAt < p.s + 170) {
      if (this.breakdownAt > FINISH - 40 || this.breakdown(this.breakdownAt)) this.breakdownAt += this.r(140, 330);
      else this.breakdownAt += 4;
    }
    if (this.L.crowds && (this.crowdT -= dt) < 0) { this.spawnCrowd(); this.crowdT = this.r(16, 34); }
    if ((this.pedTimer -= dt) < 0) { this.spawnPeople(); this.pedTimer = this.r(.7, 2) * this.L.people / (1 + p.s / FINISH); }

    if (p.s >= FINISH) this.end('win');
    else if (p.hp <= 0) this.end('wrecked');
    else if (this.t >= this.L.limit) this.end('late');
  }
  end(why) {
    const p = this.player, rank = this.rank;
    if (why === 'win') p.score += Math.round((this.L.limit - this.t) * 10) + RANK_BONUS[rank - 1];
    this.result = { why, rank, passed: why === 'win' && rank <= PASS_RANK, lost: Math.round(p.lost), left: this.L.limit - this.t, time: this.t, score: Math.round(p.score), chipa: p.chipa, km: p.s / 1000, hits: this.report.hits, off: this.report.off };
  }
}
