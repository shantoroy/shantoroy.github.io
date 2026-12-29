// Your vehicle and yourself. `mine` is what you see through your own eyes, `body` what others see. The eye is at 0,0,0 and looks along -z.
import * as THREE from 'three';
import { clamp } from './world.js';
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, metalness: 0, fog: false, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const rod = (g, a, b, r, mat) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), m = add(g, new THREE.CylinderGeometry(r, r, p.distanceTo(q), 8), mat); m.position.lerpVectors(p, q, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize()); return m; };
const surface = (rows, mat, g) => { const p = [], ix = [], w = rows[0].length; rows.flat().forEach(v => p.push(...v)); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); mat.side = THREE.DoubleSide; g.add(m); return m; };
const skin = M('#b98562'), sleeve = M('#8a4a2e'), dark = M('#231f1d', { roughness: .5 }), chrome = M('#d9dde0', { metalness: .55, roughness: .25 });
function hand(g, x, y, z, tilt) { const h = new THREE.Group(); add(h, new THREE.SphereGeometry(.052, 10, 8), skin).scale.set(1, .8, 1.25); add(h, new THREE.CapsuleGeometry(.018, .05, 3, 6), skin, 0, .02, -.05, 1.2); h.position.set(x, y, z); h.rotation.z = tilt; g.add(h); return h; }
const arm = (g, x, y, z, side) => { const m = rod(g, [x, y - .01, z + .05], [x + side * .03, y - .3, z + .5], .036, sleeve); m.scale.x = m.scale.z = .9; };

function wheel(R, mat, spokes) { const w = new THREE.Group(); add(w, new THREE.TorusGeometry(R, .016, 8, 36), mat); add(w, new THREE.CylinderGeometry(.045, .045, .03, 14), mat, 0, 0, 0, Math.PI / 2); for (const a of spokes) { const s = add(w, new THREE.BoxGeometry(R, .022, .01), chrome, Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0); s.rotation.z = a; } return w; }

// ---- a person, feet at 0, facing -z. Limbs swing forward with a positive angle.
const jacket = M('#c4532d', { roughness: .85 }), trousers = M('#4a4f43', { roughness: .9 }), boot = M('#3a2a20'), felt = M('#c8a572', { roughness: .95 }), pack = M('#23605a', { roughness: .85 });
function limb(p, x, y, a, b, r, top, low, end) {
  const u = new THREE.Group(), l = new THREE.Group(); u.position.set(x, y, 0); l.position.y = -a; add(u, new THREE.CapsuleGeometry(r, a - r, 4, 10), top, 0, -a / 2); add(l, new THREE.CapsuleGeometry(r * .84, b - r, 4, 10), low, 0, -b / 2); end(l, -b); u.add(l); p.add(u); return [u, l];
}
function person({ helmet, bag } = {}) {
  const g = new THREE.Group(), hips = new THREE.Group(), spine = new THREE.Group(), head = new THREE.Group(); hips.position.y = .93; g.add(hips); hips.add(spine);
  add(hips, new THREE.SphereGeometry(.15, 14, 10), trousers, 0, .02).scale.set(1.15, .8, .85); add(spine, new THREE.CapsuleGeometry(.15, .27, 6, 14), jacket, 0, .29).scale.set(1.18, 1, .78); add(spine, new THREE.CapsuleGeometry(.075, .3, 4, 10), jacket, 0, .47, 0, 0, 0, Math.PI / 2); add(spine, new THREE.CylinderGeometry(.158, .158, .045, 14), boot, 0, .08).scale.set(1.12, 1, .8);
  add(spine, new THREE.CylinderGeometry(.05, .058, .12, 10), skin, 0, .56); head.position.y = .68; spine.add(head); add(head, new THREE.SphereGeometry(.108, 16, 12), skin).scale.set(.92, 1.12, 1); add(head, new THREE.SphereGeometry(.112, 16, 10, 0, 7, 0, 1.45), M('#2c1d15', { roughness: 1 }), 0, .012, .014, .35); add(head, new THREE.SphereGeometry(.018, 8, 6), skin, 0, -.01, -.108);
  if (helmet) add(head, new THREE.SphereGeometry(.135, 18, 12, 0, 7, 0, 1.7), M('#f3b13c', { roughness: .35 }), 0, .02, .008, .12); else { add(head, new THREE.CylinderGeometry(.2, .21, .014, 24), felt, 0, .07, 0, .06); add(head, new THREE.CylinderGeometry(.088, .118, .11, 18), felt, 0, .125, 0, .06); add(head, new THREE.CylinderGeometry(.119, .121, .025, 18), boot, 0, .085, 0, .06); }
  if (bag) { add(spine, new THREE.CapsuleGeometry(.14, .26, 5, 12), pack, 0, .3, .2).scale.set(1.1, 1, .75); add(spine, new THREE.CapsuleGeometry(.07, .3, 4, 10), M('#e4572e'), 0, .56, .2, 0, 0, Math.PI / 2); for (const e of [-1, 1]) add(spine, new THREE.TorusGeometry(.15, .017, 6, 14, Math.PI), pack, e * .11, .34, .02, 0, Math.PI / 2, Math.PI / 2).scale.set(1.2, .95, 1); }
  const palm = (l, y) => add(l, new THREE.SphereGeometry(.043, 10, 8), skin, 0, y - .02).scale.set(.8, 1.3, 1), foot = (l, y) => { add(l, new THREE.CapsuleGeometry(.052, .15, 4, 10), boot, 0, y + .035, -.055, Math.PI / 2).scale.set(1, 1, .9); add(l, new THREE.CylinderGeometry(.06, .06, .14, 10), boot, 0, y + .1); };
  const arms = [-1, 1].map(e => limb(spine, e * .205, .47, .28, .25, .046, jacket, jacket, palm)), legs = [-1, 1].map(e => limb(hips, e * .09, 0, .45, .45, .07, trousers, trousers, foot));
  // each side: [shoulder, elbow, outward] and [hip, knee]
  const pose = (lean, arm, leg) => { spine.rotation.x = -lean; head.rotation.x = lean * .7; [0, 1].forEach(i => { const e = i ? 1 : -1, a = arm[i], l = leg[i]; arms[i][0].rotation.set(a[0], 0, e * (a[2] ?? .1)); arms[i][1].rotation.x = a[1]; legs[i][0].rotation.set(l[0], 0, e * (l[2] ?? .03)); legs[i][1].rotation.x = -l[1]; }); };
  return { g, hips, spine, head, arms, pose };
}

function walker() {
  const g = new THREE.Group(), mine = new THREE.Group(), p = person({ bag: true }); g.add(mine, p.g); let ph = 0, far = 0, air = 0, amp = 0;
  return { g, mine, body: p.g, eye: 1.66, out: 0, fov: 68, update(s) {
    ph += (s.far - far) * 6.283 / (1.45 + Math.abs(s.v) * .17); if (Math.abs(s.far - far) > 5) ph = 0; far = s.far; const v = Math.abs(s.v), run = clamp((v - 4.5) / 3.5, 0, 1); amp += ((v < .25 ? 0 : .3 + v * .055) - amp) * .15; air += ((s.air ? 1 : 0) - air) * .2;
    const w = Math.sin(ph) * amp * (1 - air), breath = Math.sin((s.time || 0) * 1.6) * .012, knee = e => Math.max(0, Math.cos(ph) * e) * amp * (1.3 + run) + .06 + run * .15 + air * .7;
    p.pose(.04 + run * .16 + breath, [[-w * .85 + air * .9, .2 + run * 1.1, .1 + air * .7], [w * .85 + air * .9, .2 + run * 1.1, .1 + air * .7]], [[w + air * .5, knee(1)], [-w - air * .1, knee(-1)]]); p.hips.position.y = .91 - Math.abs(w) * .06 + Math.abs(Math.cos(ph)) * amp * .03; p.head.rotation.y = s.turn * -.35;
  } };
}

// The open car from outside, wheels on y = 0
function wagon() {
  const g = new THREE.Group(), body = M('#2f7f79', { roughness: .35, metalness: .15 }), tan = M('#b98a5a'), rubber = M('#1d1b1a', { roughness: .95 }), black = M('#2a2826', { roughness: .8 }), R = .43, turn = [], roll = [];
  const outline = low => { const p = new THREE.Shape(); p.moveTo(1.92, .5); p.lineTo(1.95, 1.08); p.lineTo(.62, 1.08); p.quadraticCurveTo(.5, .8, .2, .8); p.lineTo(-.2, .8); p.quadraticCurveTo(-.45, .82, -.5, 1.1); if (low) p.lineTo(-.55, .9); p.lineTo(-1.8, low ? .9 : 1.04); p.quadraticCurveTo(-1.94, 1, -1.94, .85); p.lineTo(-1.94, .55); p.lineTo(-1.82, .5); p.absarc(-1.3, .47, .53, Math.PI, 0, true); p.lineTo(.77, .4); p.absarc(1.3, .47, .53, Math.PI, 0, true); p.lineTo(1.92, .5); return p; };
  const slab = (w, x, mat) => add(g, new THREE.ExtrudeGeometry(outline(false), { depth: w, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 14 }).rotateY(-Math.PI / 2), mat, x + w, 0, 0);
  slab(.06, .76, body); slab(.06, -.82, body);
  surface([-.5, -.9, -1.4, -1.8, -1.95].map((z, j) => [-.78, -.7, -.35, 0, .35, .7, .78].map(x => [x, 1.12 - Math.pow(Math.abs(x) / .78, 4) * .1 - [0, .01, .03, .06, .2][j], z])), body, g);
  add(g, new THREE.BoxGeometry(1.52, .42, .08), body, 0, .82, -1.9); for (let i = -3; i <= 3; i++) add(g, new THREE.BoxGeometry(.055, .28, .03), black, i * .115, .83, -1.95); for (const e of [-1, 1]) { add(g, new THREE.CylinderGeometry(.1, .1, .05, 20), chrome, e * .57, .86, -1.95, Math.PI / 2); add(g, new THREE.CircleGeometry(.083, 20), M('#fff4d2', { emissive: '#ffe9b0', emissiveIntensity: .7 }), e * .57, .86, -1.98, 0, Math.PI); }
  add(g, new THREE.CapsuleGeometry(.07, 1.55, 4, 10), black, 0, .56, -2.04, 0, 0, Math.PI / 2); add(g, new THREE.CapsuleGeometry(.07, 1.55, 4, 10), black, 0, .56, 2.02, 0, 0, Math.PI / 2);
  add(g, new THREE.BoxGeometry(1.54, .06, 2.5), black, 0, .52, .7); add(g, new THREE.BoxGeometry(1.54, .5, .07), body, 0, .82, 1.92); add(g, new THREE.BoxGeometry(1.54, .4, .06), black, 0, .8, -.52); add(g, new THREE.BoxGeometry(1.54, .13, .2), tan, 0, 1.03, -.45);
  for (const e of [-1, 1]) for (const z of [-1.3, 1.3]) add(g, new THREE.TorusGeometry(.53, .055, 8, 18, Math.PI), black, e * .86, .47, z, 0, Math.PI / 2).scale.z = 1.6;
  for (const [x, z] of [[-.38, .28], [.38, .28], [-.38, 1.22], [.38, 1.22]]) { add(g, new THREE.BoxGeometry(.52, .16, .5), tan, x, .72, z); add(g, new THREE.BoxGeometry(.52, .6, .13), tan, x, 1.02, z + .28, .16); }
  for (const e of [-1, 1]) { rod(g, [e * .76, 1.08, -.5], [e * .72, 1.66, -.32], .026, body); rod(g, [e * .74, 1.05, .78], [e * .68, 1.76, .72], .036, black); rod(g, [e * .68, 1.76, .72], [e * .72, 1.06, 1.7], .03, black); } rod(g, [-.72, 1.66, -.32], [.72, 1.66, -.32], .026, body); rod(g, [-.68, 1.76, .72], [.68, 1.76, .72], .036, black);
  surface([[[-.75, 1.1, -.49], [.75, 1.1, -.49]], [[-.71, 1.64, -.33], [.71, 1.64, -.33]]], M('#cfe6ee', { transparent: true, opacity: .16, roughness: .05, depthWrite: false }), g);
  for (const e of [-1, 1]) { add(g, new THREE.BoxGeometry(.05, .13, .19), body, e * .95, 1.18, -.36, 0, Math.PI / 2); rod(g, [e * .78, 1.08, -.36], [e * .93, 1.16, -.36], .012, chrome); }
  const lamp = M('#8e1c14', { emissive: '#ff2a14', emissiveIntensity: .25 }); for (const e of [-1, 1]) add(g, new THREE.BoxGeometry(.13, .15, .04), lamp, e * .68, .86, 1.97);
  const tyre = new THREE.TorusGeometry(R - .105, .125, 10, 26).scale(1, 1, 1.15), hub = new THREE.CylinderGeometry(.24, .24, .2, 20).rotateX(Math.PI / 2), nub = new THREE.BoxGeometry(.075, .19, .27);
  const tire = () => { const w = new THREE.Group(); add(w, tyre, rubber); add(w, hub, tan); for (let i = 0; i < 5; i++) add(w, new THREE.BoxGeometry(.05, .15, .215), black, Math.sin(i * 1.257) * .14, Math.cos(i * 1.257) * .14, 0, 0, 0, -i * 1.257); for (let i = 0; i < 18; i++) add(w, nub, rubber, Math.sin(i * .349) * (R - .085), Math.cos(i * .349) * (R - .085), 0, 0, 0, -i * .349); return w; };
  for (const x of [-.8, .8]) for (const z of [-1.3, 1.3]) { const t = new THREE.Group(), w = tire(); w.rotation.y = Math.PI / 2; w.rotation.order = 'YXZ'; t.position.set(x, R, z); t.add(w); g.add(t); roll.push(w); if (z < 0) turn.push(t); }
  const spare = tire(); spare.position.set(.12, 1, 2.1); g.add(spare); add(g, new THREE.CapsuleGeometry(.13, .5, 4, 10), pack, -.35, 1.13, 1.62, 0, 0, Math.PI / 2);
  const w = wheel(.19, dark, [0, Math.PI, -Math.PI / 2]), tilt = new THREE.Group(); tilt.position.set(-.38, 1.16, -.24); tilt.rotation.x = -.5; tilt.add(w); g.add(tilt);
  const p = person(); p.g.position.set(-.38, -.1, .3); p.g.name = 'driver'; p.pose(-.1, [[1.05, .55, .02], [1.05, .55, .02]], [[1.35, 1.0], [1.35, 1.0]]); g.add(p.g);
  return { g, update(s, k) { turn.forEach(t => t.rotation.y = -s.turn * .5); roll.forEach(q => q.rotation.z = -s.far / R); w.rotation.z = -s.turn * 1.5; p.arms[0][0].rotation.x = 1.05 - s.turn * .22; p.arms[1][0].rotation.x = 1.05 + s.turn * .22; p.head.rotation.y = -s.turn * .4; p.spine.rotation.z = s.turn * Math.min(1, Math.abs(s.v) / 20) * .1; lamp.emissiveIntensity = k.gas < 0 && s.v > 0 ? 2.4 : .25; } };
}

function jeep() {
  const all = new THREE.Group(), g = new THREE.Group(), out = wagon(); all.add(g, out.g);
  const body = M('#2f7f79', { roughness: .35 }), tan = M('#b98a5a'), C = .4;
  // bonnet with a soft crown
  surface([-1.12, -1.5, -2.0, -2.45, -2.6].map((z, j) => [-.95, -.8, -.4, 0, .4, .8, .95].map(x => [C + x * (1 - j * .025), -.64 - Math.pow(Math.abs(x), 4) * .16 - (j === 4 ? .14 : j * .018), z])), body, g);
  for (const s of [-1, 1]) add(g, new THREE.CapsuleGeometry(.09, .9, 4, 10), body, C + s * .93, -.72, -1.95, Math.PI / 2);
  add(g, new THREE.BoxGeometry(1.86, .2, .34), tan, C, -.66, -.98); add(g, new THREE.CapsuleGeometry(.07, 1.74, 4, 12), dark, C, -.55, -.98, 0, 0, Math.PI / 2);
  for (const x of [-.13, .13]) { add(g, new THREE.CylinderGeometry(.07, .07, .02, 20), chrome, x, -.64, -.8, Math.PI / 2 - .2); add(g, new THREE.CircleGeometry(.06, 20), M('#f4ecd8'), x, -.638, -.786, -.2); }
  const needle = new THREE.Group(); add(needle, new THREE.BoxGeometry(.006, .05, .003), M('#c8321f'), 0, .022, 0); needle.position.set(-.13, -.637, -.78); needle.rotation.x = -.2; g.add(needle);
  // windscreen frame, folded roof, mirror
  for (const x of [C - .93, C + .93]) rod(g, [x, -.42, -1.05], [x * .97 + .01, .42, -.86], .022, body); rod(g, [C - .9, .42, -.86], [C + .9, .42, -.86], .024, body);
  add(g, new THREE.BoxGeometry(.24, .07, .02), dark, C, .33, -.84); add(g, new THREE.PlaneGeometry(.22, .055), M('#9fb9cc', { metalness: .4, roughness: .2 }), C, .33, -.829);
  for (const s of [-1, 1]) { add(g, new THREE.CapsuleGeometry(.045, .09, 4, 10), body, C + s * 1.08, -.3, -.92, 0, 0, Math.PI / 2); rod(g, [C + s * .93, -.42, -1], [C + s * 1.04, -.31, -.92], .01, chrome); add(g, new THREE.BoxGeometry(.05, .3, 1.5), body, C + s * .95, -.66, -.2); }
  const w = wheel(.2, dark, [0, Math.PI, -Math.PI / 2]), tilt = new THREE.Group(); tilt.position.set(0, -.56, -.68); tilt.rotation.x = -.6; tilt.add(w); g.add(tilt);
  hand(w, -.2, .04, .03, .3); hand(w, .2, .04, .03, -.3); arm(g, -.2, -.54, -.62, -1); arm(g, .2, -.54, -.62, 1);
  return { g: all, mine: g, body: out.g, eye: 1.72, out: 0, fov: 66, update(s, k) { out.update(s, k); w.rotation.z = -s.turn * 1.5; needle.rotation.z = 2 - Math.abs(s.v) * .095; } };
}

function glider() {
  const mine = new THREE.Group(), g = new THREE.Group(), top = new THREE.Group(), cells = 24, span = 9.4, colours = ['#e4572e', '#f3b13c', '#f6ead2', '#1f7a78'].map(c => M(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: .28 })), line = new THREE.LineBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: .55, fog: false }), pts = [];
  const at = (i, c) => { const a = (i / cells - .5) * 2, y = 6.9 - a * a * 2.7, chord = 2.7 * Math.sqrt(1 - a * a * .72); return [a * span * .5 * (1 - a * a * .06), y + Math.sin(c * Math.PI) * .22, -1.3 + (c - .38) * chord]; };
  for (let i = 0; i < cells; i++) { const rows = [0, .12, .35, .7, 1].map(c => [at(i, c), at(i + 1, c)]); const q = i < 2 || i > 21 ? 0 : i % 6 === 0 || i % 6 === 5 ? 1 : i > 8 && i < 15 ? 2 : i > 5 && i < 18 ? 3 : 0; surface(rows, colours[q], top); }
  for (let i = 0; i <= cells; i += 2) for (const c of [.08, .45, .85]) { const a = at(i, c), s = i < cells / 2 ? -1 : i > cells / 2 ? 1 : (c > .4 ? 1 : -1); pts.push(new THREE.Vector3(...a), new THREE.Vector3(s * .27, .62, -.12 + c * .08)); }
  g.add(mine); top.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), line)); g.add(top);
  const web = M('#e3a32f'); for (const s of [-1, 1]) for (const z of [-.12, -.05]) rod(g, [s * .27, .62, z], [s * .22, -.42, z + .02], .011, web);
  // pod and boots
  surface([-.35, -.8, -1.25, -1.6, -1.72].map((z, j) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8), r = [.3, .27, .22, .17, .04][j]; return [Math.cos(a) * r, -.78 + Math.sin(a) * r * .8 + (j > 2 ? .02 : 0), z]; })), M('#23414d', { roughness: .85 }), g); surface([-.62, -.7].map(z => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return [Math.cos(a) * .287, -.777 + Math.sin(a) * .232, z]; })), M('#e4572e'), g);
  add(mine, new THREE.BoxGeometry(.24, .02, .16), dark, 0, -.52, -.5, .5); add(mine, new THREE.PlaneGeometry(.09, .06), M('#bcd6b0', { emissive: '#8fb488', emissiveIntensity: .5 }), 0, -.503, -.5, -1.05);
  const hands = [-1, 1].map(s => { const h = new THREE.Group(); hand(h, 0, 0, 0, s * .4); add(h, new THREE.TorusGeometry(.045, .008, 6, 14), M('#e4572e'), 0, .03, 0); rod(h, [0, .06, 0], [-s * .06, 3, .3], .003, dark); const a = rod(h, [0, -.03, .04], [-s * .3, -.86, .8], .021, sleeve); a.renderOrder = 1; h.position.set(s * .64, .3, -.86); mine.add(h); return h; });
  const p = person({ helmet: true }); p.g.position.set(0, -1.63, .06); add(p.spine, new THREE.BoxGeometry(.4, .62, .24), M('#23414d', { roughness: .85 }), 0, .24, .2); add(p.hips, new THREE.BoxGeometry(.42, .2, .4), M('#23414d', { roughness: .85 }), 0, -.08, .02); g.add(p.g);
  for (const e of [-1, 1]) rod(p.g, [e * .38, 2.02, -.3], [e * .5, 4.6, .3], .006, dark);
  return { g, mine, body: p.g, eye: 0, out: 0, fov: 76, update(s, k) { const pull = [-1, 1].map(e => Math.max(0, e * s.turn) + (k.gas < 0 || s.landing ? .6 : 0)); p.pose(-.22, pull.map(q => [2.35 - q * .5, .45 + q * .7, .32]), [[1.32, .12], [1.32, .12]]); p.spine.rotation.z = -s.turn * .12; p.head.rotation.y = -s.turn * .5; hands.forEach((h, i) => { const pull = Math.max(0, (i ? 1 : -1) * s.turn) + (k.gas < 0 ? .7 : 0); h.position.y += (.3 - pull * .26 - h.position.y) * .12; }); top.rotation.z = -s.turn * .05; top.rotation.x = Math.sin(s.time * .7) * .012 - (k.gas > 0 ? .05 : 0); } };
}

function runabout() {
  const mine = new THREE.Group(), back = new THREE.Group(), g = new THREE.Group(), wood = new THREE.CanvasTexture((() => { const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = `hsl(${17 + (i * 7) % 6},${58}%,${27 + (i * 5) % 7}%)`; x.fillRect(i * 16, 0, 16, 256); x.fillStyle = '#e9cfa0'; x.fillRect(i * 16, 0, 1.6, 256); } for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(40,12,4,${Math.random() * .16})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1, 20 + Math.random() * 60); } return c; })()); wood.colorSpace = THREE.SRGBColorSpace; wood.anisotropy = 8;
  const deck = M('#ffffff', { map: wood, roughness: .22, metalness: .1 }), hull = M('#f2ead9', { roughness: .4 }), W = z => z > -3 ? .98 : .98 * Math.sqrt(Math.max(0, 1 - ((-3 - z) / 2.65) ** 2)), zs = [-1.05, -1.8, -2.5, -3.1, -3.7, -4.3, -4.9, -5.3, -5.6], across = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1];
  const d = surface(zs.map(z => across.map(a => [a * W(z), -.62 + (1 - a * a) * .07 + (-z - 1) * .022, z])), deck, g); d.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(zs.flatMap(z => across.flatMap(a => [a * W(z) * .5 + .5, z * .25])), 2));
  for (const s of [-1, 1]) { surface(zs.map(z => [[s * W(z) * 1.02, -.6 + (-z - 1) * .022, z], [s * W(z) * .8, -1.5, z + .1]]), hull, g); const p = zs.map(z => new THREE.Vector3(s * W(z) * 1.02, -.585 + (-z - 1) * .022, z)); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 30, .018, 6), chrome); add(g, new THREE.BoxGeometry(.1, .2, 1.95), deck, s * .945, -.66, -.1); add(g, new THREE.CapsuleGeometry(.02, 1.6, 3, 6), chrome, s * .97, -.53, -.25, Math.PI / 2); }
  add(g, new THREE.BoxGeometry(1.9, .26, .1), deck, 0, -.68, -1.02); const glass = new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: .16, roughness: .05, side: THREE.DoubleSide, fog: false }), arc = Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * 2.3; return [Math.sin(a) * .92, Math.cos(a) * -.42 - 1.0]; });
  surface([arc.map(([x, z]) => [x, -.57, z - .06]), arc.map(([x, z]) => [x * .95, -.27, z + .04])], glass, g); for (const i of [0, 3, 6, 9, 12]) { const [x, z] = arc[i]; rod(g, [x, -.57, z - .06], [x * .95, -.27, z + .04], .008, chrome); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc.map(([x, z]) => new THREE.Vector3(x * .95, -.27, z + .04))), 40, .011, 6), chrome);
  for (const x of [-.35, .35, .52]) { add(g, new THREE.CylinderGeometry(.055, .055, .02, 18), chrome, x, -.62, -.965, Math.PI / 2); add(g, new THREE.CircleGeometry(.046, 18), M('#f4ecd8'), x, -.62, -.953); }
  rod(g, [0, -.52, -5.35], [0, -.1, -5.45], .012, chrome); const flag = add(g, new THREE.PlaneGeometry(.34, .2, 6, 1).translate(.17, 0, 0), M('#e4572e', { side: THREE.DoubleSide }), 0, -.2, -5.44, 0, -Math.PI / 2 + .3);
  const w = wheel(.19, M('#f2ead9'), [.5, 2.6, -Math.PI / 2]), tilt = new THREE.Group(); tilt.position.set(0, -.5, -.72); tilt.rotation.x = -.5; tilt.add(w); g.add(tilt); const own = new THREE.Group(); mine.add(own); own.add(...[-1, 1].map(e => { const q = new THREE.Group(); hand(q, e * .18, .06, .03, -e * .3); q.position.copy(tilt.position); q.rotation.x = tilt.rotation.x; return q; })); arm(mine, -.19, -.49, -.62, -1); arm(mine, .19, -.49, -.62, 1);
  // from outside: the whole hull, the seats, the stern deck and the driver
  const L = [-5.62, -5.3, -4.8, -4.2, -3.5, -2.6, -1.5, -.2, 1, 2], beam = z => z > -3 ? 1.01 - Math.max(0, z) * .05 : Math.max(.03, W(z) * 1.03), sheer = z => -.6 + Math.max(0, -z - 1) * .022, white = M('#f2ead9', { roughness: .3 }), red = M('#a33a22', { roughness: .4 });
  for (const e of [-1, 1]) { surface(L.map(z => [[e * beam(z), sheer(z), z], [e * beam(z) * .93, -1.28 + Math.max(0, -z - 3) * .13, z + .06]]), white, back); surface(L.map(z => [[e * beam(z) * .93, -1.28 + Math.max(0, -z - 3) * .13, z + .06], [0, -1.95 + Math.max(0, -z - 2.4) ** 2 * .1, z + .1]]), red, back); }
  surface([[[-.91, -.6, 2], [0, -.57, 2], [.91, -.6, 2]], [[-.85, -1.28, 2.02], [0, -1.28, 2.02], [.85, -1.28, 2.02]], [[-.4, -1.6, 2.02], [0, -1.95, 2.02], [.4, -1.6, 2.02]]], deck, back);
  const tail = surface([.95, 1.5, 2].map(z => [-1, -.5, 0, .5, 1].map(a => [a * beam(z), -.59 + (1 - a * a) * .07, z])), deck, back); tail.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([.95, 1.5, 2].flatMap(z => [0, .25, .5, .75, 1].flatMap(a => [a, z * .25])), 2));
  add(back, new THREE.BoxGeometry(1.8, .06, 2.1), M('#6d4a30'), 0, -1.4, -.05); add(back, new THREE.BoxGeometry(1.76, .2, .55), red, 0, -1.0, .35); add(back, new THREE.BoxGeometry(1.76, .55, .16), red, 0, -.75, .7, .12); for (const e of [-1, 1]) add(back, new THREE.BoxGeometry(.05, .6, 2), deck, e * .86, -1.05, 0);
  for (const e of [-1, 1]) rod(back, [e * .55, -.56, 1.1], [e * .55, -.56, 1.85], .018, chrome); rod(back, [0, -.55, 1.9], [0, .15, 2.05], .014, chrome); add(back, new THREE.PlaneGeometry(.44, .26).translate(.22, 0, 0), M('#e4572e', { side: THREE.DoubleSide }), 0, .02, 2.03, 0, -Math.PI / 2);
  const p = person(); p.g.position.set(0, -1.72, .22); p.pose(-.05, [[1.15, .4, .02], [1.15, .4, .02]], [[1.35, 1.1], [1.35, 1.1]]); back.add(p.g); g.add(mine, back);
  g.position.y = -.17;
  return { g, mine, body: back, eye: 1.8, out: 1.45, fov: 70, update(s, k) { own.children.forEach(q => { q.rotation.z = -s.turn * .5; }); p.arms[0][0].rotation.x = 1.15 - s.turn * .2; p.arms[1][0].rotation.x = 1.15 + s.turn * .2; p.head.rotation.y = -s.turn * .4; w.rotation.z = -s.turn * 1.8; flag.rotation.y = -Math.PI / 2 + .25 + Math.sin(s.time * 9) * .12; } };
}

export function rides() { const r = { drive: jeep(), fly: glider(), boat: runabout(), walk: walker() }; for (const k in r) { r[k].g.traverse(o => { o.layers.set(1); o.frustumCulled = false; }); r[k].g.visible = false; } return r; }

// Spray thrown up beside the bow, and dust behind the wheels
export function spray(dust) {
  const n = 260, p = new Float32Array(n * 3).fill(-99), v = new Float32Array(n * 3), life = new Float32Array(n), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); let next = 0;
  const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: dust ? 1.5 : .42, map: new THREE.CanvasTexture(c), transparent: true, opacity: dust ? .22 : .6, depthWrite: false, color: dust ? '#c9a98a' : '#f4fbff', fog: false })); m.frustumCulled = false; m.layers.set(1);
  m.update = (s, dt) => {
    const f = [Math.sin(s.yaw), Math.cos(s.yaw)], many = dust ? (s.mode === 'drive' && !s.on && !s.air ? Math.min(5, Math.abs(s.v) * .2 * dt * 60 + Math.random()) | 0 : 0) : s.mode === 'boat' ? Math.min(14, Math.max(0, s.v - 7) * .55 * dt * 60) : 0;
    for (let i = 0; i < many; i++) { const k = next++ % n, e = i % 2 ? 1 : -1; if (dust) { p.set([s.x - f[0] * 1.6 - f[1] * e * .8, s.y + .2, s.z - f[1] * 1.6 + f[0] * e * .8], k * 3); v.set([f[0] * s.v * .3 + Math.random() * 2 - 1, .8 + Math.random() * 1.6, f[1] * s.v * .3 + Math.random() * 2 - 1], k * 3); life[k] = 1; continue; } const a = 3.2 - Math.random() * 3.5; p.set([s.x + f[0] * a - f[1] * e * 1.15, .15, s.z + f[1] * a + f[0] * e * 1.15], k * 3); const o = 2 + Math.random() * 3.6; v.set([f[0] * s.v * .55 - f[1] * e * o, 1.5 + Math.random() * s.v * .11, f[1] * s.v * .55 + f[0] * e * o], k * 3); life[k] = 1; }
    for (let k = 0; k < n; k++) if (life[k] > 0) { life[k] -= dt * 1.1; v[k * 3 + 1] -= (dust ? .6 : 9) * dt; for (let j = 0; j < 3; j++) p[k * 3 + j] += v[k * 3 + j] * dt; if (life[k] <= 0 || (!dust && p[k * 3 + 1] < -.1)) { p[k * 3 + 1] = -99; life[k] = 0; } }
    g.attributes.position.needsUpdate = true;
  };
  return m;
}
