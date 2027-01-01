import * as THREE from 'three';
import { World, ISLANDS, X0, Z0, SX, SZ, clamp, mix, smooth, landAt } from './world.js';
import { Life, SPECIES } from './dinos.js';
import * as L from './land.js';
import * as F from './flora.js';
import * as sim from './sim.js';
import { beasts } from './beasts.js';
import { rides, spray } from './rides.js';
import { sound } from './sound.js';
import { guide, LINES } from './guide.js';
import { doing } from './herds.js';
import { CLEAR, rainfall, wallows, puffs, splashes } from './weather.js';

const $ = id => document.getElementById(id), local = /^localhost$|^127\./.test(location.hostname), coarse = matchMedia('(pointer:coarse)').matches;
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
const world = new World(), maps = L.survey(world), life = new Life(world, 1 + Math.random() * 1e6 | 0);

const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 1, 2);
const camera = new THREE.PerspectiveCamera(66, 1, .28, 26000); camera.layers.enable(1);
const sun = new THREE.DirectionalLight('#ffe2b8', 3.6), glow = new THREE.HemisphereLight('#a9c8f0', '#8a6a4c', 1.35); sun.layers.enable(1); glow.layers.enable(1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 900 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .5; scene.add(sun, sun.target, glow);
const pads = F.pads(world), land = L.ground(world, maps), sea = L.water(maps), woods = F.forest(world, maps), leaves = F.ferns(maps, world.stops), plume = F.smoke(world), drops = rainfall(), clouds = puffs(), surf = splashes(), foam = spray(), dust = spray(true), { own, parked } = rides(), seat = new THREE.Group(), herd = beasts(scene, maps);
seat.rotation.order = 'YXZ'; for (const k in own) seat.add(own[k].g); scene.add(L.sky(maps), land, sea, woods, pads, leaves, plume, foam, dust, drops, clouds, surf, wallows(world), seat, ...Object.values(parked));

let s = sim.arrive(world.stops[2]), playing = false, held = false, audio = null, detail = 1, sharp = Math.min(devicePixelRatio, 1.75), stop = null, place = null, lookX = 0, lookY = 0, lookAt = 0, mapOpen = false, chosen = null, hintUntil = 0, caught = null, beasties = [];
let worn = '', behind = false, camYaw = 0, reach = 1, lifted = 0, shake = 0, stepAt = 0, cardUntil = 0, cardIs = '', offered = '', glass = null, fresh = 0; const keys = {}, store = (() => { try { return JSON.parse(localStorage.jurassicSafari || '{}'); } catch { return {}; } })(), met = new Set((store.met || []).filter(id => SPECIES.some(p => p.id === id)));
const save = () => { try { localStorage.jurassicSafari = JSON.stringify({ met: [...met] }); } catch { /* private window */ } }, nameOf = id => ISLANDS.find(p => p.id === id).name;

// ---- the map: one picture, used large and small
const chart = document.createElement('canvas'); {
  const { normals, ground, cliff, sx, sz } = world.pictures; chart.width = sx; chart.height = sz; const x = chart.getContext('2d'), im = x.createImageData(sx, sz), d = im.data;
  for (let j = 0, k = 0; j < sz; j++) for (let i = 0; i < sx; i++, k += 4) {
    const h = world.h[j * 2 * sx * 2 + i * 2], n = (j * 2 * sx * 2 + i * 2) * 4, a = (normals[n] - 128) / 127, b = (normals[n + 1] - 128) / 127, up = Math.sqrt(Math.max(0, 1 - a * a - b * b)), light = clamp(.62 + a * -.75 + b * -.45 + (up - .8) * .4, .25, 1.35), rock = smooth(.12, .35, 1 - up);
    for (let c = 0; c < 3; c++) d[k + c] = h < 0 ? [34, 104, 122][c] + Math.max(h, -30) * 1.3 : mix(ground[k + c], cliff[k + c], rock) * light * 1.15; d[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
}
const pct = (x, z) => `left:${(x - X0) / SX * 100}%;top:${(z - Z0) / SZ * 100}%`, sheet = $('sheet'), pins = [];
{ const big = Object.assign(document.createElement('canvas'), { width: chart.width, height: chart.height }); big.getContext('2d').drawImage(chart, 0, 0); sheet.append(big); }
ISLANDS.forEach(p => { const e = document.createElement('span'); e.className = 'lab'; e.style.cssText = pct(p.x, p.z); e.innerHTML = `${p.name}<small>${p.when}</small>`; sheet.append(e); });
world.stops.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'H'; b.style.cssText = pct(p.x, p.z); b.title = nameOf(p.id) + ' helipad'; b.setAttribute('aria-label', 'Helipad, ' + nameOf(p.id)); b.onclick = () => pick(p); sheet.append(b); pins.push(b); });
const you = document.createElement('div'); you.id = 'you'; you.innerHTML = '<i class="beam"></i><i class="ring"></i><i class="spot"></i><b>You are here</b>'; sheet.append(you);
const wayButtons = (box, p, list, keysToo) => box.replaceChildren(...list.map((m, i) => { const b = document.createElement('button'); b.type = 'button'; if (keysToo) { const k = document.createElement('kbd'); k.textContent = i + 1; k.className = 'keys-only'; b.append(k); } b.append(sim.MODES[m]); b.onclick = () => travel(p, m); return b; }));
function pick(p) { chosen = p; pins.forEach((b, i) => b.setAttribute('aria-pressed', world.stops[i] === p)); $('pick').textContent = `Go to the ${nameOf(p.id)} helipad:`; wayButtons($('pickWays'), p, Object.keys(sim.MODES)); animals(p.id); }
function animals(id) { $('who').replaceChildren(...SPECIES.filter(p => p.land === id).map(p => { const e = document.createElement('li'); e.textContent = p.name; e.className = met.has(p.id) ? 'met' : ''; const n = document.createElement('small'); n.textContent = { land: 'on land', air: 'in the air', sea: 'in the sea' }[p.kind] + (p.big ? ', dangerous' : ''); e.append(n); return e; })); }
function showMap(on) {
  if (on) raise(false);
  mapOpen = on; $('map').hidden = !on; for (const k in keys) keys[k] = false; if (!on) return;
  const mx = clamp((s.x - X0) / SX, 0, 1), mz = clamp((s.z - Z0) / SZ, 0, 1), here = landAt(s.x, s.z); you.style.cssText = `left:clamp(20px,${mx * 100}%,calc(100% - 20px));top:clamp(20px,${mz * 100}%,calc(100% - 20px))`; you.firstChild.style.transform = `rotate(${180 - s.yaw * 180 / Math.PI}deg)`;
  you.className = (mz < .1 || (mz < .9 && Math.cos(s.yaw) < 0) ? 'low ' : '') + (mx < .16 ? 'left' : mx > .84 ? 'right' : ''); $('here').textContent = here ? `You are on ${here.id === 'volcano' ? 'the volcano' : 'the ' + here.name + ' island'}.` : 'You are at sea.'; $('seen').textContent = `You have seen ${met.size} of ${SPECIES.length} kinds of animal.`;
  chosen = null; $('pick').textContent = 'Choose a helipad to go there.'; $('pickWays').replaceChildren(); $('who').replaceChildren(); if (here && here.id !== 'volcano') animals(here.id); pins.forEach(b => b.setAttribute('aria-pressed', false)); $('closeMap').focus({ preventScroll: true });
}
const small = $('mini').firstElementChild.getContext('2d');
function mini() {
  const c = small, z = 2.1; c.save(); c.fillStyle = '#123f4c'; c.fillRect(0, 0, 300, 300); c.translate(150, 150); c.rotate(s.yaw - Math.PI); c.scale(z, z); c.drawImage(chart, -(s.x - X0) / 16, -(s.z - Z0) / 16);
  for (const b of beasties) { if (!b.sp.big && b.sp.L < 4) continue; const x = (b.x - s.x) / 16, y = (b.z - s.z) / 16; if (Math.hypot(x, y) > 68) continue; const after = b.state === 'hunt' || b.state === 'lunge'; c.beginPath(); c.arc(x, y, after ? 4.2 : b.sp.big ? 2.8 : 2, 0, 7); c.fillStyle = after ? '#ff3b1f' : b.sp.big ? '#ff9d2e' : '#f6ecd6'; c.fill(); if (b.sp.big) { c.lineWidth = .8; c.strokeStyle = '#1b120c'; c.stroke(); } }
  for (const p of world.stops) { let x = (p.x - s.x) / 16, y = (p.z - s.z) / 16; const l = Math.hypot(x, y); if (l > 64) { if (l > 190) continue; x *= 64 / l; y *= 64 / l; } c.save(); c.translate(x, y); c.rotate(Math.PI - s.yaw); c.beginPath(); c.arc(0, 0, 5.4, 0, 7); c.fillStyle = '#f2c230'; c.fill(); c.fillStyle = '#1b2418'; c.font = '800 8px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('H', 0, .5); c.restore(); }
  c.restore(); c.fillStyle = '#ffffff'; c.strokeStyle = '#1b2418'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 132); c.lineTo(163, 165); c.lineTo(150, 157); c.lineTo(137, 165); c.closePath(); c.stroke(); c.fill();
}

// ---- travelling
const TIPS = { heli: 'Arrow keys to fly, Space to go up, Q to go down. Put it down anywhere flat, then press E to get out.', drive: 'There are no roads. Nothing can hurt you in the car. Press E to get out.', fly: 'Hold Space to go up, Q to go down. Near the ground, press E to land.', walk: 'Hold Shift to run. You are not safe on foot, except near a helipad.', boat: 'Big things swim here, but they cannot reach you in the boat. Near a beach, press E to step ashore.' };
const TOUCH = { heli: 'Arrows to fly, Rise to go up, Sink to go down. Put it down anywhere flat, then tap Get out.', drive: 'There are no roads. Nothing can hurt you in the car.', fly: 'Hold Rise to go up, Sink to go down. Near the ground, tap Land here.', walk: 'You are not safe on foot, except near a helipad.', boat: 'Big things swim here, but they cannot reach you in the boat. Stop near a beach to step ashore.' };
function hint(text, sec = 8) { $('hint').textContent = text; hintUntil = performance.now() + sec * 1000; }
function board(state) { s = state; lookX = lookY = 0; camYaw = s.yaw; lifted = shake = 0; reach = 1; caught = null; $('caught').hidden = true; life.calm = Math.max(life.calm, 4); glass = null; worn = ''; dress(); woods.update(seat.position.set(s.x, s.y, s.z), detail, true); stop = null; }
function dress() { // the right body for the way you travel and the view you chose
  if (s.mode !== worn) behind = s.mode === 'heli'; /* every ride starts in eye view, except the helicopter: that one is only seen from behind */ worn = s.mode; $('viewer').hidden = worn === 'heli'; glass = null; $('glass').hidden = true; $('hud').classList.remove('glassed'); seat.visible = true; camera.near = .28; F.part.value = 0; $('binos').lastChild.textContent = 'Binoculars'; const r = own[worn]; for (const k in own) own[k].g.visible = k === worn; r.mine.visible = !behind; r.body.visible = behind; camera.fov = lens(); camera.updateProjectionMatrix(); $('viewer').textContent = behind ? 'Eye view' : 'Back view';
  for (const m in parked) { const c = s.rides?.[m], o = parked[m]; o.visible = !!c; if (c) { o.position.set(c.x, c.y, c.z); o.rotation.set(c.pitch, c.yaw + Math.PI, -c.roll); } }
  $('padRise').textContent = worn === 'walk' ? s.from === 'fly' ? 'Take off' : 'Jump' : 'Rise'; $('padRise').hidden = worn === 'boat' || worn === 'drive'; $('padSink').hidden = worn !== 'fly' && worn !== 'heli'; hint(worn === 'walk' && s.from === 'fly' ? coarse ? 'You landed. Tap Take off to fly again.' : 'You landed. Press Space to take off again.' : (coarse ? TOUCH : TIPS)[worn]);
}
// ---- binoculars: they work from anywhere. You stop steering and turn your eyes instead.
const LENS = 66, middle = b => b.y + (b.sp.kind === 'land' ? b.sp.hip * .95 : 0), bearing = b => { const dx = b.x - at.x, dz = b.z - at.z; return [Math.atan2(dx, dz), Math.atan2(middle(b) - at.y, Math.hypot(dx, dz))]; };
const CROWN = { araucaria: .9, redwood: 1.6, palm: .7, cycad: .1, horsetail: .1 }; // how much of the view a tree blocks at eye height
function screened(b) { const X = b.x - at.x, Z = b.z - at.z, l = Math.hypot(X, Z), seen = new Set(); for (let t = 0; t <= l; t += 100) for (const q of [[0, 0], [60, 60], [-60, 60]]) seen.add(Math.floor((at.x + X * t / l + q[0]) / 256) + ',' + Math.floor((at.z + Z * t / l + q[1]) / 256)); for (const k of seen) for (const [x, z, kind, tall] of world.plants.get(k) || []) { const u = (x - at.x) * X / l + (z - at.z) * Z / l; if (u > 26 && u < l - b.sp.L * .5 && Math.abs((x - at.x) * Z / l - (z - at.z) * X / l) < (CROWN[kind] ?? tall * .2)) return true; } return false; } // a tree stands in the way
function raise(on) {
  if (!on) { if (glass) { camYaw = s.yaw; lookX = lookY = 0; dress(); hintUntil = 0; } return; } if (caught || mapOpen || held) return;
  const d = camera.getWorldDirection(new THREE.Vector3()); let yaw = Math.atan2(d.x, d.z), pitch = clamp(Math.asin(d.y), -.5, .5), want = 6, most = 0; // start on the most interesting animal you are facing
  for (const b of beasties) { if (b.near < 8 || (b.sp.kind === 'sea' && b.y < -3.4)) continue; const [y, p] = bearing(b), off = Math.abs(Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw))); if (off > .8) continue; const score = Math.min(1, b.sp.L / b.near * 9) * (met.has(b.sp.id) ? 1 : 1.5) * (b.sp.big ? 1.3 : 1) * (1.2 - off); if (score > most && !hidden(toward.set(b.x - at.x, middle(b) - at.y, b.z - at.z))) { const open = screened(b) ? .3 : 1; if (score * open < most) continue; most = score * open; d.set(y, p, b.sp.L * .9 / b.near / Math.min(.6, camera.aspect * .85)); } }
  if (most) { yaw = d.x; pitch = d.y; want = clamp(LENS / (d.z * 57.3), 3, 14); } glass = { yaw, pitch, zoom: 1.5, want, on: null, seen: 0, by: 0, bp: 0 }; for (const k in keys) keys[k] = false;
  F.part.value = 24; $('glass').hidden = false; $('hud').classList.add('glassed'); seat.visible = false; camera.near = 1; $('binos').lastChild.textContent = 'Put away'; $('padRise').hidden = $('padSink').hidden = false; $('padRise').textContent = 'Closer'; $('padSink').textContent = 'Wider'; $('found').hidden = true;
}
function peer(dt) { // the view through them
  const g = glass, turn = dt * 1.1 / g.zoom; g.yaw -= ((keys.right ? 1 : 0) - (keys.left ? 1 : 0)) * turn; g.pitch += ((keys.up ? 1 : 0) - (keys.down ? 1 : 0)) * turn; g.want = clamp(g.want * Math.exp(((keys.rise ? 1 : 0) - (keys.sink ? 1 : 0)) * dt * 1.3), 2, 16); g.zoom += (g.want - g.zoom) * Math.min(1, dt * 5);
  camera.position.set(s.x, s.y + Math.max(own[s.mode].eye, 1.6), s.z); at.copy(camera.position); if (g.on) { const [y, p] = bearing(g.on); if (g.seen > 1) { g.yaw += Math.atan2(Math.sin(y - g.by), Math.cos(y - g.by)); g.pitch += p - g.bp; } g.by = y; g.bp = p; } g.pitch = clamp(g.pitch, -1.2, 1.2); // it walks, your eyes follow
  const t = performance.now() * .001, hand = (.0011 + Math.min(.0012, Math.abs(s.v) * .00006)) * (g.zoom < 5 ? 1 : 5 / g.zoom + .15); camera.quaternion.setFromEuler(e1.set(g.pitch + Math.sin(t * 1.1) * hand + Math.sin(t * 2.7) * hand * .4, g.yaw + Math.PI + Math.sin(t * .8 + 1) * hand, 0, 'YXZ')); camera.fov = LENS / g.zoom; camera.updateProjectionMatrix();
}
const DOES = { guard: 'It is keeping watch.', shadow: 'It is shadowing a herd.', dust: 'It is taking a dust bath.', groom: 'It is grooming a friend.', play: 'It is playing.', call: 'It is calling the herd.', huddle: 'It is sheltering with the herd.', wallow: 'It is cooling down in the mud.', mixed: 'It feeds in a mixed herd.', leap: 'It is leaping out of the water.' };
function spot() { // which animal is in the middle
  const g = glass; camera.getWorldDirection(ahead); let best = null, off = 1e9; for (const b of beasties) { if (b.sp.kind === 'sea' && b.y < -3.4) continue; toward.set(b.x - at.x, middle(b) - at.y, b.z - at.z); const l = toward.length(), a = Math.acos(clamp(toward.dot(ahead) / l, -1, 1)), room = LENS / g.zoom / 57.3 * .2 + Math.min(.5, b.sp.L * .35 / l); if (a > room || a / room > off || b.sp.L / l < LENS / g.zoom / 57.3 * .05 || hidden(toward)) continue; off = a / room; best = b; }
  if (best !== g.on) { g.on = best; g.seen = 0; } else if (best) g.seen++; const ok = best && g.seen > 3; $('found').hidden = !ok; $('power').textContent = `${g.zoom.toFixed(g.zoom < 10 ? 1 : 0)}×`; if (!ok) return;
  const p = best.sp, ft = v => Math.round(v * 3.281), far = ft(Math.hypot(best.near, best.y - at.y)); $('foundName').textContent = (best.young ? 'Young ' : '') + p.name; if (g.seen === 4) compare($('foundScale'), p, best.size < .8 ? best.size : 1); $('foundNote').textContent = `${far < 100 ? far : Math.round(far / 10) * 10} ft away. ${ft(p.L * (best.young ? best.size : 1))} ft ${p.kind === 'air' ? 'from wing tip to wing tip' : 'long'}${p.kind === 'land' ? `, ${Math.max(1, ft(p.hip * (best.young ? best.size : 1)))} ft at the hip` : ''}. ${p.big ? 'It hunts people.' : p.eats === 'plants' ? 'It eats plants.' : 'It will leave you alone.'} ${DOES[doing(best, life)] || ''}`; if (g.seen === 4) { meet(p, true); guideTo.once(p.id, 2, 8); }
}
const lens = () => behind ? CHASE[worn][4] : { walk: 54, drive: 58 }[worn] || own[worn].fov;
function changeView() { if (s.mode === 'heli') return; behind = !behind; camYaw = s.yaw; dress(); hintUntil = performance.now(); }
function offer() { // the one thing you can do here besides moving
  if (caught) return null; if (s.mode === 'fly') return s.landing ? ['Landing', null] : sim.canLand(s, world) ? ['Land here', () => sim.land(s, world)] : null;
  if (s.mode === 'walk') { const m = sim.nearRide(s); return m ? [`Get in ${sim.rideName(m)}`, () => sim.getIn(s, m)] : s.from === 'fly' && !coarse ? ['Take off', () => sim.takeOff(s)] : null; }
  return sim.wayOut(s, world) ? [s.mode === 'boat' ? 'Step ashore' : 'Get out', () => sim.getOut(s, world)] : null;
}
function act() { offer()?.[1]?.(); if (s.mode !== worn) dress(); }
const fade = then => { $('fade').classList.add('on'); setTimeout(() => { then(); setTimeout(() => $('fade').classList.remove('on'), 120); }, 360); };
function travel(p, mode) { showMap(false); fade(() => board(sim.depart(p, mode, world))); }
function begin(id) { const p = world.stops.find(q => q.id === id); home = p; playing = true; guideTo.visit(); $('menu').hidden = true; $('hud').hidden = false; place = null; try { audio ||= sound(world); audio.pause(false); } catch (e) { console.warn('No sound', e); } fade(() => board(sim.arrive(p))); }
let home = world.stops[2];
const FAMOUS = ['coelophysis', 'plateosaurus', 'herrerasaurus', 'dilophosaurus', 'cryolophosaurus', 'dimorphodon', 'brachiosaurus', 'stegosaurus', 'allosaurus', 'diplodocus', 'archaeopteryx', 'iguanodon', 'utahraptor', 'deinonychus', 'baryonyx', 'acrocanthosaurus', 'tyrannosaurus', 'triceratops', 'velociraptor', 'spinosaurus', 'ankylosaurus', 'parasaurolophus', 'quetzalcoatlus', 'mosasaurus'], rank = p => { const i = FAMOUS.indexOf(p.id); return i < 0 ? 99 : i; }, namesOf = id => SPECIES.filter(p => p.land === id).sort((p, q) => rank(p) - rank(q)).map(p => p.name).join(', ');
$('islands').replaceChildren(...ISLANDS.map(p => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${p.name}</b><em>${p.when}</em><small>${p.note}</small><small class="names">${namesOf(p.id)}</small>`; b.onclick = () => begin(p.id); return b; }));
$('act').onclick = () => { act(); $('act').blur(); }; $('binos').onclick = () => { raise(!glass); $('binos').blur(); }; $('viewer').onclick = () => { raise(false); changeView(); $('viewer').blur(); };
function hold(on) { held = on; $('paused').hidden = !on; for (const k in keys) keys[k] = false; audio?.pause(on || !playing || document.hidden); if (on) $('resume').focus(); }
$('pause').onclick = () => hold(true); $('resume').onclick = () => hold(false);
$('restart').onclick = () => { playing = false; raise(false); guideTo.hush(); hold(false); for (const k in own) own[k].g.visible = false; for (const k in parked) parked[k].visible = false; $('card').classList.remove('on'); $('danger').classList.remove('on'); $('edge').style.opacity = 0; place = null; caught = null; $('caught').hidden = true; $('hud').hidden = true; $('menu').hidden = false; ghost = null; document.querySelector('#islands button').focus(); };
$('openMap').onclick = $('mini').onclick = () => { if (!caught) showMap(true); }; $('closeMap').onclick = () => showMap(false);
if (innerWidth < 760) $('paused').insertBefore($('sounds'), $('paused').lastChild); // no room for them in the corner
for (const [id, name] of [['music', 'Music'], ['nature', 'Sounds'], ['guide', 'Guide']]) { const set = on => { $(id).setAttribute('aria-pressed', on); $(id).textContent = `${name} ${on ? 'on' : 'off'}`; id === 'guide' ? guideTo.turn(on) : audio?.mute(id, !on); }; $(id).onclick = () => { set($(id).getAttribute('aria-pressed') !== 'true'); $(id).blur(); }; }

// ---- what the animals do to you
const voiceOf = p => p.kind === 'air' ? 'air' : p.kind === 'sea' ? 'sea' : /^(tube|helmet|comb)$/.test(p.shape.crest) && p.plan === 'ornithopod' ? 'horn' : p.L < 4 ? 'small' : p.eats === 'meat' ? 'hunter' : 'giant';
const a = n => (/^[aeiou]/i.test(n) ? 'An ' : 'A ') + n;
function heard(e) {
  const b = e.b, p = b.sp, d = Math.hypot(b.near, b.y - s.y), side = clamp(-((b.x - s.x) * Math.cos(camYaw) - (b.z - s.z) * Math.sin(camYaw)) / Math.max(12, d), -.9, .9), far = (p.L > 6 ? 420 : 170), near = Math.pow(clamp(1 - d / far), 1.8);
  if (e.type === 'seen' && near > .05 && !caught) audio?.sting(); if (e.type === 'call' || e.type === 'seen') audio?.voice(voiceOf(p), p.L, near * (e.type === 'seen' ? 1 : .55) * (p.kind === 'sea' && b.y < -1 ? .4 : 1), side, e.type === 'seen');
  else if (e.type === 'breach' || e.type === 'crash') { surf.burst(b, e.type === 'crash'); const loud = clamp(1 - d / 520) ** 1.6 * clamp(p.L / 12, .4, 1.3); if (loud > .02) audio?.splash(loud * (e.type === 'crash' ? 1 : .5)); if (e.type === 'breach' && playing && !caught && !life.threat && d < 330) { camera.getWorldDirection(ahead); toward.set(b.x - at.x, b.y - at.y, b.z - at.z); if (toward.dot(ahead) / toward.length() > .7 && !guideTo.once('do-leap', 2, 3) && !guideTo.talking && !met.has(p.id) && performance.now() > cardUntil) meet(p); } }
  else if (e.type === 'squeak') audio?.voice('small', 2.5, near * .5, side); else if (e.type === 'dust' || e.type === 'mud') { if (d < 260) clouds.add(b, e.type === 'mud'); }
  else if (e.type === 'step') { const q = Math.pow(clamp(1 - d / (40 + p.L * 5)), 2) * clamp(p.L / 14, .35, 1.3); if (q > .02) audio?.thud(q * .8); if (d < 30 && p.L > 9) shake = Math.max(shake, (1 - d / 30) * .22 * clamp(p.L / 14, .5, 1.3)); }
  else if (e.type === 'bite') { raise(false); audio?.voice(voiceOf(p), p.L, .9, side, true); if (p.kind === 'sea') audio?.splash(1); flash = .6; tell(`${a(p.name)} ${{ drive: 'rammed the car', boat: 'hit the boat', fly: 'struck your wing', heli: 'hit the helicopter' }[s.mode]}. ${s.mode === 'fly' ? 'Hold on and fly clear.' : 'You are safe in here. Keep moving.'}`); }
  else if (e.type === 'eaten' && !caught) { raise(false); caught = { b, t: 0, near: behind }; flash = 1; audio?.voice(voiceOf(p), p.L, 1, side, true); if (p.kind === 'sea') audio?.splash(1); if (coarse) navigator.vibrate?.(200); $('caughtBy').textContent = `${a(p.name)} got you`; $('caughtNote').textContent = p.kind === 'sea' ? 'Stay well back from the water when something is swimming there.' : p.kind === 'air' ? 'Big flyers can take you in the open. Get in a vehicle when you hear one.' : p.run > 8.6 ? 'It is faster than you. Stay close to your vehicle and get in early.' : 'You can outrun it if you start early. Hold Shift to run.'.replace('Hold Shift to run.', coarse ? '' : 'Hold Shift to run.'); meet(p, true); }
}
let flash = 0, told = 0; const tell = text => { $('danger').textContent = text; $('danger').classList.add('on'); told = performance.now() + 3200; };
function back() { if (!caught) return; const p = world.stops.reduce((m, q) => Math.hypot(q.x - s.x, q.z - s.z) < Math.hypot(m.x - s.x, m.z - s.z) ? q : m); fade(() => board(sim.depart(p, 'walk', world))); }
$('again').onclick = back;
// The first time you see a kind of animal, a card tells you what it is
function meet(p, quiet) { if (met.has(p.id)) return; met.add(p.id); save(); if (p.L > 9 && !p.big) audio?.wonder(); cardIs = quiet ? '' : p.id; guideTo.met(quiet && !glass ? null : p, met.size); if (!quiet) card(p.name, `${Math.round(p.L * 3.281)} feet ${p.kind === 'air' ? 'from wing tip to wing tip' : 'long'}. ${p.note}`, `${met.size} of ${SPECIES.length} seen`, 7500, true); if (!quiet) compare($('cardScale'), p); }
// The animal beside your car and you, all to the same scale
const shadows = new Map(), flatten = (o, top) => { const out = [], v = new THREE.Vector3(), M = new THREE.Matrix4(); o.updateWorldMatrix(true, true); const inv = o.matrixWorld.clone().invert(); o.traverse(m => { if (!m.isMesh || m.userData.blur || m.material.opacity < .5) return; const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count; M.multiplyMatrices(inv, m.matrixWorld); for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(M); out.push(top ? v.x : v.z, top ? v.z : v.y); } }); return out; };
const outline = (key, make) => { if (!shadows.has(key)) { const a = make(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); } shadows.set(key, { a, x0, y0, w: x1 - x0, h: y1 - y0 }); } return shadows.get(key); };
function compare(canvas, p, size = 1) {
  const beast = outline(p.id, () => { const g = herd.setOf(p).meshes[1].geometry; return flatten(new THREE.Mesh(g, new THREE.MeshBasicMaterial()), p.kind === 'air'); }), car = outline('car', () => flatten(own.drive.body)), you = outline('you', () => flatten(own.walk.body)), W = canvas.width, H = canvas.height, c = canvas.getContext('2d'), gap = .8;
  const wide = beast.w * size + car.w + you.w + gap * 2, k = Math.min((W - 8) / wide, (H - 8) / Math.max(beast.h * size, 1.9)); let x = (W - wide * k) / 2; c.clearRect(0, 0, W, H);
  for (const [o, colour, z] of [[you, '#ffb52e', 1], [car, '#8fd0c4', 1], [beast, '#f6ecd6', size]]) { c.fillStyle = c.strokeStyle = colour; c.lineWidth = .8; for (let i = 0; i < o.a.length; i += 6) { c.beginPath(); for (let j = 0; j < 6; j += 2) { const X = x + (o.a[i + j] - o.x0) * k * z, Y = H - 4 - (o.a[i + j + 1] - o.y0) * k * z; j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.fill(); c.stroke(); } x += (o.w * z + gap) * k; }
  canvas.hidden = false; canvas.setAttribute('aria-label', `${p.name} beside a person and a car, drawn to the same scale`);
}
function card(name, note, more = '', ms = 5200, side = false) { $('card').classList.toggle('side', side); $('cardScale').hidden = true; $('cardName').textContent = name; $('cardNote').textContent = note; $('cardMore').textContent = more; $('card').classList.add('on'); cardUntil = performance.now() + ms; }

// What the guide says is written out too, unless the card already says it
const guideTo = guide((id, done, begun) => { if (audio) audio.radio(id, done, begun, done); else done(); }, (text, id) => { const isle = text && ISLANDS.find(p => p.id === id); if (isle) { place = isle; cardIs = id; card(isle.name, isle.note, isle.when); } const onCard = id && id === cardIs && performance.now() < cardUntil; if (onCard) cardUntil = Math.max(cardUntil, performance.now() + 2500 + text.length * 75); $('radio').hidden = !text || onCard; $('radioText').textContent = text; }, () => audio?.silence());
const plantsNear = function* (x, z) { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) yield* world.plants.get((Math.floor(x / 256) + a) + ',' + (Math.floor(z / 256) + b)) || []; };
const MAPK = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'rise', KeyQ: 'sink', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => {
  if (!playing || e.metaKey || e.ctrlKey || e.altKey) return; if (caught && !held) { if ((e.code === 'Space' || e.code === 'KeyE') && caught.t > 1.6 && !e.repeat) { e.preventDefault(); back(); } if (e.code !== 'KeyP' && e.code !== 'Escape') return; }
  if (e.code === 'KeyP' || (e.code === 'Escape' && !mapOpen && !glass)) { if (!e.repeat && !mapOpen) hold(!held); return; } if (held) return; if (e.code === 'KeyM' || (e.code === 'Escape' && mapOpen)) { if (!e.repeat) showMap(!mapOpen); return; } if (mapOpen) return; if ((e.code === 'KeyB' || (e.code === 'Escape' && glass)) && !e.repeat) { raise(!glass); return; }
  const k = MAPK[e.code]; if (k) { if (e.target instanceof HTMLButtonElement) e.target.blur(); keys[k] = true; e.preventDefault(); } if (e.repeat || glass) return;
  if (e.code === 'KeyE') act(); if (e.code === 'KeyV') changeView(); const m = stop && sim.choices(stop, s.mode)[+e.key - 1]; if (m) travel(stop, m);
});
addEventListener('keyup', e => { if (MAPK[e.code]) keys[MAPK[e.code]] = false; }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.querySelectorAll('[data-key]').forEach(b => { const k = b.dataset.key, off = () => keys[k] = false; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); keys[k] = true; }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = off; b.oncontextmenu = e => e.preventDefault(); });
$('view').onpointerdown = e => { $('view').setPointerCapture(e.pointerId); }; $('view').onpointermove = e => { if (!playing || !e.buttons) return; if (glass) { const k = camera.fov / 57.3 / innerHeight; glass.yaw -= e.movementX * k; glass.pitch -= e.movementY * k; return; } lookX = clamp(lookX - e.movementX * .0042, -2.6, 2.6); lookY = clamp(lookY - e.movementY * .0034, -.9, 1.1); lookAt = performance.now(); };

$('view').addEventListener('wheel', e => { if (glass) glass.want = clamp(glass.want * Math.exp(-e.deltaY * .002), 2, 16); }, { passive: true });
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(sharp); renderer.setSize(w, h, false); camera.aspect = w / h; own.fly.fit(w / h); camera.updateProjectionMatrix(); sea.size(Math.round(w * sharp * .5), Math.round(h * sharp * .5)); } addEventListener('resize', resize); resize();
document.addEventListener('visibilitychange', () => { audio?.pause(document.hidden || held || !playing); last = performance.now(); frames = 0; });
$('view').addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => { if (renderer.getContext().isContextLost()) { $('hud').hidden = true; $('menu').hidden = false; $('start').hidden = false; window.gameProblem?.('The graphics stopped, which can happen after a computer sleeps. Try again to reload.'); } }, 4000); });

// ---- every frame
const at = new THREE.Vector3(), shadowAt = new THREE.Vector3(1e9, 0, 0); let last = performance.now(), frames = 0, slow = 0, shown = 0, ghost = null;
function draw(dt) {
  camera.getWorldPosition(at); const cam = { position: at, fov: camera.fov, aspect: camera.aspect, getWorldDirection: v => camera.getWorldDirection(v) };
  land.update(cam, detail); woods.update(at, detail, false, glass ? 9 : 1); showWeather(dt); { F.veil.value = playing && behind && !glass && !caught ? Math.hypot(CHASE[worn][0], CHASE[worn][1]) * .93 : 0; leaves.material.uniforms.mid.value.set(playing ? s.x : at.x, playing ? s.z : at.z); } plume.update(); pads.update(at); herd.update(beasties, world, glass ? Math.max(2.1, glass.zoom) : 1.6); sea.frame++; sea.material.uniforms.mirror.value = at.y < 420 && detail > .5 ? 1 : 0; leaves.visible = !glass && at.y - world.height(at.x, at.z) < 30;
  const seen = glass?.on, eye = seen ? toward.set(seen.x, seen.y, seen.z) : at; // shadows fall where you are looking
  if (shadowAt.distanceTo(eye) > 22) { shadowAt.copy(eye); const d = seen ? new THREE.Vector3(seen.x - at.x, 0, seen.z - at.z) : camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(rear.on ? 30 : 85); sun.target.position.set(at.x + d.x, Math.max(0, world.height(at.x + d.x, at.z + d.z)), at.z + d.z); sun.position.copy(sun.target.position).addScaledVector(L.SUN, 420); renderer.shadowMap.needsUpdate = true; }
  else if (herd.moving && ++fresh % (detail > .7 ? 2 : 4) === 0) renderer.shadowMap.needsUpdate = true; // moving animals, moving shadows
  if (rear.on) { rear.shoot(); land.update(cam, detail); }
  renderer.render(scene, camera); if (rear.on) rear.show();
}
// The rear camera: comes on by itself when something chases your vehicle from behind. Left is left, as in a real mirror.
// It is drawn on the same canvas first, copied, and laid over the view flipped: a separate target would need every material built twice
const rear = (() => {
  const box = $('rear'), eye = new THREE.PerspectiveCamera(44, 2.2, .3, camera.far), flat = new THREE.Scene(), lensless = new THREE.Camera(), from = { heli: [7.5, 1.6], drive: [2.4, 1.7], fly: [1.6, 1], boat: [4.6, 2] }; eye.rotation.order = 'YXZ'; eye.layers.enable(1);
  const look = new THREE.ShaderMaterial({ uniforms: { map: { value: null } }, vertexShader: 'varying vec2 at; void main() { at = vec2(1. - uv.x, uv.y); gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 at; void main() { gl_FragColor = vec4(texture2D(map, at).rgb, 1.); }', depthTest: false, depthWrite: false, toneMapped: false }), pane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), look); pane.frustumCulled = false; flat.add(pane);
  let until = 0, turn = 0, tilt = 0, odd = 0, w = 0, h = 0, left = 0, low = 0, copy = null; const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const all = { on: false, eye, watch(now, dt) {
    const b = life.threat, can = playing && from[s.mode] && !caught && !glass; if (can && b) { const off = wrap(Math.atan2(b.x - s.x, b.z - s.z) - s.yaw - Math.PI); if (Math.abs(off) < 1.4) until = now + 2500; }
    const on = !!can && now < until; if (on !== all.on) { all.on = on; box.hidden = !on; turn = tilt = odd = 0; shadowAt.x = 1e9; } if (!on) return;
    const q = Math.min(1, dt * 3), [back, up] = from[s.mode], x = s.x - Math.sin(s.yaw) * back, z = s.z - Math.cos(s.yaw) * back; eye.position.set(x, Math.max(s.y + up, Math.max(0, world.height(x, z)) + .8), z);
    if (b) { const d = Math.max(1, Math.hypot(b.x - x, b.z - z)); turn += (clamp(wrap(Math.atan2(b.x - x, b.z - z) - s.yaw - Math.PI), -.6, .6) - turn) * q; tilt += (clamp(Math.atan2(b.y + b.sp.L * .14 - eye.position.y, d), -.6, .7) - tilt) * q; eye.fov += (clamp(Math.atan2(b.sp.L * .5, d) * 115, 15, 50) - eye.fov) * q; }
    eye.rotation.set(tilt, s.yaw + turn, 0); // a camera looks along -z, so this already faces backwards
  }, shoot() {
    const r = box.getBoundingClientRect(), e = box.clientLeft; left = r.left + e; low = innerHeight - r.bottom + e; w = box.clientWidth; h = box.clientHeight; const W = Math.floor(w * sharp), H = Math.floor(h * sharp);
    if (!copy || copy.image.width !== W || copy.image.height !== H) { copy?.dispose(); copy = new THREE.FramebufferTexture(W, H); copy.minFilter = copy.magFilter = THREE.LinearFilter; look.uniforms.map.value = copy; odd = 0; }
    if (odd++ % 2) return; // every second frame is plenty for a small picture
    const veil = F.veil.value, mirror = sea.material.uniforms.mirror.value, due = renderer.shadowMap.needsUpdate; F.veil.value = 0; sea.material.uniforms.mirror.value = 0; renderer.shadowMap.needsUpdate = false; seat.visible = false; eye.aspect = w / h; eye.updateProjectionMatrix(); eye.updateMatrixWorld(); land.update(eye, detail);
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true); renderer.render(scene, eye); renderer.copyFramebufferToTexture(copy); renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight);
    F.veil.value = veil; sea.material.uniforms.mirror.value = mirror; renderer.shadowMap.needsUpdate = due; seat.visible = true;
  }, show() { renderer.autoClear = false; renderer.setViewport(left, low, w, h); renderer.render(flat, lensless); renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.autoClear = true; } };
  return all;
})();
// The view from behind. Far back with a long lens: a wide lens close by makes the car look as big as a dinosaur. How far back, how far up, how far to the right, the height it looks at, and the lens
const CHASE = { heli: [20, 6.6, 0, 3, 48], drive: [20, 4.4, 0, 2.1, 32], fly: [19, 4, 0, 1.6, 46], boat: [18.5, 4.4, 0, 1.6, 38], walk: [12, 1.9, 1.3, 1.9, 29] }, aim = new THREE.Vector3(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler();
function follow(dt) {
  const [back, up, aside, high] = CHASE[s.mode], side = aside * Math.min(1, camera.aspect * .6), turn = Math.atan2(Math.sin(s.yaw - camYaw), Math.cos(s.yaw - camYaw)); camYaw += turn * Math.min(1, dt * (s.mode === 'walk' ? 6 : 3.6));
  const wide = caught ? 1.2 + caught.b.sp.L * .15 : 1, yaw = camYaw + lookX + (caught ? caught.t * .16 : 0), far = Math.hypot(back, up) * wide, base = Math.atan2(up, back) - lookY * .9 - (s.mode === 'heli' ? 0 : s.pitch * .75) + (caught ? .12 : 0); aim.set(s.x - Math.cos(yaw) * side, s.y + high, s.z + Math.sin(yaw) * side); if (caught) aim.lerp(at.set(caught.b.x, caught.b.y + caught.b.sp.L * .15, caught.b.z), Math.min(.5, caught.t * .5));
  const free = a => { const c = Math.cos(a) * far, h = Math.sin(a) * far; for (let i = 1; i <= 14; i++) { const t = i / 14; if (sim.inside(world, aim.x - Math.sin(yaw) * c * t, aim.y + h * t, aim.z - Math.cos(yaw) * c * t, .15 + .4 * t)) return (i - 1) / 14; } return 1; };
  let best = 0, most = -1; for (const l of [0, .2, .4, .6, .8, 1]) { const f = free(clamp(base + l, -.35, 1.4)); if (f > most + .08) { most = f; best = l; } if (f === 1) break; }
  lifted += (best - lifted) * Math.min(1, dt * 3); const a = clamp(base + lifted, -.35, 1.4), f = Math.max(.14, free(a)); reach = f < reach ? f : Math.min(f, reach + dt * .9);
  const c = Math.cos(a) * far * reach, y = aim.y + Math.sin(a) * far * reach, x = aim.x - Math.sin(yaw) * c, z = aim.z - Math.cos(yaw) * c;
  let low = Math.max(0, world.height(x, z)); for (let i = 0; i < 8; i++) low = Math.max(low, world.height(x + Math.cos(i * .785) * .6, z + Math.sin(i * .785) * .6));
  camera.position.set(x, Math.max(y, low + .4), z); camera.lookAt(aim.x, aim.y + .35, aim.z); if (s.mode === 'fly' || s.mode === 'heli') camera.rotateZ(-s.roll * .25);
  own[s.mode].body.visible = !caught && camera.position.distanceTo(aim) > .9;
}
const blob = (() => { const n = 8, c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#000'); g.addColorStop(.45, '#000b'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const geo = new THREE.PlaneGeometry(1, 1, n, n), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: false })), flat = geo.attributes.position.array.slice(), p = geo.attributes.position; m.frustumCulled = false; m.layers.set(1); scene.add(m);
  m.lay = () => { const [w, l] = { heli: [5, 12], drive: [2.9, 5.2], fly: [11, 4.5], boat: [3, 9], walk: [1, 1] }[s.mode], ground = Math.max(0, world.height(s.x, s.z)), up = s.y - ground, f = Math.sin(s.yaw), h = Math.cos(s.yaw), mid = s.mode === 'boat' ? 1.8 : s.mode === 'heli' ? -1.5 : 0; m.visible = behind && playing && !caught && up < 260; if (!m.visible) return; m.material.opacity = .55 * smooth(260, 20, up);
    for (let i = 0; i < p.count; i++) { const a = flat[i * 3] * w, b = flat[i * 3 + 1] * l + mid, X = s.x - h * a + f * b, Z = s.z + f * a + h * b; p.setXYZ(i, X, (s.mode === 'boat' ? .12 : Math.max(.12, world.height(X, Z))) + .2, Z); } p.needsUpdate = true; }; return m; })();
function pose(dt) {
  const r = own[s.mode], idle = performance.now() - lookAt > 1400; if (idle && Math.abs(s.v) > 2) { lookX *= 1 - Math.min(1, dt * 1.6); lookY *= 1 - Math.min(1, dt * 1.6); }
  if (s.hit > 1.5) { shake = Math.min(1, shake + s.hit * .05); audio?.knock(s.hit); } s.hit = 0; shake *= Math.exp(-dt * 6);
  if (glass) { blob.visible = false; return peer(dt); } const view = behind || caught; seat.position.set(s.x, s.y + (view ? r.out : r.eye), s.z); seat.rotation.set(s.pitch, s.yaw + Math.PI, -s.roll); blob.lay();
  if (view) follow(dt); else { camYaw = s.yaw; const bob = s.mode === 'walk' ? Math.sin(s.far * 4.2) * Math.min(.03, Math.abs(s.v) * .006) : 0; camera.position.copy(seat.position); camera.position.y += bob; camera.quaternion.copy(seat.quaternion).multiply(q1.setFromEuler(e1.set(0, 0, s.roll * .55, 'XYZ'))).multiply(q1.setFromEuler(e1.set(lookY + (s.mode === 'fly' ? -.09 : s.mode === 'heli' ? -s.pitch * .6 - .07 : -.05), lookX - s.turn * .1, 0, 'YXZ'))); }
  if (shake > .01) { const t = performance.now() * .05; camera.position.y += Math.sin(t * 1.3) * shake * .14; camera.rotateZ(Math.sin(t) * shake * .02); }
}
function menuView(dt) { // behind the menu: a herd going about its day
  if (!ghost) { const b = life.list.find(b => b.sp.id === 'brachiosaurus'); let most = -1e9, spot = null; for (let i = 0; i < 24; i++) { const q = i * .262, x = b.x + Math.sin(q) * 34, z = b.z + Math.cos(q) * 34, y = world.height(x, z); if (y < 1) continue; const crowd = life.list.reduce((n, o) => n + (o !== b && o.sp.kind === 'land' && Math.hypot(o.x - x, o.z - z) < 20 + o.sp.L * .7 ? 1 : 0), 0), score = 10 - Math.abs(y - b.y) + 4 * Math.cos(q - 2.3) - crowd * 20; if (score > most || !spot) { most = score; spot = { x, z }; } } ghost = { mode: 'none', x: spot.x, z: spot.z, y: 500, v: 0, yaw: 0, look: b }; woods.update(at.set(spot.x, 0, spot.z), detail, true); }
  life.calm = 1; beasties = life.update(dt, ghost); if (beasties.some(o => o.sp.kind === 'land' && o.near < 5 + o.sp.L * .62)) ghost = { ...ghost, moved: (ghost.moved || 0) + dt }; if (ghost.moved > .4) { ghost = null; return; } const t = L.time.value * .02, x = ghost.x + Math.sin(t) * 5, z = ghost.z + Math.cos(t) * 5, b = ghost.look; ghost.tx = mix(ghost.tx ?? b.x, b.x, dt); ghost.tz = mix(ghost.tz ?? b.z, b.z, dt); camera.position.set(x, world.height(x, z) + 3.4, z); camera.lookAt(ghost.tx, b.y + .5, ghost.tz); blob.visible = false; draw(dt);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000), real = now - last; last = now; L.time.value += dt; if (!playing) { rear.watch(now, dt); if ($('demoBox').open) return; return menuView(dt); } // the demo video gets the graphics to itself
  const k = glass ? { steer: 0, gas: 0, rise: false, sink: false, run: false } : { steer: (keys.right ? 1 : 0) - (keys.left ? 1 : 0), gas: (keys.up ? 1 : 0) - (keys.down ? 1 : 0), rise: !!keys.rise, sink: !!keys.sink, run: coarse || !!keys.run };
  if (!mapOpen && !held) advance(dt, k);
  if (s.mode !== worn) dress(); if (s.mode === 'walk' && !s.air && Math.abs(s.far - stepAt) > .75 + Math.abs(s.v) * .06) { stepAt = s.far; audio?.foot(); }
  own[s.mode].update(s, k, dt); pose(dt); rear.watch(now, dt); foam.update(s, dt); dust.update(s, dt); const w = life.threat; life.far = glass ? 1.7 : 1; audio?.update(s, k, w && !caught ? clamp(1.15 - w.near / 110, .15, 1) : 0, caught || s.safe ? 0 : dread());
  if (!mapOpen && !held) guideTo.update(dt, s, { threat: w, caught, plants: plantsNear, stops: world.stops, yaw: glass ? glass.yaw : camYaw, glass });
  flash = Math.max(0, flash - dt * .8); $('edge').style.opacity = caught ? Math.min(1, .5 + caught.t * .3) : Math.max(flash, w ? clamp(.75 - w.near / 130, 0, .6) * (s.mode === 'walk' ? 1 : .45) : 0);
  if (now - shown > 120) { shown = now; interfaceUpdate(now); } draw(dt);
  // Slower computer: draw fewer pixels first, then a shorter forest
  if (!document.hidden && real < 400) { slow += real; if (++frames === 90) { const ms = slow / 90; if (ms > 24 && sharp > .8) { sharp = Math.max(.75, sharp * .82); resize(); } else if (ms > 24 && detail > .5) detail = Math.max(.5, detail - .2); frames = slow = 0; } }
}
const dread = () => { let q = 0; for (const b of beasties) if (b.sp.big && (b.sp.kind !== 'sea' || s.mode === 'boat')) q = Math.max(q, 1 - b.near / (b.sp.kind === 'land' ? 190 : 130)); return q * (s.mode === 'heli' ? .5 : 1); }; // a hunter is near
function advance(dt, k) {
  beasties = life.update(dt, s); for (const e of life.events) heard(e);
  if (caught) { caught.t += dt; F.part.value = 22; const b = caught.b; b.state = 'idle'; b.t = 3; b.v *= .9; b.neck = .8; b.jaw = .5 + .5 * Math.sin(caught.t * 9); if (caught.t > 1.5 && $('caught').hidden) { $('caught').hidden = false; $('again').focus(); } return; }
  for (let left = dt; left > 1e-4; left -= 1 / 60) sim.step(s, k, Math.min(left, 1 / 60), world);
}
// Something worth a word: what the animals near you are doing, and the weather
function remark(b) { const w = doing(b, life); if (!w || w === 'hunt' || guideTo.talking) return false; return guideTo.once('do-' + w, 1, 3); }
function watch() {
  if (life.threat || caught || guideTo.talking || s.mode === 'heli' && !s.on) return; const { rain, heat } = life.sky; if (rain > .15 && rain < .6 && life.sky.kind === 'rain' && guideTo.once('rain', 1, 4)) return; if (heat > .3 && guideTo.once('hot', 1, 4)) return;
  camera.getWorldDirection(ahead); for (const b of beasties) { if (b.sp.kind !== 'land' || b.near > 45 + b.sp.L * 6 || !doing(b, life)) continue; toward.set(b.x - at.x, b.y + 1 - at.y, b.z - at.z); if (toward.dot(ahead) / toward.length() < .85 || hidden(toward)) continue; if (remark(b)) return; }
}
function showWeather(dt) {
  const { rain, heat } = life.sky; renderer.toneMappingExposure = CLEAR - .15 * rain + .1 * heat * (1 - rain); sun.intensity = 3.6 * (1 - .5 * rain); glow.intensity = 1.35 + .6 * rain; drops.show(rain); clouds.update(dt); surf.update(dt, beasties); audio?.rain(rain);
  let m = null, d = 1e9; for (const q of life.mud) { const l = Math.hypot(q[0] - at.x, q[1] - at.z); if (l < d) { d = l; m = q; } } if (m) leaves.material.uniforms.mud.value.set(m[0], m[1], m[2] * .92);
}
const toward = new THREE.Vector3(), ahead = new THREE.Vector3();
function interfaceUpdate(now) {
  mini(); $('speed').textContent = Math.round(Math.abs(s.v) * 2.237); const up = s.y - Math.max(0, world.height(s.x, s.z)), ft = v => Math.round(v * 3.281 / 10) * 10;
  $('more').textContent = s.mode === 'fly' || s.mode === 'heli' ? s.on && s.mode === 'heli' ? 'Landed' : `${ft(up)} ft above ${world.height(s.x, s.z) < 0 ? 'the sea' : 'ground'}${s.vy > .9 ? ', rising' : s.vy < -2.2 ? ', sinking' : ''}` : s.mode === 'drive' && s.v < -.5 ? 'Reversing' : s.mode === 'boat' ? '' : `${ft(s.y)} ft elevation`;
  const p = landAt(s.x, s.z); $('where').textContent = p ? p.name || 'The volcano' : 'At sea'; $('area').textContent = p ? p.when || '' : '';
  const w = caught ? null : life.threat; if (w) { const foot = s.mode === 'walk'; $('danger').textContent = `${w.sp.name} is ${w.sp.kind === 'air' ? 'diving at' : 'hunting'} you, ${Math.round(w.near * 3.281 / 10) * 10} ft away. ${foot ? w.sp.kind === 'sea' ? 'Get away from the water!' : sim.nearRide(s) ? 'Get in!' : 'Run for your vehicle or a helipad!' : 'You are safe in here.'}`; $('danger').classList.toggle('foot', foot); $('danger').classList.add('on'); told = now + 400; } else if (caught || now > told) $('danger').classList.remove('on');
  if (glass) { spot(); if (glass.on) remark(glass.on); return; }
  if (now > cardUntil) { $('card').classList.remove('on'); if (p && p !== place && p.name && !w && !caught && !guideTo.on) { place = p; cardIs = p.id; card(p.name, p.note, p.when); } else if (now > cardUntil + 1200 && !w && !caught && !(guideTo.on && guideTo.talking)) { camera.getWorldDirection(ahead); let pick = null, d = 1e9; for (const b of beasties) { if (met.has(b.sp.id) || b.near > 35 + b.sp.L * 5.5 || b.near > d || (b.sp.kind === 'sea' && b.y < -3.4)) continue; toward.set(b.x - at.x, b.y + b.sp.L * .15 - at.y, b.z - at.z); const l = toward.length(); if (toward.dot(ahead) / l < .82 || hidden(toward)) continue; d = b.near; pick = b; } if (pick) meet(pick.sp); } } if (!p) place = null;
  watch(); const o = offer(); $('act').hidden = !o; if (o && offered !== o[0]) $('act').lastChild.textContent = offered = o[0]; $('act').disabled = !!o && !o[1];
  const q = caught ? null : sim.stopAt(s, world.stops), id = q && q.id + s.mode; if (id !== (stop && stop.id + interfaceUpdate.mode)) { stop = q; interfaceUpdate.mode = s.mode; if (q) { $('stopName').textContent = `${nameOf(q.id)} helipad. Change how you travel:`; wayButtons($('stopWays'), q, sim.choices(q, s.mode), true); } }
  if (s.mode === 'fly' && !s.landing && !stop && !held && !mapOpen && now > hintUntil + 30000) hint(coarse ? 'Rise: go up. Sink: go down.' : 'Space: go up. Q: go down.', 5);
  const aloft = s.mode === 'heli' && !s.on && !caught; $('lift').hidden = !aloft; // how to go down stays up until you have landed
  $('stop').hidden = !stop; $('hint').hidden = aloft || !!stop || !$('radio').hidden || now > hintUntil || !!w || !!caught;
}
const hidden = v => { for (let i = 1; i < 12; i++) { const t = i / 12; if (world.height(at.x + v.x * t, at.z + v.z * t) > at.y + v.y * t + .5) return true; } return false; }; // a hill is in the way
if (local) window.dino = { rear, world, life, sim, THREE, scene, camera, renderer, own, parked, herd, met, heard, get audio() { return audio; }, get s() { return s; }, get caught() { return caught; }, get beasties() { return beasties; }, get glass() { return glass; }, raise, guide: guideTo, get info() { return { sharp, detail, calls: renderer.info.render.calls, tri: renderer.info.render.triangles }; }, set behind(v) { behind = v; dress(); }, look(x, y) { lookX = x; lookY = y; lookAt = 1e12; }, act, offer, begin,
  put(m, X, Z, yaw = 0, up = 0) { playing = true; $('menu').hidden = true; $('hud').hidden = false; board(Object.assign(sim.start(m, X, m === 'boat' ? 0 : Math.max(0, world.height(X, Z)) + up, Z, yaw), { on: m === 'heli' && !up })); }, near(id, d = 25, m = 'walk', up = 0) { const b = life.list.find(b => b.sp.id === id); let g = null; for (let i = 0; i < 40 && !g; i++) { const a = 2.3 + i * .6, x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d, h = world.height(x, z); if (m === 'boat' ? h < -3 : h > 1 && Math.hypot(...world.slope(x, z)) < .5) g = [x, z, a + Math.PI]; } this.put(m, ...g, up); return b; },
  tick(n = 1, k = { steer: 0, gas: 0 }) { for (let i = 0; i < n; i++) { L.time.value += 1 / 60; advance(1 / 60, k); if (s.mode !== worn) dress(); own[s.mode].update(s, k, 1 / 60); } for (let i = 0; i < Math.min(n, 60); i++) pose(1 / 60); dust.update(s, 1 / 60); foam.update(s, 1 / 60); interfaceUpdate(performance.now()); shadowAt.x = 1e9; camera.updateWorldMatrix(true, false); draw(1 / 60); } };
requestAnimationFrame(frame);
