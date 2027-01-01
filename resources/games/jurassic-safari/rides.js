// The Parklands car, paraglider, boat and person, and the helicopter. Seen from the seat, the eye is at 0,0,0 and looks along -z.
import * as THREE from 'three';
import { rides as parkRides, wagon } from '../parklands/rides.js';
export { spray } from '../parklands/rides.js';
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: .1, fog: false, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const rod = (g, a, b, r, mat) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), m = add(g, new THREE.CylinderGeometry(r, r, p.distanceTo(q), 8), mat); m.position.lerpVectors(p, q, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize()); return m; };
// A smooth shell through rings [z, middle height, half width, half height]; from and to choose the part of the ring, 0 at the bottom and 1 at the top
function shell(rings, from, to, mat, g) {
  const p = [], ix = [], n = 24, curve = rings[0].map((_, k) => new THREE.CatmullRomCurve3(rings.map((r, i) => new THREE.Vector3(i, r[k], 0)), false, 'centripetal')), m = (rings.length - 1) * 6;
  for (let i = 0; i <= m; i++) { const [z, y, w, h] = curve.map(c => c.getPoint(i / m).y); for (let j = 0; j <= n; j++) { const a = -Math.PI / 2 + Math.PI * (from + (to - from) * Math.abs(j / n * 2 - 1)), e = j < n / 2 ? -1 : 1; p.push(e * Math.cos(a) * w, y + Math.sin(a) * h, z); } }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); mat.side = THREE.DoubleSide; const o = new THREE.Mesh(geo, mat); g.add(o); return o;
}
function helicopter() {
  const g = new THREE.Group(), body = new THREE.Group(), mine = new THREE.Group(), red = M('#b5342a', { roughness: .32 }), cream = M('#f4e9cf', { roughness: .35 }), black = M('#1b1d1e', { roughness: .6 }), steel = M('#c9cdd0', { metalness: .6, roughness: .3 }), glass = M('#9fc4cf', { transparent: true, opacity: .24, roughness: .04, metalness: .2, depthWrite: false }), seat = M('#3a3633', { roughness: .9 }); g.add(mine, body);
  const hull = [[-2.15, 1.35, .05, .05], [-1.95, 1.38, .42, .48], [-1.3, 1.45, .74, .84], [-.4, 1.5, .84, .95], [.5, 1.55, .8, .9], [1.3, 1.72, .5, .6], [2, 1.88, .24, .3], [4.6, 2.05, .13, .15], [5.6, 2.1, .09, .1]], front = hull.slice(0, 5), rear = [[.35, 1.55, .815, .915], ...hull.slice(4)];
  shell(front, 0, .36, red, body); shell(front, .36, .41, cream, body); shell(front, .41, 1, glass, body); shell(rear, 0, .36, red, body); shell(rear, .36, .41, cream, body); shell(rear, .41, 1, red, body);
  for (const e of [-1, 1]) { rod(body, [e * .8, 1.3, .38], [e * .55, 2.28, .38], .035, red); rod(body, [e * .8, 1.3, -.72], [e * .5, 2.27, -.62], .03, red); rod(body, [e * 1.05, .07, -1.9], [e * 1.05, .07, 1.5], .05, steel); rod(body, [e * 1.05, .07, -1.9], [e * 1.03, .28, -2.2], .05, steel); for (const z of [-1, .7]) rod(body, [e * 1.05, .08, z], [e * .5, .78, z], .035, steel); }
  rod(body, [0, 2.36, -.7], [0, 1.9, -1.72], .022, red); add(body, new THREE.BoxGeometry(1.35, .05, 1.9), black, 0, .8, -.3); add(body, new THREE.BoxGeometry(.62, .42, .3), black, 0, 1.12, -1.32, -.3);
  for (const x of [-.36, .36]) { add(body, new THREE.BoxGeometry(.5, .12, .5), seat, x, 1.02, -.12); add(body, new THREE.BoxGeometry(.5, .68, .1), seat, x, 1.38, .14, .12); }
  const pilot = wagon().g.getObjectByName('driver'); pilot.position.set(-.36, .12, -.16); body.add(pilot);
  add(body, new THREE.CapsuleGeometry(.3, .75, 6, 16), red, 0, 2.5, .35, Math.PI / 2).scale.set(1, 1, .75); add(body, new THREE.CylinderGeometry(.07, .1, .6, 12), black, 0, 2.9, .1); add(body, new THREE.BoxGeometry(1.7, .05, .42), red, 0, 2.06, 4.3); for (const e of [-1, 1]) add(body, new THREE.BoxGeometry(.04, .42, .46), cream, e * .85, 2.1, 4.32);
  { const s = new THREE.Shape(); s.moveTo(-5.1, 2.05); s.lineTo(-5.75, 3.15); s.lineTo(-6.05, 3.15); s.lineTo(-5.8, 2.05); s.lineTo(-5.95, 1.35); s.lineTo(-5.7, 1.35); s.closePath(); add(body, new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .02, bevelThickness: .02 }).rotateY(Math.PI / 2), red, -.035); }
  const disc = new THREE.MeshBasicMaterial({ color: '#20262a', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, fog: false }), blade = () => { const r = new THREE.Group(); for (const a of [0, Math.PI / 2]) { const b = new THREE.Group(); add(b, new THREE.BoxGeometry(10, .035, .26), black); for (const e of [-1, 1]) add(b, new THREE.BoxGeometry(.5, .037, .262), cream, e * 4.7); b.rotation.y = a; r.add(b); } add(r, new THREE.CylinderGeometry(.16, .2, .16, 14), steel); const d = add(r, new THREE.CircleGeometry(5, 48).rotateX(-Math.PI / 2), disc, 0, .03); d.userData.blur = true; return r; };
  const top = blade(), over = new THREE.Group(), tail = new THREE.Group(); top.position.set(0, 3.2, .1); body.add(top); for (const a of [0, Math.PI / 2]) add(tail, new THREE.BoxGeometry(.03, 1.7, .13), black, 0, 0, 0, a); tail.position.set(.16, 2.3, 5.72); body.add(tail); const td = add(body, new THREE.CircleGeometry(.85, 28).rotateY(Math.PI / 2), disc, .17, 2.3, 5.72); td.userData.blur = true;
  // From the seat only the rotor and the slim roof frame show, so nothing blocks the view
  const own = blade(); own.position.set(0, 1.15, .6); over.add(own); mine.add(over); rod(mine, [-1.15, .78, -1.05], [1.15, .78, -1.05], .022, red); for (const e of [-1, 1]) rod(mine, [e * 1.15, .78, -1.05], [e * 1.5, -.9, -1.3], .022, red);
  let spin = 1; g.userData.turn = (dt, on) => { spin += ((on ? 1 : 0) - spin) * Math.min(1, dt * (on ? 1.2 : .45)); const a = spin * dt * 31; top.rotation.y += a; own.rotation.y += a; tail.rotation.x += a * 1.7; disc.opacity = .13 * spin; own.children.forEach(o => { if (o.type === 'Group') o.visible = spin < .6; }); };
  return { g, mine, body, eye: 1.78, out: 0, fov: 72, update(s, k, dt = 1 / 60) { g.userData.turn(dt, !s.on || k.rise); } };
}
export function rides() {
  const r = { ...parkRides(), heli: helicopter() }; r.heli.g.traverse(o => { o.layers.set(1); o.frustumCulled = false; }); r.heli.g.visible = false;
  // empty copies that stay where you leave them
  const parked = {}; for (const m of ['drive', 'boat', 'heli']) { const o = m === 'boat' ? r.boat.g.clone() : r[m].body.clone(), box = new THREE.Group(); o.visible = true; o.position.set(0, m === 'boat' ? r.boat.out - .17 : 0, 0); if (m === 'boat') { o.children.find((_, i) => r.boat.g.children[i] === r.boat.mine).visible = false; o.traverse(q => { if (q.type === 'Group' && Math.abs(q.position.y + 1.76) < .001) q.visible = false; }); o.children[r.boat.g.children.indexOf(r.boat.body)].visible = true; } else o.traverse(q => { if (q.name === 'driver' || q.userData.blur) q.visible = false; }); box.add(o); box.rotation.order = 'YXZ'; box.visible = false; parked[m] = box; }
  return { own: r, parked };
}
