// Draws the animals. The graphics card bends legs, neck, jaw, tail and wings, so a whole herd is one drawing call.
import * as THREE from 'three';
import { mix, smooth, random } from './world.js';
import { SPECIES } from './species.js';
import { build } from './bodies.js';
import { time } from './land.js';
const V = THREE.Vector3;

// iA: step, how much it moves, jaw, neck down. iB: look, tail turn, seed, size. uKind: grazing angle, swimming, wings. uGait: how far hip, knee and ankle turn
const MOVE = `
attribute vec3 aLeg, aKnee, aFoot, aTex; attribute vec4 aW, iA, iB; uniform vec2 uNeck, uJaw, uTail; uniform vec3 uKind, uGait; uniform float uLong, time;
void turnX(inout vec3 p, inout vec3 n, vec2 at, float a){ float c = cos(a), s = sin(a); p.yz -= at; p.yz = vec2(c * p.y - s * p.z, s * p.y + c * p.z) + at; n.yz = vec2(c * n.y - s * n.z, s * n.y + c * n.z); }
void turnY(inout vec3 p, inout vec3 n, float z, float a){ float c = cos(a), s = sin(a); p.z -= z; p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); p.z += z; n.xz = vec2(c * n.x + s * n.z, c * n.z - s * n.x); }
void animate(inout vec3 p, inout vec3 n){ float ph = iA.x, amp = iA.y, rest = 1. - min(1., amp), seed = iB.z * 6.283, slow = time / sqrt(.6 + uLong * .12);
  if (aLeg.x > 0.) { float q = ph + aLeg.x, swing = sin(q), lift = max(0., -cos(q)); // swing > 0: the foot is in front. It lifts while the leg comes forward
    float hip = swing * amp * uGait.x + lift * amp * uGait.x * .35, bend = (lift * lift * 1.15 + .12 * max(0., cos(q))) * amp * uGait.y, flat_ = mix((hip - bend) * uGait.z, -.55 * lift, lift * .8);
    turnX(p, n, aFoot.xy, flat_ * aFoot.z * amp); turnX(p, n, aKnee.xy, bend * aKnee.z); turnX(p, n, aLeg.yz, -hip); }
  else { float body = (1. - aW.x) * (1. - aW.y) * (1. - aW.w); float breath = sin(slow * 1.7 + seed); p.x *= 1. + breath * .016 * body; p.y += breath * .0016 * uLong * body * (1. - uKind.y) * step(0., p.y); }
  if (aW.z > 0.) turnX(p, n, uJaw, iA.z * .62 * aW.z);
  if (aW.x > 0.) { float w = aW.x; turnX(p, n, uNeck, (iA.w * uKind.x + sin(ph * 2. - .6) * .03 * amp + sin(slow * .7 + seed) * .035 * rest) * w); turnY(p, n, uNeck.y, (iB.x + sin(slow * .43 + seed * 2.) * .09 * rest - sin(ph) * .035 * amp) * w); }
  if (uKind.y > 0.) { float w = mix(.1, 1., aW.y); p.x += sin(ph + p.z / uLong * 4.5) * amp * uLong * .085 * uKind.y * w * (1. - aW.x * .6); }
  else if (aW.y > 0.) { float w = aW.y; turnX(p, n, uTail, (sin(ph * 2. - w * 2.) * .035 * amp + sin(slow * .5 + seed - w) * .03) * w); turnY(p, n, uTail.y, (sin(ph - w * 2.1) * .2 * amp + sin(slow * .8 + seed - w * 2.6) * .15 * (.35 + rest) + iB.y) * w); }
  if (aW.w > 0.) { float side = sign(p.x), a = uKind.z > 0. ? sin(ph - aW.w * 1.1) * amp * .62 + .1 : sin(ph * .7 + p.z * .2) * (.2 + .35 * amp), c = cos(a), s = sin(a), x = abs(p.x); float y = p.y; p.x = side * c * x; p.y = y * c + s * x; n.xy = vec2(n.x * c - side * s * n.y, n.y * c + side * s * n.x); } }`;

// One small picture that repeats: R how high each scale stands, G a shade for each scale, B wrinkles, A feathers
function scales() {
  const N = 256, K = 14, r = random(8), P = Array.from({ length: K * K }, () => [r(), r(), r()]), d = new Uint8Array(N * N * 4), wave = (x, y, a, b, s) => Math.sin((x * a + y * b) / N * 6.2832 + s);
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) { const u = x / N * K, v = y / N * K, a = u | 0, b = v | 0; let m = 9, m2 = 9, id = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = P[((b + j + K) % K) * K + (a + i + K) % K], X = a + i + .15 + q[0] * .7 - u, Y = b + j + .15 + q[1] * .7 - v, e = Math.hypot(X, Y); if (e < m) { m2 = m; m = e; id = q[2]; } else if (e < m2) m2 = e; }
    d[k] = 255 * smooth(0, .5, m2 - m); d[k + 1] = 255 * id; const w = Math.abs(wave(x, y, 2, 7, 2 * wave(x, y, 3, 1, 0) + wave(x, y, 1, -4, 2))) * .6 + Math.abs(wave(x, y, -3, 9, 2.4 * wave(x, y, 2, 2, 1))) * .4; d[k + 2] = 255 * Math.pow(w, .6); const f = (y / N * 9 + .28 * wave(x, y, 11, 0, 0) + .15 * wave(x, y, 23, 1, 1)) % 1; d[k + 3] = 255 * Math.pow((f + 1) % 1, .7) * (.75 + .25 * Math.abs(wave(x, y, 41, 3, 0))); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function hide(shape, sp, maps, tScale) {
  const sea = sp.kind === 'sea', m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: sea ? .38 : .78, side: THREE.DoubleSide }), depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  const own = { uNeck: { value: new THREE.Vector2(...shape.neck) }, uJaw: { value: new THREE.Vector2(...shape.jaw) }, uTail: { value: new THREE.Vector2(...shape.tail) }, uKind: { value: new V(shape.graze, shape.swim, shape.wing) }, uGait: { value: new V(...shape.gait) }, uLong: { value: sp.L }, time };
  depth.onBeforeCompile = s => { Object.assign(s.uniforms, own); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + MOVE).replace('#include <begin_vertex>', 'vec3 transformed = position, nn = vec3(0., 1., 0.); animate(transformed, nn);'); };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, own, { tNoise: maps.tNoise, tScale: { value: tScale }, uGrain: { value: .17 * Math.sqrt(sp.L) }, uRough: { value: smooth(-3, 6, sp.L) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + MOVE + '\nvarying vec3 vObj, vFlat, vTex; varying float vSeed;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal, moved = position; vObj = position; vFlat = normal; vTex = aTex; vSeed = iB.z; animate(moved, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = moved;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vObj, vFlat, vTex; varying float vSeed; uniform sampler2D tNoise, tScale; uniform float uGrain, uRough, time; vec4 skin3(vec3 p, vec3 w){ return texture2D(tScale, p.zy) * w.x + texture2D(tScale, p.xz) * w.y + texture2D(tScale, p.xy) * w.z; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 wT = pow(abs(normalize(vFlat)), vec3(3.)); wT /= wT.x + wT.y + wT.z; vec4 sA = skin3(vObj / uGrain, wT), sB = skin3(vObj / uGrain * .23 + .37, wT), sF = texture2D(tScale, vObj.yz / uGrain * .9) * wT.x + texture2D(tScale, vObj.xz / uGrain * .9) * wT.y + texture2D(tScale, vObj.xy / uGrain * .9) * wT.z; float px = max(length(dFdx(vObj)), length(dFdy(vObj))) / uGrain, fa = 1. - smoothstep(.012, .04, px), fb = 1. - smoothstep(.05, .16, px), fc = (1. - smoothstep(.1, .5, px)) * uRough; sA.r = mix(.62, sA.r, fa); sA.g = mix(.5, sA.g, fa); sF.a = mix(.5, sF.a, fa); sB.b = mix(.6, sB.b, fb); float big = texture2D(tNoise, vObj.zy * .11 + vObj.x * .05).r - .5;
      float eyeBall = step(.9, vTex.z), wet = vTex.z, shell = vTex.x, feather = vTex.y; vec4 sC = skin3(vObj / uGrain * .071 + .11, wT); float relief = shell * ((sA.r - .5) * .34 + (sB.b - .5) * 1.7 + (sC.b - .5) * 4.5 * fc) + feather * ((sF.a - .5) * .5 + (sC.b - .5) * 1.6);
      diffuseColor.rgb *= 1.18 + big * .5; diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .55, .15))), diffuseColor.rgb, .86); diffuseColor.rgb *= 1. + shell * ((sA.r - .62) * .3 + (sA.g - .5) * .24 + (sB.b - .6) * .42 + (sC.b - .62) * .5 + (sC.g - .5) * .12) + feather * ((sF.a - .55) * .3 + (sC.b - .6) * .3);
      if (eyeBall > .5 && fract(time * .21 + vSeed * 7.) < .022) diffuseColor.rgb = vec3(.06, .05, .035);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .07, eyeBall); if (wet > .05 && eyeBall < .5) roughnessFactor *= .6; roughnessFactor = clamp(roughnessFactor - shell * (sA.r - .5) * .22 + feather * .15, .05, 1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 vp = -vViewPosition, sx = dFdx(vp), sy = dFdy(vp); float H = relief * uGrain * .034; vec2 dH = vec2(dFdx(H), dFdy(H)); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1); vec3 g = sign(det) * (dH.x * R1 + dH.y * R2); normal = normalize(abs(det) * normal - g * faceDirection); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rim = pow(1. - abs(dot(normal, normalize(vViewPosition))), 4.); totalEmissiveRadiance += diffuseColor.rgb * .13 + vec3(.42, .52, .66) * rim * ${sea ? '.16' : '.09'};`);
  };
  return [m, depth];
}

// All of them in the scene. update() gets the animals near you; zoom is how far the binoculars bring them closer.
export function beasts(scene, maps) {
  const tScale = scales(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), at = new V(), size = new V(), up = new V(), Y = new V(0, 1, 0), turn = new THREE.Quaternion();
  const make = sp => { const shapes = [build(sp, true), build(sp, false)], [mat, depth] = hide(shapes[0], sp, maps, tScale); return { sp, shape: shapes[0], meshes: shapes.map(({ g }, far) => { const m = new THREE.InstancedMesh(g, mat, sp.n); for (const n of ['iA', 'iB']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(sp.n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); } m.customDepthMaterial = depth; m.count = 0; m.visible = false; m.frustumCulled = false; m.layers.set(1); m.castShadow = !far && sp.L > .9; m.receiveShadow = sp.kind !== 'sea'; scene.add(m); return m; }) }; };
  const made = new Map(), setOf = sp => { let s = made.get(sp); if (!s) made.set(sp, s = make(sp)); return s; }; // built when first needed
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#000000cc'); gr.addColorStop(.55, '#00000077'); gr.addColorStop(1, '#00000000'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: .42, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 160); shade.frustumCulled = false; shade.layers.set(1); scene.add(shade);
  const all = { made, setOf, moving: false, update(list, world, zoom = 1, prepare) {
    for (const s of made.values()) for (const m of s.meshes) m.count = 0; let n = 0; all.moving = false; const range = sp => (60 + sp.L * 90) * zoom; // beyond this an animal is too small to see
    { let next = null, most = 0; for (const b of list) if (!made.has(b.sp) && b.near < range(b.sp)) { if (prepare) setOf(b.sp); else if (b.sp.L / b.near > most) { most = b.sp.L / b.near; next = b.sp; } } if (next) setOf(next); } // build one new kind a frame, the one that looks biggest first
    for (const b of list) {
      const sp = b.sp; if (!made.has(sp) || b.near > range(sp)) continue;
      const s = setOf(sp), m = s.meshes[b.near < (45 + sp.L * 9) * zoom ? 0 : 1], i = m.count++, air = sp.kind === 'air', land = sp.kind === 'land', step = Math.sin(b.phase), sway = land ? step * Math.min(1, b.amp) : 0; if (land && m === s.meshes[0] && b.near < (zoom > 2 ? 700 : 130) && m.castShadow) all.moving = true;
      e.set(-b.pitch - (land ? (b.rear || 0) * .14 + Math.sin(b.phase * 2) * b.amp * .012 : 0), b.yaw + sway * .025, air ? b.bank * .7 : sp.kind === 'sea' ? b.bank * .25 + b.roll : sway * .035 + (b.roll || 0)); q.setFromEuler(e); size.setScalar(b.size); at.set(b.x, b.y + (land ? (Math.abs(Math.cos(b.phase)) - .5) * b.amp * sp.hip * .05 - .02 * sp.hip * b.amp - (b.down || 0) * sp.hip * b.size * .6 : 0), b.z); m.setMatrixAt(i, M.compose(at, q, size));
      const g = m.geometry.attributes; g.iA.setXYZW(i, b.phase, b.amp, b.jaw, b.neck - (b.rear || 0) * .5); g.iB.setXYZW(i, b.look, -b.bank * (land ? .38 : 0), b.seed, 0);
      if (land && b.near < 320 && n < 160) { const w = sp.R * 3.2 * b.size, l = sp.L * .55 * b.size, [sx, sz] = world.slope(b.x, b.z, 4); q.setFromUnitVectors(Y, up.set(-sx, 1, -sz).normalize()).multiply(turn.setFromAxisAngle(Y, b.yaw)); shade.setMatrixAt(n++, M.compose(at.set(b.x, world.height(b.x, b.z) + .07, b.z), q, size.set(w, 1, l))); }
    }
    for (const s of made.values()) for (const m of s.meshes) { m.visible = m.count > 0; if (m.visible) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iA.needsUpdate = m.geometry.attributes.iB.needsUpdate = true; } } shade.count = n; shade.visible = n > 0; shade.instanceMatrix.needsUpdate = true;
  } };
  return all;
}
export { SPECIES };
