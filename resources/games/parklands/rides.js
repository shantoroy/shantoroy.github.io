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
export function wagon(color = '#2f7f79') {
  const g = new THREE.Group(), body = M(color, { roughness: .35, metalness: .15 }), tan = M('#b98a5a'), rubber = M('#1d1b1a', { roughness: .95 }), black = M('#2a2826', { roughness: .8 }), R = .43, turn = [], roll = [];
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
  for (const x of [-.8, .8]) for (const z of [-1.3, 1.3]) { const t = new THREE.Group(), w = tire(); w.rotation.y = Math.PI / 2; w.rotation.order = 'YXZ'; t.position.set(x, R, z); t.add(w); t.userData.wheel = true; g.add(t); roll.push(w); if (z < 0) turn.push(t); }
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

export function glider(palette = ['#e4572e', '#f3b13c', '#f6ead2', '#1f7a78']) {
  const mine = new THREE.Group(), g = new THREE.Group(), top = new THREE.Group(), cells = 24, span = 9.4, colours = palette.map(c => M(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: .28 })), line = new THREE.LineBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: .55, fog: false }), pts = [];
  const at = (i, c) => { const a = (i / cells - .5) * 2, y = 6.9 - a * a * 2.7, chord = 2.7 * Math.sqrt(1 - a * a * .72); return [a * span * .5 * (1 - a * a * .06), y + Math.sin(c * Math.PI) * .22, -1.3 + (c - .38) * chord]; };
  for (let i = 0; i < cells; i++) { const rows = [0, .12, .35, .7, 1].map(c => [at(i, c), at(i + 1, c)]); const q = i < 2 || i > 21 ? 0 : i % 6 === 0 || i % 6 === 5 ? 1 : i > 8 && i < 15 ? 2 : i > 5 && i < 18 ? 3 : 0; surface(rows, colours[q], top); }
  for (let i = 0; i <= cells; i += 2) for (const c of [.08, .45, .85]) { const a = at(i, c), s = i < cells / 2 ? -1 : i > cells / 2 ? 1 : (c > .4 ? 1 : -1); pts.push(new THREE.Vector3(...a), new THREE.Vector3(s * .27, .62, -.12 + c * .08)); }
  g.add(mine); top.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), line)); g.add(top);
  const web = M('#e3a32f'); for (const s of [-1, 1]) for (const z of [-.12, -.05]) rod(g, [s * .27, .62, z], [s * .22, -.42, z + .02], .011, web);
  // pod, seen only from outside: through your own eyes it would hide the view
  const shell = new THREE.Group(); g.add(shell);
  surface([-.35, -.8, -1.25, -1.6, -1.72].map((z, j) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8), r = [.3, .27, .22, .17, .04][j]; return [Math.cos(a) * r, -.78 + Math.sin(a) * r * .8 + (j > 2 ? .02 : 0), z]; })), M('#23414d', { roughness: .85 }), shell); surface([-.62, -.7].map(z => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return [Math.cos(a) * .287, -.777 + Math.sin(a) * .232, z]; })), M('#e4572e'), shell);
  const hands = [-1, 1].map(s => { const h = new THREE.Group(); hand(h, 0, 0, 0, s * .4); add(h, new THREE.TorusGeometry(.045, .008, 6, 14), M('#e4572e'), 0, .03, 0); rod(h, [0, .06, 0], [-s * .06, 3, .3], .003, dark); const a = rod(h, [0, -.03, .04], [-s * .3, -.86, .8], .021, sleeve); a.renderOrder = 1; h.userData.arm = a; h.position.set(s * .64, .3, -.86); mine.add(h); return h; });
  const p = person({ helmet: true }); p.g.position.set(0, -1.63, .06); add(p.spine, new THREE.BoxGeometry(.4, .62, .24), M('#23414d', { roughness: .85 }), 0, .24, .2); add(p.hips, new THREE.BoxGeometry(.42, .2, .4), M('#23414d', { roughness: .85 }), 0, -.08, .02); shell.add(p.g);
  for (const e of [-1, 1]) rod(p.g, [e * .38, 2.02, -.3], [e * .5, 4.6, .3], .006, dark);
  return { g, mine, body: shell, fit(aspect) { hands.forEach((h, i) => { h.position.x = (i ? 1 : -1) * Math.min(.64, aspect * .52); h.scale.setScalar(aspect < 1 ? .6 : 1); h.userData.arm.visible = aspect >= 1; }); /* a narrow picture has no room for arms */ }, eye: 0, out: 0, fov: 76, update(s, k) { const pull = [-1, 1].map(e => Math.max(0, e * s.turn) + (k.gas < 0 || s.landing ? .6 : 0)); p.pose(-.22, pull.map(q => [2.35 - q * .5, .45 + q * .7, .32]), [[1.32, .12], [1.32, .12]]); p.spine.rotation.z = -s.turn * .12; p.head.rotation.y = -s.turn * .5; hands.forEach((h, i) => { const pull = Math.max(0, (i ? 1 : -1) * s.turn) + (k.gas < 0 ? .7 : 0); h.position.y += (.3 - pull * .26 - h.position.y) * .12; }); top.rotation.z = -s.turn * .05; top.rotation.x = Math.sin(s.time * .7) * .012 - (k.gas > 0 ? .05 : 0); } };
}

// A modern speedboat. The helm is on the right, so through your own eyes the boat sits a little to the left.
export function speedboat(band = '#12507a', trim = '#f07a24') {
  const mine = new THREE.Group(), back = new THREE.Group(), g = new THREE.Group(), H = .45, B = 1.2, BOW = -5.4;
  const white = M('#f4f5f2', { roughness: .22, metalness: .05 }), blue = M(band, { roughness: .25, metalness: .15 }), orange = M(trim, { roughness: .3 }), grey = M('#c3c9ca', { roughness: .9 }), black = M('#17191b', { roughness: .55 }), smoke = M('#0c1216', { roughness: .12, metalness: .3 }), hide = M('#eee9df', { roughness: .7 });
  const T = z => clamp((-2 - z) / (-2 - BOW), 0, 1), beam = z => Math.max(.012, B * (1 - T(z) ** 2.3) * (z > 0 ? 1 - z * .025 : 1)), sheer = z => -.62 + T(z) * .2, deckY = (z, a) => sheer(z) + (1 - a * a) * .13 * (1 - T(z) * .55);
  const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), across = [-1, -.8, -.55, -.28, 0, .28, .55, .8, 1], fore = span(-1.3, BOW, 22), lay = (zs, as, mat, up) => surface(zs.map(z => as.map(a => [a * beam(z), deckY(z, a) + up, z])), mat, g);
  // foredeck: white, with grip panels, two stripes running to the point and a smoked hatch
  lay(fore, across, white, 0); for (const e of [-1, 1]) { lay(span(-1.75, -4.2, 14), [.2, .36, .5].map(a => a * e), grey, .006); lay(span(-1.3, -5.25, 20), [.66, .73, .8].map(a => a * e), blue, .007); lay(span(-1.3, -5.25, 20), [.82, .86].map(a => a * e), orange, .007); }
  const hatch = add(g, new THREE.SphereGeometry(1, 24, 8, 0, 7, 0, 1.57), smoke, 0, deckY(-2.7, 0) - .012, -2.7, .035); hatch.scale.set(.17, .045, .42);
  // hull: white topsides, a blue band, dark below the waterline
  const L = [...span(BOW, -2, 16), -1, 0, 1, 2.1], low = z => -1.95 + T(z) ** 2.4 * 1.15, side = (z, t) => [beam(z) * (1 - t * (.1 + T(z) * .4)), sheer(z) + (low(z) * .72 - .28 - sheer(z)) * t, z + t * T(z) * .55];
  for (const e of [-1, 1]) for (const [a, b, mat] of [[0, .34, white], [.34, .56, blue], [.56, .62, orange], [.62, 1, white]]) surface(L.map(z => [a, b].map(t => { const q = side(z, t); return [e * q[0], q[1], q[2]]; })), mat, g);
  for (const e of [-1, 1]) { surface(L.map(z => { const q = side(z, 1); return [[e * q[0], q[1], q[2]], [0, low(z), z + T(z) * .7]]; }), black, back); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(z => new THREE.Vector3(e * beam(z) * 1.01, sheer(z) - .015, z))), 50, .022, 6), black); }
  surface([[-1, 0, 1].map(e => [e * beam(2.1), sheer(2.1), 2.1]), [-1, 0, 1].map(e => [e * beam(2.1) * .9, -1.68, 2.1])], white, back);
  // steel rail round the bow, cleat and light
  for (const e of [-1, 1]) { const at = z => [e * beam(z) * .9, deckY(z, .9) + .2 * Math.min(1, (-1.9 - z) * 3), z], pts = [-1.9, -2.3, -3, -3.8, -4.5, -5.05]; add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(z => new THREE.Vector3(...at(z)))), 40, .013, 8), chrome); for (const z of pts.slice(1)) { const q = at(z); rod(g, q, [q[0], deckY(z, .9) - .01, z], .01, chrome); } }
  rod(g, [-.07, deckY(-4.75, 0) + .035, -4.75], [.07, deckY(-4.75, 0) + .035, -4.75], .012, chrome); add(g, new THREE.SphereGeometry(.03, 12, 8), chrome, 0, deckY(-5.1, 0) + .02, -5.1);
  // wrap-round tinted windscreen
  const arc = span(-1, 1, 20).map(t => { const a = t * 1.45; return [Math.sin(a) * 1.08, -.42 - Math.cos(a) * 1.12]; }), foot = arc.map(([x, z]) => [x, -.53, z]), rim = arc.map(([x, z]) => [x * .93, -.24, z + .2]);
  surface([foot, rim], M('#5b8794', { transparent: true, opacity: .2, roughness: .05, depthWrite: false }), g); for (const [r, q] of [[.014, rim], [.018, foot]]) add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map(v => new THREE.Vector3(...v))), 50, r, 8), r < .015 ? chrome : black); for (const i of [6, 14]) rod(g, foot[i], rim[i], .011, chrome);
  // dashboard, dials, chart screen, wheel and throttle
  surface([arc.map(([x, z]) => [x, -.53, z]), arc.map(([x]) => [x, -.57, -.92]), arc.map(([x]) => [x, -.86, -.86])], black, g);
  const pod = new THREE.Group(); pod.position.set(H, -.55, -.93); pod.rotation.x = -.42; g.add(pod); add(pod, new THREE.CapsuleGeometry(.1, .42, 6, 14), black, 0, .0, -.05, 0, 0, Math.PI / 2).scale.set(1, 1, .7);
  const needles = [-.13, .13].map((x, i) => { const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), q = c.getContext('2d'); q.fillStyle = '#0b0f12'; q.fillRect(0, 0, 128, 128); q.translate(64, 64); for (let n = 0; n <= 10; n++) { q.save(); q.rotate(-2.3 + n * .46); q.fillStyle = n > 8 ? '#ff5a36' : '#eef4f5'; q.fillRect(-2, -58, 4, n % 2 ? 9 : 15); q.restore(); } q.fillStyle = '#9fc6d2'; q.font = '700 17px sans-serif'; q.textAlign = 'center'; q.fillText(i ? 'RPM' : 'MPH', 0, 36); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    add(pod, new THREE.CylinderGeometry(.078, .078, .02, 28), chrome, x, .012, .022, Math.PI / 2); add(pod, new THREE.CircleGeometry(.07, 28), new THREE.MeshBasicMaterial({ map, fog: false }), x, .012, .034); const n = new THREE.Group(); add(n, new THREE.BoxGeometry(.006, .055, .003), M('#ff5a36', { emissive: '#ff5a36', emissiveIntensity: .6 }), 0, .024, 0); n.position.set(x, .012, .038); pod.add(n); return n; });
  add(g, new THREE.BoxGeometry(.32, .2, .03), black, -.12, -.52, -.98, -.35); add(g, new THREE.PlaneGeometry(.28, .16), M('#1c6f86', { emissive: '#2c93ac', emissiveIntensity: .45 }), -.12, -.514, -.963, -.35);
  const w = wheel(.17, black, [.52, 2.62, -Math.PI / 2]), tilt = new THREE.Group(); tilt.position.set(H, -.6, -.7); tilt.rotation.x = -.55; tilt.add(w); g.add(tilt);
  const lever = new THREE.Group(); lever.position.set(1.02, -.72, -.5); rod(lever, [0, 0, 0], [0, .2, 0], .012, chrome); add(lever, new THREE.CapsuleGeometry(.024, .07, 4, 10), black, -.02, .21, 0, 0, 0, Math.PI / 2); g.add(lever);
  // cockpit sides, floor, seats, sun pad and swim step
  for (const e of [-1, 1]) { surface(span(-1.3, 2.1, 8).map(z => [[e * beam(z), sheer(z), z], [e * (beam(z) - .16), sheer(z) + .015, z], [e * (beam(z) - .17), -1.35, z]]), white, g); for (const z of [-.1, 1]) add(back, new THREE.CylinderGeometry(.03, .03, .03, 12), chrome, e * (beam(z) - .08), -.6, z); }
  add(back, new THREE.BoxGeometry(2, .05, 3.3), grey, 0, -1.38, .4); for (const x of [-H, H]) { add(back, new THREE.BoxGeometry(.56, .2, .52), hide, x, -1.02, .2); add(back, new THREE.BoxGeometry(.56, .56, .13), hide, x, -.74, .48, .12); add(back, new THREE.BoxGeometry(.2, .5, .135), orange, x, -.74, .482, .12); add(back, new THREE.CylinderGeometry(.06, .09, .3, 12), chrome, x, -1.24, .2); }
  add(back, new THREE.BoxGeometry(2, .5, .95), white, 0, -.9, 1.58); add(back, new THREE.BoxGeometry(1.9, .1, .92), hide, 0, -.61, 1.58); for (const x of [-.48, .48]) add(back, new THREE.BoxGeometry(.05, .105, .925), orange, x, -.609, 1.58); add(back, new THREE.BoxGeometry(1.9, .07, .55), grey, 0, -1.35, 2.36);
  for (const e of [-1, 1]) rod(back, [e * .3, -1.45, 2.1], [e * .3, -1.45, 2.24], .05, chrome);
  const p = person(); p.g.position.set(H, -1.76, .2); p.pose(-.05, [[1.15, .4, .02], [1.15, .4, .02]], [[1.35, 1.1], [1.35, 1.1]]); back.add(p.g); g.add(mine, back);
  const own = new THREE.Group(); mine.add(own); own.add(...[-1, 1].map(e => { const q = new THREE.Group(); hand(q, e * .16, .05, .03, -e * .3); q.position.copy(tilt.position); q.rotation.x = tilt.rotation.x; return q; })); arm(mine, H - .17, -.57, -.6, -1); arm(mine, H + .17, -.57, -.6, 1);
  g.position.y = -.17;
  return { g, mine, body: back, eye: 1.8, out: 1.45, fov: 70, update(s, k) { g.position.x = mine.visible ? -H : 0; const v = Math.abs(s.v); own.children.forEach(q => { q.rotation.z = -s.turn * .5; }); p.arms[0][0].rotation.x = 1.15 - s.turn * .2; p.arms[1][0].rotation.x = 1.15 + s.turn * .2; p.head.rotation.y = -s.turn * .4; w.rotation.z = -s.turn * 1.8; needles[0].rotation.z = 2.3 - v * .065; needles[1].rotation.z += (2.3 - (k.gas > 0 ? 1.4 : .3) - v * .06 - needles[1].rotation.z) * .1; lever.rotation.x += ((k.gas || 0) * -.6 - lever.rotation.x) * .15; } };
}

export function rides() { const r = { drive: jeep(), fly: glider(), boat: speedboat(), walk: walker() }; for (const k in r) { r[k].g.traverse(o => { o.layers.set(1); o.frustumCulled = false; }); r[k].g.visible = false; } return r; }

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
