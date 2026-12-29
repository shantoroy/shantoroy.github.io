// Everything is built from primitives and canvas textures, so there are no assets to download.
// Models face -z (away from the rider); the rear is what the player stares at, so it gets the detail.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { isGap } from './sim.js';

// Bend the straight world sideways with distance: curves without curved-road maths.
export const uBend = { value: 0 };
THREE.ShaderChunk.common += '\nuniform float uBend;\n';
THREE.ShaderChunk.project_vertex = `
vec4 mvPosition = vec4( transformed, 1.0 );
mvPosition = modelMatrix * mvPosition;
mvPosition.x += uBend * mvPosition.z * mvPosition.z * step( mvPosition.z, 0.0 );
mvPosition = viewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;
THREE.Material.prototype.onBeforeCompile = shader => { shader.uniforms.uBend = uBend; };

const FONT = '"Noto Sans Bengali","Bangla Sangam MN","Kohinoor Bangla","Nirmala UI",Vrinda,sans-serif';
const paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x1b1712, transparent: true, opacity: .34, depthWrite: false });
const shadowGeo = new THREE.PlaneGeometry();
const lampMat = new THREE.MeshBasicMaterial({ color: 0xff2a1c });
const pick = (list, n) => list[n % list.length];

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const text = (g, str, x, y, size, color, max) => {
  g.font = `700 ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(str, x, y, max);
};
const texMat = (w, h, draw) => new THREE.MeshLambertMaterial({ map: canvasTex(w, h, draw), side: THREE.DoubleSide });
const cached = fn => { const m = new Map(); return k => m.get(k) ?? m.set(k, fn(k)).get(k); };

// --- geometry kit: collects coloured parts, merges them into one draw call ---
class Kit {
  parts = [];
  put(geo, x, y, z, color, rx = 0, ry = 0, rz = 0) {
    geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    const c = new THREE.Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.parts.push(geo);
    return this;
  }
  box(w, h, d, x, y, z, c, ...r) { return this.put(new THREE.BoxGeometry(w, h, d), x, y, z, c, ...r); }
  taper(w, h, d, tx, tz, x, y, z, c) { // box whose top is narrower
    const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * tx, p.getY(i), p.getZ(i) * tz);
    g.computeVertexNormals();
    return this.put(g, x, y, z, c);
  }
  tube(rt, rb, h, x, y, z, c, ...r) { return this.put(new THREE.CylinderGeometry(rt, rb, h, 10), x, y, z, c, ...r); }
  ball(r, x, y, z, c, sy = 1) { return this.put(new THREE.SphereGeometry(r, 10, 7).scale(1, sy, 1), x, y, z, c); }
  wheel(r, w, x, z, spokes) {
    if (spokes) {
      this.put(new THREE.TorusGeometry(r - .03, .03, 5, 18), x, r, z, 0x1a1a1a, 0, Math.PI / 2);
      for (let i = 0; i < 3; i++) this.box(.012, r * 1.9, .012, x, r, z, 0xb9b9b9, i * Math.PI / 3);
      return this;
    }
    return this.put(new THREE.CylinderGeometry(r, r, w, 12), x, r, z, 0x191919, 0, 0, Math.PI / 2)
      .put(new THREE.CylinderGeometry(r * .5, r * .5, w + .02, 8), x, r, z, 0x9b9b9b, 0, 0, Math.PI / 2);
  }
  // seated or standing figure, y = seat height
  rider(x, y, z, shirt, legs, skin, helmet) {
    this.taper(.4, .56, .24, 1.05, 1, x, y + .3, z, shirt).ball(.13, x, y + .76, z, skin, 1.15);
    this.ball(helmet ? .17 : .135, x, y + (helmet ? .79 : .81), z + .02, helmet || 0x17120f);
    for (const k of [-1, 1]) {
      this.box(.1, .1, .5, x + k * .23, y + .4, z - .25, shirt, -.35).ball(.055, x + k * .23, y + .32, z - .52, skin);
      this.box(.14, .14, .46, x + k * .13, y + .02, z - .2, legs).box(.12, .46, .13, x + k * .14, y - .24, z - .38, legs);
    }
    return this;
  }
  mesh() { return new THREE.Mesh(mergeGeometries(this.parts), paint); }
}

const SKIN = [0x8a5a3c, 0x75492f, 0x9c6b48, 0x6a4029];
const CLOTH = [0xc6402f, 0x2f6f9f, 0xe0b040, 0x3f8a5a, 0xd8d2c4, 0x7a3f7d, 0xdf7d3a, 0x32405c, 0xc94f7c, 0x4aa3a0];
const LUNGI = [0x3d5f8c, 0x7c3b33, 0x3b6b4f, 0x5b4a7a];

// --- painted panels ---
const flower = (g, x, y, r, a, b) => {
  g.fillStyle = a;
  for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; g.beginPath(); g.ellipse(x + Math.cos(t) * r * .6, y + Math.sin(t) * r * .6, r * .45, r * .24, t, 0, 7); g.fill(); }
  g.fillStyle = b; g.beginPath(); g.arc(x, y, r * .28, 0, 7); g.fill();
};
const RICK_LINES = ['মায়ের দোয়া', 'আস্তে চলো বন্ধু', 'রূপসী বাংলা', 'বন্ধু আমার'];
const rickArt = cached(i => texMat(256, 160, (g, w, h) => {
  g.fillStyle = pick(['#d61f69', '#0f7f8c', '#e2541b', '#5b2a9d'], i); g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffd43a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#8fd3e8'; g.fillRect(48, 24, 160, 74); // river scene
  g.fillStyle = '#2f8f4e'; g.fillRect(48, 74, 160, 24);
  g.fillStyle = '#ff6a2b'; g.beginPath(); g.arc(128, 74, 19, Math.PI, 0); g.fill();
  g.fillStyle = '#3b2415'; g.beginPath(); g.moveTo(82, 80); g.quadraticCurveTo(112, 98, 146, 80); g.fill();
  flower(g, 28, 62, 26, '#fff27a', '#e31b23'); flower(g, 228, 62, 26, '#fff27a', '#e31b23');
  text(g, pick(RICK_LINES, i), w / 2, 126, 27, '#fff');
}));
const BUS_LINES = ['দোয়া পরিবহন', 'বিরতিহীন সার্ভিস', 'উড়াল এক্সপ্রেস', 'আল্লাহ ভরসা'];
const busRear = cached(i => texMat(384, 448, (g, w, h) => {
  g.fillStyle = pick(['#a63a2c', '#2f6c93', '#4c8052', '#b98a2b'], i); g.fillRect(0, 0, w, h);
  g.fillStyle = '#e9e1cd'; g.fillRect(0, 214, w, 44);
  text(g, pick(BUS_LINES, i), w / 2, 238, 34, '#8c1717', w - 30);
  g.fillStyle = '#20282c'; g.fillRect(44, 58, w - 88, 128);
  g.fillStyle = '#ffffff18'; g.beginPath(); g.moveTo(70, 58); g.lineTo(150, 58); g.lineTo(90, 186); g.lineTo(44, 186); g.fill();
  text(g, 'সিটিং সার্ভিস', w / 2, 30, 26, '#fff3c4');
  text(g, 'HORN PLEASE', w / 2, 296, 30, '#fff3c4');
  text(g, 'ঢাকা মেট্রো-ব ১১-৭৮৪২', w / 2, 400, 19, '#fff');
  g.fillStyle = '#c51d12'; g.fillRect(16, 300, 38, 56); g.fillRect(w - 54, 300, 38, 56);
  g.fillStyle = '#e59a22'; g.fillRect(16, 360, 38, 24); g.fillRect(w - 54, 360, 38, 24);
  for (let k = 0; k < 70; k++) { // years of scraping past other buses
    g.strokeStyle = k % 3 ? '#00000038' : '#e8dcc855'; g.lineWidth = 1 + k % 4;
    const x = (k * 73) % w, y = 190 + (k * 131) % 250; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + (k * 37) % 70, y + (k % 7) - 3); g.stroke();
  }
}));
const truckRear = cached(i => texMat(384, 256, (g, w, h) => {
  g.fillStyle = pick(['#e8b21e', '#d9501e', '#1f7f86'], i); g.fillRect(0, 0, w, h);
  g.strokeStyle = '#00000040'; g.lineWidth = 3; for (let y = 50; y < h; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (const x of [48, w - 48]) flower(g, x, 62, 40, '#c9184a', '#fff');
  text(g, 'সমগ্র বাংলাদেশ', w / 2, 40, 30, '#7d0f12', 200); text(g, '৫ টন', w / 2, 84, 34, '#7d0f12');
  g.fillStyle = '#17324d'; g.fillRect(0, 128, w, 66);
  text(g, '১০০ হাত দূরে থাকুন', w / 2, 161, 36, '#fff', w - 24);
  g.fillStyle = '#c51d12'; g.fillRect(12, 206, 48, 34); g.fillRect(w - 60, 206, 48, 34);
}));
const cngRear = cached(i => texMat(192, 192, (g, w, h) => {
  g.fillStyle = '#1d7a45'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#12301f'; g.fillRect(28, 14, 136, 58);
  text(g, pick(['মায়ের দোয়া', 'CNG', 'মিটারে যাই না'], i), w / 2, 98, 25, '#fff', 170);
  g.fillStyle = '#f3f0e4'; g.fillRect(40, 124, 112, 28); text(g, 'ঢাকা থ ১৪-২০৭৬', w / 2, 139, 14, '#111', 104);
  g.fillStyle = '#c51d12'; g.fillRect(6, 120, 26, 34); g.fillRect(160, 120, 26, 34);
}));
const plate = texMat(160, 48, (g, w, h) => { g.fillStyle = '#f5f5ee'; g.fillRect(0, 0, w, h); text(g, 'ঢাকা মেট্রো-গ ৩৩-১০৫৮', w / 2, 25, 17, '#111', 150); });
const stallSign = texMat(256, 64, (g, w, h) => { g.fillStyle = '#b3261e'; g.fillRect(0, 0, w, h); text(g, 'মামার চা', w / 2, 34, 40, '#ffe27a'); });

const panel = (mat, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); return m; };
const lamps = (x, y, z, w = .24, h = .13) => {
  const m = new THREE.Mesh(mergeGeometries([new THREE.PlaneGeometry(w, h).translate(-x, y, z), new THREE.PlaneGeometry(w, h).translate(x, y, z)]), lampMat);
  m.name = 'brake';
  return m;
};

const BUILD = {
  rickshaw(i) {
    const k = new Kit(), hood = pick([0xc2185b, 0x00796b, 0x283593, 0xe65100], i);
    k.wheel(.46, .05, -.5, .55, true).wheel(.46, .05, .5, .55, true).wheel(.46, .05, 0, -1.05, true);
    k.box(.9, .1, .75, 0, .62, .5, 0x3a2a1c).box(.86, .16, .5, 0, .84, .45, 0xb01e3a).box(.06, .06, 1.5, 0, .55, -.35, 0x1f5c3a);
    k.box(.05, .7, .05, 0, .8, -.98, 0x888888, .2).box(.62, .05, .05, 0, 1.12, -.9, 0xaaaaaa).box(.24, .07, .28, 0, .95, -.35, 0x111111);
    if (i % 3) k.put(new THREE.CylinderGeometry(.56, .56, .98, 12, 1, true, -.35, 2.5).rotateZ(Math.PI / 2), 0, 1.28, .42, hood)
      .box(1.02, .05, .05, 0, 1.86, .42, 0xffd43a);
    else k.rider(0, .92, .4, pick(CLOTH, i >> 3), 0xdcd4c0, pick(SKIN, i));
    k.rider(0, .98, -.32, pick(CLOTH, i >> 2), pick(LUNGI, i), pick(SKIN, i >> 1));
    return [k.mesh(), panel(rickArt(i % 4), .98, .52, 0, .82, .9)];
  },
  cng(i) {
    const G = 0x1d7a45, k = new Kit().wheel(.22, .12, -.55, .75).wheel(.22, .12, .55, .75).wheel(.22, .12, 0, -1.05);
    k.box(1.24, .62, 1.3, 0, .6, .6, G).taper(1.1, .7, .7, .75, .5, 0, .62, -.8, G).box(1.26, .1, 2, 0, 1.68, .15, 0x14532f);
    for (const s of [-1, 1]) for (const z of [-.75, -.1, .5, 1.1]) k.box(.05, .8, .05, s * .58, 1.28, z, 0x14532f);
    for (const y of [1.05, 1.25, 1.45]) k.box(1.2, .025, .9, 0, y, .55, 0x2d3a33); // the famous cage
    return [k.rider(0, .72, -.25, 0x5f7fa8, 0x33363d, pick(SKIN, i)).mesh(), panel(cngRear(i % 3), 1.22, 1.3, 0, .97, 1.27), lamps(.5, .63, 1.29)];
  },
  car(i) {
    const c = pick([0xe9e7e1, 0xd9d9d6, 0x8a1f1f, 0x2c3e55, 0xaeb3b5, 0x23262a], i), k = new Kit();
    for (const x of [-.76, .76]) for (const z of [-1.3, 1.3]) k.wheel(.31, .2, x, z);
    k.box(1.68, .5, 4.15, 0, .56, 0, c).taper(1.56, .24, 4, .96, .96, 0, .92, 0, c);
    k.taper(1.5, .5, 2.3, .8, .66, 0, 1.24, .15, 0x1d262b).box(1.17, .05, 1.45, 0, 1.49, .15, c);
    k.box(1.7, .13, .12, 0, .42, 2.1, 0x8d8f90).box(1.76, .05, .05, 0, .46, 2.2, 0xb5b5b5); // aftermarket bumper guard
    for (const s of [-1, 1]) k.box(.34, .16, .04, s * .64, .78, 2.08, 0x7d1712).box(.16, .11, .12, s * .92, 1.05, -.75, c);
    return [k.mesh(), panel(plate, .56, .17, 0, .66, 2.09), lamps(.64, .78, 2.11, .3)];
  },
  bus(i) {
    const c = pick([0xa63a2c, 0x2f6c93, 0x4c8052, 0xb98a2b], i), k = new Kit();
    for (const x of [-1.08, 1.08]) for (const z of [-2.9, 2.6]) k.wheel(.5, .3, x, z);
    k.box(2.4, 2.45, 8.9, 0, 1.78, 0, c).box(2.44, .3, 8.92, 0, 1.55, 0, 0xe9e1cd).box(2.43, .75, 7.6, 0, 2.3, -.3, 0x20282c);
    for (let z = -3.6; z < 3.6; z += 1.1) k.box(2.46, .78, .1, 0, 2.3, z, c);
    for (const x of [-1.05, 1.05]) k.box(.05, .3, 8, x, 3.16, 0, 0x777777);
    for (let j = 0; j < 4; j++) k.box(.9, .4, .8, (j % 2 - .5) * 1.1, 3.2, -2.5 + j * 1.4, pick([0x8b6b3d, 0x4d6b8a, 0xb7a77f], i + j));
    k.box(.05, 1.9, .9, -1.22, 1.45, -3.3, 0x15191b).box(.03, 1.5, .03, -1.3, 1.7, -2.8, 0xcccccc);
    k.rider(-1.42, 1, -2.95, pick(CLOTH, i), 0x33363d, pick(SKIN, i)); // helper hanging off the door
    return [k.mesh(), panel(busRear(i % 4), 2.4, 2.45, 0, 1.78, 4.47), lamps(1.02, 1.0, 4.49, .26, .32)];
  },
  truck(i) {
    const k = new Kit();
    for (const x of [-1, 1]) for (const z of [-2.4, 1.5, 2.5]) k.wheel(.5, .3, x, z);
    k.taper(2.2, 1.9, 1.7, .95, .85, 0, 1.75, -2.6, 0xe8b21e).box(2.1, .6, 1.5, 0, 2.05, -2.65, 0x20282c).box(2.3, .16, 1.9, 0, 2.75, -2.6, 0xc9184a);
    k.box(2.3, .2, 5.1, 0, .98, .95, 0x4a3320);
    for (const s of [-1, 1]) k.box(.08, 1.3, 5.1, s * 1.13, 1.7, .95, pick([0xe8b21e, 0xd9501e, 0x1f7f86], i));
    for (let j = 0; j < 15; j++) k.ball(.52, (j % 3 - 1) * .7, 2.2 + (j % 2) * .22, -.9 + Math.floor(j / 3), pick([0xc9b88f, 0xb8a67a, 0xd6c8a2], j), .62);
    return [k.mesh(), panel(truckRear(i % 3), 2.3, 1.5, 0, 1.65, 3.52), lamps(.98, 1.03, 3.54, .3, .16)];
  },
  bike(i, rival) {
    const c = pick([0xc62828, 0x1565c0, 0x222222, 0x2e7d32], i), k = new Kit().wheel(.31, .1, 0, .65).wheel(.31, .09, 0, -.7);
    k.box(.24, .26, .62, 0, .78, -.22, c).box(.24, .1, .75, 0, .86, .38, 0x151515).box(.26, .3, .4, 0, .45, 0, 0x5b5b5b);
    k.box(.05, .7, .05, 0, .7, -.68, 0x999999, .35).box(.7, .04, .04, 0, 1.08, -.52, 0x222222).tube(.05, .06, .7, .17, .36, .5, 0xa0a0a0, Math.PI / 2);
    k.rider(0, .92, .05, rival ? [0xffc400, 0x00b8d4, 0xff4081, 0x7cb342, 0xff7043, 0xab47bc, 0x26a69a, 0xf5f5f5, 0x5c6bc0][i % 9] : pick(CLOTH, i >> 2), 0x2f3542, pick(SKIN, i), rival ? 0xffffff : pick([0xb71c1c, 0x222222, 0x1a4f8b, 0], i >> 1));
    if (!rival && i % 3 === 0) k.rider(0, .95, .52, pick(CLOTH, i >> 3), 0x4a4038, pick(SKIN, i >> 1));
    return [k.mesh(), lamps(.04, .84, .79, .1, .08)];
  },
  cycle(i) {
    const k = new Kit().wheel(.34, .04, 0, .55, true).wheel(.34, .04, 0, -.55, true);
    k.box(.05, .05, .9, 0, .72, 0, 0x263238).box(.05, .5, .05, 0, .62, .15, 0x263238).box(.55, .04, .04, 0, 1.02, -.5, 0x999999).box(.05, .6, .05, 0, .68, -.53, 0x888888);
    k.rider(0, .94, .15, pick(CLOTH, i), pick(LUNGI, i >> 1), pick(SKIN, i));
    if (i % 2) k.box(.5, .45, .42, 0, .98, .62, pick([0x8b6b3d, 0xc9b88f], i >> 1));
    return [k.mesh()];
  },
  stall(i) {
    const k = new Kit().box(1.3, .85, 1.3, 0, .43, 0, 0x6d4c2f).box(1.7, .06, 1.9, 0, 2.05, 0, pick([0x1f6fa8, 0xd9501e, 0x3f8a5a], i), .08);
    for (const x of [-.6, .6]) for (const z of [-.6, .6]) k.box(.05, 1.3, .05, x, 1.4, z, 0x4a3320);
    k.tube(.13, .16, .26, .3, 1, .2, 0xa9a9a9).box(.9, .3, .3, -.1, 1, -.3, 0xe0b040).rider(-.2, .75, -.2, 0xd8d2c4, 0x3d5f8c, pick(SKIN, i));
    return [k.mesh(), panel(stallSign, 1.5, .36, 0, 1.78, .95)];
  },
};

const variant = cached(key => {
  const [type, i, rival] = key.split('|');
  const g = new THREE.Group();
  g.add(...BUILD[type](+i, rival === '1'));
  return g;
});
export function makeVehicle(type, look, size, rival) {
  const g = variant(`${type}|${rival ? look : look % 12}|${rival ? 1 : 0}`).clone(); // clones share geometry and materials
  const sh = new THREE.Mesh(shadowGeo, shadowMat);
  sh.scale.set(size.hw * 2.5, size.hl * 2.2, 1);
  sh.rotation.x = -Math.PI / 2; sh.position.y = .03;
  g.add(sh);
  if (rival) {
    const tag = panel(new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(320, 64, (c, w, h) => {
      c.fillStyle = '#14110fcc'; c.beginPath(); c.roundRect(0, 0, w, h, 16); c.fill(); text(c, rival, w / 2, 34, 34, '#ffd43a', 300);
    }) }), 1.5, .3, 0, 2.15, 0);
    g.add(tag);
  }
  return g;
}

// --- people: torso variants plus two swinging legs ---
export const isWoman = look => look % 12 % 3 === 1;
const torso = cached(key => {
  const i = key % 12, k = new Kit(), woman = isWoman(i), c = pick(CLOTH, i * 3 + 1), skin = pick(SKIN, i);
  k.taper(.4, .6, .24, 1.05, 1, 0, 1.12, 0, c).ball(.13, 0, 1.6, 0, skin, 1.15).ball(.14, 0, 1.65, .03, 0x17120f);
  if (woman) k.taper(.56, .8, .42, .62, .6, 0, .52, 0, c).box(.12, .75, .27, .14, 1.1, .01, pick(CLOTH, i + 4), 0, 0, .35).ball(.09, 0, 1.55, .16, 0x17120f);
  else if (i % 3 === 2) k.taper(.44, .72, .34, .85, .8, 0, .58, 0, pick(LUNGI, i));
  if (key > 11) k.box(.1, .52, .11, .25, 1.13, 0, c).ball(.055, .25, .85, 0, skin); // just walking
  else k.box(.52, .1, .1, .42, 1.42, 0, c, 0, 0, .12).box(.1, .19, .14, .72, 1.52, 0, skin); // "stop!" hand held out at the traffic
  k.box(.1, .52, .11, -.25, 1.13, 0, c).ball(.055, -.25, .85, 0, skin);
  if (i % 4 === 0) k.box(.1, .28, .24, -.3, .7, 0, 0xe4dcc6); // shopping bag
  return k.mesh();
});
const leg = cached(i => new Kit().box(.13, .8, .15, 0, -.4, 0, pick([0x2f3542, 0x5a4a3a, 0x75492f], i)).box(.13, .07, .25, 0, -.8, -.04, 0x1c1714).mesh());
const policeTorso = cached(() => new Kit().taper(.42, .6, .26, 1.05, 1, 0, 1.13, 0, 0x7fa3c7).ball(.13, 0, 1.6, 0, SKIN[0]).tube(.16, .16, .08, 0, 1.73, 0, 0x26364f)
  .box(.1, .6, .1, .27, 1.7, 0, 0x7fa3c7).box(.1, .5, .1, -.27, 1.1, 0, 0x7fa3c7).mesh());
export function makePerson({ look, stroll, police }) {
  const i = look % 12, g = new THREE.Group();
  g.add((police ? policeTorso(0) : torso(i + (stroll ? 12 : 0))).clone());
  for (const s of [-1, 1]) { const l = leg(i % 3).clone(); l.position.set(s * .1, .84, 0); g.add(l); }
  return g;
}

// --- the city, in 20 m chunks that are recycled as you ride ---
export const CHUNK = 20;
const SHOPS = ['ভাই ভাই স্টোর', 'বিসমিল্লাহ হোটেল', 'মোবাইল সার্ভিসিং', 'ফটোকপি', 'বিরিয়ানি হাউস', 'কোচিং সেন্টার', 'ফার্মেসি', 'TO-LET', 'টেইলার্স', 'IELTS ৭.৫+', 'চা ঘর', 'জুতার মেলা'];
const SIGN = [['#c62828', '#fff'], ['#f9c80e', '#7d0f12'], ['#0b6e4f', '#fff'], ['#14489c', '#ffe27a'], ['#f4efe2', '#b3261e']];
const facades = Array.from({ length: 6 }, (_, i) => new THREE.MeshLambertMaterial({ map: canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = pick(['#c9b79a', '#a9b7ad', '#d2a88c', '#b8b2a6', '#c9c39a', '#a4a9b5'], i); g.fillRect(0, 0, w, h);
  for (let f = 0; f < 6; f++) for (let c = 0; c < 4; c++) {
    const x = 18 + c * 124, y = 16 + f * 88, n = (f * 7 + c * 5 + i * 3) % 6;
    g.fillStyle = '#2c3335'; g.fillRect(x, y, 100, 58);
    if (n < 3) { // caged balcony with laundry
      g.fillStyle = '#8d8577'; g.fillRect(x - 6, y + 56, 112, 9);
      for (let l = 0; l < 4; l++) { g.fillStyle = pick(['#c94f7c', '#e8e2d0', '#2f6f9f', '#e0b040', '#3f8a5a'], l + n + f); g.fillRect(x + 8 + l * 22, y + 8, 16, 20 + (l * 7) % 14); }
      g.strokeStyle = '#4c4a44'; g.lineWidth = 2; for (let b = 0; b <= 100; b += 10) { g.beginPath(); g.moveTo(x + b, y); g.lineTo(x + b, y + 58); g.stroke(); }
    } else {
      g.fillStyle = '#75878a'; g.fillRect(x + 4, y + 4, 44, 50); g.fillRect(x + 52, y + 4, 44, 50);
      if (n === 4) { g.fillStyle = '#dedbd0'; g.fillRect(x + 56, y + 34, 38, 26); }
    }
  }
  for (let k = 0; k < 26; k++) { g.fillStyle = '#3a302413'; g.fillRect((k * 97) % w, (k * 61) % 300, 5 + k % 12, 130 + (k * 41) % 250); } // monsoon stains
  for (let c = 0; c < 3; c++) {
    const x = 6 + c * 170, col = pick(SIGN, i + c);
    g.fillStyle = '#4d5355'; g.fillRect(x, 580, 160, 60);
    if ((c + i) % 3) { g.fillStyle = '#1b1512'; g.fillRect(x + 8, 586, 144, 54); for (let l = 0; l < 7; l++) { g.fillStyle = pick(['#e0b040', '#c94f7c', '#4aa3a0', '#dcd4c0'], l + i); g.fillRect(x + 14 + l * 19, 594 + l % 2 * 14, 14, 18); } }
    g.fillStyle = col[0]; g.fillRect(x, 546, 160, 36); text(g, pick(SHOPS, i * 3 + c), x + 80, 565, 23, col[1], 150);
  }
}) }));
const hoardings = Array.from({ length: 10 }, (_, i) => texMat(192, 320, (g, w, h) => {
  const c = pick(SIGN, i); g.fillStyle = c[0]; g.fillRect(0, 0, w, h); g.strokeStyle = c[1]; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  pick(SHOPS, i * 5 + 2).split(' ').forEach((word, n) => text(g, word, w / 2, 90 + n * 62, 44, c[1], w - 30));
  text(g, '২য় তলা', w / 2, h - 42, 26, c[1]);
}));
const plain = c => new THREE.MeshLambertMaterial({ color: c });
const concrete = plain(0xa39f96), dark = plain(0x4b4947), green = plain(0x4e6b38), wire = new THREE.LineBasicMaterial({ color: 0x1c1a18 });
const hazard = texMat(64, 48, (g, w, h) => { g.fillStyle = '#ffd43a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1210'; for (let x = -32; x < 64; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, h); g.lineTo(x + 48, 0); g.lineTo(x + 32, 0); g.fill(); } });
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const block = (parent, mat, w, h, d, x, y, z) => { const m = new THREE.Mesh(boxGeo, mat); m.scale.set(w, h, d); m.position.set(x, y, z); parent.add(m); return m; };

export function makeChunk() {
  const g = new THREE.Group(), u = g.userData;
  u.left = block(g, facades[0], 10, 1, 19.4, -14.6, 0, 0);
  u.right = block(g, facades[1], 10, 1, 19.4, 26, 0, 0);
  u.signs = [-3, 5].map(z => { const m = panel(hoardings[0], 1.3, 2.3, -8.9, 5, z); g.add(m); return m; });
  u.side = block(g, dark, 14, .3, 13, -14, -.09, 0); // side street at junctions
  u.side2 = block(g, dark, 14, .3, 13, 25, -.09, 0);
  u.kerb2 = block(g, concrete, 3.4, .3, 20.02, 19.7, -.01, 0);
  u.kerb = block(g, concrete, 3.6, .3, 20.02, -7.8, -.01, 0);
  u.median = block(g, concrete, .9, .45, 20.02, 7, .1, 0);
  u.hedge = block(g, green, .5, .5, 17, 7, .55, 0);
  u.rail = new THREE.Group(); // elevated metro
  block(u.rail, concrete, 9, 1.1, 20.02, 7, 9.6, 0);
  u.pillar = [block(u.rail, concrete, 1.3, 9.2, 1.6, 7, 4.6, 0), block(u.rail, concrete, 5.5, .9, 1.8, 7, 8.7, 0)];
  u.ends = [-10.1, 10.1].map(z => block(g, hazard, 1, .75, .5, 7, .37, z)); // striped blocks mark where the divider opens
  g.add(u.rail);
  const poles = new THREE.Group();
  block(poles, dark, .16, 8, .16, -6.35, 4, 0); block(poles, dark, 1.3, .1, .1, -6.35, 7.3, 0); block(poles, dark, .5, .7, .4, -6.35, 6.1, .2);
  const pts = []; // the tangle of cables
  for (let c = 0; c < 13; c++) {
    const x = -6.9 + (c * .37) % 1.2, y = 6 + (c * .53) % 1.4, sag = .3 + (c * .41) % 1.1;
    for (let k = 0; k < 6; k++) for (const e of [k, k + 1]) { const t = e / 6; pts.push(x, y - sag * 4 * t * (1 - t), 10 - 20 * t); }
  }
  for (let c = 0; c < 4; c++) for (let k = 0; k < 6; k++) for (const e of [k, k + 1]) { const t = e / 6; pts.push(-6.4 + 27 * t, 7.2 + c * .13 - (.8 + c * .3) * 4 * t * (1 - t), c * .3); }
  const wires = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), wire);
  poles.add(wires); poles.position.x = -2.95; g.add(poles); // against the wall, clear of anyone riding on the footpath
  u.light = new THREE.Group();
  block(u.light, dark, .14, 5, .14, -9.4, 2.5, -7); block(u.light, dark, 7.2, .12, .12, -5.8, 5, -7); block(u.light, dark, .5, 1.2, .3, -2.4, 4.8, -6.9);
  const red = new THREE.Mesh(new THREE.CircleGeometry(.16, 14), lampMat); red.position.set(-2.4, 5.15, -6.74); u.light.add(red);
  g.add(u.light);
  return g;
}
const gantries = new Map();
export function dressChunk(g, i, stops) {
  const u = g.userData, s = i * CHUNK, h = Math.abs(Math.imul(i + 7, 2654435761 | 0)) >>> 3;
  const stop = stops.find(q => q.s === s && s > 0), junction = stop && stop !== stops.at(-1);
  for (const [b, k] of [[u.left, 0], [u.right, 5]]) {
    const tall = 13 + (h >> k) % 13;
    b.material = pick(facades, (h >> k) + k); b.scale.y = tall; b.position.y = tall / 2; b.visible = !junction;
  }
  u.signs.forEach((m, k) => { m.material = pick(hoardings, h + k * 3); m.position.y = 4.4 + (h >> k + 2) % 4; m.visible = !junction && (h >> k) % 3 > 0; });
  const gap = isGap(i);
  u.side.visible = u.side2.visible = u.light.visible = !!junction;
  u.kerb.visible = u.kerb2.visible = !junction;
  u.median.visible = !gap;
  u.ends.forEach((m, k) => { m.visible = gap && !isGap(k ? i - 1 : i + 1); });
  for (const m of u.pillar) m.visible = !gap;
  u.rail.visible = s > stops[4].s - 200 && s < stops.at(-1).s - 60; // MRT Line 6 runs above from Farmgate on
  u.hedge.visible = !gap && !u.rail.visible;
  if (u.gantry) { g.remove(u.gantry); u.gantry = null; }
  const next = stops.find(q => q.s && (q.s - 60 === s || (q === stops.at(-1) && q.s === s)));
  if (next) {
    const fin = next.s === s, key = next.en + fin;
    if (!gantries.has(key)) {
      const q = new THREE.Group();
      block(q, dark, .25, 6.6, .25, -6.6, 3.3, 0); block(q, dark, .25, 6.6, .25, 6.9, 3.3, 0); block(q, dark, 13.6, .2, .2, .1, 6.5, 0);
      q.add(panel(texMat(768, 192, (c, w, hh) => {
        c.fillStyle = fin ? '#d61f69' : '#0b5c38'; c.fillRect(0, 0, w, hh); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(10, 10, w - 20, hh - 20);
        text(c, fin ? 'অফিস' : `↑ ${next.bn}`, w / 2, 74, 76, '#fff'); text(c, fin ? 'FINISH: OFFICE' : next.en, w / 2, 148, 44, '#ffe27a');
      }), 8, 2, 0, 5.6, .15));
      gantries.set(key, q);
    }
    g.add(u.gantry = gantries.get(key));
  }
}

export function makeRoad() {
  const map = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#6a6660'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { g.fillStyle = k % 2 ? '#00000014' : '#fff3dd12'; g.fillRect((k * 197.3) % w, (k * 89.7) % h, 3, 3); }
    for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#4f4c4766' : '#8a7f6c44'; g.fillRect((k * 173) % w, (k * 211) % h, 40 + (k * 37) % 70, 50 + (k * 53) % 90); }
    g.fillStyle = '#e8e0c866'; for (const x of [.17, .335, .68, .84]) g.fillRect(x * w, 40, 5, 150); // lane markings nobody has ever obeyed
  }, true);
  map.repeat.set(1, 300 / 12);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 300, 1, 75).rotateX(-Math.PI / 2).translate(6, 0, -100), new THREE.MeshLambertMaterial({ map }));
  return { mesh: m, wet: on => m.material.color.setHex(on ? 0x8d959c : 0xffffff), scroll: s => { map.offset.y = (s / 12) % 1; } };
}

// Streaks in a box around the camera; each drop loops from top to bottom.
export function makeRain() {
  const n = 420, pos = new Float32Array(n * 6), drop = Array.from({ length: n }, () => [Math.random() * 14 - 7, Math.random() * 8, -1 - Math.random() * 16]);
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xdfe8ec, transparent: true, opacity: .42 }));
  mesh.frustumCulled = false;
  return { mesh, update(t, speed) {
    drop.forEach(([x, y0, z], i) => {
      const y = ((y0 - t * 13) % 8 + 8) % 8 - 3.5, back = .02 * speed;
      pos.set([x, y, z, x, y + .38, z - back], i * 6);
    });
    geo.attributes.position.needsUpdate = true;
  } };
}

// --- what the rider sees of their own bike ---
export function makeCockpit() {
  const root = new THREE.Group(), bars = new THREE.Group(), k = new Kit();
  k.box(.74, .032, .032, 0, 0, 0, 0x1b1b1b).box(.12, .05, .16, 0, -.03, .03, 0x2a2a2a);
  for (const s of [-1, 1]) {
    k.tube(.024, .024, .15, s * .33, 0, .015, 0x0d0d0d, 0, 0, Math.PI / 2);
    k.box(.1, .06, .085, s * .33, .018, .015, 0x4a2f20).box(.085, .03, .06, s * .325, .035, -.035, 0x4a2f20); // hands
    k.tube(.05, .065, .34, s * .37, -.07, .19, 0x2f6f9f, -1.2, 0, s * .12); // sleeves
    k.box(.012, .17, .012, s * .27, .085, -.02, 0x222222, 0, 0, -s * .5);
    k.box(.13, .01, .02, s * .3, -.004, -.055, 0xb5b5b5);
  }
  k.box(.25, .15, .05, 0, .055, -.05, 0x141414, -.55);
  bars.add(k.mesh());
  const c = document.createElement('canvas'); c.width = 320; c.height = 180;
  const dialTex = new THREE.CanvasTexture(c); dialTex.colorSpace = THREE.SRGBColorSpace;
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(.23, .13), new THREE.MeshBasicMaterial({ map: dialTex }));
  dial.position.set(0, .068, -.02); dial.rotation.x = -.55; bars.add(dial);
  const tank = new Kit().ball(.17, 0, 0, 0, 0xb3121d, .6).box(.05, .012, .3, 0, .1, .02, 0xffd43a).mesh();
  tank.scale.z = 1.7; tank.position.set(0, -.2, .3);
  // Working mirrors: the game draws the view behind into `target`. The frame lights up when something is close or hits that side.
  const mirrors = [-1, 1].map(side => {
    const target = new THREE.WebGLRenderTarget(300, 180, { type: THREE.HalfFloatType });
    const glass = new THREE.PlaneGeometry(.2, .12), uv = glass.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); // a mirror swaps left and right
    const face = new THREE.Mesh(glass, new THREE.MeshBasicMaterial({ map: target.texture, fog: false }));
    const frame = new THREE.Mesh(new THREE.BoxGeometry(.222, .142, .02), new THREE.MeshBasicMaterial({ color: 0x151515, fog: false }));
    frame.position.set(side * .31, .2, -.02); face.position.z = .0105; frame.add(face);
    frame.rotation.y = -side * .12;
    bars.add(frame);
    return { side, target, frame };
  });
  root.add(bars, tank);
  root.position.set(0, -.44, -.66);
  let last = '';
  return { root, bars, mirrors, setDial(kmh, hp, reverse) {
    const id = `${kmh}|${hp}|${reverse}`; if (id === last) return; last = id;
    const g = c.getContext('2d'); g.fillStyle = '#10130f'; g.fillRect(0, 0, 320, 180);
    g.lineWidth = 14; g.strokeStyle = '#38402f'; g.beginPath(); g.arc(160, 128, 100, Math.PI, 0); g.stroke();
    g.strokeStyle = kmh > 45 ? '#ff5a36' : '#ffd43a'; g.beginPath(); g.arc(160, 128, 100, Math.PI, Math.PI * (1 + Math.min(1, kmh / 70))); g.stroke();
    text(g, kmh, 160, 102, 66, '#fff'); text(g, reverse ? 'REVERSE' : 'km/h', 160, 145, 20, reverse ? '#ff9c86' : '#b9bda8');
    g.fillStyle = '#38402f'; g.fillRect(40, 162, 240, 10); g.fillStyle = hp > 35 ? '#5fd17a' : '#ff5a36'; g.fillRect(40, 162, 2.4 * hp, 10);
    dialTex.needsUpdate = true;
  } };
}
