// Things standing on the land: trees, grass, arches, hoodoos, waterfalls, ruins, ice, birds, balloons, the road.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLACES, WILD, clamp, mix, smooth, noise, fbm, influence, random, placeAt } from './world.js';
import { rockMaterial, MAP, SUN, time } from './land.js';

const paint = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(k, p.getX(i), p.getY(i), p.getZ(i), i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
const flat = (g, c) => paint(g, k => k.set(c));
const wobble = (g, r, a) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + a * noise(x * r + y * 1.7, z * r - y * 1.3); p.setXYZ(i, x * n, y + a * .5 * noise(x * r + 9, z * r), z * n); } g.computeVertexNormals(); return g; };
const blob = (r, x, y, z, a, b, d = 1) => paint(wobble(new THREE.IcosahedronGeometry(r, d), 1.6 / r, .35).translate(x, y, z), (k, X, Y) => k.set(a).lerp(new THREE.Color(b), clamp((Y - y + r) / (2 * r))));

// Each tree: a full one for nearby and a cheap one for far away, both standing on y = 0
function conifer(h, w, rings, sides, dark, light, trunk, bare) {
  const parts = [flat(new THREE.CylinderGeometry(w * .04, w * .11, h * .9, sides > 5 ? 6 : 3, 1, true).translate(0, h * .45, 0), trunk)], r = random(h * 7 + rings);
  for (let i = 0; i < rings; i++) { const t = i / rings, y = h * mix(bare, .97, t), R = w * mix(1, .16, Math.pow(t, .85)) * (.9 + r() * .2), H = h * (1 - bare) / rings * 1.75, g = new THREE.ConeGeometry(R, H, sides, 1, true).rotateY(r() * 6).translate(0, y + H * .32, 0), p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < y) { const s = .72 + .5 * r(); p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); p.setY(j, p.getY(j) - h * .02 * r()); } g.computeVertexNormals(); parts.push(paint(g, (k, x, Y) => k.set(dark).lerp(new THREE.Color(light), clamp(.15 + t * .5 + (Math.hypot(x, 0) / w) * .5)))); }
  return mergeGeometries(parts.map(g => { g.deleteAttribute('uv'); return g; }));
}
const round = (blobs, trunk, h, tw) => mergeGeometries([flat(new THREE.CylinderGeometry(tw * .6, tw, h, 5, 1, true).translate(0, h / 2, 0), trunk), ...blobs]);
const TREES = {
  fir: { gap: 11, far: conifer(21, 4.4, 2, 5, '#1d3a20', '#4a6b34', '#4a3a2c', .08), near: conifer(21, 4.2, 8, 9, '#16301a', '#557a3a', '#4a3a2c', .08) },
  pine: { gap: 14, far: conifer(18, 4.2, 2, 5, '#2a4422', '#667f3a', '#7a5236', .25), near: conifer(18, 4, 6, 8, '#223b1d', '#6f8a40', '#7a5236', .25) },
  sequoia: { gap: 24, far: conifer(68, 10, 3, 6, '#2b4a24', '#6d8540', '#a5532f', .42), near: mergeGeometries([conifer(68, 9.5, 9, 10, '#254020', '#728c42', '#a5532f', .42), paint(new THREE.CylinderGeometry(2.4, 4.6, 34, 14, 4, true).translate(0, 17, 0), (k, x, y, z) => k.set('#a5532f').multiplyScalar(.75 + .4 * Math.abs(Math.sin(Math.atan2(z, x) * 7))))]) },
  cottonwood: { gap: 17, far: round([blob(4.4, 0, 8, 0, '#3f5a22', '#93a340', 0)], '#5d4a38', 6, .6), near: round([blob(3.6, 0, 9, 0, '#3f5a22', '#9dad45'), blob(3, 2.6, 7, 1, '#3a5520', '#8fa03c'), blob(2.8, -2.4, 7.4, -1.2, '#3a5520', '#a3a848'), blob(2.4, .4, 6.6, -2.7, '#3a5520', '#8fa03c')], '#5d4a38', 7, .55) },
  jungle: { gap: 12, far: round([blob(5, 0, 7, 0, '#22431d', '#5f8a35', 0)], '#4a3f30', 5, .5), near: round([blob(4.2, 0, 8, 0, '#1f3f1b', '#669238'), blob(3.4, 3, 6.4, 1.4, '#1f3f1b', '#57812f'), blob(3.2, -2.8, 6, -1.6, '#1f3f1b', '#729a3e')], '#4a3f30', 6, .5) },
  lenga: { gap: 13, far: round([blob(3.6, 0, 5.4, 0, '#5a3a1c', '#c0702c', 0)], '#5d5044', 4, .4), near: round([blob(3, 0, 6.2, 0, '#5a3a1c', '#cf7a2e'), blob(2.4, 2, 4.8, .8, '#54401c', '#c79a35'), blob(2.3, -1.9, 4.9, -1, '#5a3a1c', '#b85a28')], '#5d5044', 5, .4) },
  shrub: { gap: 13, far: blob(1.5, 0, .8, 0, '#4d5434', '#8c8f58', 0), near: mergeGeometries([blob(1.2, 0, .8, 0, '#4a5232', '#949760'), blob(.9, 1.1, .55, .4, '#4a5232', '#888c55'), blob(.8, -.8, .5, -.7, '#4a5232', '#9b9a62')]) },
};

const TRUNK = { fir: [.45, 19], pine: [.45, 16], sequoia: [4.2, 60], cottonwood: [.55, 9], jungle: [.5, 9], lenga: [.4, 6] }; // radius and height that stop you; shrubs do not
export function forest(world, maps) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = s => { s.uniforms.time = time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat sway = transformed.y * transformed.y * .0004; transformed.x += sin(time * 1.1 + instanceMatrix[3].x * .11 + transformed.y * .2) * min(sway, .5); transformed.z += cos(time * .9 + instanceMatrix[3].z * .13) * min(sway, .4);'); };
  const boulder = [0, 1].map(d => wobble(new THREE.IcosahedronGeometry(1, d + (d ? 1 : 0)), .9, .5).scale(1, .72, 1)), stone = rockMaterial(maps, { color: '#ffffff', strata: .3 });
  const S = 256, group = new THREE.Group(), made = new Map(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const make = (a, b) => {
    const cx = (a + .5) * S, cz = (b + .5) * S, r = random(a * 7919 + b * 104729), here = [...PLACES.filter(p => influence(p, cx, cz) > .5), WILD].at(-2) || (cx > 600 && cz < 1900 && cz > -4300 ? { trees: ['shrub', .3] } : cz > 3200 ? { trees: ['lenga', .25] } : WILD), sets = [];
    const [kind, dens] = here.trees, T = TREES[kind], items = [], rocks = [];
    const put = (list, gap, ok) => { const n = Math.floor(S / gap); for (let i = 0; i < n * n; i++) { const x = a * S + (i % n + r()) * gap, z = b * S + ((i / n | 0) + r()) * gap, y = world.height(x, z); if (y < 2.6) continue; const [sx, sz] = world.slope(x, z), s = Math.hypot(sx, sz), o = ok(x, y, z, s); if (!o) continue; const w = world.road(x, z); if (w && w.d < (kind === 'sequoia' ? 15 : 10)) continue; list.push([x, y, z, o, r()]); } };
    if (T && dens) put(items, T.gap, (x, y, z, s) => s < (kind === 'jungle' ? 1.5 : .72) && y < (here.line ?? (here.snow ?? 900) + 10) && r() < dens * smooth(-.5 + (1 - dens) * .3, .1, fbm(x / 170, z / 170, 3)) + .02 && !special(x, z) ? .65 + r() * .7 : 0);
    put(rocks, 30, (x, y, z, s) => r() < (s > .5 && s < 1.3 ? .5 : .14) && !special(x, z) ? .5 + Math.pow(r(), 4) * 4.5 : 0);
    const build = (list, near, far, material, tint) => {
      if (!list.length) return; for (let i = list.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [list[i], list[j]] = [list[j], list[i]]; }
      const m = new THREE.InstancedMesh(far, material, list.length);
      list.forEach(([x, y, z, s, t], i) => { q.setFromAxisAngle(up, t * 40); M.compose(v.set(x, y - .3 * s, z), q, sc.set(s, s * (.85 + t * .3), s)); m.setMatrixAt(i, M); m.setColorAt(i, tint(col, x, z, t)); });
      m.computeBoundingSphere(); m.receiveShadow = true; m.userData = { near, far, n: list.length, cx, cz }; sets.push(m); group.add(m);
    };
    const t = TRUNK[kind]; world.things.set(a + ',' + b, [...(t ? items.map(([x, y, z, s]) => [x, z, t[0] * s, y - 1, y + t[1] * s]) : []), ...rocks.filter(r => r[3] > .8).map(([x, y, z, s]) => [x, z, s * .92, y - s, y + s * .4])]);
    if (T) build(items, T.near, T.far, mat, (c, x, z, t) => { const l = mix(.5, 1.1, world.shade(x, z)) * (.8 + t * .45); return c.setRGB(l * (1 + (t - .5) * .25), l, l * .95); });
    build(rocks, boulder[1], boulder[0], stone, (c, x, z) => { const k = world.colour(x, z, true); return c.setRGB(k[0] / 255, k[1] / 255, k[2] / 255, THREE.SRGBColorSpace); });
    return sets;
  };
  group.update = (p, detail, all) => {
    const R = 1900 * detail, a0 = Math.floor(p.x / S), b0 = Math.floor(p.z / S), n = Math.ceil(R / S); let budget = all ? 1e9 : 2;
    const want = []; for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const d = Math.hypot((a0 + a + .5) * S - p.x, (b0 + b + .5) * S - p.z); if (d < R) want.push([d, a0 + a, b0 + b]); } want.sort((x, y) => x[0] - y[0]);
    for (const [, a, b] of want) { const k = a + ',' + b; if (!made.has(k) && budget-- > 0) made.set(k, make(a, b)); }
    for (const [k, sets] of made) {
      const [a, b] = k.split(',').map(Number), d = Math.hypot((a + .5) * S - p.x, (b + .5) * S - p.z);
      if (d > R + 700) { sets.forEach(m => { group.remove(m); m.dispose(); }); made.delete(k); world.things.delete(k); continue; }
      for (const m of sets) { m.visible = d < R; const close = d < 270 * detail + 60; m.geometry = close ? m.userData.near : m.userData.far; m.castShadow = close; m.count = Math.ceil(m.userData.n * mix(1, .45, smooth(500, 1900, d))); }
    }
  };
  return group;
}
// Places kept clear of trees and boulders
const special = (x, z) => (z > 4890 && Math.abs(x + 1330 + (z - 4950) * .18) < 480 + (z - 4950) * .1) || Math.hypot(x + 590, (z - 2360) * 1.2) < 125 || Math.hypot(x + 2180, z - 520) < 260 || Math.hypot(x + 2450, z - 560) < 300;

// Grass around the camera. It is placed on the graphics card: a square of tufts that wraps around you.
export function grass(maps) {
  const n = 26000, R = 58, r = random(3), tuft = [], base = []; for (let i = 0; i < 3; i++) { const a = i * 1.05; for (const [s, y] of [[-.16, 0], [.16, 0], [.1, 1]]) { tuft.push(Math.cos(a) * s * .42, y, Math.sin(a) * s * .42); base.push(y); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tuft, 3)); g.setAttribute('seed', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 3 }, r), 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { ...maps },
    vertexShader: `${MAP} attribute vec3 seed; varying vec3 vC; void main(){ vec2 c = cameraPosition.xz; vec2 p = c + mod(seed.xy * ${2 * R}. - c, ${2 * R}.) - ${R}.; float y = landAt(p); vec2 u = mapUv(p); vec4 nm = texture2D(tN, u); float d = distance(p, c); vec4 g = texture2D(tG, u);
      float green = smoothstep(.0, .12, g.g - g.b - max(0., g.r - g.g) * 1.1), up = sqrt(max(0., 1. - dot(nm.xy * 2. - 1., nm.xy * 2. - 1.)));
      float s = (.22 + seed.z * .5) * smoothstep(${R}., ${R - 22}., d) * step(texture2D(tR, u).r, .35) * step(2.4, y) * step(.86, up) * step(seed.z * .9 + .08, green + .25 * texture2D(tNoise, p * .03).r) * step(y, g.a * 1000. - 30.);
      vec3 q = vec3(p.x, y - .05, p.y) + position * s * vec3(1.3, 1., 1.3); float w = position.y * s; q.xz += w * .35 * vec2(sin(time * 1.7 + p.x * .3 + p.y * .2), cos(time * 1.3 + p.y * .4)) * .6;
      float t = texture2D(tNoise, p * .021).r - .5; vC = g.rgb * (1. + t) * mix(.55, 1.55, position.y) * mix(vec3(1.), vec3(1.25,1.15,.7), seed.z * .6) * (.42 + 1.1 * nm.b); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.layers.set(1); return m;
}

function roads(world) {
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), x = c.getContext('2d'), r = random(2); x.fillStyle = '#5a5552'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < .5 ? '20,16,14' : '190,180,170'},${r() * .13})`; x.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 3); }
  x.fillStyle = 'rgba(30,26,24,.16)'; x.fillRect(52, 0, 30, 256); x.fillRect(174, 0, 30, 256); x.fillStyle = '#e9e4d8'; x.fillRect(10, 0, 5, 256); x.fillRect(241, 0, 5, 256); x.fillStyle = '#e2ab2f'; x.fillRect(120, 0, 5, 256); x.fillRect(131, 0, 5, 256);
  const map = new THREE.CanvasTexture(c); map.wrapT = THREE.RepeatWrapping; map.anisotropy = 16; map.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(), top = new THREE.MeshLambertMaterial({ map, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), stone = new THREE.MeshLambertMaterial({ color: '#b9a48c', side: THREE.DoubleSide }), W = 4.7;
  for (const line of world.roads) for (let s = 0; s < line.length - 1; s += 60) { // pieces, so that hidden ones are skipped
    const p = [], uv = [], ix = [], wp = [], wi = [], part = line.slice(s, s + 61); let l = 0;
    part.forEach((a, i) => {
      const b = line[Math.min(s + i + 1, line.length - 1)], o = line[Math.max(s + i - 1, 0)], dx = b[0] - o[0], dz = b[2] - o[2], n = Math.hypot(dx, dz), sx = -dz / n, sz = dx / n; if (i) l += Math.hypot(a[0] - part[i - 1][0], a[2] - part[i - 1][2]);
      p.push(a[0] - sx * W, a[1] + .06, a[2] - sz * W, a[0] + sx * W, a[1] + .06, a[2] + sz * W); uv.push(0, l / 9, 1, l / 9); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      const drop = a[1] - world.height(a[0], a[2]); // bridges get walls, a deck and piers
      for (const e of [-1, 1]) { const X = a[0] + e * sx * (W + .2), Z = a[2] + e * sz * (W + .2), high = drop > 3 ? .95 : -.2; wp.push(X, a[1] + high, Z, X, a[1] - (drop > 3 ? 2.2 : 1.2), Z); }
      if (i) { const k = i * 4; for (const e of [0, 2]) wi.push(k - 4 + e, k - 3 + e, k + e, k + e, k - 3 + e, k + 1 + e); wi.push(k - 3, k - 1, k + 1, k + 1, k - 1, k + 3); }
      if (drop > 6 && (s + i) % 3 === 0) { for (const e of [-3, -1, 1, 3]) world.solid(a[0] - e * dz / n, a[2] + e * dx / n, 1.3, a[1] - drop - 12, a[1] - 2); const q = new THREE.Mesh(new THREE.BoxGeometry(W * 1.7, drop + 12, 2.4), stone); q.position.set(a[0], a[1] - 2 - (drop + 12) / 2, a[2]); q.rotation.y = Math.atan2(dx, dz); q.castShadow = true; g.add(q); }
    });
    const add = (P, I, U, m) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (U) geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals(); const k = new THREE.Mesh(geo, m); k.receiveShadow = true; g.add(k); };
    add(p, ix, uv, top); add(wp, wi, null, stone);
  }
  return g;
}

// The rock of an arch, as a row of solid pieces along its curve
function firm(world, o, points, radius) { const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), v = new THREE.Vector3(); o.updateMatrixWorld(true); for (let i = 0; i <= 40; i++) { const t = i / 40, k = Math.min(radius.length - 2, Math.floor(t * (radius.length - 1))), R = mix(radius[k], radius[k + 1], t * (radius.length - 1) - k) * .95; c.getPointAt(t, v).applyMatrix4(o.matrixWorld); world.solid(v.x, v.z, R, v.y - R, v.y + R); } }
function arch(points, radius, seed, mat) { // rock tube along a curve, thick and uneven
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, 60, 1, 14), p = g.attributes.position, o = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 15) / 60; c.getPointAt(t, o); v.fromBufferAttribute(p, i).sub(o); const q = Math.min(1, t * points.length - Math.floor(Math.min(t * points.length, points.length - 1))), k = Math.min(points.length - 1, Math.floor(t * (points.length - 1))), R = mix(radius[k], radius[Math.min(k + 1, radius.length - 1)], t * (points.length - 1) - k) * (1 + .16 * noise(o.y * .16 + seed, i * .004) + .2 * noise(v.x * 1.1 + o.x * .09 + seed, v.z * 1.1 + o.y * .11)); v.multiplyScalar(R).add(o); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.rock = [points, radius]; return m;
}

function falls(world, x, z, dx, dz, width) { // follows the cliff from the rim down to the valley
  const l = Math.hypot(dx, dz); dx /= l; dz /= l; let best = 0, at = 0; for (let s = 0; s < 420; s += 4) { const d = world.height(x + dx * s, z + dz * s) - world.height(x + dx * (s - 34), z + dz * (s - 34)); if (d > best) { best = d; at = s; } }
  const p = [], uv = [], ix = [], top = world.height(x + dx * (at + 10), z + dz * (at + 10)); let n = 0, y = top + 1, X, Z, foot = 0;
  for (let s = at + 14; s > at - 90; s -= 3) { const a = x + dx * s, b = z + dz * s, h = world.height(a, b); X = a - dx * 4; Z = b - dz * 4; y = Math.min(y, h + 2.5); const w = width * (1 + (top - y) / 260); p.push(X - dz * w, y, Z + dx * w, X + dz * w, y, Z - dx * w); uv.push(0, (top - y) / 60 + n * .02, 1, (top - y) / 60 + n * .02); if (n) { const k = n * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } n++; if (!foot && y < top - best * .92) foot = [X, y, Z]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  return { geo: g, foot: foot || [X, y, Z] };
}

export function landmarks(world, maps) {
  const g = new THREE.Group(), H = (x, z) => world.height(x, z), red = rockMaterial(maps, { color: '#c8683c', strata: .5 }), sounds = []; g.add(roads(world));
  const stand = (o, x, z, turn = 0, sink = 2) => { o.position.set(x, H(x, z) - sink, z); o.rotation.y = turn; g.add(o); if (o.userData.rock) firm(world, o, ...o.userData.rock); return o; };
  // Arches: Delicate Arch, one long thin span, and one across the road
  stand(arch([[-13, -4, 0], [-13, 12, 1], [-10, 26, 0], [-1, 34, 0], [8, 29, 0], [12, 17, -1], [14, -4, 0]], [6.5, 4.6, 3.6, 4.4, 4.2, 3, 6], 1, red), 3040, -2915, .9);
  stand(arch([[-52, -8, 0], [-42, 16, 0], [-22, 30, 3], [4, 33, 4], [30, 26, 2], [48, -8, 0]], [13, 8, 3.2, 2.6, 4.5, 14], 2, red), 3190, -2850, 2.2, 4);
  const w = world.road(2800, -2990); { const o = arch([[-23, -10, 0], [-22, 10, 0], [-13, 25, 0], [2, 30, 0], [15, 24, 0], [23, 8, 0], [25, -10, 0]], [11, 8, 6, 5.5, 6, 8, 11], 5, red); o.position.set(w.x, w.y, w.z); o.rotation.y = Math.atan2(w.dx, w.dz); g.add(o); firm(world, o, ...o.userData.rock); }
  { let b = null, s = 0; for (let a = 0; a < 6.3; a += .05) for (let r = 60; r < 620; r += 20) { const x = 2850 + Math.cos(a) * r, z = -1650 + Math.sin(a) * r, d = H(x, z) - H(x + 40, z); if (H(x, z) > 120 && d > s && H(x - 25, z) > 120) { s = d; b = [x, z]; } } if (b) { stand(arch([[0, -5, -24], [0, 8, -20], [0, 15, -9], [0, 16, 6], [0, 10, 19], [0, -5, 24]], [7, 5, 3.4, 3.2, 4.8, 8], 8, red), b[0] - 6, b[1], 0, 1); world.mesaArch = b; } }
  { const o = new THREE.Group(), a = new THREE.Mesh(wobble(new THREE.CylinderGeometry(3, 8, 24, 12, 8), .3, .3), red), b = new THREE.Mesh(wobble(new THREE.IcosahedronGeometry(9, 3), .16, .35), red); b.position.y = 18; b.scale.y = 1.15; a.position.y = 4; [a, b].forEach(m => m.castShadow = true); o.add(a, b); stand(o, 2905, -3075); const y = H(2905, -3075); world.solid(2905, -3075, 6, y - 10, y + 12); world.solid(2905, -3075, 9, y + 7, y + 27); }
  { // Hoodoos below the Bryce rim
    const pts = []; for (let i = 0; i <= 13; i++) { const t = i / 13; pts.push(new THREE.Vector2(i === 13 ? 0 : (1 - t * .55) * (.62 + .38 * Math.abs(Math.sin(t * 13 + 1))) * (i === 11 ? 1.35 : 1), t)); }
    const geo = wobble(new THREE.LatheGeometry(pts, 9), 1.3, .3), r = random(21), list = []; for (let i = 0; i < 9000 && list.length < 1500; i++) { const x = 820 + r() * 330, z = -1840 + r() * 780, y = H(x, z), [a, b] = world.slope(x, z), s = Math.hypot(a, b), w = world.road(x, z); if (y > 120 && y < 236 && s > .25 && s < 1.7 && !(w && w.d < 20)) list.push([x, y, z, r()]); }
    const m = new THREE.InstancedMesh(geo, rockMaterial(maps, { color: '#ffffff', strata: .55, fine: 4 }), list.length), M = new THREE.Matrix4(), c = new THREE.Color(); list.forEach(([x, y, z, t], i) => { const h = 14 + t * 26, k = 3 + t * 4.5; world.solid(x, z, k * .85, y - 4, y - 4 + h); M.makeRotationY(t * 90).scale(new THREE.Vector3(k, h, k)).setPosition(x, y - 4, z); m.setMatrixAt(i, M); m.setColorAt(i, c.set('#dd7440').lerp(new THREE.Color('#f3c9a0'), Math.pow((t * 7) % 1, 2))); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); g.add(m);
  }
  { // Waterfalls
    const F = [falls(world, -2279, -2680, 0, -1, 8), falls(world, -2310, -2280, 1, 1, 5), falls(world, -1860, -2330, 0, 1, 6), falls(world, 360, -120, -1, 1, 3), falls(world, -350, 2040, 1, 1, 4), falls(world, 100, -4350, 1, 1, 6), falls(world, 730, -724, 1, 0, 3)];
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...maps }, vertexShader: 'varying vec2 u; varying vec3 vW; void main(){ u = uv; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; varying vec3 vW; ${MAP} void main(){ float a = texture2D(tNoise, vec2(u.x * .35, u.y * .5 - time * .16)).r, b = texture2D(tNoise, vec2(u.x * 1.1 + .4, u.y * 1.3 - time * .3)).g; float k = smoothstep(.32, .62, a * .6 + b * .5) * smoothstep(0., .22, u.x) * smoothstep(1., .78, u.x); gl_FragColor = vec4(vec3(.86,.93,1.) * (.55 + .6 * texture2D(tN, mapUv(vW.xz)).b), k * .93);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    const puff = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = puff.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#ffffffaa'); q.addColorStop(1, '#ffffff00'); x.fillStyle = q; x.fillRect(0, 0, 64, 64);
    const mist = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(puff), transparent: true, opacity: .34, depthWrite: false });
    for (const f of F) { g.add(new THREE.Mesh(f.geo, mat)); sounds.push(f.foot); for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(mist); s.position.set(f.foot[0] + (i - 2) * 9, f.foot[1] + 5 + (i % 2) * 9, f.foot[2]); s.scale.setScalar(34 + i * 7); g.add(s); } }
  }
  { // Machu Picchu: roofless houses in rows, gables up
    const shape = new THREE.Shape([[-3.4, 0], [3.4, 0], [3.4, 4], [0, 7], [-3.4, 4]].map(p => new THREE.Vector2(...p))), gable = new THREE.ExtrudeGeometry(shape, { depth: .9, bevelEnabled: false }), wall = new THREE.BoxGeometry(.9, 4, 10).translate(0, 2, 0), house = mergeGeometries([gable.clone().translate(0, 0, 5), gable.clone().translate(0, 0, -5.9), wall.clone().translate(-3, 0, 0).toNonIndexed(), wall.clone().translate(3, 0, 0).toNonIndexed()]), r = random(4), spots = [];
    for (let i = -8; i <= 8; i++) for (let j = -4; j <= 4; j++) { const x = -590 + i * 11.5, z = 2360 + j * 15 + (i % 2) * 2; if (Math.abs(j) < 1 || r() < .18 || Math.hypot(i / 8.5, j / 4.6) > 1) continue; const [a, b] = world.slope(x, z); if (Math.hypot(a, b) < .8) spots.push([x, z, r()]); }
    const m = new THREE.InstancedMesh(house, rockMaterial(maps, { color: '#b9b4a4', strata: .1, fine: 9 }), spots.length), M = new THREE.Matrix4(); spots.forEach(([x, z, t], i) => { M.makeRotationY((t < .5 ? 0 : Math.PI / 2) + (t - .5) * .1).scale(new THREE.Vector3(1, .8 + t * .4, 1)).setPosition(x, H(x, z) - .8, z); m.setMatrixAt(i, M); const y = H(x, z); for (let n = -5.5; n <= 5.6; n += 1.1) for (const e of [-3, 3]) { const v = new THREE.Vector3(e, 0, n).applyMatrix4(M); world.solid(v.x, v.z, .75, y - 3, y + 4); } for (let n = -2; n <= 2; n++) for (const e of [-5.4, 5.4]) { const v = new THREE.Vector3(n, 0, e).applyMatrix4(M); world.solid(v.x, v.z, .75, y - 3, y + 6); } }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); g.add(m);
  }
  { // Icebergs
    const geo = wobble(new THREE.IcosahedronGeometry(1, 1), 1.1, .6); geo.computeVertexNormals(); const r = random(8), list = []; while (list.length < 46) { const big = list.length < 34, x = (big ? -1330 : 130) + (r() - .5) * 560, z = (big ? 4620 : 4430) + (r() - .5) * 480; if (H(x, z) < -3) list.push([x, z, 1.5 + Math.pow(r(), 3) * (big ? 11 : 6), r()]); }
    const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: '#d5eefb', emissive: '#2f7fb0', emissiveIntensity: .25 }), list.length), M = new THREE.Matrix4(); list.forEach(([x, z, s, t], i) => { M.makeRotationY(t * 60).scale(new THREE.Vector3(s * 1.4, s, s)).setPosition(x, s * .12, z); m.setMatrixAt(i, M); world.solid(x, z, s * 1.35, -4, s * 1.1); }); m.computeBoundingSphere(); g.add(m);
  }
  world.falls = sounds; return g;
}

// Hot-air balloon over every stop, with a pier on the water where boats leave
export function stops(world) {
  const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: '#8d6a47' }), sets = [['#e4572e', '#ffd9a0'], ['#17726b', '#f3e6c8'], ['#f0a202', '#7a2e1d'], ['#2f5d9b', '#f6efe0']];
  world.stops.forEach((s, i) => {
    const pts = []; for (let j = 0; j <= 16; j++) { const t = j / 16; pts.push(new THREE.Vector2(j === 16 ? 0 : 11 * Math.sin(Math.PI * (.12 + .88 * t)) * (t < .35 ? .72 + .28 * t / .35 : 1) + (j === 0 ? 0 : .01), -13 + 26 * t)); }
    const e = new THREE.LatheGeometry(pts, 24), c = sets[i % 4].map(q => new THREE.Color(q)), geo = paint(e, () => {}), p = geo.attributes.position, k = geo.attributes.color; for (let v = 0; v < p.count; v += 3) { const a = Math.atan2(p.getZ(v) + p.getZ(v + 1) + p.getZ(v + 2), p.getX(v) + p.getX(v + 1) + p.getX(v + 2)), h = (p.getY(v) + p.getY(v + 1)) / 2, q = c[(Math.floor((a / Math.PI + 1) * 6) + (h > 1 && h < 5 ? 1 : 0)) % 2]; for (let n = 0; n < 3; n++) k.setXYZ(v + n, q.r, q.g, q.b); }
    const b = new THREE.Group(), skin = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: '#5a2a10', emissiveIntensity: .35 })), basket = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2, 2.6), wood); basket.position.y = -18.5; b.add(skin, basket);
    for (const [a, d] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 5.4, 3), wood); rope.position.set(a * 1.6, -15.4, d * 1.6); rope.rotation.set(d * .14, 0, -a * .14); b.add(rope); }
    const x = Math.cos(s.dir), z = -Math.sin(s.dir); b.position.set(s.x + x * 17, Math.max(s.y, world.height(s.x + x * 17, s.z + z * 17)) + 34, s.z + z * 17); b.userData.y = b.position.y; g.add(b); world.solid(b.position.x, b.position.z, 9.5, b.position.y - 9, b.position.y + 12); world.solid(b.position.x, b.position.z, 1.8, b.position.y - 20, b.position.y - 17);
    const tether = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 30, 3), wood); tether.position.y = -34; b.add(tether);
    if (s.gap < 220) { const w = s.water, dx = s.x - w.x, dz = s.z - w.z, l = Math.hypot(dx, dz), o = new THREE.Group(); for (let n = 0; n < 9; n++) { const q = new THREE.Mesh(new THREE.BoxGeometry(3.4, .25, 3.8), wood); q.position.set(0, 1.1, n * 4); const leg = new THREE.Mesh(new THREE.BoxGeometry(.4, 7, .4), wood); leg.position.set(n % 2 ? 1.6 : -1.6, -2, n * 4); o.add(q, leg); world.solid(w.x + dx / l * (9 + n * 4), w.z + dz / l * (9 + n * 4), 1.9, -5, 1.2); } o.position.set(w.x + dx / l * 9, 0, w.z + dz / l * 9); o.rotation.y = Math.atan2(dx, dz); g.add(o); }
  });
  g.update = () => g.children.forEach((b, i) => { if (b.userData.y) b.position.y = b.userData.y + Math.sin(time.value * .5 + i) * 1.2; });
  return g;
}

// Condors turning in rising air
export function birds() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .5, 0, 0, -.5, 2.2, .15, -.1, 0, 0, -.5, 0, 0, .5, -2.2, .15, -.1, 0, 0, -.4, .25, 0, -1.1, -.25, 0, -1.1], 3)); g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#2a2320', side: THREE.DoubleSide }), 24), o = new THREE.Object3D(); m.frustumCulled = false;
  m.update = columns => { let k = 0; columns.forEach((c, i) => { for (let j = 0; j < 4 && k < 24; j++, k++) { const a = time.value * (.28 + j * .03) + j * 1.7 + i, r = 22 + j * 11; o.position.set(c.x + Math.cos(a) * r, c.y + 60 + j * 26 + Math.sin(time.value * .2 + j) * 8, c.z + Math.sin(a) * r); o.rotation.set(0, -a, -.35, 'YXZ'); o.scale.setScalar(1.3); o.updateMatrix(); m.setMatrixAt(k, o.matrix); } }); m.count = k; m.instanceMatrix.needsUpdate = true; };
  return m;
}
