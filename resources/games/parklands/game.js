import * as THREE from 'three';
import { World, unpack, PLACES, X0, Z0, SX, SZ, clamp, mix, smooth, placeAt } from './world.js';
import * as L from './land.js';
import * as S from './scenery.js';
import * as sim from './sim.js';
import { rides, spray } from './rides.js';
import { sound } from './sound.js';

const $ = id => document.getElementById(id), local = /^localhost$|^127\./.test(location.hostname);
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
const [bin, extra] = await Promise.all([get('world.bin').then(r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), get('world.json').then(r => r.json())]);
const world = new World(unpack(new Uint8Array(bin)), extra), maps = L.survey(world);

const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 1, 2);
const camera = new THREE.PerspectiveCamera(66, 1, .28, 26000); camera.layers.enable(1);
const sun = new THREE.DirectionalLight('#ffe2b8', 3.6), glow = new THREE.HemisphereLight('#a9c8f0', '#8a6a4c', 1.35); sun.layers.enable(1); glow.layers.enable(1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 900 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .5; scene.add(sun, sun.target, glow);
const land = L.ground(world, maps), sea = L.water(maps), woods = S.forest(world, maps), marks = S.landmarks(world, maps), balloons = S.stops(world), tufts = S.grass(maps), flock = S.birds(), foam = spray(), own = rides(), seat = new THREE.Group(), eyes = new THREE.Group();
seat.rotation.order = 'YXZ'; for (const k in own) seat.add(own[k].g); eyes.add(camera); seat.add(eyes); scene.add(L.sky(maps), land, sea, woods, marks, balloons, tufts, flock, foam, seat);

let s = sim.depart(world.stops[0], 'drive', world), playing = false, audio = null, cruising = false, detail = 1, sharp = Math.min(devicePixelRatio, 1.75), stop = null, place = null, lookX = 0, lookY = 0, lookAt = 0, mapOpen = false, chosen = null, hintUntil = 0;
const keys = {}, store = (() => { try { return JSON.parse(localStorage.parklands || '{}'); } catch { return {}; } })(), seen = new Set(store.seen || []);

// ---- the map: one picture, used large and small
const chart = document.createElement('canvas'); {
  const { normals, ground, cliff, sx, sz } = world.pictures; chart.width = sx; chart.height = sz; const x = chart.getContext('2d'), im = x.createImageData(sx, sz), d = im.data;
  for (let j = 0, k = 0; j < sz; j++) for (let i = 0; i < sx; i++, k += 4) {
    const h = world.h[j * 2 * sx * 2 + i * 2], n = (j * 2 * sx * 2 + i * 2) * 4, a = (normals[n] - 128) / 127, b = (normals[n + 1] - 128) / 127, up = Math.sqrt(Math.max(0, 1 - a * a - b * b)), light = clamp(.62 + a * -.75 + b * -.45 + (up - .8) * .4, .25, 1.35), rock = smooth(.12, .35, 1 - up), white = smooth(0, 80, h - ground[k + 3] * 3.92) * (1 - rock * .5);
    for (let c = 0; c < 3; c++) d[k + c] = h < 0 ? [46, 118, 138][c] + Math.max(h, -12) * 1.5 : mix(mix(ground[k + c], cliff[k + c], rock), 245, white) * light; d[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); x.lineJoin = 'round'; for (const [w, c] of [[4.2, '#2b211a'], [2.2, '#ffe9b8']]) { x.lineWidth = w; x.strokeStyle = c; for (const r of world.roads) { x.beginPath(); r.forEach(p => x.lineTo((p[0] - X0) / 16, (p[2] - Z0) / 16)); x.stroke(); } }
}
const pct = (x, z) => `left:${(x - X0) / SX * 100}%;top:${(z - Z0) / SZ * 100}%`, sheet = $('sheet'), nameOf = id => PLACES.find(p => p.id === id).name, pins = [];
{ const big = Object.assign(document.createElement('canvas'), { width: chart.width, height: chart.height }); big.getContext('2d').drawImage(chart, 0, 0); sheet.append(big); }
const labels = PLACES.map(p => { const e = document.createElement('span'), q = world.stops.find(a => a.id === p.id); e.className = 'lab'; e.style.cssText = q ? pct(q.x, q.z) + `;transform:translate(-50%,${p.id === 'torres' || p.id === 'olympic' ? 'calc(-100% - 13px)' : '13px'})` : pct(p.x, p.z); e.textContent = p.name; sheet.append(e); return e; });
world.stops.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.className = p.gap < 220 ? '' : 'dry'; b.style.cssText = pct(p.x, p.z); b.title = nameOf(p.id); b.setAttribute('aria-label', 'Balloon stop, ' + nameOf(p.id)); b.onclick = () => pick(p); sheet.append(b); pins.push(b); });
const you = document.createElement('i'); you.id = 'you'; sheet.append(you);
const wayButtons = (box, p, keysToo) => { box.replaceChildren(...sim.choices(p).map((m, i) => { const b = document.createElement('button'); b.type = 'button'; if (keysToo) { const k = document.createElement('kbd'); k.textContent = i + 1; k.className = 'keys-only'; b.append(k); } b.append(sim.MODES[m]); b.onclick = () => travel(p, m); return b; })); };
function pick(p) { chosen = p; pins.forEach((b, i) => b.setAttribute('aria-pressed', world.stops[i] === p)); $('pick').textContent = `Start again from ${nameOf(p.id)}:`; wayButtons($('pickWays'), p); }
function showMap(on) {
  mapOpen = on; $('map').hidden = !on; for (const k in keys) keys[k] = false; if (!on) { $('view').focus?.(); return; }
  you.style.cssText = pct(s.x, s.z) + `;transform:rotate(${180 - s.yaw * 180 / Math.PI}deg)`; PLACES.forEach((p, i) => labels[i].classList.toggle('seen', seen.has(p.id))); $('seen').textContent = `You have visited ${seen.size} of ${PLACES.length} places.`;
  chosen = null; $('pick').textContent = 'Choose a balloon to travel there.'; $('pickWays').replaceChildren(); pins.forEach(b => b.setAttribute('aria-pressed', false)); $('closeMap').focus();
}
const small = $('mini').firstElementChild.getContext('2d');
function mini() {
  const c = small, z = 1.5; c.save(); c.fillStyle = '#2e768a'; c.fillRect(0, 0, 300, 300); c.translate(150, 150); c.rotate(s.yaw - Math.PI); c.scale(z, z); c.drawImage(chart, -(s.x - X0) / 16, -(s.z - Z0) / 16);
  for (const p of world.stops) { let x = (p.x - s.x) / 16, y = (p.z - s.z) / 16; const l = Math.hypot(x, y); if (l > 92) { if (l > 260) continue; x *= 92 / l; y *= 92 / l; } c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fillStyle = p.gap < 220 ? '#c4532d' : '#17322e'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fbf1dc'; c.stroke(); }
  c.restore(); c.fillStyle = '#f3b13c'; c.strokeStyle = '#10231f'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 132); c.lineTo(163, 165); c.lineTo(150, 157); c.lineTo(137, 165); c.closePath(); c.stroke(); c.fill();
}

// ---- travelling
const TIPS = { drive: 'Press C to let the car follow the road by itself.', fly: 'Hold Space to rise. Circling birds mark warm air that lifts you.', boat: 'Every river on the map is connected, all the way to the sea.' }, TOUCH = { drive: 'Tap Cruise to let the car follow the road by itself.', fly: 'Hold Rise to climb. Circling birds mark warm air that lifts you.', boat: TIPS.boat }, coarse = matchMedia('(pointer:coarse)').matches;
function hint(text, sec = 7) { $('hint').textContent = text; hintUntil = performance.now() + sec * 1000; }
function board(state) { s = state; cruising = false; lookX = lookY = 0; for (const k in own) own[k].g.visible = k === s.mode; camera.fov = own[s.mode].fov; camera.updateProjectionMatrix(); woods.update(seat.position.set(s.x, s.y, s.z), detail, true); $('padRise').textContent = s.mode === 'drive' ? 'Cruise' : 'Rise'; $('padRise').hidden = s.mode === 'boat'; stop = null; hint((coarse ? TOUCH : TIPS)[s.mode]); }
function travel(p, mode) { $('fade').classList.add('on'); showMap(false); setTimeout(() => { board(sim.depart(p, mode, world)); seat.position.set(s.x, s.y, s.z); setTimeout(() => $('fade').classList.remove('on'), 120); }, 360); }
function begin(mode) { playing = true; $('menu').hidden = true; $('hud').hidden = false; try { audio ||= sound(world); audio.pause(false); } catch (e) { console.warn('No sound', e); } travel(world.stops[0], mode); }
document.querySelectorAll('[data-way]').forEach(b => { b.disabled = false; b.onclick = () => begin(b.dataset.way); });
let held = false;
function hold(on) { held = on; $('paused').hidden = !on; for (const k in keys) keys[k] = false; audio?.pause(on || !playing || document.hidden); if (on) $('resume').focus(); }
$('pause').onclick = () => hold(true); $('resume').onclick = () => hold(false);
$('restart').onclick = () => { playing = false; hold(false); for (const k in own) own[k].g.visible = false; $('card').classList.remove('on'); place = null; $('hud').hidden = true; $('menu').hidden = false; document.querySelector('[data-way]').focus(); };
$('openMap').onclick = $('mini').onclick = () => showMap(true); $('closeMap').onclick = () => showMap(false);
for (const [id, name] of [['music', 'Music'], ['nature', 'Nature']]) { const set = on => { $(id).setAttribute('aria-pressed', on); $(id).textContent = `${name} ${on ? 'on' : 'off'}`; audio?.mute(id, !on); }; $(id).onclick = () => { set($(id).getAttribute('aria-pressed') !== 'true'); $(id).blur(); }; }

const MAPK = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'rise' };
addEventListener('keydown', e => {
  if (!playing || e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'KeyP' || (e.code === 'Escape' && !mapOpen)) { if (!e.repeat && !mapOpen) hold(!held); return; } if (held) return; if (e.code === 'KeyM' || (e.code === 'Escape' && mapOpen)) { if (!e.repeat) showMap(!mapOpen); return; } if (mapOpen) return;
  const k = MAPK[e.code]; if (k) { if (e.target instanceof HTMLButtonElement) e.target.blur(); keys[k] = true; e.preventDefault(); } if (e.repeat) return;
  if (e.code === 'KeyC' && s.mode === 'drive') toggleCruise(); const n = +e.key - 1; if (stop && sim.choices(stop)[n]) travel(stop, sim.choices(stop)[n]);
});
addEventListener('keyup', e => { if (MAPK[e.code]) keys[MAPK[e.code]] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function toggleCruise() { const r = world.road(s.x, s.z); if (!cruising && !(r && r.d < 30)) return hint('Get closer to a road first.', 3); cruising = !cruising; hint(cruising ? 'Following the road. Steer or brake to take over.' : 'You have the wheel.', 3.5); }
document.querySelectorAll('[data-key]').forEach(b => { const k = b.dataset.key, off = () => keys[k] = false; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (k === 'rise' && s.mode === 'drive') toggleCruise(); else keys[k] = true; }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.oncontextmenu = e => e.preventDefault(); });
$('view').onpointerdown = e => { $('view').setPointerCapture(e.pointerId); }; $('view').onpointermove = e => { if (!playing || !e.buttons) return; lookX = clamp(lookX - e.movementX * .0042, -2.6, 2.6); lookY = clamp(lookY - e.movementY * .0034, -.9, 1.1); lookAt = performance.now(); };

function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); sea.size(Math.round(w * sharp * .5), Math.round(h * sharp * .5)); } addEventListener('resize', resize); resize();
document.addEventListener('visibilitychange', () => { audio?.pause(document.hidden || held || !playing); last = performance.now(); frames = 0; });
$('view').addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => { if (renderer.getContext().isContextLost()) { $('hud').hidden = true; $('menu').hidden = false; $('start').hidden = false; window.gameProblem?.('The graphics stopped, which can happen after a computer sleeps. Try again to reload.'); } }, 4000); });

// ---- every frame
const at = new THREE.Vector3(), shadowAt = new THREE.Vector3(1e9, 0, 0); let last = performance.now(), frames = 0, slow = 0, shown = 0, nearColumns = [];
function draw(dt) { // world around the camera
  camera.getWorldPosition(at); const cam = { position: at, fov: camera.fov, aspect: camera.aspect, getWorldDirection: v => camera.getWorldDirection(v) };
  land.update(cam, detail); woods.update(at, detail); sea.frame++; sea.material.uniforms.mirror.value = at.y < 420 && detail > .5 ? 1 : 0; tufts.visible = at.y - world.height(at.x, at.z) < 30;
  if (shadowAt.distanceTo(at) > 22) { shadowAt.copy(at); const d = camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(85); sun.target.position.set(at.x + d.x, Math.max(0, world.height(at.x + d.x, at.z + d.z)), at.z + d.z); sun.position.copy(sun.target.position).addScaledVector(L.SUN, 420); renderer.shadowMap.needsUpdate = true; }
  renderer.render(scene, camera);
}
function advance(dt, k) { sim.step(s, k, dt, world); }
function pose(dt) {
  const r = own[s.mode], idle = performance.now() - lookAt > 1400; if (idle && Math.abs(s.v) > 2) { lookX *= 1 - Math.min(1, dt * 1.6); lookY *= 1 - Math.min(1, dt * 1.6); }
  seat.position.set(s.x, s.y + r.eye, s.z); seat.rotation.set(s.pitch, s.yaw + Math.PI, -s.roll); eyes.rotation.set(0, 0, s.roll * .55); camera.rotation.set(lookY + (s.mode === 'fly' ? -.09 : s.mode === 'boat' ? -.06 : -.05), lookX - s.turn * .1, 0, 'YXZ');
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), real = now - last; last = now; L.time.value += dt; balloons.update();
  if (!playing) { const t = L.time.value * .012, x = 640 + Math.sin(t) * 30, z = 90; seat.position.set(0, 0, 0); seat.rotation.set(0, 0, 0); eyes.rotation.set(0, 0, 0); camera.position.set(x, world.height(x, z) + 26, z); camera.lookAt(610, 105, -600); draw(dt); return; }
  camera.position.set(0, 0, 0);
  let k = { steer: (keys.right ? 1 : 0) - (keys.left ? 1 : 0), gas: (keys.up ? 1 : 0) - (keys.down ? 1 : 0), rise: !!keys.rise };
  if (cruising) { if (k.steer || k.gas < 0) cruising = false; else k = sim.cruise(s, world) || k; }
  if (!mapOpen && !held) for (let left = dt; left > 1e-4; left -= 1 / 60) advance(Math.min(left, 1 / 60), k);
  own[s.mode].update(s, k); pose(dt); foam.update(s, dt); audio?.update(s, k);
  if (now - shown > 120) { shown = now; interfaceUpdate(now); }
  flock.update(nearColumns); draw(dt);
  // Slower computer: draw fewer pixels first, then a shorter forest
  if (!document.hidden && real < 400) { slow += real; if (++frames === 90) { const ms = slow / 90; if (ms > 24 && sharp > .8) { sharp = Math.max(.75, sharp * .82); resize(); } else if (ms > 24 && detail > .5) detail = Math.max(.5, detail - .2); frames = slow = 0; } }
}
function interfaceUpdate(now) {
  mini(); nearColumns = s.mode === 'fly' ? sim.columns(world, s.x, s.z).slice(0, 5) : []; $('speed').textContent = Math.round(Math.abs(s.v) * 2.237);
  const up = s.y - Math.max(0, world.height(s.x, s.z)); $('more').textContent = s.mode === 'fly' ? `${Math.round(up * 3.281 / 10) * 10} ft above ground${s.vy > .7 ? ', rising' : s.vy < -2.2 ? ', sinking' : ''}` : s.mode === 'drive' ? cruising ? 'Following the road' : s.v < -.5 ? 'Reversing' : `${Math.round(s.y * 3.281 / 10) * 10} ft elevation` : '';
  const p = placeAt(s.x, s.z); $('where').textContent = p ? p.name : 'Open country'; $('area').textContent = p ? p.area : '';
  if (p && p !== place && Math.hypot(s.x - p.x, s.z - p.z) < p.r * .85) { place = p; $('cardName').textContent = p.name; $('cardNote').textContent = p.note; $('card').classList.add('on'); clearTimeout(interfaceUpdate.t); interfaceUpdate.t = setTimeout(() => $('card').classList.remove('on'), 5200); if (!seen.has(p.id)) { seen.add(p.id); try { localStorage.parklands = JSON.stringify({ seen: [...seen] }); } catch { /* private window */ } } } else if (!p) place = null;
  const q = sim.stopAt(s, world.stops); if (q !== stop) { stop = q; if (q) { $('stopName').textContent = `${nameOf(q.id)} balloon stop. Change how you travel:`; wayButtons($('stopWays'), q, true); } }
  $('stop').hidden = !stop; if (s.mode === 'fly' && s.on && now > hintUntil) hint(coarse ? 'Hold Rise to lift off again.' : 'Hold Space to lift off again.', 1); $('hint').hidden = !!stop || now > hintUntil;
}
if (local) window.parklands = { get audio() { return audio; }, world, sim, THREE, scene, camera, renderer, own, sun, get s() { return s; }, get info() { return { sharp, detail, calls: renderer.info.render.calls, tri: renderer.info.render.triangles }; }, board: (...a) => { playing = true; $('menu').hidden = true; $('hud').hidden = false; board(sim.start(...a)); }, tick(n = 1, k = { steer: 0, gas: 0 }) { for (let i = 0; i < n; i++) sim.step(s, k, 1 / 60, world); camera.position.set(0, 0, 0); own[s.mode].update(s, k); pose(1 / 60); foam.update(s, 1 / 60); interfaceUpdate(performance.now()); shadowAt.x = 1e9; camera.updateWorldMatrix(true, false); draw(1 / 60); }, begin, sheet(list, cols = 3) { const c = $('proof') || document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'proof' })), w = 600, h = 350; c.style.cssText = 'position:fixed;inset:0;z-index:9;width:100vw;height:auto'; c.width = w * cols; c.height = h * Math.ceil(list.length / cols); const x = c.getContext('2d'); $('hud').hidden = true; list.forEach((v, i) => { const [m, X, Z, yaw, up = 0, lx = 0, ly = 0] = v; board(sim.start(m, X, m === 'boat' ? 0 : Math.max(0, world.height(X, Z)) + up, Z, yaw)); lookX = lx; lookY = ly; lookAt = 1e12; this.tick(3); x.drawImage(renderer.domElement, i % cols * w, (i / cols | 0) * h, w, h); }); playing = false; } };
requestAnimationFrame(frame);
