// What you see of your own vehicle. The driver's eye is at 0,0,0 and looks along -z.
import * as THREE from 'three';
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, metalness: 0, fog: false, ...o });
const add = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const rod = (g, a, b, r, mat) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), m = add(g, new THREE.CylinderGeometry(r, r, p.distanceTo(q), 8), mat); m.position.lerpVectors(p, q, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.sub(p).normalize()); return m; };
const surface = (rows, mat, g) => { const p = [], ix = [], w = rows[0].length; rows.flat().forEach(v => p.push(...v)); for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); mat.side = THREE.DoubleSide; g.add(m); return m; };
const skin = M('#b98562'), sleeve = M('#8a4a2e'), dark = M('#231f1d', { roughness: .5 }), chrome = M('#d9dde0', { metalness: .55, roughness: .25 });
function hand(g, x, y, z, tilt) { const h = new THREE.Group(); add(h, new THREE.SphereGeometry(.052, 10, 8), skin).scale.set(1, .8, 1.25); add(h, new THREE.CapsuleGeometry(.018, .05, 3, 6), skin, 0, .02, -.05, 1.2); h.position.set(x, y, z); h.rotation.z = tilt; g.add(h); return h; }
const arm = (g, x, y, z, side) => { const m = rod(g, [x, y - .01, z + .05], [x + side * .03, y - .3, z + .5], .036, sleeve); m.scale.x = m.scale.z = .9; };

function wheel(R, mat, spokes) { const w = new THREE.Group(); add(w, new THREE.TorusGeometry(R, .016, 8, 36), mat); add(w, new THREE.CylinderGeometry(.045, .045, .03, 14), mat, 0, 0, 0, Math.PI / 2); for (const a of spokes) { const s = add(w, new THREE.BoxGeometry(R, .022, .01), chrome, Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0); s.rotation.z = a; } return w; }

function jeep() {
  const g = new THREE.Group(), body = M('#2f7f79', { roughness: .35 }), tan = M('#b98a5a'), C = .4;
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
  return { g, eye: 1.72, fov: 66, update(s, k) { w.rotation.z = -s.turn * 1.5; needle.rotation.z = 2 - Math.abs(s.v) * .095; } };
}

function glider() {
  const g = new THREE.Group(), top = new THREE.Group(), cells = 24, span = 9.4, colours = ['#e4572e', '#f3b13c', '#f6ead2', '#1f7a78'].map(c => M(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: .28 })), line = new THREE.LineBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: .55, fog: false }), pts = [];
  const at = (i, c) => { const a = (i / cells - .5) * 2, y = 6.9 - a * a * 2.7, chord = 2.7 * Math.sqrt(1 - a * a * .72); return [a * span * .5 * (1 - a * a * .06), y + Math.sin(c * Math.PI) * .22, -1.3 + (c - .38) * chord]; };
  for (let i = 0; i < cells; i++) { const rows = [0, .12, .35, .7, 1].map(c => [at(i, c), at(i + 1, c)]); const q = i < 2 || i > 21 ? 0 : i % 6 === 0 || i % 6 === 5 ? 1 : i > 8 && i < 15 ? 2 : i > 5 && i < 18 ? 3 : 0; surface(rows, colours[q], top); }
  for (let i = 0; i <= cells; i += 2) for (const c of [.08, .45, .85]) { const a = at(i, c), s = i < cells / 2 ? -1 : i > cells / 2 ? 1 : (c > .4 ? 1 : -1); pts.push(new THREE.Vector3(...a), new THREE.Vector3(s * .27, .62, -.12 + c * .08)); }
  top.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), line)); g.add(top);
  const web = M('#e3a32f'); for (const s of [-1, 1]) for (const z of [-.12, -.05]) rod(g, [s * .27, .62, z], [s * .22, -.42, z + .02], .011, web);
  // pod and boots
  surface([-.35, -.8, -1.25, -1.6, -1.72].map((z, j) => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8), r = [.3, .27, .22, .17, .04][j]; return [Math.cos(a) * r, -.78 + Math.sin(a) * r * .8 + (j > 2 ? .02 : 0), z]; })), M('#23414d', { roughness: .85 }), g); surface([-.62, -.7].map(z => Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return [Math.cos(a) * .287, -.777 + Math.sin(a) * .232, z]; })), M('#e4572e'), g);
  add(g, new THREE.BoxGeometry(.24, .02, .16), dark, 0, -.52, -.5, .5); add(g, new THREE.PlaneGeometry(.09, .06), M('#bcd6b0', { emissive: '#8fb488', emissiveIntensity: .5 }), 0, -.503, -.5, -1.05);
  const hands = [-1, 1].map(s => { const h = new THREE.Group(); hand(h, 0, 0, 0, s * .4); add(h, new THREE.TorusGeometry(.045, .008, 6, 14), M('#e4572e'), 0, .03, 0); rod(h, [0, .06, 0], [-s * .06, 3, .3], .003, dark); const a = rod(h, [0, -.03, .04], [-s * .3, -.86, .8], .021, sleeve); a.renderOrder = 1; h.position.set(s * .64, .3, -.86); g.add(h); return h; });
  return { g, eye: 0, fov: 76, update(s, k) { hands.forEach((h, i) => { const pull = Math.max(0, (i ? 1 : -1) * s.turn) + (k.gas < 0 ? .7 : 0); h.position.y += (.3 - pull * .26 - h.position.y) * .12; }); top.rotation.z = -s.turn * .05; top.rotation.x = Math.sin(s.time * .7) * .012 - (k.gas > 0 ? .05 : 0); } };
}

function runabout() {
  const g = new THREE.Group(), wood = new THREE.CanvasTexture((() => { const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = `hsl(${17 + (i * 7) % 6},${58}%,${27 + (i * 5) % 7}%)`; x.fillRect(i * 16, 0, 16, 256); x.fillStyle = '#e9cfa0'; x.fillRect(i * 16, 0, 1.6, 256); } for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(40,12,4,${Math.random() * .16})`; x.fillRect(Math.random() * 256, Math.random() * 256, 1, 20 + Math.random() * 60); } return c; })()); wood.colorSpace = THREE.SRGBColorSpace; wood.anisotropy = 8;
  const deck = M('#ffffff', { map: wood, roughness: .22, metalness: .1 }), hull = M('#f2ead9', { roughness: .4 }), W = z => z > -3 ? .98 : .98 * Math.sqrt(Math.max(0, 1 - ((-3 - z) / 2.65) ** 2)), zs = [-1.05, -1.8, -2.5, -3.1, -3.7, -4.3, -4.9, -5.3, -5.6], across = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1];
  const d = surface(zs.map(z => across.map(a => [a * W(z), -.62 + (1 - a * a) * .07 + (-z - 1) * .022, z])), deck, g); d.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(zs.flatMap(z => across.flatMap(a => [a * W(z) * .5 + .5, z * .25])), 2));
  for (const s of [-1, 1]) { surface(zs.map(z => [[s * W(z) * 1.02, -.6 + (-z - 1) * .022, z], [s * W(z) * .8, -1.5, z + .1]]), hull, g); const p = zs.map(z => new THREE.Vector3(s * W(z) * 1.02, -.585 + (-z - 1) * .022, z)); add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 30, .018, 6), chrome); add(g, new THREE.BoxGeometry(.1, .34, 1.7), deck, s * .97, -.72, -.25); add(g, new THREE.CapsuleGeometry(.02, 1.6, 3, 6), chrome, s * .97, -.53, -.25, Math.PI / 2); }
  add(g, new THREE.BoxGeometry(1.9, .26, .1), deck, 0, -.68, -1.02); const glass = new THREE.MeshStandardMaterial({ color: '#cfe6ee', transparent: true, opacity: .16, roughness: .05, side: THREE.DoubleSide, fog: false }), arc = Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * 2.3; return [Math.sin(a) * .92, Math.cos(a) * -.42 - 1.0]; });
  surface([arc.map(([x, z]) => [x, -.57, z - .06]), arc.map(([x, z]) => [x * .95, -.27, z + .04])], glass, g); for (const i of [0, 3, 6, 9, 12]) { const [x, z] = arc[i]; rod(g, [x, -.57, z - .06], [x * .95, -.27, z + .04], .008, chrome); } add(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc.map(([x, z]) => new THREE.Vector3(x * .95, -.27, z + .04))), 40, .011, 6), chrome);
  for (const x of [-.35, .35, .52]) { add(g, new THREE.CylinderGeometry(.055, .055, .02, 18), chrome, x, -.62, -.965, Math.PI / 2); add(g, new THREE.CircleGeometry(.046, 18), M('#f4ecd8'), x, -.62, -.953); }
  rod(g, [0, -.52, -5.35], [0, -.1, -5.45], .012, chrome); const flag = add(g, new THREE.PlaneGeometry(.34, .2, 6, 1).translate(.17, 0, 0), M('#e4572e', { side: THREE.DoubleSide }), 0, -.2, -5.44, 0, -Math.PI / 2 + .3);
  const w = wheel(.19, M('#f2ead9'), [.5, 2.6, -Math.PI / 2]), tilt = new THREE.Group(); tilt.position.set(0, -.5, -.72); tilt.rotation.x = -.5; tilt.add(w); g.add(tilt); hand(w, -.18, .06, .03, .3); hand(w, .18, .06, .03, -.3); arm(g, -.19, -.49, -.62, -1); arm(g, .19, -.49, -.62, 1);
  g.position.y = -.17;
  return { g, eye: 1.8, fov: 70, update(s, k) { w.rotation.z = -s.turn * 1.8; flag.rotation.y = -Math.PI / 2 + .25 + Math.sin(s.time * 9) * .12; } };
}

export function rides() { const r = { drive: jeep(), fly: glider(), boat: runabout() }; for (const k in r) { r[k].g.traverse(o => { o.layers.set(1); o.frustumCulled = false; }); r[k].g.visible = false; } return r; }

// Spray thrown up beside the bow
export function spray() {
  const n = 260, p = new Float32Array(n * 3).fill(-99), v = new Float32Array(n * 3), life = new Float32Array(n), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); let next = 0;
  const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: .42, map: new THREE.CanvasTexture(c), transparent: true, opacity: .6, depthWrite: false, color: '#f4fbff', fog: false })); m.frustumCulled = false; m.layers.set(1);
  m.update = (s, dt) => {
    const f = [Math.sin(s.yaw), Math.cos(s.yaw)], many = s.mode === 'boat' ? Math.min(14, Math.max(0, s.v - 7) * .55 * dt * 60) : 0;
    for (let i = 0; i < many; i++) { const k = next++ % n, e = i % 2 ? 1 : -1, a = 3.2 - Math.random() * 3.5; p.set([s.x + f[0] * a - f[1] * e * 1.15, .15, s.z + f[1] * a + f[0] * e * 1.15], k * 3); const o = 2 + Math.random() * 3.6; v.set([f[0] * s.v * .55 - f[1] * e * o, 1.5 + Math.random() * s.v * .11, f[1] * s.v * .55 + f[0] * e * o], k * 3); life[k] = 1; }
    for (let k = 0; k < n; k++) if (life[k] > 0) { life[k] -= dt * 1.1; v[k * 3 + 1] -= 9 * dt; for (let j = 0; j < 3; j++) p[k * 3 + j] += v[k * 3 + j] * dt; if (life[k] <= 0 || p[k * 3 + 1] < -.1) { p[k * 3 + 1] = -99; life[k] = 0; } }
    g.attributes.position.needsUpdate = true;
  };
  return m;
}
