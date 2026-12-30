import * as THREE from 'three';
import { Sim, STOPS, FINISH, LEVELS, PASS_RANK, DRAIN, TOP_SPEED, TYPES, bend, onFootpath, zoneOf } from './sim.js';
import { LINES, busesNear, choose, distance, forBus, forContact, loudness } from './lines.js';
import { WHO as WHO_HIT, advice, count, goal, grade, tierOf } from './licence.js';
import { CHUNK, uBend, isWoman, makeVehicle, makePerson, makeChunk, dressChunk, makeRoad, makeCockpit, makeRain } from './models.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];
// Progress: { open: highest unlocked level, best: { level: race score }, grade: { level: licence score } }
const save = (() => {
  let d = {};
  try { d = JSON.parse(localStorage.sideDen ?? '{}') ?? {}; } catch { /* private mode or damaged data: start fresh */ }
  return { open: Math.min(LEVELS.length, Math.max(1, Math.floor(d.open) || 1)), best: d.best && typeof d.best === 'object' ? d.best : {}, grade: d.grade && typeof d.grade === 'object' ? d.grade : {},
    write() { try { localStorage.sideDen = JSON.stringify({ open: this.open, best: this.best, grade: this.grade }); } catch { /* private mode */ } } };
})();
const canPlay = n => n <= save.open || new URLSearchParams(location.search).has('unlock'); // ?unlock opens every level, for trying things out
let level = save.open;

// --- scene ---
const HAZE = 0xd9c8a8;
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.5 : 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(HAZE);
scene.fog = new THREE.Fog(HAZE, 25, 165);
scene.add(new THREE.HemisphereLight(0xfff3dc, 0x8a7a66, 2.1));
const sun = new THREE.DirectionalLight(0xffe2b0, 1.9);
sun.position.set(6, 12, 9);
scene.add(sun);
const camera = new THREE.PerspectiveCamera(70, 1, .05, 260);
camera.rotation.order = 'YXZ';
scene.add(camera);
const road = makeRoad(), cockpit = makeCockpit();
scene.add(road.mesh);
camera.add(cockpit.root);
const rain = makeRain();
camera.add(rain.mesh);
function weather({ smog, rain: wet }) {
  const c = smog && wet ? 0xa3a59f : smog ? 0xcbbfa6 : wet ? 0x9fabb1 : HAZE;
  scene.background.setHex(c); scene.fog.color.setHex(c);
  scene.fog.near = smog ? 8 : 25; scene.fog.far = smog ? 75 : wet ? 125 : 165;
  sun.intensity = smog || wet ? .8 : 1.9; rain.mesh.visible = wet; road.wet(wet);
}
const chunks = Array.from({ length: 12 }, () => { const g = makeChunk(); g.userData.i = null; scene.add(g); return g; });
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1 ? 84 : 68;
  cockpit.root.scale.setScalar(camera.aspect < 1 ? .72 : 1);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// --- sound, all synthesised ---
let ac, master, voiceBus, engine, engineGain, rainGain, muted = false;
function startAudio() {
  if (ac) { ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  master = ac.createGain(); master.gain.value = muted ? 0 : .5; master.connect(ac.destination);
  voiceBus = ac.createDynamicsCompressor(); voiceBus.threshold.value = -12; voiceBus.ratio.value = 8; voiceBus.attack.value = .002; voiceBus.connect(master); // catches shouted peaks
  engine = ac.createOscillator(); engine.type = 'sawtooth';
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  engineGain = ac.createGain(); engineGain.gain.value = 0;
  engine.connect(lp).connect(engineGain).connect(master); engine.start();
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), noise = ac.createBufferSource(), hiss = ac.createBiquadFilter();
  buf.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });
  noise.buffer = buf; noise.loop = true; hiss.type = 'bandpass'; hiss.frequency.value = 2400; hiss.Q.value = .4;
  rainGain = ac.createGain(); rainGain.gain.value = 0;
  noise.connect(hiss).connect(rainGain).connect(master); noise.start();
}
function tone(freqs, len, vol, type = 'square', pan = 0, at = 0) {
  if (!ac) return;
  const t = ac.currentTime + at, g = ac.createGain(), p = ac.createStereoPanner();
  p.pan.value = pan; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015); g.gain.setValueAtTime(vol, t + len - .04); g.gain.linearRampToValueAtTime(0, t + len);
  g.connect(p).connect(master);
  for (const f of freqs) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + len); }
}
const HORNS = [[310, 392], [440, 554], [196, 247], [620, 780]];
const bell = pan => [0, .11, .22].forEach(t => tone([2100, 3170], .1, .035, 'sine', pan, t)); // rickshaw bell
function thud(pan = 0) { tone([70, 47], .25, .5, 'triangle', pan); tone([900, 1330], .08, .1, 'sawtooth', pan); }

// --- input ---
const keys = new Set(), KEY = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'horn' };
addEventListener('keydown', e => {
  if (e.code === 'KeyP' || e.code === 'Escape') { if (!e.repeat) setPaused(!paused); return; }
  if (e.code === 'KeyM' && !e.repeat) { toggleMute(); return; }
  if (!KEY[e.code] || !playing || paused) return; // leave Space and arrows alone on the menus
  e.preventDefault(); keys.add(KEY[e.code]);
});
addEventListener('keyup', e => keys.delete(KEY[e.code]));
for (const b of document.querySelectorAll('[data-key]')) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); keys.add(b.dataset.key); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => keys.delete(b.dataset.key));
  b.addEventListener('contextmenu', e => e.preventDefault());
}

// --- things people shout ---
const FEATS = [['চিপা মাস্টার!', 'Gap master!'], ['এক ইঞ্চি!', 'One inch to spare!'], ['সাবাশ!', 'Well done!'], ['উফ, বাঁচলাম!', 'Phew, made it!']];
const WHO = { rickshaw: 'Rickshaw puller', cng: 'CNG driver', car: 'Car driver', bus: 'Bus helper', truck: 'Truck driver', bike: 'Biker', cycle: 'Cyclist', stall: 'Tea seller' };
const describe = by => by?.kind === 'person' ? { who: by.police ? 'Traffic police' : 'Passer-by', woman: !by.police && isWoman(by.look) }
  : { who: by.rival ?? WHO[by.type], woman: by.rival ? !!by.woman : by.type === 'car' && by.look % 3 === 0 };

// One voice at a time, always from someone in the street: `by` is a person or vehicle, or null for the rider.
// Priority: 2 = you hit them, 1 = you brushed past or honked, 0 = bus helpers in the background.
let talk = { until: 0, priority: 0, by: null, node: null }, riderWoman = false;
const nearness = by => by ? loudness(distance(sim, by)) : 1;
function hush() { stopVoice(); talk = { until: 0, priority: 0, by: null, node: null }; $('talk').classList.remove('on'); }
function say(ids, by, priority) {
  const now = performance.now(), near = nearness(by);
  if (now < talk.until && priority <= talk.priority || near < .15 || clipsLoading) return;
  ids = ids.filter(id => !off.has(id)); // unticked in the recorder
  if (!ids.length) return;
  const { who, woman } = by ? describe(by) : { who: 'You', woman: riderWoman }, id = choose(ids, now), g = woman ? 'f' : 'm';
  if (!id) return; // everything that fits was heard a moment ago
  // The same person always has the same voice, and a slightly different pitch from others who share it.
  const look = by?.look ?? 0, own = clips.get(id)?.[g], clip = own?.[look % own.length], rate = .95 + look % 7 / 60;
  const [bn, latin, en, intensity] = LINES[id], ms = clip ? Math.max(1600, clip.duration * 1000 / rate + 250) : Math.max(2200, bn.length * 85);
  stopVoice();
  talk = { until: now + ms, priority, by, node: null };
  $('talkWho').textContent = who; $('talkBn').textContent = bn; $('talkEn').textContent = en;
  const el = $('talk');
  el.classList.toggle('rage', priority === 2); el.style.animationDuration = `${ms}ms`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  if (clip) playClip(clip, rate); else speak({ bn, latin, en, intensity, woman, near });
  follow(true);
}
// Each frame: the voice and its caption swell as you close in on the speaker, and fade as you leave them behind.
function follow(now) {
  if (performance.now() > talk.until) return;
  const { by, node } = talk, near = nearness(by);
  $('talk').style.setProperty('--near', Math.min(1, near * 1.6).toFixed(2));
  if (!node) return;
  const ahead = by ? by.s - sim.player.s : 1, side = by ? (by.x - sim.player.x) / Math.max(3, distance(sim, by)) : 0;
  const set = (param, v) => now ? param.setValueAtTime(v, ac.currentTime) : param.setTargetAtTime(v, ac.currentTime, .06);
  set(node.gain.gain, node.level * near * (talk.priority ? 2 : 1.5)); // the master is at half volume and the engine is loud
  set(node.pan.pan, Math.max(-.8, Math.min(.8, side)));
  set(node.air.frequency, (900 + 13000 * near) * (ahead < -2 ? .6 : 1)); // far away or behind you: duller
}

// Clips made by scripts/side_den_voices.mjs: id -> { m: [buffers], f: [buffers] }. They sound the same in every browser.
const clips = new Map(), off = new Set();
let clipsLoading = false, clipsAsked = false;
async function loadClips() {
  if (clipsAsked || !ac) return;
  clipsAsked = clipsLoading = true;
  try {
    const index = await (await fetch('voices/index.json')).json();
    for (const id of index.off ?? []) off.add(id);
    const got = await Promise.all((index.clips ?? []).map(async name => {
      try { return [name, await ac.decodeAudioData(await (await fetch(`voices/${encodeURIComponent(name)}`)).arrayBuffer())]; } catch { return null; } // missing or damaged: do without it
    }));
    for (const [name, buffer] of got.filter(Boolean)) {
      const [, id, g] = /^(.+)_([mf])\d+\.mp3$/.exec(name) ?? [];
      if (!id) continue;
      if (!clips.has(id)) clips.set(id, { m: [], f: [] });
      clips.get(id)[g].push(buffer);
    }
  } catch { /* no clips: the device speaks instead */ }
  clipsLoading = false;
}
// How much to turn a clip up or down so they all sound equally loud. Pauses do not count.
const levels = new WeakMap();
function levelOf(buffer) {
  if (levels.has(buffer)) return levels.get(buffer);
  const d = buffer.getChannelData(0), size = Math.round(buffer.sampleRate * .03), power = [];
  for (let i = 0; i + size <= d.length; i += size) { let sum = 0; for (let j = i; j < i + size; j++) sum += d[j] * d[j]; power.push(sum / size); }
  const top = Math.max(0, ...power), loud = power.filter(x => x > top / 100), rms = Math.sqrt(loud.reduce((a, b) => a + b, 0) / (loud.length || 1));
  const level = rms ? Math.min(2.5, Math.max(.4, .16 / rms)) : 1;
  levels.set(buffer, level);
  return level;
}
function stopVoice() {
  current = null; synth?.cancel();
  if (talk.node) { talk.node.gain.gain.setTargetAtTime(0, ac.currentTime, .02); talk.node.src.stop(ac.currentTime + .1); } // no click
}
function playClip(buffer, rate) {
  const src = ac.createBufferSource(), air = ac.createBiquadFilter(), gain = ac.createGain(), pan = ac.createStereoPanner();
  src.buffer = buffer; src.playbackRate.value = rate; air.type = 'lowpass';
  src.connect(air).connect(gain).connect(pan).connect(voiceBus); src.start();
  talk.node = { src, air, gain, pan, level: levelOf(buffer) };
}

// Spoken by the device itself. Browsers do not report a voice's gender, so go by the names of the common ones.
const synth = window.speechSynthesis;
const FEMALE = /female|piya|nabanita|tanishaa|tara|veena|heera|neerja|swara|samantha|karen|moira|zira|hazel|susan|libby|sonia/i, MALE = /\bmale|pradeep|bashkar|rishi|aman|ravi|prabhat|daniel|david|george|mark|ryan|arthur/i;
const genderOf = v => FEMALE.test(v.name) ? 'f' : MALE.test(v.name) ? 'm' : '?';
function voiceFor(woman) {
  const all = synth.getVoices(), lang = p => all.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(p));
  // A real voice of the right gender beats the right language: pitch-shifting a woman does not make a man, and many voices ignore pitch.
  const want = woman ? 'f' : 'm', known = l => l.filter(v => genderOf(v) === want), unknown = l => l.filter(v => genderOf(v) === '?');
  const bn = lang('bn'), indian = [...lang('en-in'), ...lang('hi')], en = lang('en');
  const [list, text] = [[known(bn), 'bn'], [unknown(bn), 'bn'], [known(indian), 'latin'], [known(en), bn.length ? 'latin' : 'en'], [bn, 'bn'], [indian, 'latin'], [en, 'en']].find(([l]) => l.length) ?? [];
  if (!list) return null;
  const voice = pick(list), got = genderOf(voice);
  const base = got === want ? 1 : got === '?' ? (woman ? 1.3 : .6) : woman ? 1.6 : .5;
  return { voice, text, pitch: base * (.88 + Math.random() * .24) };
}
synth?.getVoices(); // browsers load the list lazily, so ask early
let speechDead = !synth, current; // in-app browsers often have no speech, or "finish" every line without a sound
function speak(line) {
  if (muted) return;
  const v = !speechDead && voiceFor(line.woman);
  if (!v) { yell(line); return; }
  const u = new SpeechSynthesisUtterance(line[v.text]);
  u.voice = v.voice; u.lang = v.voice.lang; u.pitch = v.pitch;
  u.rate = 1 + line.intensity * .09; // the angrier, the faster
  u.volume = Math.max(.1, line.near); // a device voice cannot be faded once it has started
  let started = false;
  u.onstart = () => { started = true; };
  u.onend = () => {
    if (u !== current || paused) return;
    if (started) talk.until = Math.min(talk.until, performance.now() + 300);
    else { speechDead = true; yell(line); }
  };
  current = u;
  synth.cancel();
  setTimeout(() => { if (u === current && playing && !paused && !muted) synth.speak(u); }, 50); // some browsers drop a speak() right after cancel()
}

// Bus helpers never stop shouting, when there is a bus and something to shout about.
let busT = 3;
function busChatter(dt) {
  if ((busT -= dt) > 0) return;
  busT = .5;
  const spoken = bus => forBus(sim, bus).filter(id => !off.has(id)), bus = busesNear(sim).find(o => spoken(o).length);
  if (!bus || performance.now() < talk.until) return;
  say(spoken(bus), bus, 0);
  busT = 3.5 + Math.random() * 4;
}
function shout(bn, en, kind) {
  const el = $('shout');
  el.className = kind; el.innerHTML = '';
  const b = document.createElement('b'), i = document.createElement('span');
  b.textContent = bn; b.lang = 'bn'; i.textContent = en; el.append(b, i);
  void el.offsetWidth; // restart the animation
  el.classList.add('on');
}

// Backup voice: a buzzing throat pushed through vowel resonances. Enough to yell "oi!", "ei!" or "are!".
const VOWEL = { o: [480, 850, 2500], i: [300, 2250, 3000], a: [780, 1250, 2600], e: [480, 1950, 2650] };
const YELLS = ['oi', 'ei', 'ae', 'oi oi', 'ei ei', 'ae oi'];
let yellUntil = 0;
function yell({ woman, near = 1 }, ctx = ac, out = master) {
  if (!ctx || ctx.currentTime < yellUntil) return;
  const pitch = woman ? 215 + Math.random() * 75 : 105 + Math.random() * 55, big = woman ? 1.17 : 1, loud = near; // shorter throat, higher resonances
  let t = ctx.currentTime + .02;
  for (const word of pick(YELLS).split(' ')) {
    const len = .3 + Math.random() * .18, src = ctx.createOscillator(), g = ctx.createGain(), wob = ctx.createOscillator(), wobble = ctx.createGain();
    src.type = 'sawtooth';
    src.frequency.setValueAtTime(pitch * .95, t);
    src.frequency.linearRampToValueAtTime(pitch * 1.45, t + len * .35); // the angry jump up
    src.frequency.linearRampToValueAtTime(pitch * .85, t + len);
    wob.frequency.value = 38; wobble.gain.value = pitch * .06; wob.connect(wobble).connect(src.frequency); // rasp
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .03); g.gain.setValueAtTime(loud, t + len * .6); g.gain.linearRampToValueAtTime(0, t + len);
    [1.6, 1.1, .5].forEach((level, n) => {
      const f = ctx.createBiquadFilter(), a = ctx.createGain();
      f.type = 'bandpass'; f.Q.value = 7; a.gain.value = level;
      f.frequency.setValueAtTime(VOWEL[word[0]][n] * big, t + len * .3);
      f.frequency.linearRampToValueAtTime(VOWEL[word[1]][n] * big, t + len * .7);
      src.connect(f).connect(a).connect(g);
    });
    g.connect(out);
    for (const o of [src, wob]) { o.start(t); o.stop(t + len); }
    t += len + .05;
  }
  yellUntil = t;
}

// --- game loop ---
let sim = new Sim(), playing = false, paused = false, shake = 0, lean = 0, last = 0, walk = 0, hornSaid = 0, ambient = 1;
const meshes = new Map();
$('route').append(...STOPS.map(q => { const i = document.createElement('i'); i.style.left = `${q.s / FINISH * 100}%`; i.title = q.en; return i; }));

function start() {
  for (const m of meshes.values()) scene.remove(m);
  meshes.clear(); keys.clear();
  sim = new Sim(Math.random, level); shake = lean = 0; weather(sim.L);
  hush(); riderWoman = Math.random() < .5;
  playing = true; setPaused(false); startAudio(); loadClips();
  synth?.speak(new SpeechSynthesisUtterance('')); // iOS only allows speech after one call made inside a tap
  $('menu').hidden = $('end').hidden = true; $('hud').hidden = false;
  document.body.classList.add('playing');
  document.activeElement?.blur();
}
function setPaused(v) {
  if (!playing && v) return;
  paused = v; keys.clear(); $('paused').hidden = !v;
  if (v) { ac?.suspend(); hush(); $('resume').focus(); } else ac?.resume();
}
function toggleMute() {
  muted = !muted; if (muted) { current = null; synth?.cancel(); } if (master) master.gain.value = muted ? 0 : .5;
  $('mute').textContent = muted ? 'Sound off' : 'Sound on'; $('mute').setAttribute('aria-pressed', muted);
}
// The computer can take the graphics away, for example during sleep. They normally come back by themselves; if not, offer a reload.
let lostTimer = 0;
$('view').addEventListener('webglcontextlost', () => {
  setPaused(true);
  clearTimeout(lostTimer);
  lostTimer = setTimeout(() => {
    const text = 'Your browser stopped the 3D graphics. Reload the page. If the game still does not start, quit the browser completely and open it again. Finished rides are saved.';
    if (!playing) return window.gameProblem?.(text);
    $('pausedNote').textContent = text; $('resume').textContent = 'Reload'; $('resume').onclick = () => location.reload();
  }, 4000);
});
$('view').addEventListener('webglcontextrestored', () => clearTimeout(lostTimer));
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPaused(true); });

const clock = t => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
const nth = n => n + (['st', 'nd', 'rd'][n - 1] ?? 'th');
let shareText = '';
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };

// Pictures of who you hit, taken of the game's own models. Drawn on the main canvas and copied off before the next frame shows.
const icons = new Map();
function icon(key) {
  if (icons.has(key)) return icons.get(key);
  const size = 160, c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = size;
  if (key === 'divider') {
    g.save(); g.beginPath(); g.rect(20, 50, 120, 62); g.clip(); g.fillStyle = '#ffd43a'; g.fillRect(0, 0, size, size); g.strokeStyle = '#1a1210'; g.lineWidth = 16;
    for (let x = -40; x < 200; x += 40) { g.beginPath(); g.moveTo(x, 130); g.lineTo(x + 90, 40); g.stroke(); }
    g.restore();
  } else {
    const person = { pedRoad: { look: 0, stroll: true }, pedPath: { look: 1, stroll: true } }[key], set = new THREE.Scene();
    const m = person ? makePerson(person) : makeVehicle(key, 3, TYPES[key]);
    set.background = new THREE.Color(0xfff6e3);
    const light = new THREE.DirectionalLight(0xffffff, 2); light.position.set(3, 6, 5);
    set.add(m, light, new THREE.HemisphereLight(0xffffff, 0xb0a080, 2.4));
    m.rotation.y = person ? .4 : 2.4; m.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m), mid = box.getCenter(new THREE.Vector3()), half = box.getSize(new THREE.Vector3()).length() / 2 * (person ? .92 : .84);
    const { width: w, height: h } = renderer.domElement, side = Math.min(w, h), cam = new THREE.OrthographicCamera(-half * w / side, half * w / side, half * h / side, -half * h / side, .1, 60);
    cam.position.set(mid.x, mid.y + 6, mid.z + 20); cam.lookAt(mid);
    const bent = uBend.value; uBend.value = 0;
    renderer.render(set, cam);
    uBend.value = bent;
    g.drawImage(renderer.domElement, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
  }
  icons.set(key, c);
  return c;
}

const SITE = document.querySelector('link[rel=canonical]').href;
// The licence as a square picture, for sharing.
function picture(r, g, joke) {
  const c = document.createElement('canvas'), k = c.getContext('2d'), font = (px, w = 700) => { k.font = `${w} ${px}px system-ui, -apple-system, "Segoe UI", "Noto Sans Bengali", sans-serif`; };
  c.width = c.height = 1080;
  const wrap = (text, x, y, width, line, most) => {
    const rows = ['']; for (const w of text.split(' ')) { const t = `${rows.at(-1)} ${w}`.trim(); if (k.measureText(t).width > width && rows.at(-1)) rows.push(w); else rows[rows.length - 1] = t; }
    rows.slice(0, most).forEach((t, i) => k.fillText(t, x, y + i * line)); return y + Math.min(rows.length, most) * line;
  };
  k.fillStyle = '#d61f69'; k.fillRect(0, 0, 1080, 1080); k.fillStyle = '#ffd43a'; k.fillRect(22, 22, 1036, 1036); k.fillStyle = '#fff6e3'; k.fillRect(32, 32, 1016, 1016);
  k.fillStyle = '#d61f69'; font(74, 800); k.fillText('Road Race Dhaka', 80, 138);
  k.fillStyle = '#1a1210'; font(36, 600); k.fillText(`Riding licence. Level ${level}: ${LEVELS[level - 1].name}`, 80, 196);
  k.fillStyle = g.tier.bg; k.beginPath(); k.roundRect(80, 236, 920, 340, 28); k.fill();
  k.fillStyle = g.tier.ink; font(150, 800); k.fillText(g.score, 122, 402); const w = k.measureText(g.score).width; font(44); k.fillText('/ 100', 138 + w, 402);
  font(44); k.textAlign = 'right'; k.fillText(r.why === 'win' ? `${nth(r.rank)} of 10` : r.why === 'late' ? 'Late' : 'Bike wrecked', 958, 330); k.fillText(g.tier.name, 958, 390); k.textAlign = 'left';
  font(52, 800); wrap(g.tier.title, 122, 484, 836, 58, 2);
  k.fillStyle = '#1a1210'; font(44, 600); wrap(joke, 80, 650, 920, 56, 3);
  const top = g.parts.filter(p => WHO_HIT[p.key]).sort((a, b) => b.cost - a.cost).slice(0, 4);
  top.forEach((p, i) => { const x = 80 + i * 230; k.drawImage(icon(p.key), x, 806, 120, 120); font(58, 800); k.fillText(`×${p.n}`, x + 122, 886); });
  if (!top.length) { font(48, 800); k.fillStyle = '#1b7a43'; k.fillText('Nobody was hit. Really.', 80, 880); k.fillStyle = '#1a1210'; }
  k.fillStyle = '#a3144e'; font(38); k.fillText('Can you do better?', 80, 968); font(36, 600); k.fillText(SITE.replace(/^https?:\/\/|\/$/g, ''), 80, 1016, 920);
  return c;
}

let shareFile = null;
function finish(r) {
  playing = false; keys.clear();
  document.body.classList.remove('playing');
  if (engineGain) { engineGain.gain.cancelScheduledValues(0); engineGain.gain.value = 0; }
  const best = save.best[level] ?? 0, record = r.score > best, last = level === LEVELS.length, opened = r.passed && !last && level === save.open;
  const g = grade(r, level), { joke, tip } = advice(r, g), next = goal(g), on = r.why === 'win', before = save.grade[level];
  if (record) save.best[level] = r.score;
  if (on && !(before >= g.score)) save.grade[level] = g.score; // only a ride that reached the office colours the level
  if (opened) save.open = level + 1;
  save.write();
  const kmh = Math.round(r.km / r.time * 3600);
  $('endTitle').textContent = { win: r.rank === 1 ? 'You beat the whole office!' : `You came ${nth(r.rank)} of 10`, wrecked: 'Your bike has given up', late: 'Too late. The boss is already in.' }[r.why];
  $('endNote').textContent = r.passed ? `${clock(r.left)} to spare.${opened ? ` Level ${level + 1} is open.` : ''}`
    : on ? `On time, but only ${nth(PASS_RANK)} or better opens the next level.` : `You covered ${r.km.toFixed(1)} of ${FINISH / 1000} km.`;
  const card = $('licence');
  card.style.background = g.tier.bg; card.style.color = g.tier.ink;
  $('licScore').textContent = g.score; $('licName').textContent = `${g.tier.name} licence`; $('licTitle').textContent = g.tier.title;
  $('joke').textContent = joke; $('tip').textContent = tip;
  $('goal').textContent = (next ? next.text : 'Green already. There is nothing left to teach you.') + (on ? '' : ' Reach the office to put your colour on the level.');

  $('hits').replaceChildren(...g.parts.map(p => {
    const li = el('li'), off = !WHO_HIT[p.key];
    if (!off) { const src = icon(p.key), c = el('canvas'); c.width = c.height = src.width; c.getContext('2d').drawImage(src, 0, 0); c.setAttribute('aria-hidden', 'true'); li.append(c); }
    else li.className = 'off';
    if (p.key.startsWith('ped')) li.className = 'wide';
    const name = off ? `${p.key === 'wrong' ? 'on the wrong side' : 'on the footpath'}, ${Math.max(1, Math.round(p.t))} s in all` : count(p.n, p.key).replace(/^\d+ /, '');
    li.append(el('b', off ? `${p.n} time${p.n === 1 ? '' : 's'} ` : `${p.n} `), el('span', name));
    return li;
  }));
  $('hitsTitle').textContent = g.parts.length ? `${g.hits} hit${g.hits === 1 ? '' : 's'}, ${r.off.wrong.n + r.off.footpath.n} traffic violation${r.off.wrong.n + r.off.footpath.n === 1 ? '' : 's'}` : 'No hits, no violations';
  $('endStats').replaceChildren(...[['Race score', r.score.toLocaleString('en')], [`Best, level ${level}`, Math.max(best, r.score).toLocaleString('en') + (record ? ' (new)' : '')], ['Average speed', `${kmh} km/h`], ['Tight gaps', r.chipa]].map(([k, v]) => {
    const d = el('div'); d.append(el('dt', k), el('dd', v)); return d;
  }));
  shareText = `Road Race Dhaka: ${g.tier.name.toLowerCase()} licence, ${g.score}/100: “${g.tier.title}” ${on ? `${nth(r.rank)} of 10 to the office.` : 'Never reached the office.'} সাইড দেন, মামা!`;
  shareFile = null; $('share').textContent = 'Share my licence';
  picture(r, g, joke).toBlob(b => { shareFile = b && new File([b], 'road-race-dhaka-licence.png', { type: 'image/png' }); });
  renderer.render(scene, camera); // the icons were drawn over the street
  $('next10').hidden = !r.passed || last; $('again').textContent = next ? 'Try for a better licence' : 'Ride again';
  $('hud').hidden = true; $('end').hidden = false; $('end').scrollTop = 0; (r.passed && !last ? $('next10') : $('again')).focus({ preventScroll: true });
}
$('share').onclick = async () => {
  const files = shareFile ? [shareFile] : [];
  try {
    if (touch && navigator.share) return await navigator.share(files.length && navigator.canShare?.({ files }) ? { files, text: `${shareText} ${SITE}` } : { text: shareText, url: SITE });
    if (shareFile) { const a = el('a'); a.href = URL.createObjectURL(shareFile); a.download = shareFile.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    await navigator.clipboard.writeText(`${shareText} ${SITE}`);
    $('share').textContent = shareFile ? 'Picture saved, text copied' : 'Text copied';
  } catch (e) { if (e.name !== 'AbortError') $('share').textContent = shareFile && !touch ? 'Picture saved' : 'Could not share'; }
};
$('start').onclick = $('again').onclick = $('restart').onclick = start;
$('next10').onclick = () => { level++; start(); };
$('levels').onclick = () => { $('end').hidden = true; $('menu').hidden = false; drawLevels(); $('start').focus(); };
function drawLevels() {
  $('grid').replaceChildren(...LEVELS.map((l, i) => {
    const n = i + 1, b = document.createElement('button');
    b.type = 'button'; b.textContent = n; b.disabled = !canPlay(n);
    b.setAttribute('aria-pressed', n === level); b.setAttribute('aria-label', `Level ${n}: ${l.name}${b.disabled ? ', locked' : ''}${save.grade[n] >= 0 ? `, ${tierOf(save.grade[n]).name} licence` : ''}`);
    if (save.grade[n] >= 0) { const dot = el('i'); dot.style.background = tierOf(save.grade[n]).bg; b.append(dot); }
    b.onclick = () => { level = n; drawLevels(); $('grid').children[i].focus(); };
    return b;
  }));
  $('levelName').textContent = `Level ${level}: ${LEVELS[level - 1].name}`;
  $('levelNote').textContent = LEVELS[level - 1].note + (save.best[level] ? ` Your best: ${save.best[level].toLocaleString('en')}${save.grade[level] >= 0 ? `, ${tierOf(save.grade[level]).name.toLowerCase()} licence (${save.grade[level]}/100)` : ''}.` : '');
  $('start').textContent = `Ride level ${level}`;
}
$('resume').onclick = () => setPaused(false);
$('pause').onclick = () => setPaused(true);
$('mute').onclick = () => { toggleMute(); $('mute').blur(); }; // or Space would toggle it instead of honking

// Which side of the bike was touched, seen from the saddle
function sideOf(by) {
  const p = sim.player, dx = by.x - p.x, ds = by.s - p.s;
  if (Math.abs(ds) < by.hl + p.hl - .15) return dx < 0 ? 'left' : 'right';
  return ds > 0 ? 'front' : 'behind';
}
let knock = 0, hitSide = '', hitT = 0;
function showHit(e) {
  const side = e.by ? sideOf(e.by) : 'front', name = e.by ? describe(e.by).who : 'Divider';
  hitSide = side; hitT = 1.2; knock = side === 'left' ? 1 : side === 'right' ? -1 : 0; // shoved away from it
  shout(`−${e.points}`, `${{ left: '◀ Hit on your left', right: 'Hit on your right ▶', front: 'Hit in front', behind: 'Hit from behind' }[side]}: ${name}${e.zone === 'road' ? '' : `. ${e.zone === 'wrong' ? 'Wrong side' : 'Footpath'}, triple penalty`}`, 'crash');
  thud(side === 'left' ? -.8 : side === 'right' ? .8 : 0);
  shake = Math.min(1, .3 + e.hp / 20);
  const el = $('hit'); el.className = ''; void el.offsetWidth; el.className = `on ${side}`;
}

function handleEvents() {
  for (const e of sim.events) {
    if (e.type === 'chipa') {
      const [bn, en] = pick(FEATS);
      shout(bn, en + (e.combo > 1 ? ` ×${e.combo}` : ''), 'chipa');
      tone([660 + e.combo * 60], .09, .12, 'triangle'); tone([990 + e.combo * 60], .12, .12, 'triangle', 0, .08);
      if (Math.random() < (e.by.kind === 'person' ? .6 : .35)) say(forContact(sim, e.by, false), e.by, 1);
    } else if (e.type === 'horn') {
      tone([415, 523], .32, .16);
      const p = sim.player, walker = onFootpath(p.x) && sim.people.find(q => q.kind === 'person' && Math.abs(q.x - p.x) < 3 && q.s > p.s && q.s < p.s + 14);
      const blocked = sim.vehicles.some(o => o.s > p.s && o.s < p.s + 16 && Math.abs(o.x - p.x) < o.hw + 1.2); // someone to ask for side
      if (performance.now() - hornSaid > 5000 && (walker || blocked)) { hornSaid = performance.now(); if (walker) say(['fp_03'], walker, 1); else say(['x_side'], null, 1); }
    }
    else if (e.type === 'stop') shout(e.stop.bn, `${e.stop.en}: quick roadside repair, +12`, 'stop');
    else if (e.type === 'side') { if (e.far) shout('উল্টা পথে!', `Wrong side! You lose ${DRAIN} points a second`, 'crash'); else shout('ঠিক পথে!', 'Back on the right side', 'stop'); }
    else if (e.type === 'kerb') shake = Math.max(shake, .35);
    else if (e.type === 'crowd') shout('স্কুল ছুটি!', 'School’s out! Crowd ahead', 'chipa');
    else if (e.type === 'brush') { if (Math.random() < .5) say(forContact(sim, e.by, false), e.by, 1); }
    else {
      showHit(e);
      say(forContact(sim, e.by, true), e.by, 2);
    }
  }
  sim.events.length = 0;
}

const clamp = (v, most) => Math.max(-most, Math.min(most, v));
function sync(dt) {
  const p = sim.player, seen = new Set();
  walk += dt;
  for (const e of [...sim.vehicles, ...sim.people]) {
    const z = p.s - e.s;
    if (z < -190 || z > 40) continue;
    seen.add(e);
    let m = meshes.get(e);
    if (!m) {
      m = e.kind === 'person' ? makePerson(e) : makeVehicle(e.type, e.look, TYPES[e.type], e.rival);
      m.traverse(o => { o.frustumCulled = false; }); // the shader bend moves things outside their computed bounds
      m.rotation.order = 'YXZ';
      m.rotation.y = e.kind ? -e.dir * Math.PI / 2 : e.dir > 0 ? 0 : Math.PI;
      meshes.set(e, m); scene.add(m);
    }
    const y = onFootpath(e.x) && e.kind !== 'cross' || (Math.abs(e.x - 7) < .5 && e.kind === 'person') ? .14 : 0;
    m.position.set(e.x, m.position.y + (y - m.position.y) * Math.min(1, dt * 12), z);
    const yaw = e.police && !e.fled ? Math.PI : e.stroll && !e.fled ? (e.stroll > 0 ? 0 : Math.PI) : e.kind ? -e.dir * Math.PI / 2 : (e.dir > 0 ? 0 : Math.PI) - e.dir * clamp(Math.atan2(e.vx, Math.max(2.5, e.v)) * .8, .22 / e.hl);
    m.rotation.y += (yaw - m.rotation.y) * Math.min(1, dt * 7);
    if (e.kind === 'person') {
      m.scale.x = e.dir; // keeps the raised hand on the traffic side
      const a = e.waitT > 0 ? 0 : Math.sin(walk * e.v * 6 + e.look) * .55;
      m.children[1].rotation.x = a; m.children[2].rotation.x = -a;
    } else {
      m.rotation.z = e.type === 'bike' || e.type === 'cycle' ? -e.vx * .12 : 0;
      const b = m.getObjectByName('brake'); if (b) b.visible = !!e.braking;
    }
  }
  for (const [e, m] of meshes) if (!seen.has(e)) {
    scene.remove(m); meshes.delete(e);
    if (e.rival) m.traverse(o => { if (o.material?.map && o.material.transparent) { o.material.map.dispose(); o.material.dispose(); } });
  }
  const first = Math.floor((p.s - 50) / CHUNK);
  for (let i = first; i < first + chunks.length; i++) {
    const g = chunks[((i % chunks.length) + chunks.length) % chunks.length];
    if (g.userData.i !== i) { g.userData.i = i; dressChunk(g, i, STOPS); g.traverse(o => { o.frustumCulled = false; }); }
    g.position.z = p.s - i * CHUNK;
  }
  road.scroll(p.s);
  uBend.value = bend(p.s);
}

function view(dt) {
  const p = sim.player, onPath = onFootpath(p.x), rough = calm ? 0 : Math.abs(p.v) / TOP_SPEED;
  lean += (-p.vx * (calm ? .008 : .035) - lean) * Math.min(1, dt * 6);
  shake = Math.max(0, shake - dt * 2.2);
  const k = calm ? 0 : shake * shake * .16 + (onPath ? rough * .022 : rough * .004), w = walk * 40;
  camera.position.set(p.x + Math.sin(w) * k, 1.5 + (onPath ? .14 : 0) + Math.sin(w * 1.3) * k, -.1);
  camera.rotation.set(-.07 + Math.sin(w * .9) * k * .4, -p.vx * .012, lean);
  knock *= Math.exp(-dt * 6);
  if (!calm) { camera.position.x += knock * .16; camera.rotation.z -= knock * .09; }
  cockpit.bars.rotation.y = -p.vx * .05;
  cockpit.setDial(Math.round(Math.abs(p.v) * 3.6), Math.round(p.hp), p.v < -.1);
  if (engineGain) {
    const v = Math.abs(p.v), gear = v % 5.2 / 5.2; // rev climbs, drops at each shift
    engine.frequency.setTargetAtTime(46 + v * 3.2 + gear * 38, ac.currentTime, .05);
    rainGain.gain.setTargetAtTime(playing && sim.L.rain ? .16 : 0, ac.currentTime, .3);
    engineGain.gain.setTargetAtTime(playing && !paused ? .12 + (keys.has('gas') ? .08 : 0) : 0, ac.currentTime, .05);
  }
  if (playing && (ambient -= dt) < 0) { // it is never quiet
    ambient = .15 + Math.random() * .9;
    const pan = Math.random() * 1.6 - .8;
    if (Math.random() < .3) bell(pan); else tone(pick(HORNS), .12 + Math.random() * .5, .02 + Math.random() * .035, 'square', pan);
  }
}
// Mirrors: one is redrawn per frame, turn about, which is plenty for something this small.
const rear = new THREE.PerspectiveCamera(44, 300 / 180, .1, 70);
let turnOf = 0;
function mirrors(dt) {
  const p = sim.player;
  hitT -= dt;
  for (const m of cockpit.mirrors) {
    const close = [...sim.vehicles, ...sim.people].some(o => (o.x - p.x) * m.side > 0 && Math.abs(o.s - p.s) < o.hl + p.hl + .4 && Math.abs(o.x - p.x) < o.hw + p.hw + .55);
    m.frame.material.color.setHex(hitT > 0 && hitSide === (m.side < 0 ? 'left' : 'right') ? 0xff2a1a : close ? 0xffa200 : 0x151515);
  }
  const m = cockpit.mirrors[turnOf ^= 1], { near, far } = scene.fog;
  rear.position.set(p.x + m.side * .5, camera.position.y - .1, -.1);
  rear.lookAt(p.x + m.side * 5, .8, 11);
  cockpit.root.visible = false; const wet = rain.mesh.visible; rain.mesh.visible = false;
  scene.fog.near = Math.min(near, 14); scene.fog.far = 46; // the city is only built a little way back
  uBend.value *= -1; // the road bends the other way when you look back
  renderer.setRenderTarget(m.target); renderer.render(scene, rear); renderer.setRenderTarget(null);
  uBend.value *= -1;
  scene.fog.near = near; scene.fog.far = far;
  cockpit.root.visible = true; rain.mesh.visible = wet;
}
function hud() {
  const p = sim.player, left = sim.L.limit - sim.t, zone = zoneOf(p.x);
  $('zone').hidden = zone === 'road'; $('zone').textContent = `${zone === 'wrong' ? 'Wrong side' : 'Footpath'}: −${DRAIN} a second, triple penalties`;
  $('score').classList.toggle('low', zone !== 'road');
  $('time').textContent = clock(left); $('time').classList.toggle('low', left < 45);
  $('rank').textContent = `${sim.rank}/10`; $('score').textContent = Math.round(p.score).toLocaleString('en');
  $('hp').style.width = `${p.hp}%`; $('hp').classList.toggle('low', p.hp < 35);
  $('me').style.left = `${Math.min(100, p.s / FINISH * 100)}%`;
  const n = STOPS.find(q => q.s > p.s) ?? STOPS.at(-1);
  $('next').textContent = `Level ${level} · ${n.en} ${Math.max(0, Math.round(n.s - p.s))} m`;
}

function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(.1, (now - last) / 1000); last = now;
  if (paused || (!playing && $('demoBox').open)) return; // leave the graphics to the demo video
  if (playing) {
    const input = { gas: keys.has('gas') || (touch && !keys.has('brake')), brake: keys.has('brake'), steer: keys.has('right') - keys.has('left'), horn: keys.has('horn') };
    for (let t = dt; t > 1e-4 && !sim.result; t -= 1 / 30) sim.step(Math.min(t, 1 / 30), input);
    handleEvents(); busChatter(dt); follow();
  }
  if (rain.mesh.visible) rain.update(walk, sim.player.v);
  sync(dt); view(dt); hud(); mirrors(dt);
  renderer.render(scene, camera);
  if (playing && sim.result) finish(sim.result);
}
weather(sim.L); drawLevels();
$('start').disabled = false;
requestAnimationFrame(frame);
if (location.hostname === 'localhost') window.sideDen = { get sim() { return sim; }, finish, get shareFile() { return shareFile; }, renderer, keys, yell, clips, off, say, levelOf, get talk() { return talk; }, get audio() { return { ac, master, voiceBus }; } }; // for playtesting
