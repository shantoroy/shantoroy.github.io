import * as THREE from 'three';
import { World, unpack, PLACES, X0, Z0, SX, SZ, clamp, mix, smooth, placeAt } from './world.js';
import * as L from './land.js';
import * as S from './scenery.js';
import * as sim from './sim.js';
import { rides, spray } from './rides.js';
import { sound } from './sound.js';
import { others } from './others.js';
import { crowd } from './crowd.js';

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
const land = L.ground(world, maps), sea = L.water(maps), woods = S.forest(world, maps), marks = S.landmarks(world, maps), balloons = S.stops(world), tufts = S.grass(maps), flock = S.birds(), foam = spray(), dust = spray(true), own = rides(), seat = new THREE.Group(), parked = own.drive.body.clone(), company = others(world), folk = crowd();
seat.rotation.order = 'YXZ'; for (const k in own) seat.add(own[k].g); parked.getObjectByName('driver').removeFromParent(); parked.visible = false; parked.rotation.order = 'YXZ'; scene.add(L.sky(maps), land, sea, woods, marks, balloons, tufts, flock, foam, dust, parked, seat, folk);

let s = sim.depart(world.stops[0], 'drive', world), playing = false, audio = null, cruising = false, detail = 1, sharp = Math.min(devicePixelRatio, 1.75), stop = null, place = null, lookX = 0, lookY = 0, lookAt = 0, mapOpen = false, chosen = null, hintUntil = 0;
let worn = '', behind = true, camYaw = 0, reach = 1, lifted = 0, shake = 0, stepAt = 0, topped = 0; const keys = {}, store = (() => { try { return JSON.parse(localStorage.parklands || '{}'); } catch { return {}; } })(), seen = new Set(store.seen || []); behind = store.behind ?? true; company.on = store.traffic ?? true; if (company.on) folk.ready(); const save = () => { try { localStorage.parklands = JSON.stringify({ seen: [...seen], behind, traffic: company.on }); } catch { /* private window */ } };

// ---- the map: one picture, used large and small
const chart = document.createElement('canvas'); {
  const { normals, ground, cliff, sx, sz } = world.pictures; chart.width = sx; chart.height = sz; const x = chart.getContext('2d'), im = x.createImageData(sx, sz), d = im.data;
  for (let j = 0, k = 0; j < sz; j++) for (let i = 0; i < sx; i++, k += 4) {
    const h = world.h[j * 2 * sx * 2 + i * 2], n = (j * 2 * sx * 2 + i * 2) * 4, a = (normals[n] - 128) / 127, b = (normals[n + 1] - 128) / 127, up = Math.sqrt(Math.max(0, 1 - a * a - b * b)), light = clamp(.62 + a * -.75 + b * -.45 + (up - .8) * .4, .25, 1.35), rock = smooth(.12, .35, 1 - up), white = smooth(0, 80, h - ground[k + 3] * 3.92) * (1 - rock * .5);
    for (let c = 0; c < 3; c++) d[k + c] = h < 0 ? [46, 118, 138][c] + Math.max(h, -12) * 1.5 : mix(mix(ground[k + c], cliff[k + c], rock), 245, white) * light; d[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); x.lineJoin = 'round'; for (const [w, c] of [[4.2, '#2b211a'], [2.2, '#ffe9b8']]) { x.lineWidth = w; x.strokeStyle = c; for (const r of world.roads) { x.beginPath(); r.forEach(p => x.lineTo((p[0] - X0) / 16, (p[2] - Z0) / 16)); x.stroke(); } }
}
const pct = (x, z) => `left:${(x - X0) / SX * 100}%;top:${(z - Z0) / SZ * 100}%`, sheet = $('sheet'), nameOf = id => id === 'summit' ? 'Pikes Peak summit' : PLACES.find(p => p.id === id).name, pins = [];
{ const big = Object.assign(document.createElement('canvas'), { width: chart.width, height: chart.height }); big.getContext('2d').drawImage(chart, 0, 0); sheet.append(big); }
const labels = PLACES.map(p => { const e = document.createElement('span'), q = world.stops.find(a => a.id === p.id); e.className = 'lab'; e.style.cssText = q ? pct(q.x, q.z) + `;transform:translate(-50%,${p.id === 'torres' || p.id === 'olympic' ? 'calc(-100% - 13px)' : '13px'})` : pct(p.x, p.z); e.textContent = p.name; sheet.append(e); return e; });
world.stops.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.className = p.gap < 220 ? '' : 'dry'; b.style.cssText = pct(p.x, p.z); b.title = nameOf(p.id); b.setAttribute('aria-label', 'Balloon stop, ' + nameOf(p.id)); b.onclick = () => pick(p); sheet.append(b); pins.push(b); });
const you = document.createElement('div'); you.id = 'you'; you.innerHTML = '<i class="beam"></i><i class="ring"></i><i class="spot"></i><b>You are here</b>'; sheet.append(you);
const wayButtons = (box, p, keysToo) => { box.replaceChildren(...sim.choices(p).map((m, i) => { const b = document.createElement('button'); b.type = 'button'; if (keysToo) { const k = document.createElement('kbd'); k.textContent = i + 1; k.className = 'keys-only'; b.append(k); } b.append(sim.MODES[m]); b.onclick = () => travel(p, m); return b; })); };
function pick(p) { chosen = p; pins.forEach((b, i) => b.setAttribute('aria-pressed', world.stops[i] === p)); $('pick').textContent = `Start again from ${nameOf(p.id)}:`; wayButtons($('pickWays'), p); }
function showMap(on) {
  mapOpen = on; $('map').hidden = !on; for (const k in keys) keys[k] = false; if (!on) { $('view').focus?.(); return; }
  const mx = clamp((s.x - X0) / SX, 0, 1), mz = clamp((s.z - Z0) / SZ, 0, 1), here = placeAt(s.x, s.z); you.style.cssText = `left:clamp(20px,${mx * 100}%,calc(100% - 20px));top:clamp(20px,${mz * 100}%,calc(100% - 20px))`; you.firstChild.style.transform = `rotate(${180 - s.yaw * 180 / Math.PI}deg)`;
  you.className = (mz < .1 || (mz < .9 && Math.cos(s.yaw) < 0) ? 'low ' : '') + (mx < .16 ? 'left' : mx > .84 ? 'right' : ''); $('here').textContent = here ? `You are in ${here.name}, ${here.area}.` : 'You are in open country.'; // the label stays inside the map and off the beam
  PLACES.forEach((p, i) => labels[i].classList.toggle('seen', seen.has(p.id))); $('seen').textContent = `You have visited ${seen.size} of ${PLACES.length} places.`;
  chosen = null; $('pick').textContent = 'Choose a balloon to travel there.'; $('pickWays').replaceChildren(); pins.forEach(b => b.setAttribute('aria-pressed', false)); $('closeMap').focus();
}
const small = $('mini').firstElementChild.getContext('2d');
function mini() {
  const c = small, z = 1.5; c.save(); c.fillStyle = '#2e768a'; c.fillRect(0, 0, 300, 300); c.translate(150, 150); c.rotate(s.yaw - Math.PI); c.scale(z, z); c.drawImage(chart, -(s.x - X0) / 16, -(s.z - Z0) / 16);
  for (const p of world.stops) { let x = (p.x - s.x) / 16, y = (p.z - s.z) / 16; const l = Math.hypot(x, y); if (l > 92) { if (l > 260) continue; x *= 92 / l; y *= 92 / l; } c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fillStyle = p.gap < 220 ? '#c4532d' : '#17322e'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fbf1dc'; c.stroke(); }
  c.restore(); c.fillStyle = '#f3b13c'; c.strokeStyle = '#10231f'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 132); c.lineTo(163, 165); c.lineTo(150, 157); c.lineTo(137, 165); c.closePath(); c.stroke(); c.fill();
}

// ---- travelling
const TIPS = { drive: 'You can leave the road anywhere. Press C to follow it by itself, E to get out.', fly: 'Hold Space to go up, Q to go down. Near the ground, press E to land.', walk: 'Hold Shift to run.', boat: 'Every river on the map is connected, all the way to the sea.' }, TOUCH = { drive: 'You can leave the road anywhere. Tap Cruise to follow it by itself.', fly: 'Hold Rise to go up, Sink to go down. Near the ground, tap Land here.', walk: 'Use the arrows to walk.', boat: TIPS.boat }, coarse = matchMedia('(pointer:coarse)').matches;
function hint(text, sec = 7) { $('hint').textContent = text; hintUntil = performance.now() + sec * 1000; }
function board(state) { company.gather(state, Math.hypot(state.x - s.x, state.z - s.z) < 300); s = state; cruising = false; lookX = lookY = 0; camYaw = s.yaw; lifted = shake = 0; reach = 1; dress(); woods.update(seat.position.set(s.x, s.y, s.z), detail, true); stop = null; }
// Show the right body for the way you travel and the view you chose
function dress() {
  worn = s.mode; const r = own[worn]; for (const k in own) own[k].g.visible = k === worn; r.mine.visible = !behind; r.body.visible = behind; camera.fov = behind ? CHASE[worn][4] : r.fov; camera.updateProjectionMatrix(); $('viewer').textContent = behind ? 'Eye view' : 'Back view';
  parked.visible = !!s.car; if (s.car) { parked.position.set(s.car.x, s.car.y, s.car.z); parked.rotation.set(s.car.pitch, s.car.yaw + Math.PI, -s.car.roll); }
  if (worn !== 'drive') cruising = false; $('padRise').textContent = worn === 'drive' ? 'Cruise' : worn === 'walk' ? s.from === 'fly' ? 'Take off' : 'Jump' : 'Rise'; $('padRise').hidden = worn === 'boat'; $('padSink').hidden = worn !== 'fly'; hint(worn === 'walk' && s.from === 'fly' ? coarse ? 'You landed. Walk around, then tap Take off.' : 'You landed. Walk around, hold Shift to run, press Space to take off.' : (coarse ? TOUCH : TIPS)[worn]);
}
function changeView() { behind = !behind; camYaw = s.yaw; dress(); hintUntil = performance.now(); save(); }
// The one thing you can do here besides moving
function offer() {
  if (s.mode === 'fly') return s.landing ? ['Landing', null] : sim.canLand(s, world) ? ['Land here', () => sim.land(s, world)] : null;
  if (s.mode === 'drive') return Math.abs(s.v) < 2.5 && !s.air ? ['Get out and walk', () => { if (!sim.getOut(s, world)) hint('There is no room to get out here.', 3); }] : null;
  if (s.mode === 'walk') return s.from === 'fly' ? coarse ? null : ['Take off', () => sim.takeOff(s)] : sim.nearCar(s) ? ['Get in the car', () => sim.getIn(s)] : s.car && Math.hypot(s.car.x - s.x, s.car.z - s.z) > 40 ? ['Go back to the car', () => sim.getIn(s)] : null;
  return null;
}
function act() { offer()?.[1]?.(); if (s.mode !== worn) dress(); }
function toRoad() { if (s.mode !== 'drive' || s.on) return; $('fade').classList.add('on'); setTimeout(() => { board(sim.rescue(s, world)); setTimeout(() => $('fade').classList.remove('on'), 120); }, 360); }
function travel(p, mode) { $('fade').classList.add('on'); showMap(false); setTimeout(() => { board(sim.depart(p, mode, world)); seat.position.set(s.x, s.y, s.z); setTimeout(() => $('fade').classList.remove('on'), 120); }, 360); }
function begin(mode, from = world.stops[0]) { topped = 0; s = sim.depart(from, mode, world); company.gather(s); playing = true; $('menu').hidden = true; $('hud').hidden = false; try { audio ||= sound(world); audio.pause(false); } catch (e) { console.warn('No sound', e); } travel(from, mode); }
document.querySelectorAll('[data-way]').forEach(b => { b.disabled = false; b.onclick = () => begin(b.dataset.way, world.stops.find(p => p.id === b.dataset.from)); });
$('act').onclick = act; $('back').onclick = toRoad; $('viewer').onclick = () => { changeView(); $('viewer').blur(); };
let held = false;
function hold(on) { held = on; $('paused').hidden = !on; for (const k in keys) keys[k] = false; audio?.pause(on || !playing || document.hidden); if (on) $('resume').focus(); }
$('pause').onclick = () => hold(true); $('resume').onclick = () => hold(false);
$('restart').onclick = () => { playing = false; hold(false); for (const k in own) own[k].g.visible = false; parked.visible = false; $('card').classList.remove('on'); place = null; $('hud').hidden = true; $('menu').hidden = false; document.querySelector('[data-way]').focus(); };
$('openMap').onclick = $('mini').onclick = () => showMap(true); $('closeMap').onclick = () => showMap(false);
for (const [id, name] of [['music', 'Music'], ['nature', 'Nature']]) { const set = on => { $(id).setAttribute('aria-pressed', on); $(id).textContent = `${name} ${on ? 'on' : 'off'}`; audio?.mute(id, !on); }; $(id).onclick = () => { set($(id).getAttribute('aria-pressed') !== 'true'); $(id).blur(); }; }

// Other people: on for company, off to have the parks to yourself
function traffic(on) { company.on = on; if (on) { folk.ready(); if (playing) company.gather(s); } folk.follow(company.list); save(); trafficText(); }
function trafficText() { for (const b of document.querySelectorAll('.traffic')) { b.textContent = `Traffic ${company.on ? 'on' : 'off'}`; b.setAttribute('aria-pressed', company.on); } }
document.querySelectorAll('.traffic').forEach(b => b.onclick = () => { traffic(!company.on); if (!held) b.blur(); }); trafficText();

const MAPK = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'rise', KeyQ: 'sink', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => {
  if (!playing || e.metaKey || e.ctrlKey || e.altKey) return; if (e.code === 'KeyP' || (e.code === 'Escape' && !mapOpen)) { if (!e.repeat && !mapOpen) hold(!held); return; } if (held) return; if (e.code === 'KeyM' || (e.code === 'Escape' && mapOpen)) { if (!e.repeat) showMap(!mapOpen); return; } if (mapOpen) return;
  const k = MAPK[e.code]; if (k) { if (e.target instanceof HTMLButtonElement) e.target.blur(); keys[k] = true; e.preventDefault(); } if (e.repeat) return;
  if (e.code === 'KeyC' && s.mode === 'drive') toggleCruise(); if (e.code === 'KeyE') act(); if (e.code === 'KeyR') toRoad(); if (e.code === 'KeyV') changeView(); if (e.code === 'KeyT') traffic(!company.on); const n = +e.key - 1; if (stop && sim.choices(stop)[n]) travel(stop, sim.choices(stop)[n]);
});
addEventListener('keyup', e => { if (MAPK[e.code]) keys[MAPK[e.code]] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function toggleCruise() { const r = world.road(s.x, s.z); if (!cruising && !(r && r.d < 30)) return hint('Get closer to a road first.', 3); cruising = !cruising; hint(cruising ? 'Following the road. Steer or brake to take over.' : 'You have the wheel.', 3.5); }
document.querySelectorAll('[data-key]').forEach(b => { const k = b.dataset.key, off = () => keys[k] = false; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (k === 'rise' && s.mode === 'drive') toggleCruise(); else keys[k] = true; }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.oncontextmenu = e => e.preventDefault(); });
$('view').onpointerdown = e => { $('view').setPointerCapture(e.pointerId); }; $('view').onpointermove = e => { if (!playing || !e.buttons) return; lookX = clamp(lookX - e.movementX * .0042, -2.6, 2.6); lookY = clamp(lookY - e.movementY * .0034, -.9, 1.1); lookAt = performance.now(); };

function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); camera.aspect = w / h; own.fly.fit(w / h); camera.updateProjectionMatrix(); sea.size(Math.round(w * sharp * .5), Math.round(h * sharp * .5)); } addEventListener('resize', resize); resize();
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
function advance(dt, k) { company.update(dt, s); sim.step(s, k, dt, world); }
// The view from behind: how far back, how far up, how far to the right, the height it looks at, and the lens
const CHASE = { drive: [7.4, 2.5, 0, 1.45, 60], fly: [12.5, 3, 0, 1.6, 66], boat: [10.5, 3, 0, 1.3, 60], walk: [3.5, .75, .5, 1.5, 62] }, aim = new THREE.Vector3(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler();
function follow(dt) {
  const [back, up, side, high] = CHASE[s.mode], turn = Math.atan2(Math.sin(s.yaw - camYaw), Math.cos(s.yaw - camYaw)); camYaw += turn * Math.min(1, dt * (s.mode === 'walk' ? 6 : 3.6));
  const yaw = camYaw + lookX, far = Math.hypot(back, up), base = Math.atan2(up, back) - lookY * .9 - s.pitch * .75; aim.set(s.x - Math.cos(yaw) * side, s.y + high, s.z + Math.sin(yaw) * side);
  // how much of the way back is free of rock when looking down at angle a
  const free = a => { const c = Math.cos(a) * far, h = Math.sin(a) * far; for (let i = 1; i <= 14; i++) { const t = i / 14; if (sim.inside(world, aim.x - Math.sin(yaw) * c * t, aim.y + h * t, aim.z - Math.cos(yaw) * c * t, .15 + .4 * t)) return (i - 1) / 14; } return 1; };
  let best = 0, most = -1; for (const l of [0, .2, .4, .6, .8, 1]) { const f = free(clamp(base + l, -.35, 1.4)); if (f > most + .08) { most = f; best = l; } if (f === 1) break; }
  lifted += (best - lifted) * Math.min(1, dt * 3); const a = clamp(base + lifted, -.35, 1.4), f = Math.max(.14, free(a)); reach = f < reach ? f : Math.min(f, reach + dt * .9);
  const c = Math.cos(a) * far * reach, y = aim.y + Math.sin(a) * far * reach, x = aim.x - Math.sin(yaw) * c, z = aim.z - Math.cos(yaw) * c;
  let low = Math.max(0, world.height(x, z)); for (let i = 0; i < 8; i++) low = Math.max(low, world.height(x + Math.cos(i * .785) * .6, z + Math.sin(i * .785) * .6)); // on a steep slope the edges of the picture must stay clear of the ground too
  camera.position.set(x, Math.max(y, low + .4), z); camera.lookAt(aim.x, aim.y + .35, aim.z); if (s.mode === 'fly') camera.rotateZ(-s.roll * .3);
  own[s.mode].body.visible = camera.position.distanceTo(aim) > .9; // squeezed against a wall: do not look from inside the head
}
// A soft shadow under you, laid over the ground
const blob = (() => { const n = 8, c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#000'); g.addColorStop(.45, '#000b'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const geo = new THREE.PlaneGeometry(1, 1, n, n), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false })), flat = geo.attributes.position.array.slice(), p = geo.attributes.position; m.frustumCulled = false; m.layers.set(1); scene.add(m);
  m.lay = () => { const [w, l] = { drive: [2.9, 5.2], fly: [11, 4.5], boat: [3, 9], walk: [1, 1] }[s.mode], ground = Math.max(0, world.height(s.x, s.z)), up = s.y - ground, f = Math.sin(s.yaw), h = Math.cos(s.yaw), mid = s.mode === 'boat' ? 1.8 : 0; m.visible = behind && playing && up < 260; if (!m.visible) return; m.material.opacity = .55 * smooth(260, 20, up);
    for (let i = 0; i < p.count; i++) { const a = flat[i * 3] * w, b = flat[i * 3 + 1] * l + mid, X = s.x - h * a + f * b, Z = s.z + f * a + h * b; p.setXYZ(i, X, (s.mode === 'boat' ? .12 : Math.max(.12, sim.floor(world, X, Z, s.y))) + .05, Z); } p.needsUpdate = true; }; return m; })();
function pose(dt) {
  const r = own[s.mode], idle = performance.now() - lookAt > 1400; if (idle && Math.abs(s.v) > 2) { lookX *= 1 - Math.min(1, dt * 1.6); lookY *= 1 - Math.min(1, dt * 1.6); }
  if (s.hit > 1.5) { shake = Math.min(1, shake + s.hit * .05); audio?.knock(s.hit); } s.hit = 0; shake *= Math.exp(-dt * 6);
  seat.position.set(s.x, s.y + (behind ? r.out : r.eye), s.z); seat.rotation.set(s.pitch, s.yaw + Math.PI, -s.roll); blob.lay();
  if (behind) follow(dt); else { const bob = s.mode === 'walk' ? Math.sin(s.far * 4.2) * Math.min(.03, Math.abs(s.v) * .006) : 0; camera.position.copy(seat.position); camera.position.y += bob; camera.quaternion.copy(seat.quaternion).multiply(q1.setFromEuler(e1.set(0, 0, s.roll * .55, 'XYZ'))).multiply(q1.setFromEuler(e1.set(lookY + (s.mode === 'fly' ? -.09 : s.mode === 'boat' ? -.06 : -.05), lookX - s.turn * .1, 0, 'YXZ'))); }
  if (shake > .01) { const t = performance.now() * .05; camera.position.y += Math.sin(t * 1.3) * shake * .14; camera.rotateZ(Math.sin(t) * shake * .02); }
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), real = now - last; last = now; L.time.value += dt; balloons.update();
  if (!playing && $('demoBox').open) return; // leave the graphics to the video
  if (!playing) { const t = L.time.value * .012, x = 640 + Math.sin(t) * 30, z = 90; blob.visible = false; camera.position.set(x, world.height(x, z) + 26, z); camera.lookAt(610, 105, -600); draw(dt); return; }
  let k = { steer: (keys.right ? 1 : 0) - (keys.left ? 1 : 0), gas: (keys.up ? 1 : 0) - (keys.down ? 1 : 0), rise: !!keys.rise, sink: !!keys.sink, run: coarse || !!keys.run };
  if (cruising) { if (k.steer || k.gas < 0) cruising = false; else k = sim.cruise(s, world) || k; }
  if (!mapOpen && !held) for (let left = dt; left > 1e-4; left -= 1 / 60) advance(Math.min(left, 1 / 60), k);
  if (s.mode !== worn) dress(); if (s.mode === 'walk' && !s.air && Math.abs(s.far - stepAt) > .75 + Math.abs(s.v) * .06) { stepAt = s.far; audio?.foot(); }
  own[s.mode].update(s, k); pose(dt); foam.update(s, dt); dust.update(s, dt); audio?.update(s, k, company.near(s)); folk.follow(company.list);
  if (now - shown > 120) { shown = now; interfaceUpdate(now); }
  flock.update(nearColumns); draw(dt);
  // Slower computer: draw fewer pixels first, then a shorter forest
  if (!document.hidden && real < 400) { slow += real; if (++frames === 90) { const ms = slow / 90; if (ms > 24 && sharp > .8) { sharp = Math.max(.75, sharp * .82); resize(); } else if (ms > 24 && detail > .5) detail = Math.max(.5, detail - .2); frames = slow = 0; } }
}
function interfaceUpdate(now) {
  mini(); nearColumns = s.mode === 'fly' ? sim.columns(world, s.x, s.z).slice(0, 5) : []; $('speed').textContent = Math.round(Math.abs(s.v) * 2.237);
  const up = s.y - Math.max(0, world.height(s.x, s.z)); $('more').textContent = s.mode === 'fly' ? `${Math.round(up * 3.281 / 10) * 10} ft above ground${s.vy > .7 ? ', rising' : s.vy < -2.2 ? ', sinking' : ''}` : s.mode === 'drive' ? cruising ? 'Following the road' : s.v < -.5 ? 'Reversing' : !s.on ? `${Math.round(s.y * 3.281 / 10) * 10} ft, off-road` : `${Math.round(s.y * 3.281 / 10) * 10} ft elevation` : s.mode === 'walk' ? `${Math.round(s.y * 3.281 / 10) * 10} ft elevation` : '';
  const p = placeAt(s.x, s.z); $('where').textContent = p ? p.name : 'Open country'; $('area').textContent = p ? p.area : '';
  if (p && p !== place && Math.hypot(s.x - p.x, s.z - p.z) < p.r * .85) { place = p; $('cardName').textContent = p.name; $('cardNote').textContent = p.note; $('card').classList.add('on'); clearTimeout(interfaceUpdate.t); interfaceUpdate.t = setTimeout(() => $('card').classList.remove('on'), 5200); if (!seen.has(p.id)) { seen.add(p.id); save(); } } else if (!p) place = null;
  const o = offer(), top = world.stops.find(p => p.id === 'summit'); $('act').hidden = !o; if (o && $('act').lastChild.textContent !== o[0]) $('act').lastChild.textContent = o[0]; $('act').disabled = !!o && !o[1]; $('back').hidden = !(s.mode === 'drive' && !s.on);
  const say = (name, note) => { clearTimeout(interfaceUpdate.t); $('cardName').textContent = name; $('cardNote').textContent = note; $('card').classList.add('on'); interfaceUpdate.t = setTimeout(() => $('card').classList.remove('on'), 7000); }, near = Math.hypot(s.x - top.x, s.z - top.z);
  if (topped < 2 && s.mode === 'walk' && near < 60 && s.y > top.y + 11) { topped = 2; say('The very top', 'You are standing on Pikes Peak. The real one is 14,115 feet high.'); } else if (!topped && s.mode === 'drive' && near < 25 && Math.abs(s.y - top.y) < 5) { topped = 1; say('Summit road’s end', 'Get out and walk the last few steps to the very top.'); }
  const q = sim.stopAt(s, world.stops); if (q !== stop) { stop = q; if (q) { $('stopName').textContent = `${nameOf(q.id)} balloon stop. Change how you travel:`; wayButtons($('stopWays'), q, true); } }
  if (s.mode === 'fly' && !s.landing && !stop && !held && !mapOpen && now > hintUntil + 35000) hint(coarse ? 'Rise: go up. Sink: go down.' : 'Space: go up. Q: go down.', 5); // a reminder now and then
  $('stop').hidden = !stop; $('hint').hidden = !!stop || now > hintUntil;
}
if (local) window.parklands = { company, folk, get audio() { return audio; }, world, sim, THREE, scene, camera, renderer, own, sun, get s() { return s; }, get info() { return { sharp, detail, calls: renderer.info.render.calls, tri: renderer.info.render.triangles }; }, board: (...a) => { playing = true; $('menu').hidden = true; $('hud').hidden = false; board(sim.start(...a)); }, set behind(v) { behind = v; dress(); }, look(x, y) { lookX = x; lookY = y; lookAt = 1e12; }, act, offer, tick(n = 1, k = { steer: 0, gas: 0 }) { for (let i = 0; i < n; i++) sim.step(s, k, 1 / 60, world); if (s.mode !== worn) dress(); own[s.mode].update(s, k); for (let i = 0; i < Math.min(n, 60); i++) pose(1 / 60); dust.update(s, 1 / 60); foam.update(s, 1 / 60); interfaceUpdate(performance.now()); shadowAt.x = 1e9; camera.updateWorldMatrix(true, false); draw(1 / 60); }, begin, sheet(list, cols = 3) { const c = $('proof') || document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'proof' })), w = 600, h = 350; c.style.cssText = 'position:fixed;inset:0;z-index:9;width:100vw;height:auto'; c.width = w * cols; c.height = h * Math.ceil(list.length / cols); const x = c.getContext('2d'); $('hud').hidden = true; list.forEach((v, i) => { const [m, X, Z, yaw, up = 0, lx = 0, ly = 0] = v; board(sim.start(m, X, m === 'boat' ? 0 : Math.max(0, world.height(X, Z)) + up, Z, yaw)); lookX = lx; lookY = ly; lookAt = 1e12; this.tick(3); x.drawImage(renderer.domElement, i % cols * w, (i / cols | 0) * h, w, h); }); playing = false; } };
requestAnimationFrame(frame);
