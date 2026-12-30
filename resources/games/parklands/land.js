// Everything that covers the screen: light, haze, sky, ground and water.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { CELL, NX, NZ, X0, Z0, SX, SZ, PLACES, WILD, clamp, mix, smooth, fbm, noise, influence, random } from './world.js';

export const SUN = new THREE.Vector3(-.66, .5, .56).normalize();
export const time = { value: 0 };

// One haze for every material: thin blue air far away, warm towards the sun, a little mist lying low.
const SKY = `
vec3 airColor(vec3 d){ float s = max(dot(d, vec3(${SUN.toArray().map(v => v.toFixed(4))})), 0.);
  vec3 c = mix(vec3(.46,.65,.88), vec3(.10,.28,.66), smoothstep(0., .55, d.y));
  c = mix(c, vec3(.88,.80,.70), exp(-max(d.y,0.)*7.)*.55);
  return c + vec3(1.,.62,.30)*pow(s,6.)*.42 + vec3(1.,.8,.5)*pow(s,60.)*.5; }
vec3 addAir(vec3 c, vec3 ray, float camY){ float d = length(ray); vec3 dir = ray / max(d, .001);
  float k = dir.y * .011, low = exp(-max(camY,0.) * .011) * (abs(k) < 1e-5 ? d : (1. - exp(-clamp(d * k, -30., 30.))) / k);
  float f = 1. - exp(-pow(d * .000135, 1.25) - max(low, 0.) * .00006);
  return mix(c, airColor(normalize(vec3(dir.x, max(dir.y, .02), dir.z))), clamp(f, 0., 1.)); }`;
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vAir;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvAir = mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nvarying vec3 vAir;\n' + SKY + '\n#endif';
C.fog_fragment = '';
C.opaque_fragment += '\n#ifdef USE_FOG\ngl_FragColor.rgb = addAir(gl_FragColor.rgb, transpose(mat3(viewMatrix)) * vAir, cameraPosition.y);\n#endif';

function texture(data, w, h, format, type, o = {}) { const t = new THREE.DataTexture(data, w, h, format, type); t.minFilter = o.mip ? THREE.LinearMipmapLinearFilter : o.near ? THREE.NearestFilter : THREE.LinearFilter; t.magFilter = o.near ? THREE.NearestFilter : THREE.LinearFilter; t.generateMipmaps = !!o.mip; t.wrapS = t.wrapT = o.wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; if (o.srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = o.mip ? 8 : 1; t.needsUpdate = true; return t; }

// Tiling noise: r soft clouds, g fine grain, b and a its slope (for ripples)
function noiseTexture() {
  const n = 256, r = random(5), f = new Float32Array(n * n), g = new Float32Array(n * n);
  const layer = (out, cells, amp) => { const v = Float32Array.from({ length: cells * cells }, () => r() * 2 - 1); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n * cells, w = j / n * cells, a = u | 0, b = w | 0, s = smooth(0, 1, u - a), t = smooth(0, 1, w - b), q = (x, y) => v[(y % cells) * cells + x % cells]; out[j * n + i] += amp * mix(mix(q(a, b), q(a + 1, b), s), mix(q(a, b + 1), q(a + 1, b + 1), s), t); } };
  [[4, .5], [8, .3], [16, .17], [32, .1], [64, .06]].forEach(a => layer(f, ...a)); [[8, .42], [16, .3], [32, .2], [64, .14], [128, .1]].forEach(a => layer(g, ...a));
  const d = new Uint8Array(n * n * 4), b = v => clamp(v * 127 + 128, 0, 255);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, x = f[j * n + (i + 1) % n] - f[j * n + (i + n - 1) % n], y = f[((j + 1) % n) * n + i] - f[((j + n - 1) % n) * n + i]; d.set([b(f[k]), b(g[k]), b(x * 5), b(y * 5)], k * 4); }
  return texture(d, n, n, THREE.RGBAFormat, THREE.UnsignedByteType, { wrap: 1, mip: 1 });
}

// Pictures of the land made once at the start: slopes, sun shadows, hollows, colours
export function survey(world) {
  const h = world.h, N = NX * NZ, normals = new Uint8Array(N * 4), sx = NX / 2, sz = NZ / 2, shade = new Float32Array(sx * sz), soft = new Float32Array(sx * sz);
  const flat = Math.hypot(SUN.x, SUN.z), dx = SUN.x / flat * 2, dz = SUN.z / flat * 2, rise = SUN.y / flat * 2 * CELL;
  for (let j = 0, k = 0; j < sz; j++) for (let i = 0; i < sx; i++, k++) { // walk towards the sun, look for something taller
    const y = h[j * 2 * NX + i * 2]; let block = 0;
    for (let s = 1; s < 70; s = s < 12 ? s + 1 : s * 1.12) { const a = Math.round(i * 2 + dx * s), b = Math.round(j * 2 + dz * s); if (a < 0 || b < 0 || a >= NX || b >= NZ || y + rise * s > 960) break; const o = (h[b * NX + a] - y - rise * s) / (4 + s * 1.1); if (o > block) { block = o; if (o > 1) break; } }
    shade[k] = 1 - smooth(0, 1, block);
  }
  { // height compared with the surroundings
    const w = Float32Array.from(soft, (_, k) => h[(k / sx | 0) * 2 * NX + (k % sx) * 2]), t = new Float32Array(sx * sz), R = 5, blur = (a, o, n, m, p, q) => { for (let j = 0; j < m; j++) { let s = 0; for (let i = -R; i <= R; i++) s += a[j * q + clamp(i, 0, n - 1) * p]; for (let i = 0; i < n; i++) { o[j * q + i * p] = s / (2 * R + 1); s += a[j * q + Math.min(n - 1, i + R + 1) * p] - a[j * q + Math.max(0, i - R) * p]; } } };
    const keep = w.slice(); blur(w, t, sx, sz, 1, sx); blur(t, w, sz, sx, sx, 1); for (let k = 0; k < soft.length; k++) soft[k] = clamp(.86 + (keep[k] - w[k]) * .009, .38, 1);
  }
  for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) {
    const a = (h[i ? k - 1 : k] - h[i < NX - 1 ? k + 1 : k]) / (2 * CELL), b = (h[j ? k - NX : k] - h[j < NZ - 1 ? k + NX : k]) / (2 * CELL), l = Math.sqrt(a * a + b * b + 1), s = (j >> 1) * sx + (i >> 1), e = k * 4;
    normals[e] = a / l * 127 + 128; normals[e + 1] = b / l * 127 + 128; normals[e + 2] = shade[s] * 255; normals[e + 3] = soft[s] * 255;
  }
  const ground = new Uint8Array(sx * sz * 4), cliff = new Uint8Array(sx * sz * 4), water = new Uint8Array(sx * sz * 4), rgb = c => { const v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; };
  const P = PLACES.map(p => ({ p, g: rgb(p.ground), c: rgb(p.cliff), w: rgb(p.water) })), W = { g: rgb(WILD.ground), c: rgb(WILD.cliff), w: rgb(WILD.water) }, red = rgb('#b3714a'), green = rgb('#6f7f45'), khaki = rgb('#878848');
  const bands = ['#a5523f', '#d0ab62', '#93a07a', '#b27a72', '#dccda4', '#8c9a98', '#bb6045', '#cfa263'].map(rgb), ice = [rgb('#eef6fa'), rgb('#5fb0dd')], salt = rgb('#efe9dc');
  for (let j = 0, k = 0; j < sz; j++) for (let i = 0; i < sx; i++, k += 4) {
    const x = X0 + i * 2 * CELL, z = Z0 + j * 2 * CELL, desert = smooth(-300, 900, x) * smooth(3200, 2200, z) * smooth(-4600, -3600, z);
    const south = smooth(2900, 3600, z); let g = W.g.map((v, n) => mix(mix(green[n], khaki[n], south), red[n], desert)), c = W.c.map((v, n) => mix(v, P[7].c[n], desert * .8)), w = W.w, st = mix(.12, .6, desert), sn = mix(430, 900, clamp(smooth(-900, 100, z) * smooth(3000, 2000, z) + desert));
    for (const q of P) { const t = influence(q.p, x, z); if (t) { g = g.map((v, n) => mix(v, q.g[n], t)); c = c.map((v, n) => mix(v, q.c[n], t)); w = w.map((v, n) => mix(v, q.w[n], t)); st = mix(st, q.p.strata, t); sn = mix(sn, q.p.snow, t); } }
    const y = h[j * 2 * NX + i * 2], paint = (o, a, t) => o.map((v, n) => mix(v, a[n], t));
    { const s = smooth(300, 210, Math.hypot(x + 2180, z - 700 + 180) + 70 * noise(x / 90, z / 90)) * smooth(16, 7, y); g = paint(g, salt, s); }
    { const t = influence(P[14].p, x, z) * smooth(190, 260, y); if (t > 0) { const v = ((x - 1630) * .8 + (z - 2450) * .6) / 34 + y / 60 + .8 * fbm(x / 170, z / 170, 2), b = Math.floor(v), f = smooth(.75, 1, v - b), m = bands[(b % 8 + 8) % 8].map((q, n) => mix(q, bands[((b + 1) % 8 + 8) % 8][n], f)); g = paint(g, m, t); c = paint(c, m, t * .8); } }
    if (z > 4860) { const s = smooth(470, 425, Math.abs(x + 1330 + (z - 4950) * .18) - (z - 4950) * .1) * influence(P[17].p, x, z); g = paint(g, ice[0], s); c = paint(c, ice[1], s); st *= 1 - s; }
    ground.set([...g, sn / 1000 * 255], k); cliff.set([...c, st * 255], k); water.set([...w, 255], k);
  }
  const lane = new Uint8Array(N); for (const r of world.roads) for (const [x, , z] of r) for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const i = Math.round((x - X0) / CELL) + a, j = Math.round((z - Z0) / CELL) + b, k = j * NX + i; if (i >= 0 && j >= 0 && i < NX && j < NZ) lane[k] = Math.max(lane[k], 255 * smooth(17, 7, Math.hypot(X0 + i * CELL - x, Z0 + j * CELL - z))); }
  const B = THREE.UnsignedByteType, F = THREE.RGBAFormat;
  world.shade = (x, z) => shade[clamp(Math.round((z - Z0) / 16), 0, sz - 1) * sx + clamp(Math.round((x - X0) / 16), 0, sx - 1)];
  world.colour = (x, z, cliffs) => { const k = 4 * (clamp(Math.round((z - Z0) / 16), 0, sz - 1) * sx + clamp(Math.round((x - X0) / 16), 0, sx - 1)), a = cliffs ? cliff : ground; return [a[k], a[k + 1], a[k + 2]]; };
  world.pictures = { normals, ground, cliff, water, sx, sz };
  return { tH: { value: texture(h, NX, NZ, THREE.RedFormat, THREE.FloatType, { near: 1 }) }, tN: { value: texture(normals, NX, NZ, F, B, { mip: 1 }) }, tG: { value: texture(ground, sx, sz, F, B, { mip: 1, srgb: 1 }) }, tC: { value: texture(cliff, sx, sz, F, B, { mip: 1, srgb: 1 }) }, tW: { value: texture(water, sx, sz, F, B, { mip: 1, srgb: 1 }) }, tR: { value: texture(lane, NX, NZ, THREE.RedFormat, B, {}) }, tNoise: { value: noiseTexture() }, time };
}

export const MAP = `
#define MAPO vec2(${X0}., ${Z0}.)
#define MAPS vec2(${SX}., ${SZ}.)
uniform highp sampler2D tH; uniform sampler2D tN, tG, tC, tW, tR, tNoise; uniform float time;
vec2 mapUv(vec2 p){ return (p - MAPO) / MAPS + vec2(.5/${NX}., .5/${NZ}.); }
float landAt(vec2 p){ vec2 q = clamp((p - MAPO) / ${CELL}., vec2(0.), vec2(${NX - 1}.001, ${NZ - 1}.001) - 1.); ivec2 i = ivec2(q); vec2 f = q - vec2(i);
  float b = texelFetch(tH, i + ivec2(1,0), 0).r, c = texelFetch(tH, i + ivec2(0,1), 0).r; bool near = f.x + f.y <= 1.; float a = texelFetch(tH, near ? i : i + ivec2(1), 0).r; if (!near) f = 1. - f.yx;
  return a + (b - a) * f.x + (c - a) * f.y; } // the same two triangles as the ground
// rock layers: x how light, y how much the layer sticks out
vec2 layers(vec3 p){ float w = texture2D(tNoise, p.xz * .0011).r * 26.; float y = p.y + w; float a = texture2D(tNoise, vec2(p.x * .00013 + .3, y * .0068)).r, b = texture2D(tNoise, vec2(p.z * .0002 + .7, y * .031)).g; return vec2(a * 2.7 + b * .5 - 1.6, b - .5); }
float grain(vec3 p, vec3 n, float s){ vec3 a = abs(n); a /= a.x + a.y + a.z; return dot(vec3(texture2D(tNoise, p.zy * s).g, texture2D(tNoise, p.xz * s).g, texture2D(tNoise, p.xy * s).g), a) - .5; }
// The same two, exact enough up close for bumps: graphics cards blend textures in 256 coarse steps, and positions far from the middle of the map are rounded. Both showed as dots.
vec4 blend(vec2 uv){ vec2 q = uv * 256. - .5, i = floor(q), f = q - i; ivec2 a = ivec2(i) & 255, b = (a + 1) & 255; return mix(mix(texelFetch(tNoise, a, 0), texelFetch(tNoise, ivec2(b.x, a.y), 0), f.x), mix(texelFetch(tNoise, ivec2(a.x, b.y), 0), texelFetch(tNoise, b, 0), f.x), f.y); }
vec2 layersNear(vec3 p){ float y = p.y + blend(p.xz * .0011).r * 26.; float a = texture2D(tNoise, vec2(p.x * .00013 + .3, y * .0068)).r, b = blend(vec2(p.z * .0002 + .7, y * .031)).g; return vec2(a * 2.7 + b * .5 - 1.6, b - .5); }
vec3 grains(vec3 rel, float s){ vec3 c = fract(cameraPosition * s), p = rel * s; return vec3(texture2D(tNoise, c.zy + p.zy).g, texture2D(tNoise, c.xz + p.xz).g, texture2D(tNoise, c.xy + p.xy).g); }
`;
// Baked shadow for a built-in material: multiplies only the sun.
const sunOnly = '#include <lights_fragment_begin>', withShade = C.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= bakedSun;');

export function ground(world, maps) {
  const mat = new THREE.MeshLambertMaterial();
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, maps);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW, vR;\n' + MAP).replace('#include <begin_vertex>', `
      vec2 wp = (instanceMatrix * vec4(position.x, 0., position.z, 1.)).xz; ivec2 cell = ivec2(clamp((wp - MAPO) / ${CELL}. + .5, vec2(0.), vec2(${NX - 1}., ${NZ - 1}.)));
      vec3 transformed = vec3(position.x, texelFetch(tH, cell, 0).r - position.y * 40., position.z); vW = vec3(wp.x, transformed.y, wp.y); vR = vW - cameraPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW, vR;\n' + MAP)
      .replace('#include <map_fragment>', `
      vec2 uvM = mapUv(vW.xz); vec4 nm = texture2D(tN, uvM); vec3 wn; wn.xz = nm.xy * 2. - 1.004; wn.y = sqrt(max(.0005, 1. - dot(wn.xz, wn.xz)));
      vec4 g = texture2D(tG, uvM), c = texture2D(tC, uvM); float dist = length(vR), closeBy = smoothstep(420., 30., dist), mid = smoothstep(2600., 300., dist);
      float n1 = texture2D(tNoise, vW.xz * .0043).r - .5, n2 = texture2D(tNoise, vW.xz * .021).r - .5, n3, n4; vec3 side = abs(wn), g3 = grains(vR, .045), g4 = grains(vR, .31); side /= side.x + side.y + side.z; n3 = dot(g3, side) - .5; n4 = dot(g4, side) - .5;
      vec2 lay = dist < 500. ? layersNear(vW) : layers(vW); float steep = 1. - wn.y, rock = smoothstep(.13, .34, steep + n2 * .16 + n3 * .10 * mid);
      vec3 flatC = g.rgb * (1. + n1 * .55 + n2 * .5 + n3 * .45 * mid + n4 * .3 * closeBy); flatC = mix(flatC, flatC * vec3(1.25,1.08,.72), smoothstep(-.05,.25,n1 + n2 * .5) * .5);
      vec3 rockC = c.rgb * (1. + n3 * .45 * mid + n4 * .3 * closeBy + n1 * .5); rockC *= 1. + lay.x * c.a * .95; rockC = mix(rockC, rockC * vec3(1.1,1.12,1.1) + vec3(.13,.10,.07), smoothstep(.05,.45,lay.x) * c.a);
      float streak = texture2D(tNoise, vec2((vW.x + vW.z) * .017, vW.y * .0016)).r - .5; rockC *= 1. + streak * .55 * rock; // water stains down the walls
      vec3 col = mix(flatC, rockC, rock);
      col = mix(col, vec3(.56,.47,.33) * (1. + n4 * .5 * closeBy + n3 * .3), smoothstep(4.2, 1.6, vW.y + n2 * 3.) * (1. - rock) * .85); // sand by the water
      col = mix(col, vec3(.30,.24,.18) * (1. + n4 * closeBy), texture2D(tR, uvM).r * .6 * (1. - rock * .4));
      float sn = g.a * 1000., snow = smoothstep(-40., 60., vW.y - sn + n1 * 190. + n2 * 60.) * smoothstep(.50, .30, steep + n3 * .2 - clamp((vW.y - sn) / 1500., 0., .2)); col = mix(col, vec3(.90,.94,1.) * (1. + n3 * .12), snow);
      if (vW.y < .4) col *= mix(1., .55, smoothstep(.4, -.6, vW.y));
      diffuseColor.rgb = max(col, 0.); float bakedSun = nm.b, hollow = nm.a;
      vec3 k3 = side * mid * mix(.4, .9, rock), k4 = side * closeBy * mix(.05, .11, rock); float kl = c.a * rock * mid * 4.; // only the texture makes bumps: these blends change in tiny steps, and each step would show as a dot
      float ex = dot(dFdx(g3), k3) + dot(dFdx(g4), k4) + dFdx(lay.y) * kl, ey = dot(dFdy(g3), k3) + dot(dFdy(g4), k4) + dFdy(lay.y) * kl;
      vec3 px = dFdx(vR), py = dFdy(vR), r1 = cross(py, wn), r2 = cross(wn, px); float det = dot(px, r1); vec3 slopeN = sign(det) * (ex * r1 + ey * r2);
      wn = normalize(abs(det) * wn - slopeN * mix(1., .35, snow));`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(mat3(viewMatrix) * wn); vec3 nonPerturbedNormal = normal;')
      .replace(sunOnly, withShade).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= hollow;');
  };
  const T = 512, cols = SX / T, rows = SZ / T, tiles = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) tiles.push([X0 + i * T, Z0 + j * T]);
  const levels = [64, 32, 16, 8].map(n => { // squares of land in four finenesses, each with a skirt that hides the joins
    const p = [], ix = [], w = n + 3, step = T / n; for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) p.push(clamp(i, 0, n) * step, i < 0 || j < 0 || i > n || j > n ? 1 : 0, clamp(j, 0, n) * step);
    for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, q) => q % 3 === 1 ? 1 : 0), 3)); geo.setIndex(ix);
    const m = new THREE.InstancedMesh(geo, mat, tiles.length); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
  });
  const group = new THREE.Group(); group.add(...levels); const M = new THREE.Matrix4(), dir = new THREE.Vector3();
  group.update = (camera, detail) => {
    camera.getWorldDirection(dir); const p = camera.position, l = Math.hypot(dir.x, dir.z), half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.max(1, camera.aspect)) + .25, wide = l < .75; levels.forEach(m => m.count = 0);
    for (const [x, z] of tiles) {
      const cx = x + 256 - p.x, cz = z + 256 - p.z, d = Math.hypot(cx, cz);
      if (d > 640 && !wide) { const a = Math.acos(clamp((cx * dir.x + cz * dir.z) / (d * l), -1, 1)); if (a > half + Math.asin(Math.min(1, 370 / d))) continue; }
      const m = levels[d < 1300 * detail ? 0 : d < 3400 * detail ? 1 : d < 6500 ? 2 : 3]; m.setMatrixAt(m.count++, M.makeTranslation(x, 0, z));
    }
    levels.forEach(m => m.instanceMatrix.needsUpdate = true);
  };
  return group;
}

// Loose rock (arches, hoodoos, boulders) painted with the same layers as the cliffs
export function rockMaterial(maps, o = {}) {
  const mat = new THREE.MeshLambertMaterial({ color: o.color || '#c4623a', flatShading: !!o.flat });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, maps);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;').replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 mm = modelMatrix;
      #ifdef USE_INSTANCING
      mm = modelMatrix * instanceMatrix;
      #endif
      vW = (mm * vec4(position, 1.)).xyz; vWN = normalize(mat3(mm) * normal);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vWN;\n' + MAP)
      .replace('#include <map_fragment>', `vec2 lay = layers(vW * vec3(1., ${o.fine || 2}., 1.)); float gr = grain(vW, normalize(vWN), .05), gf = grain(vW, normalize(vWN), .33); diffuseColor.rgb *= (1. + lay.x * ${(o.strata ?? .8).toFixed(2)}) * (1. + gr * .8 + gf * .6); float bakedSun = ${o.lit ? '1.' : 'texture2D(tN, mapUv(vW.xz)).b'};`)
      .replace(sunOnly, withShade);
  };
  return mat;
}

export function sky(maps) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { tNoise: maps.tNoise, time },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000., 1.); gl_Position = p; }',
    fragmentShader: `varying vec3 vD; uniform sampler2D tNoise; uniform float time; ${SKY}
    float cloud(vec2 p){ return texture2D(tNoise, p * .021).r * .62 + texture2D(tNoise, p * .067 + .3).r * .27 + texture2D(tNoise, p * .23).r * .13; }
    void main(){ vec3 d = normalize(vD); vec3 c = airColor(d); float s = max(dot(d, vec3(${SUN.toArray().map(v => v.toFixed(4))})), 0.);
      if (d.y > .015) { vec2 p = d.xz / (d.y + .13) * 3.2 + vec2(time * .006, time * .002); float a = cloud(p), b = cloud(p + vec2(-.62,.52) * .55); float k = smoothstep(.57, .72, a) * smoothstep(.015, .16, d.y);
        vec3 lit = mix(vec3(.62,.66,.76), vec3(1.25,1.12,.98), clamp(.62 + (a - b) * 3.4, 0., 1.)) + vec3(1.,.7,.4) * pow(s, 8.) * .5; c = mix(c, lit, k * .86);
        float w = smoothstep(.50, .80, texture2D(tNoise, p * vec2(.012, .05) + .5).r) * .35 * smoothstep(.05,.3,d.y); c = mix(c, vec3(1.05,1.,.97), w * (1. - k)); }
      c += vec3(6.,5.,3.6) * smoothstep(.99925, .9996, s); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}

export function water(maps, size) {
  const w = new Reflector(new THREE.PlaneGeometry(44000, 44000), { textureWidth: 512, textureHeight: 512, clipBias: .02, multisample: 0, shader: {
    name: 'Water', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, mirror: { value: 1 } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main(){ vUv = textureMatrix * vec4(position,1.); vec4 p = modelMatrix * vec4(position,1.); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float mirror; varying vec4 vUv; varying vec3 vW; ${MAP} ${SKY}
    vec2 rip(vec2 p){ return texture2D(tNoise, p).ba - .502; }
    void main(){ vec3 ray = vW - cameraPosition; float d = length(ray); vec3 v = ray / d; vec2 q = clamp(mapUv(vW.xz), 0., 1.); bool inside = q == mapUv(vW.xz);
      float depth = inside ? -landAt(vW.xz) : 30.; float wide = clamp(fwidth(depth), .02, 6.); if (depth < -.6 - wide) discard;
      float calm = 1. / (1. + d * .004), sea = smoothstep(-3300., -4000., vW.x) + (inside ? 0. : 1.);
      vec2 r = rip(vW.xz * .012 + time * vec2(.004,.007)) * .55 + rip(vW.xz * .043 - time * vec2(.011,.006)) * .4 + rip(vW.xz * .17 + time * vec2(.02,-.03)) * .3 * calm;
      vec3 n = normalize(vec3(r.x * (.34 + sea * .4), 1., r.y * (.34 + sea * .4)));
      vec2 uv = vUv.xy / vUv.w + r * vec2(.10, .16) * (.35 + .65 * calm); vec3 rd = reflect(v, normalize(vec3(n.x * .5, 1., n.z * .5))); vec3 refl = mix(airColor(normalize(vec3(rd.x, abs(rd.y) + .02, rd.z))), texture2D(tDiffuse, clamp(uv, .002, .998)).rgb, mirror);
      float f = .035 + .965 * pow(1. - max(dot(-v, n), 0.), 5.); f = min(f, .82);
      float sun = texture2D(tN, q).b; vec3 body = texture2D(tW, q).rgb; float deep = 1. - exp(-max(depth, 0.) * .38);
      vec3 c = mix(body * 1.5 + vec3(.05,.07,.05), body * .62, deep) * (.42 + .62 * sun); c = mix(c, refl, f);
      vec3 hv = normalize(vec3(${SUN.toArray().map(v => v.toFixed(4))}) - v); c += vec3(1.6,1.25,.8) * pow(max(dot(n, hv), 0.), 260.) * sun * 1.6;
      float lap = texture2D(tNoise, vW.xz * .06 + time * .012).g, edge = smoothstep(1.1, .1, depth + sin(time * .9 + lap * 9.) * .22) * smoothstep(.42, .62, lap); c = mix(c, vec3(.9,.95,.95) * (.5 + .5 * sun), edge * .7 * smoothstep(900., 200., d));
      gl_FragColor = vec4(addAir(c, ray, cameraPosition.y), mix(smoothstep(-.5, 1.3, depth), smoothstep(-wide, wide, depth), smoothstep(300., 1500., d)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` } });
  Object.assign(w.material.uniforms, maps); w.material.transparent = true;
  // From high up, depth is too coarse to tell water from the bank, so the edge flickered. The water wins by a hair and the shader above draws the shoreline instead.
  Object.assign(w.material, { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -40 });
  w.material.extensions = {};
  w.rotation.x = -Math.PI / 2; const draw = w.onBeforeRender; let last = -1;
  w.frame = 0; w.onBeforeRender = (r, s, c) => { if (w.material.uniforms.mirror.value && w.frame !== last) { last = w.frame; draw(r, s, c); } };
  w.size = (a, b) => w.getRenderTarget().setSize(a, b);
  return w;
}
