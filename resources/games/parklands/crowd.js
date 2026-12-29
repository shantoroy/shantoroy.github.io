// What the other people look like. Each vehicle is fused into one painted shape, so a few more cost almost nothing to draw.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wagon, glider, speedboat } from './rides.js';

const paintwork = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .05, side: THREE.DoubleSide }), wire = new THREE.LineBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: .5 });
const bare = (g, matrix, color) => { let q = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); q.applyMatrix4(matrix); const n = q.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([color.r, color.g, color.b], i * 3); return q.setAttribute('color', new THREE.BufferAttribute(c, 3)); };
function fuse(root) {
  const solid = [], lines = []; root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isLineSegments) lines.push(o.geometry); else if (o.isMesh && !o.material.transparent && !o.material.map) { const m = o.material; solid.push(bare(o.geometry, o.matrixWorld, m.color.clone().multiplyScalar(1 + (m.emissiveIntensity > .2 && m.emissive?.getHex() ? .35 : 0)))); } });
  const g = new THREE.Group(); g.add(new THREE.Mesh(mergeGeometries(solid), paintwork)); lines.forEach(l => g.add(new THREE.LineSegments(l, wire))); g.children[0].receiveShadow = true; return g;
}
const M = color => new THREE.MeshStandardMaterial({ color }), put = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m; };
const R = .42, tyre = (() => { const g = new THREE.Group(); put(g, new THREE.TorusGeometry(R - .11, .12, 8, 20).scale(1, 1, 1.1), M('#1d1b1a')); put(g, new THREE.CylinderGeometry(.22, .22, .2, 16).rotateX(Math.PI / 2), M('#c9ccca')); for (let i = 0; i < 5; i++) put(g, new THREE.BoxGeometry(.05, .16, .215), M('#4a4a48'), Math.sin(i * 1.257) * .12, Math.cos(i * 1.257) * .12, 0, 0, -i * 1.257); return fuse(g).children[0].geometry.rotateY(Math.PI / 2); })();

// A closed car, drawn from the side: front at -z, wheels on y = 0
function closed(color, van) {
  const g = new THREE.Group(), body = M(color), glass = M('#1b2a33'), black = M('#232220'), light = M('#fff4d2'), red = M('#a3231a'), F = van ? 1.65 : 1.35, front = -F - .82, rear = F + (van ? 1 : .8), belt = van ? 1.15 : 1.02;
  const slab = (pts, w, mat) => { const s = new THREE.Shape(); pts(s); put(g, new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 12 }).rotateY(-Math.PI / 2), mat, w / 2); }, poly = (...p) => s => p.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q));
  slab(s => { s.moveTo(rear, .42); s.lineTo(rear + .02, belt); s.lineTo(front + 1.25, belt); s.lineTo(front + .2, belt - .14); s.quadraticCurveTo(front, belt - .17, front, belt - .4); s.lineTo(front, .42); s.lineTo(-F - .5, .42); s.absarc(-F, .44, .5, Math.PI, 0, true); s.lineTo(F - .5, .4); s.absarc(F, .44, .5, Math.PI, 0, true); s.lineTo(rear, .42); }, 1.72, body);
  if (van) { const cream = M('#f1ead9'); slab(poly([front + .95, belt], [front + 1.5, 1.95], [rear, 1.95], [rear, belt]), 1.6, glass); slab(poly([front + 1.35, 1.86], [front + 1.2, 2.2], [front + 1.75, 2.5], [rear, 2.5], [rear, 1.86]), 1.74, cream); slab(poly([rear - 1, belt], [rear - 1, 1.95], [rear, 1.95], [rear, belt]), 1.7, cream); for (const z of [front + 2.35, front + 3.4]) slab(poly([z, belt], [z, 1.95], [z + .14, 1.95], [z + .14, belt]), 1.7, cream); put(g, new THREE.BoxGeometry(1.8, .13, rear - front - 1.4), body, 0, 1.24, (rear + front + 1.4) / 2); }
  else { slab(poly([front + 1.15, belt], [front + 1.85, 1.6], [rear - .25, 1.6], [rear - .03, belt]), 1.5, glass); slab(poly([front + 1.8, 1.58], [front + 1.95, 1.68], [rear - .35, 1.68], [rear - .22, 1.58]), 1.54, body); for (const z of [front + 2.55, front + 3.4]) slab(poly([z, belt], [z, 1.6], [z + .1, 1.6], [z + .1, belt]), 1.55, body); slab(poly([rear - .3, belt], [rear - .42, 1.6], [rear - .24, 1.6], [rear - .02, belt]), 1.55, body); for (const e of [-1, 1]) put(g, new THREE.CapsuleGeometry(.025, 1.7, 3, 8), black, e * .66, 1.76, .55, Math.PI / 2); }
  put(g, new THREE.BoxGeometry(1.8, .22, .12), black, 0, .5, front - .03); put(g, new THREE.BoxGeometry(1.8, .22, .12), black, 0, .5, rear + .03); put(g, new THREE.BoxGeometry(.95, .2, .04), black, 0, belt - .34, front - .03);
  for (const e of [-1, 1]) { put(g, new THREE.BoxGeometry(.32, .17, .05), light, e * .68, belt - .32, front - .025); put(g, new THREE.BoxGeometry(.16, .3, .05), red, e * .76, belt - .22, rear + .04); put(g, new THREE.BoxGeometry(.18, .15, .1), black, e * 1, belt + .1, front + 1.35); }
  put(g, new THREE.BoxGeometry(.5, .13, .03), M('#ece8dc'), 0, .72, rear + .05); return { g: fuse(g), F };
}
const open = color => { const g = wagon(color).g; g.children.filter(c => c.userData.wheel).forEach(c => c.removeFromParent()); return { g: fuse(g), F: 1.3 }; };
const LOOKS = {
  jeep0: () => open('#c25a2c'), jeep1: () => open('#d9b25a'), suv0: () => closed('#8f1f22'), suv1: () => closed('#e8e6df'), suv2: () => closed('#3d5a73'), camper0: () => closed('#3f8f8a', true), camper1: () => closed('#d9792f', true),
  boat0: () => ({ g: fuse(others(speedboat('#a3271f', '#e9c46a'))) }), boat1: () => ({ g: fuse(others(speedboat('#1f6b4f', '#f2efe6'))) }), boat2: () => ({ g: fuse(others(speedboat('#2b2f36', '#3fa7c4'))) }),
  glider0: () => ({ g: fuse(others(glider(['#c2263a', '#f6ead2', '#f6ead2', '#c2263a']))) }), glider1: () => ({ g: fuse(others(glider(['#1c5fa8', '#7cc4e8', '#f6ead2', '#1c5fa8']))) }), glider2: () => ({ g: fuse(others(glider(['#4b8b3b', '#f2d14b', '#f2d14b', '#4b8b3b']))) }), glider3: () => ({ g: fuse(others(glider(['#7a3b8f', '#f08a4b', '#f3b13c', '#7a3b8f']))) }),
};
const others = r => { r.mine.removeFromParent(); return r.g; }; // as seen from outside
const picture = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d')); return new THREE.CanvasTexture(c); };

export function crowd() {
  const group = new THREE.Group(), models = {}, shown = new Map(), flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const under = (map, color, opacity) => new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const shade = under(picture(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#fffb'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), '#000', .5);
  // the white water behind a boat: two lines that open out and a churned middle, fading with distance
  const foam = picture(128, 256, x => { for (let y = 0; y < 256; y++) { const f = y / 256, a = (1 - f) ** 1.6 * Math.min(1, y / 10); for (const [at, w, k] of [[64 - 10 - f * 46, 5 + f * 9, .8], [64 + 10 + f * 46, 5 + f * 9, .8], [64, 12 + f * 9, .5]]) for (let n = 0; n < 9; n++) { x.fillStyle = `rgba(255,255,255,${a * k * Math.random() * .75})`; x.fillRect(at + (Math.random() - .5) * w * 2, y, 2 + Math.random() * 4, 1.6); } } });
  const model = look => models[look] ||= LOOKS[look]();
  function dress(o) {
    const { g, F } = model(o.look), all = new THREE.Group(), wheels = []; all.rotation.order = 'YXZ'; all.add(g.clone());
    if (o.kind === 'car') { for (const z of [-F, F]) for (const x of [-.78, .78]) { const w = new THREE.Mesh(tyre, paintwork); w.position.set(x, R, z); all.add(w); wheels.push(w); } const m = new THREE.Mesh(flat, shade); m.scale.set(2.9, 1, 5.8); m.position.y = .03; all.add(m); }
    let wake = null; if (o.kind === 'boat') { wake = new THREE.Mesh(flat, under(foam, '#f4fbff', .8)); wake.rotation.order = 'YXZ'; group.add(wake); }
    group.add(all); const e = { all, wheels, wake }; shown.set(o, e); return e;
  }
  return Object.assign(group, {
    ready() { for (const k in LOOKS) model(k); },
    follow(list) {
      for (const [o, e] of shown) if (!list.includes(o)) { group.remove(e.all); if (e.wake) { group.remove(e.wake); e.wake.material.dispose(); } shown.delete(o); }
      for (const o of list) {
        const e = shown.get(o) || dress(o); e.all.position.set(o.x, o.y + (o.kind === 'boat' ? 1.45 : 0), o.z); e.all.rotation.set(o.pitch, o.yaw + Math.PI, -o.roll); for (const w of e.wheels) w.rotation.x = -o.far / R;
        if (e.wake) { const l = 5 + o.v * 2.1, f = Math.sin(o.yaw), h = Math.cos(o.yaw); e.wake.visible = o.v > 2; e.wake.material.opacity = Math.min(.8, o.v * .06); e.wake.scale.set(3 + o.v * .55, 1, l); e.wake.position.set(o.x - f * (l / 2 - 1), .16, o.z - h * (l / 2 - 1)); e.wake.rotation.y = o.yaw + Math.PI; }
      }
    },
  });
}
