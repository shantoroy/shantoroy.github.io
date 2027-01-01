// Plants of the age of dinosaurs, and the things people brought: helipads and piers. No grass: it had not spread yet.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { VOLCANO, SX, clamp, mix, smooth, noise, fbm, random, landAt } from './world.js';
import { rockMaterial, MAP, time } from './land.js';

const paint = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(k, p.getX(i), p.getY(i), p.getZ(i)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const flat = (g, c) => paint(g, k => k.set(c));
const wobble = (g, r, a) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + a * noise(x * r + y * 1.7, z * r - y * 1.3); p.setXYZ(i, x * n, y + a * .5 * noise(x * r + 9, z * r), z * n); } g.computeVertexNormals(); return g; };
const round = g => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); return mergeVertices(g); };
const blob = (r, x, y, z, a, b, d = 1, squash = 1) => paint(wobble(round(new THREE.IcosahedronGeometry(r, d + 1)), 2.6 / r, d ? .55 : .35).scale(1, squash, 1).translate(x, y, z), (k, X, Y) => k.set(a).lerp(new THREE.Color(b), clamp((Y - y + r * squash) / (2 * r * squash))));
const trunk = (r0, r1, h, c, n = 6) => paint(new THREE.CylinderGeometry(r1, r0, h, n, 3, true).translate(0, h / 2, 0), (k, x, y, z) => k.set(c).multiplyScalar(.8 + .35 * Math.abs(Math.sin(Math.atan2(z, x) * 3 + y * 3))));
function conifer(h, w, rings, sides, dark, light, bark, bare) { // the same way Parklands builds its firs
  const parts = [trunk(w * .11, w * .03, h * .92, bark, sides > 5 ? 6 : 3)], r = random(h * 7 + rings);
  for (let i = 0; i < rings; i++) { const t = i / rings, y = h * mix(bare, .97, t), R = w * mix(1, .16, Math.pow(t, .85)) * (.9 + r() * .2), H = h * (1 - bare) / rings * 1.75, g = new THREE.ConeGeometry(R, H, sides, 1, true).rotateY(r() * 6).translate(0, y + H * .32, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < y) { const s = .72 + .5 * r(); p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); p.setY(j, p.getY(j) - h * .02 * r()); } g.computeVertexNormals(); parts.push(paint(g, (k, x) => k.set(dark).lerp(new THREE.Color(light), clamp(.15 + t * .5 + Math.abs(x) / w * .5)))); }
  return mergeGeometries(parts);
}
// A crown of arching leaves: n fronds, each a folded strip that rises and then droops
function crown(n, len, wide, rise, droop, y0, dark, light, parts = 4, seed = 1) {
  const p = [], c = [], r = random(seed), a = new THREE.Color(dark), b = new THREE.Color(light), q = new THREE.Color();
  for (let f = 0; f < n; f++) { const th = f / n * 6.283 + r() * .5, L = len * (.8 + r() * .35), up = rise * (.6 + r() * .8), C = Math.cos(th), S = Math.sin(th), at = (t, e) => { const d = L * t, y = y0 + up * d - droop * d * d / L - Math.abs(e) * .28 * wide, w = e * wide * Math.sin(Math.min(1, t * 1.15 + .08) * 3.0); return [C * d - S * w, y, S * d + C * w, t]; };
    for (let i = 0; i < parts; i++) for (const e of [-1, 1]) { const A = at(i / parts, 0), B = at((i + 1) / parts, 0), D = at(i / parts, e), E = at((i + 1) / parts, e); for (const v of e > 0 ? [A, B, D, D, B, E] : [A, D, B, B, D, E]) { p.push(v[0], v[1], v[2]); q.copy(a).lerp(b, clamp(v[3] * .8 + (f % 3) * .12)); c.push(q.r, q.g, q.b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); return g;
}
const reeds = (n, h, far) => mergeGeometries(Array.from({ length: n }, (_, i) => { const r = random(i + 5), x = (r() - .5) * 2.6, z = (r() - .5) * 2.6, H = h * (.6 + r() * .6), parts = [paint(new THREE.CylinderGeometry(.05, .1, H, far ? 3 : 5, 6, true).translate(x, H / 2, z), (k, X, y) => k.set(Math.round(y / H * 6) % 2 ? '#5c7a34' : '#7d9a48'))]; if (!far) for (let j = 1; j < 5; j++) parts.push(flat(new THREE.ConeGeometry(.5 - j * .07, .28, 7, 1, true).rotateX(Math.PI).translate(x, H * (.25 + j * .16), z), '#6f8f3c')); return mergeGeometries(parts); }));
function monkey(far) { // araucaria: a tall bare trunk under flat tiers of branches
  const H = 27, parts = [trunk(.75, .35, H, '#6b5a48', far ? 4 : 8)]; for (let i = 0, n = far ? 2 : 6; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, R = mix(6.6, 2.4, t) ; parts.push(blob(R, 0, H * mix(.72, 1.02, t), 0, '#23401f', '#5d7c38', far ? 0 : 1, far ? .5 : .22)); } return mergeGeometries(parts);
}
const TREES = { // gap between trees, what you see near and far, and the trunk that stops you: radius, height
  conifer: { gap: 15, near: conifer(20, 4, 7, 8, '#223c1f', '#60793a', '#6e4c34', .22), far: conifer(20, 4.2, 2, 5, '#29431f', '#5c7438', '#6e4c34', .2), stem: [.45, 17] },
  araucaria: { gap: 26, near: monkey(false), far: monkey(true), stem: [.8, 26] },
  redwood: { gap: 27, near: conifer(46, 7, 9, 9, '#203a20', '#64803c', '#8a4a30', .35), far: conifer(46, 7.4, 3, 5, '#264223', '#607a3a', '#8a4a30', .33), stem: [1.1, 42] },
  ginkgo: { gap: 17, near: mergeGeometries([trunk(.5, .28, 8, '#6a5c4c'), blob(3.6, 0, 11, 0, '#5d6d1e', '#c9c24c'), blob(2.8, 2.4, 8.6, 1, '#55661c', '#b3b040'), blob(2.6, -2.2, 8.8, -1.2, '#55661c', '#bdb845')]), far: mergeGeometries([trunk(.5, .3, 7, '#6a5c4c', 3), blob(4.1, 0, 10, 0, '#5d6d1e', '#bdb845', 0)]), stem: [.5, 11] },
  magnolia: { gap: 15, near: mergeGeometries([trunk(.5, .3, 6, '#5d5044'), blob(3.5, 0, 8, 0, '#22441d', '#6a9440'), blob(2.9, 2.6, 6.4, 1.2, '#22441d', '#5b8434'), blob(2.7, -2.4, 6.2, -1.3, '#22441d', '#729c44'), ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, u = 1 - (i + .5) / 30, s = Math.sqrt(1 - u * u); return flat(new THREE.IcosahedronGeometry(.2).translate(Math.cos(a) * s * 3.9, 7.6 + u * 3.5, Math.sin(a) * s * 3.7), i % 4 ? '#fbeef0' : '#f2a9bd'); })]), far: mergeGeometries([trunk(.5, .3, 5, '#5d5044', 3), blob(4.1, 0, 7.4, 0, '#264a20', '#7d9f54', 0)]), stem: [.5, 9] },
  treefern: { gap: 12, near: mergeGeometries([trunk(.32, .2, 5, '#4a3524'), crown(12, 4.2, .62, .75, .95, 5, '#1f4a1c', '#7fae3e', 4, 3)]), far: mergeGeometries([trunk(.32, .2, 5, '#4a3524', 3), crown(6, 4.2, .9, .7, .95, 5, '#28531f', '#76a23c', 2, 3)]), stem: [.32, 6] },
  cycad: { gap: 11, near: mergeGeometries([trunk(.42, .36, 1.5, '#5a4632', 8), crown(14, 2.7, .36, 1.0, .95, 1.4, '#2c5126', '#8aa84a', 4, 7)]), far: mergeGeometries([trunk(.42, .36, 1.5, '#5a4632', 3), crown(6, 2.7, .6, 1, .95, 1.4, '#315626', '#829f48', 2, 7)]), stem: [.5, 2] },
  palm: { gap: 14, near: mergeGeometries([trunk(.34, .2, 11, '#7d6a50', 7), crown(13, 4.6, .55, .55, 1.05, 11, '#2b5a24', '#93b848', 4, 9)]), far: mergeGeometries([trunk(.34, .2, 11, '#7d6a50', 3), crown(6, 4.6, .8, .5, 1, 11, '#2f5f26', '#8cb046', 2, 9)]), stem: [.34, 12] },
  horsetail: { gap: 10, near: reeds(9, 4.6), far: reeds(5, 4.6, true) },
};
// Drawn above at a handy size, then brought to the height of a full-grown tree: [times bigger, space between them]
const GROWN = { conifer: [1.35, 18], araucaria: [1.35, 31], redwood: [1.4, 34], ginkgo: [1.6, 24], magnolia: [1.45, 20], treefern: [1.3, 13], cycad: [1, 11], palm: [1.35, 17], horsetail: [.8, 9] };
for (const k in TREES) { const t = TREES[k], [f, gap] = GROWN[k]; t.gap = gap; t.stem &&= t.stem.map(v => v * f); for (const g of [t.near, t.far]) { g.scale(f, f, f); g.computeBoundingSphere(); g.computeBoundingBox(); } t.tall = t.near.boundingBox.max.y; }
export const TALL = Object.fromEntries(Object.entries(TREES).map(([k, t]) => [k, t.tall]));

export const part = { value: 0 }; // trees closer than this are left out. Set once when the binoculars go up, never while you look
export const veil = { value: 0 }; // the view from behind: leaves closer than this turn see-through, so you can always see yourself
export function forest(world, maps) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = s => { s.uniforms.time = time; s.uniforms.part = part; s.uniforms.veil = veil; s.uniforms.tNoise = maps.tNoise; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTree; uniform sampler2D tNoise; uniform float veil;').replace('#include <color_fragment>', '#include <color_fragment>\nif (veil > 0. && vViewPosition.z < veil) { float near = smoothstep(veil, veil * .68, vViewPosition.z); if (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) < near * 1.02) discard; }\nfloat leafy = texture2D(tNoise, vTree.xy * .19 + vTree.z * .07).g + texture2D(tNoise, vTree.zy * .17 - vTree.x * .05).r + texture2D(tNoise, vTree.xz * .4).g - 1.5; diffuseColor.rgb *= max(.25, 1.25 + leafy * 1.5);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.20, .22, .17);'); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time, part; varying vec3 vTree;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTree = position; if (part > 0.) transformed *= step(part, distance(instanceMatrix[3].xz, cameraPosition.xz)); float sway = transformed.y * transformed.y * .0005 + length(transformed.xz) * .012; transformed.x += sin(time * 1.1 + instanceMatrix[3].x * .11 + transformed.y * .2) * min(sway, .5); transformed.z += cos(time * .9 + instanceMatrix[3].z * .13) * min(sway, .4);'); };
  const boulder = [0, 2].map(d => wobble(new THREE.IcosahedronGeometry(1, d), .9, .5).scale(1, .72, 1)), stone = rockMaterial(maps, { color: '#ffffff', strata: .3 });
  world.plants = new Map(); const S = 256, group = new THREE.Group(), made = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const clear = (x, z) => world.stops.some(p => Math.hypot(x - p.x, z - p.z) < 62) || world.mud.some(m => Math.abs(x - m[0]) < 12 && Math.abs(z - m[1]) < 12);
  const make = (a, b) => {
    const cx = (a + .5) * S, cz = (b + .5) * S, r = random(a * 7919 + b * 104729), land = landAt(cx, cz) || [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]].map(([u, w]) => landAt(cx + u * S, cz + w * S)).find(Boolean), sets = [], solid = [], plants = []; if (!land) return sets;
    const build = (list, near, far, material, tint) => {
      if (!list.length) return; const m = new THREE.InstancedMesh(far, material, list.length);
      list.forEach(([x, y, z, s, t], i) => { q.setFromAxisAngle(up, t * 40); M.compose(v.set(x, y - .3 * s, z), q, sc.set(s, s * (.85 + t * .3), s)); m.setMatrixAt(i, M); m.setColorAt(i, tint(col, x, z, t)); });
      m.computeBoundingSphere(); m.receiveShadow = true; m.userData = { near, far, n: list.length }; sets.push(m); group.add(m);
    };
    for (const [kind, part] of land.trees) {
      const T = TREES[kind], n = Math.floor(S / T.gap), list = [], wetLover = kind === 'horsetail', near = wetLover ? 9 : 1e9;
      for (let i = 0; i < n * n; i++) {
        const x = a * S + (i % n + r()) * T.gap, z = b * S + ((i / n | 0) + r()) * T.gap, y = world.height(x, z), luck = r(), t = r(); if (y < (wetLover ? .5 : 2.2) || y > Math.min(near, land.line) || clear(x, z)) continue;
        const s = Math.hypot(...world.slope(x, z)); if (s > .85) continue; // kinds grow in their own patches, with open ground between them
        const grow = smooth(-.28, .22, fbm(x / 190 + kind.length * 31, z / 190, 3) + (land.dense - .5) * .5); if (luck < part * (.25 + land.dense * 1.9) * grow) list.push([x, y, z, .6 + t * .75, r()]);
      }
      for (let i = list.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [list[i], list[j]] = [list[j], list[i]]; }
      for (const [x, , z, s] of list) plants.push([x, z, kind, T.tall * s]);
      if (T.stem) for (const [x, y, z, s] of list) solid.push([x, z, T.stem[0] * s, y - 1, y + T.stem[1] * s]);
      build(list, T.near, T.far, mat, (c, x, z, t) => { const l = mix(.55, 1.1, world.shade(x, z)) * (.8 + t * .45); return c.setRGB(l * (1 + (t - .5) * .25), l, l * .95); });
    }
    const rocks = [], n = Math.floor(S / 30); for (let i = 0; i < n * n; i++) { const x = a * S + (i % n + r()) * 30, z = b * S + ((i / n | 0) + r()) * 30, y = world.height(x, z), s = Math.hypot(...world.slope(x, z)), size = .5 + Math.pow(r(), 4) * 4.5; if (y > 1 && !clear(x, z) && r() < (s > .5 && s < 1.3 ? .5 : .1)) rocks.push([x, y, z, size, r()]); }
    for (const [x, y, z, s] of rocks) if (s > .8) solid.push([x, z, s * .92, y - s, y + s * .4]);
    build(rocks, boulder[1], boulder[0], stone, (c, x, z) => { const k = world.colour(x, z, true); return c.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, THREE.SRGBColorSpace); });
    world.things.set(a + ',' + b, solid); world.plants.set(a + ',' + b, plants); return sets;
  };
  group.update = (p, detail, all, zoom = 1) => {
    const R = 1900 * detail, far = zoom > 2 ? 1250 : 380 * detail + 60, a0 = Math.floor(p.x / S), b0 = Math.floor(p.z / S), n = Math.ceil(R / S); let budget = all ? 1e9 : 2;
    const want = []; for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const d = Math.hypot((a0 + a + .5) * S - p.x, (b0 + b + .5) * S - p.z); if (d < R) want.push([d, a0 + a, b0 + b]); } want.sort((x, y) => x[0] - y[0]);
    for (const [, a, b] of want) { const k = a + ',' + b; if (!made.has(k) && budget-- > 0) made.set(k, make(a, b)); }
    for (const [k, sets] of made) {
      const [a, b] = k.split(',').map(Number), d = Math.hypot((a + .5) * S - p.x, (b + .5) * S - p.z);
      if (d > R + 700) { sets.forEach(m => { group.remove(m); m.dispose(); }); made.delete(k); world.things.delete(k); world.plants.delete(k); continue; }
      for (const m of sets) { m.visible = d < R; m.geometry = d < far ? m.userData.near : m.userData.far; m.castShadow = d < 270 * detail + 60; m.count = Math.ceil(m.userData.n * mix(1, .45, smooth(1300, 1900, d))); } // the same trees with and without binoculars
    }
  };
  return group;
}

// Ferns around the camera, placed on the graphics card: a square of them that wraps around you
export function ferns(maps, stops) {
  const n = 9000, R = 62, r = random(3), leaf = crown(9, 1, .2, 1.05, 1.0, 0, '#ffffff', '#ffffff', 4, 11), p = leaf.attributes.position, tip = new Float32Array(p.count); for (let i = 0; i < p.count; i++) tip[i] = Math.hypot(p.getX(i), p.getZ(i)); const edge = Float32Array.from({ length: p.count }, (_, i) => [0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1][i % 12]); // 0 on the stalk, 1 at the leaf's edge
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', p); g.setAttribute('tip', new THREE.BufferAttribute(tip, 1)); g.setAttribute('edge', new THREE.BufferAttribute(edge, 1)); g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 3 }, r), 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { ...maps, pads: { value: stops.map(s => new THREE.Vector2(s.x, s.z)) }, mid: { value: new THREE.Vector2() }, mud: { value: new THREE.Vector3(0, 0, 0) } },
    vertexShader: `${MAP} attribute vec3 seed; attribute float tip, edge; uniform vec2 pads[5], mid; uniform vec3 mud; varying vec3 vC; varying vec2 vLeaf; void main(){ vLeaf = vec2(tip, edge); vec2 c = mid; vec2 p = c + mod(seed.xy * ${2 * R}. - c, ${2 * R}.) - ${R}.; float y = landAt(p); vec2 u = mapUv(p); vec4 nm = texture2D(tN, u); float d = distance(p, c); vec3 g = texture2D(tG, u).rgb;
      float green = smoothstep(-.02, .1, g.g - g.b - max(0., g.r - g.g) * 1.1), up = sqrt(max(0., 1. - dot(nm.xy * 2. - 1., nm.xy * 2. - 1.))), patchy = texture2D(tNoise, p * .011).r;
      float s = (.32 + seed.z * .72) * smoothstep(${R}., ${R - 20}., d) * step(2.2, y) * step(.82, up) * step(seed.z * .8 + .16, green * .75 + (patchy - .5) * 1.1 + .12);
      s *= step(mud.z, distance(p, mud.xy)); for (int i = 0; i < 5; i++) s *= step(15.5, distance(p, pads[i]));
      float a = seed.x * 400.; vec2 q2 = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xz * s; vec3 q = vec3(p.x + q2.x, y + position.y * s - .04, p.y + q2.y); q.xz += tip * s * .07 * vec2(sin(time * 1.6 + p.x * .3 + p.y * .2), cos(time * 1.2 + p.y * .4));
      vec3 leafC = mix(vec3(.022,.065,.014), vec3(.10,.20,.035), tip * (.6 + seed.z * .5)); vC = mix(leafC, g * .9, .2) * (.45 + 1.1 * nm.b) * mix(1., 1.35, position.y); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `varying vec3 vC; varying vec2 vLeaf; void main(){ float w = vLeaf.y, leaflet = fract(vLeaf.x * 13. - w * 1.1); if (w > .1 && leaflet > mix(.95, .3, w)) discard; gl_FragColor = vec4(vC * (.8 + .35 * leaflet), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.layers.set(1); return m;
}

// Helipads, their lights, and the pier where the boat waits
export function pads(world) {
  const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: '#8d6a47' }), grey = new THREE.MeshLambertMaterial({ color: '#77736c' });
  const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), x = c.getContext('2d'); x.fillStyle = '#5d5a55'; x.fillRect(0, 0, 512, 512); const r = random(4); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${r() < .5 ? '25,22,20' : '200,195,185'},${r() * .12})`; x.fillRect(r() * 512, r() * 512, 3, 3); }
  x.strokeStyle = '#f2c230'; x.lineWidth = 18; x.beginPath(); x.arc(256, 256, 200, 0, 7); x.stroke(); x.fillStyle = '#f4efe2'; x.fillRect(170, 140, 42, 232); x.fillRect(300, 140, 42, 232); x.fillRect(190, 236, 132, 40);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const top = new THREE.MeshLambertMaterial({ map }), lamp = new THREE.MeshBasicMaterial({ color: '#ffd45e', fog: false });
  const beams = [], glow = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 vU; varying float vF; void main(){ vU = uv; vec4 q = modelViewMatrix * vec4(position, 1.); vF = abs(dot(normalize(normalMatrix * normal), normalize(q.xyz))); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float k; varying vec2 vU; varying float vF; void main(){ gl_FragColor = vec4(1., .74, .25, k * pow(1. - vU.y, 1.6) * vF * vF); }' }); // a column of light that shows where to land
  for (const s of world.stops) {
    const o = new THREE.Group(); o.position.set(s.x, s.y, s.z); o.rotation.y = s.dir; g.add(o);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(13, 13.6, .5, 48), [grey, top, grey]); disc.position.y = -.08; disc.receiveShadow = true; o.add(disc);
    for (let i = 0; i < 10; i++) { const a = i * .6283, l = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, .5, 8), lamp); l.position.set(Math.cos(a) * 12.6, .35, Math.sin(a) * 12.6); o.add(l); }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 8, 8), grey), sock = new THREE.Mesh(new THREE.ConeGeometry(.55, 3, 12, 1, true).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#e4572e', side: THREE.DoubleSide })); mast.position.set(19, 4, 4); sock.position.set(20.5, 7.7, 4); o.add(mast, sock);
    const w = s.water, dx = s.x - w.x, dz = s.z - w.z, l = Math.hypot(dx, dz), pier = new THREE.Group(); // planks from the beach to the boat
    for (let n = 0; n < 9; n++) { const q = new THREE.Mesh(new THREE.BoxGeometry(3.4, .25, 3.8), wood), leg = new THREE.Mesh(new THREE.BoxGeometry(.4, 7, .4), wood); q.position.set(0, 1.1, n * 4); leg.position.set(n % 2 ? 1.6 : -1.6, -2, n * 4); pier.add(q, leg); world.solid(w.x + dx / l * (9 + n * 4), w.z + dz / l * (9 + n * 4), 1.9, -5, 1.2); }
    pier.position.set(w.x + dx / l * 9, 0, w.z + dz / l * 9); pier.rotation.y = Math.atan2(dx, dz); g.add(pier);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 260, 24, 1, true).translate(0, 130, 0), glow.clone()); beam.position.set(s.x, s.y, s.z); beams.push(beam); g.add(beam);
  }
  g.update = eye => beams.forEach(b => { const d = Math.hypot(eye.x - b.position.x, eye.z - b.position.z); b.material.uniforms.k.value = .5 * smooth(70, 200, d) * (.85 + .15 * Math.sin(time.value * 2.5)); b.scale.x = b.scale.z = 1 + d / 900; });
  return g;
}

// Smoke over the volcano, and the glow in its crater
export function smoke(world) {
  const g = new THREE.Group(), n = 26, c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffffffcc'); q.addColorStop(.5, '#ffffff66'); q.addColorStop(1, '#ffffff00'); x.fillStyle = q; x.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c), top = world.height(VOLCANO.x, VOLCANO.z), puffs = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, color: new THREE.Color('#5b5450').lerp(new THREE.Color('#b9b2ac'), i % 5 / 5) })); g.add(s); return s; });
  const lava = new THREE.Mesh(new THREE.CircleGeometry(82, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff6a1f', fog: false })); lava.position.set(VOLCANO.x, top + 7, VOLCANO.z); g.add(lava);
  g.update = () => puffs.forEach((s, i) => { const t = (time.value * .012 + i / n) % 1, a = i * 2.4; s.position.set(VOLCANO.x + t * 620 + Math.cos(a) * 60 * t, top + 30 + t * 520, VOLCANO.z - t * 420 + Math.sin(a) * 60 * t); s.scale.setScalar(90 + t * 420); s.material.opacity = .62 * smooth(0, .06, t) * smooth(1, .45, t); });
  return g;
}
