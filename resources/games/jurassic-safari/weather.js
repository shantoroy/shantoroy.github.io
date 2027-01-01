// What you see of the weather: falling rain, grey or hot light, and the mud the animals roll in
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { time } from './land.js';
export const CLEAR = .95; // the normal brightness of the picture

// The brightness also tells every material how wet or hot it is: darker means rain (greyer, colder), brighter means heat (warmer)
THREE.ShaderChunk.tonemapping_fragment = `#if defined( TONE_MAPPING )
  gl_FragColor.rgb = toneMapping( gl_FragColor.rgb ); { float wet = clamp((${CLEAR} - toneMappingExposure) / .15, 0., 1.), hot = clamp((toneMappingExposure - ${CLEAR}) / .12, 0., 1.); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(dot(gl_FragColor.rgb, vec3(.3, .55, .15))) * vec3(.88, .97, 1.05), wet * .62) * mix(vec3(1.), vec3(1.05, 1., .88), hot); }
#endif`;

export function rainfall() {
  const n = 2600, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const q = [Math.random(), Math.random(), Math.random()]; p.set([...q, ...q], i * 6); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('end', new THREE.BufferAttribute(e, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { time, k: { value: 0 } },
    vertexShader: `attribute float end; uniform float time, k; varying float vA; const vec3 B = vec3(44., 26., 44.); void main(){ vec3 q = position * B; q.y -= time * 21.; q.x += time * 3.; vec3 c = cameraPosition - B * .5; q = c + mod(q - c, B); q += end * vec3(-.1, .7, 0.); float d = distance(q, cameraPosition); vA = k * smoothstep(1., 4., d) * smoothstep(24., 12., d) * step(position.x * .999, k); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: 'varying float vA; void main(){ if (vA < .01) discard; gl_FragColor = vec4(.78, .85, .9, vA * .6); }' }));
  m.frustumCulled = false; m.layers.set(1); m.visible = false; m.show = k => { m.visible = k > .02; m.material.uniforms.k.value = k; }; return m;
}

// Mud: a wet patch that lies on the ground, darker in the middle
export function wallows(world) {
  const rings = [0, .45, .8, 1], n = 22, parts = world.mud.map(([X, Z, R], k) => { const p = [], c = [], ix = []; rings.forEach((t, i) => { for (let j = 0; j < n; j++) { const a = j / n * 6.283, r = R * t * (1 + .16 * Math.sin(a * 3 + k) + .08 * Math.sin(a * 5 + k * 2)), x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; p.push(x, world.height(x, z) + .05, z); c.push(1, 1, 1, [.96, .94, .7, 0][i]); } }); for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; ix.push(a, b, a + n, b, b + n, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix); g.computeVertexNormals(); return g; });
  const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ color: '#3a2a1c', roughness: .72, metalness: 0, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.receiveShadow = true; m.layers.set(1); return m;
}

// A big animal leaving or hitting the water: a crown of spray, and a ring of foam that spreads and fades
export function splashes() {
  const n = 2000, p = new Float32Array(n * 3).fill(-99), v = new Float32Array(n * 3), g = new THREE.BufferGeometry(), all = new THREE.Group(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); let next = 0, turn = 0;
  const k = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = k.getContext('2d'), soft = (stops) => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [a, c] of stops) q.addColorStop(a, c); x.clearRect(0, 0, 64, 64); x.fillStyle = q; x.fillRect(0, 0, 64, 64); const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }); c.getContext('2d').drawImage(k, 0, 0); return new THREE.CanvasTexture(c); };
  const drops = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.3, map: soft([[0, '#fff'], [.5, '#fff9'], [1, '#fff0']]), transparent: true, opacity: .62, depthWrite: false, color: '#eef7fa', fog: false })); drops.frustumCulled = false; drops.layers.set(1); all.add(drops);
  const ring = soft([[0, '#fff8'], [.55, '#fff5'], [.82, '#fffc'], [1, '#fff0']]), rings = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ring, transparent: true, depthWrite: false, color: '#e8f3f6', fog: false })); m.visible = false; m.layers.set(1); m.age = 9; all.add(m); return m; });
  const drop = (X, Y, Z, a, out, up) => { const j = next++ % n; p.set([X, Y, Z], j * 3); v.set([Math.cos(a) * out, up, Math.sin(a) * out], j * 3); };
  all.burst = (b, down) => { const L = b.sp.L * b.size, e = b.pitch > 0 ? .3 : .25, X = b.x + Math.sin(b.yaw) * L * e, Z = b.z + Math.cos(b.yaw) * L * e, R = b.sp.R * 1.2 + .4, many = Math.min(420, 70 + L * (down ? 22 : 11)) | 0, hard = Math.sqrt(L) * (down ? 3 : 2);
    for (let i = 0; i < many; i++) { const a = Math.random() * 6.283, along = (Math.random() - .5) * L * (down ? .6 : .15); drop(X + Math.cos(a) * R + Math.sin(b.yaw) * along, .2, Z + Math.sin(a) * R + Math.cos(b.yaw) * along, a, Math.random() * hard * .55, hard * (.35 + Math.random() * .75)); }
    const m = rings[turn++ % rings.length]; m.position.set(X, .22, Z); m.age = 0; m.wide = L * (down ? .75 : .42) + 1; m.visible = true; };
  all.update = (dt, list) => { for (const b of list) if (b.state === 'leap' && b.out && b.y > 0) for (let i = 0; i < 3; i++) { const q = (Math.random() - .6) * b.sp.L * .7; drop(b.x + Math.sin(b.yaw) * q, b.y + Math.sin(b.pitch) * q - b.sp.R * .5, b.z + Math.cos(b.yaw) * q, Math.random() * 6.283, .5, b.vy * .5); } // water runs off it
    for (let j = 0; j < n; j++) if (p[j * 3 + 1] > -50) { v[j * 3 + 1] -= 9.8 * dt; for (let i = 0; i < 3; i++) p[j * 3 + i] += v[j * 3 + i] * dt; if (p[j * 3 + 1] < -.2) p[j * 3 + 1] = -99; } g.attributes.position.needsUpdate = true;
    for (const m of rings) if (m.visible) { m.age += dt; const t = m.age / 5; m.visible = t < 1; const r = m.wide * (.45 + Math.sqrt(t) * 1.1); m.scale.set(r, 1, r); m.material.opacity = .75 * (1 - t) * (1 - t); } };
  return all;
}

// Puffs of dust or drops of mud, thrown up by an animal
export function puffs() {
  const n = 220, p = new Float32Array(n * 3).fill(-99), c = new Float32Array(n * 3), v = new Float32Array(n * 3), life = new Float32Array(n), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); let next = 0;
  const k = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), x = k.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.6, map: new THREE.CanvasTexture(k), vertexColors: true, transparent: true, opacity: .3, depthWrite: false, fog: false })); m.frustumCulled = false; m.layers.set(1);
  m.add = (b, mud) => { const R = b.sp.R * b.size * 1.6 + .3, r = () => Math.random() * 2 - 1; for (let i = 0; i < 7; i++) { const j = next++ % n; p.set([b.x + r() * R, b.y + .2 + Math.random() * .4, b.z + r() * R], j * 3); v.set([r() * 1.3, (mud ? 1.6 : .9) + Math.random(), r() * 1.3], j * 3); c.set(mud ? [.16, .1, .06] : [.72, .58, .42], j * 3); life[j] = 1; } };
  m.update = dt => { for (let j = 0; j < n; j++) if (life[j] > 0) { life[j] -= dt * .6; v[j * 3 + 1] -= dt * 1.1; for (let i = 0; i < 3; i++) p[j * 3 + i] += v[j * 3 + i] * dt; if (life[j] <= 0) p[j * 3 + 1] = -99; } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; };
  return m;
}
