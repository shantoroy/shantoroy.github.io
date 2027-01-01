// All sound is made here, live: music that follows the danger, moving air, water, insects, the rotor, and the animals. Only the radio guide is recorded. Grown from the Parklands version.
// Nobody knows what dinosaurs sounded like; these are guesses built from crocodiles and large birds.
import { clamp, mix, smooth, landAt } from './world.js';
const A = 440, hz = n => A * Math.pow(2, (n - 69) / 12);
// The music of each island: a low note, four chords (steps above it, and the notes of the chord), and a colour for the quiet parts
const m = [0, 3, 7], J = [0, 4, 7], SCORE = {
  triassic: { root: 40, chords: [[0, m], [1, J], [0, m], [-2, m]], voice: 'flute' },
  'early-jurassic': { root: 38, chords: [[0, m], [-4, J], [3, J], [-2, J]], voice: 'bell' },
  'late-jurassic': { root: 43, chords: [[0, J], [-2, J], [5, J], [0, J]], voice: 'flute' },
  'early-cretaceous': { root: 45, chords: [[0, m], [5, m], [-4, J], [-5, J]], voice: 'flute' },
  'late-cretaceous': { root: 36, chords: [[0, m], [-4, J], [5, m], [7, J]], voice: 'bell' },
};
// The tune, four bars of sixteen steps: [step, length, which note of the chord]. The form: what plays in each group of eight bars.
const TUNE = [[[0, 6, 2], [6, 2, 3], [8, 8, 4]], [[0, 6, 3], [6, 2, 2], [8, 8, 4]], [[0, 4, 4], [4, 4, 3], [8, 4, 2], [12, 4, 3]], [[0, 12, 2]]], FORM = ['low', 'drive', 'tune', 'drive', 'tune', 'calm'];

export function sound(world) {
  const c = new (window.AudioContext || window.webkitAudioContext)(), G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const limit = c.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 6; limit.connect(c.destination);
  const all = G(0, limit), duck = G(1, all), music = G(.8, duck), speaker = G(.5, limit), nature = G(1.4, all); all.gain.setTargetAtTime(1, c.currentTime, 1.5);
  const hall = c.createConvolver(); { const n = c.sampleRate * 5, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * mix(.7, .12, i / n); d[i] = l * Math.pow(1 - i / n, 2.6) * Math.min(1, i / 900); } } hall.buffer = b; } hall.connect(G(.8, music));
  // two long noises: even ("air") and rounder ("water")
  const noises = {}, noiseOf = round => { const n = c.sampleRate * 7, f = c.sampleRate / 2 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = new Float32Array(n + f); let p = 0, q = 0, r = 0; for (let i = 0; i < n + f; i++) { const w = Math.random() * 2 - 1; p = .997 * p + w * .029; q = .963 * q + w * .075; r = .57 * r + w * .3; d[i] = round ? p * 2.2 : (p + q + r) * .8; } const o = b.getChannelData(k); for (let i = 0; i < n; i++) o[i] = i < f ? d[i] * (i / f) + d[n + i] * (1 - i / f) : d[i]; } return b; }, loop = round => { const s = c.createBufferSource(); s.buffer = noises[round] ||= noiseOf(round); s.loop = true; s.start(0, Math.random() * 5); return s; };
  const filter = (type, f, q = .7) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const channel = (round, type, f, q) => { const s = loop(round), x = filter(type, f, q), g = G(0, nature); s.connect(x).connect(g); return { f: x.frequency, g: g.gain }; };
  const air = channel(false, 'bandpass', 400, .5), hush = channel(false, 'bandpass', 1500, .8), river = channel(false, 'bandpass', 700, .6), deep = channel(true, 'lowpass', 260), fall = channel(false, 'lowpass', 1800, .3), blow = channel(false, 'bandpass', 320, .8), howl = channel(false, 'bandpass', 560, 11), shower = channel(false, 'highpass', 900, .4), patter = channel(true, 'lowpass', 900, .3); let rumble = 0;
  const engine = () => { const g = G(0, nature), f = filter('lowpass', 220), a = c.createOscillator(), b = c.createOscillator(); a.type = 'triangle'; b.type = 'sawtooth'; const h = G(.22, f); a.connect(f); b.connect(h); f.connect(g); a.start(); b.start(); return { a: a.frequency, b: b.frequency, f: f.frequency, g: g.gain }; }, motor = engine();

  const chop = (() => { const g = G(0, nature), v = G(.45, g), lfo = c.createOscillator(), lg = G(.45, v.gain), s = loop(true), f = filter('lowpass', 420), hi = loop(false), hf = filter('bandpass', 1900, .7), hg = G(.1, g); lfo.type = 'sawtooth'; lfo.frequency.value = 12; lfo.connect(lg); s.connect(f).connect(v); hi.connect(hf).connect(hg); lfo.start(); return { g: g.gain, r: lfo.frequency, f: f.frequency }; })();

  function pad(n, at, len, vol) { const g = G(0, music), f = filter('lowpass', 420, .4), w = G(.75, hall); f.frequency.setValueAtTime(300, at); f.frequency.linearRampToValueAtTime(820, at + len * .5); f.frequency.linearRampToValueAtTime(300, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + len * .38); g.gain.setValueAtTime(vol, at + len * .6); g.gain.linearRampToValueAtTime(0, at + len); f.connect(g); f.connect(w); w.gain.setValueAtTime(0, at); w.gain.linearRampToValueAtTime(vol, at + len * .4); w.gain.linearRampToValueAtTime(0, at + len);
    for (const d of [-5, 4]) { const o = c.createOscillator(), p = c.createStereoPanner(); o.type = n < 50 ? 'sine' : 'triangle'; o.frequency.value = hz(n); o.detune.value = d; p.pan.value = d / 9; o.connect(p).connect(f); o.start(at); o.stop(at + len + .1); } }
  function note(n, at, voice, vol) {
    const g = G(0), p = c.createStereoPanner(); p.pan.value = Math.random() * 1.1 - .55; g.connect(p); p.connect(G(.4, music)); p.connect(hall);
    if (voice === 'flute') { const len = 1.6 + Math.random() * 1.6, o = c.createOscillator(), o2 = c.createOscillator(), v = c.createOscillator(), vg = G(0), b = loop(false), bf = filter('bandpass', hz(n) * 1.5, 5), bg = G(.05, g); o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(hz(n) * .985, at); o.frequency.linearRampToValueAtTime(hz(n), at + .12); o2.frequency.value = hz(n); v.frequency.value = 4.6; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(hz(n) * .007, at + len * .7); v.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); o.connect(g); o2.connect(G(.16, g)); b.connect(bf).connect(bg); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * .8, at + .18); g.gain.setTargetAtTime(vol * .6, at + .3, .4); g.gain.setTargetAtTime(0, at + len, .28); [o, o2, v].forEach(q => { q.start(at); q.stop(at + len + 2); }); b.stop(at + len + 2); }
    else { for (const [m, a, d] of [[1, 1, 3.2], [2, .28, 1.7], [3.01, .09, .8], [5.4, .03, .25]]) { const o = c.createOscillator(), e = G(0, g); o.frequency.value = hz(n) * m; e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(a, at + .012); e.gain.setTargetAtTime(0, at + .015, d / 2.4); o.connect(e); o.start(at); o.stop(at + d * 3); } g.gain.value = vol; }
  }
  // ---- the band: short strings, horns, drums
  const env = (g, t, a, vol, hold, r) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, hold)); g.gain.linearRampToValueAtTime(0, t + Math.max(a, hold) + r); };
  const wire = (type, n, t, end, to, cents = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.value = hz(n); o.detune.value = cents; o.connect(to); o.start(t); o.stop(end); return o; };
  function strings(n, t, len, vol, pan = 0) { const g = G(0), f = filter('lowpass', 900 + vol * 16000, .8), p = c.createStereoPanner(); p.pan.value = pan; f.connect(g).connect(p); p.connect(music); p.connect(G(.18, hall)); env(g, t, .012, vol, len * .35, len * .5); for (const d of [-7, 6]) wire('sawtooth', n, t, t + len + .05, f, d); }
  function horn(n, t, len, vol) { const g = G(0), f = filter('lowpass', 300, .6); f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(1500, t + Math.min(.25, len * .4)); f.frequency.linearRampToValueAtTime(700, t + len + .2); f.connect(g); g.connect(G(.7, music)); g.connect(G(.5, hall)); env(g, t, .06, vol, len * .8, .25); for (const d of [-8, 7]) wire('sawtooth', n, t, t + len + .4, f, d); wire('triangle', n - 12, t, t + len + .4, f); }
  function drum(t, vol, f = 92) { const g = G(0), b = loop(true), x = filter('lowpass', f * 5), bg = G(0); g.connect(music); g.connect(G(.22, hall)); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + .55); const o = wire('sine', 30, t, t + .6, g); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .45, t + .2); b.connect(x).connect(bg).connect(music); bg.gain.setValueAtTime(0, 0); bg.gain.setValueAtTime(vol * .8, t); bg.gain.exponentialRampToValueAtTime(.0001, t + .09); b.stop(t + .12); }
  function shaker(t, vol, len = .05) { const b = loop(false), x = filter('highpass', 5200), g = G(0, music); g.gain.setValueAtTime(0, 0); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); b.connect(x).connect(g); b.stop(t + len + .02); }
  function shiver(n, t, len, vol) { const g = G(0), f = filter('bandpass', 1900, .6), a = c.createOscillator(), v = G(.5), d = G(.5); a.frequency.value = 11; a.connect(d).connect(v.gain); f.connect(v).connect(g); g.connect(G(.5, music)); g.connect(G(.6, hall)); env(g, t, len * .7, vol, len * .75, len * .25); a.start(t); a.stop(t + len + .1); for (const q of [n, n + 1]) for (const e of [-6, 6]) { const o = wire('sawtooth', q, t, t + len + .1, f, e); o.frequency.linearRampToValueAtTime(hz(q + .5), t + len); } }
  let step = 0, when = c.currentTime + .4, level = 'explore', score = SCORE['late-jurassic'], hush2 = 0, speech = null, muted = false;
  function sting() { const t = c.currentTime + .03; for (const n of [0, 1, 6, 13]) horn(score.root + 12 + n, t, 1.1, .075); drum(t, .55, 70); drum(t + .16, .4, 60); shaker(t, .09, 1.1); if (level !== 'hunt') { step = 0; when = t + .5; } }
  function wonder() { if (level !== 'explore') return; const t = c.currentTime + .1, r = score.root + 12; hush2 = t + 6.5; for (const [d, l, ns] of [[0, 2.4, [0, 7, 12, 16]], [2.3, 2.2, [5, 12, 17, 21]], [4.4, 2.6, [0, 7, 16, 19, 24]]]) ns.forEach((n, i) => horn(r + n, t + d + i * .03, l, .05)); [24, 28, 31, 36].forEach((n, i) => note(r + n, t + 4.5 + i * .16, 'bell', .06)); drum(t, .3, 60); drum(t + 4.4, .4, 60); step = 0; when = t + 7; }
  // One sixteenth of a bar. level: explore, dread (a hunter is near) or hunt (it is after you)
  function play(i, t, q, danger) {
    const n = i % 16, bar = Math.floor(i / 16), [lift, kind] = score.chords[bar % 4], R = score.root, tone = k => R + 12 + lift + kind[k % 3] + 12 * Math.floor(k / 3), part = FORM[Math.floor(bar / 8) % FORM.length];
    if (level === 'hunt') {
      const line = [0, 0, 1, 0, 3, 0, 1, 0, 0, 0, 1, 0, 6, 0, 3, 1][n]; strings(R + 12 + line, t, q * .95, .034 + danger * .016, n % 2 ? .25 : -.25); if (n % 4 === 0) strings(R + line, t, q * 2, .05);
      if ([0, 3, 6, 10, 12].includes(n)) drum(t, n === 0 ? .46 : .3, n === 0 ? 74 : 98); if (n % 2) shaker(t, .018 + danger * .014); if (bar % 2 && [0, 3, 6].includes(n)) for (const k of [0, 7, 12, bar % 4 === 3 ? 13 : 15]) horn(R + 12 + k, t, q * 1.5, .038 + danger * .02); return;
    }
    if (level === 'dread') {
      if (n === 0 || n === 3) drum(t, n ? .16 : .28, 58); if (n === 0 && bar % 2 === 0) { pad(R, t, q * 34, .1); shiver(R + 36 + (bar % 4 ? 1 : 0), t, q * 30, .02 + danger * .02); } if ([8, 11].includes(n) && bar % 2) strings(R + 12 + (n === 8 ? 1 : 0), t, q * 1.6, .035); return;
    }
    if (n === 0 && bar % 2 === 0) { pad(R + lift, t, q * 36, .1); for (const k of [3, 4, 5]) pad(tone(k), t, q * 36, .03); }
    if (part === 'calm') { if (n % 4 === 0 && Math.random() < .35) note(tone(6 + (Math.random() * 4 | 0)), t, score.voice, .05); if (n === 0) drum(t, .14, 64); return; }
    if (n === 0 || n === 10 || (n === 6 && bar % 2)) drum(t, n ? .2 : .32, n ? 92 : 72); if (part !== 'low' && [4, 12, 14].includes(n)) drum(t, .1, 150); if (n % 4 === 2) shaker(t, .013);
    if (n % 2 === 0 && (part !== 'low' || bar % 8 > 3)) strings(tone([0, 2, 3, 2, 4, 2, 3, 2][n / 2]), t, q * 1.8, part === 'low' ? .02 : .032, n % 4 ? .3 : -.3); if (n === 0 || n === 8) strings(R + lift, t, q * 5, .045);
    if (part === 'tune') for (const [a, l, k] of TUNE[bar % 4]) if (a === n) { horn(tone(k + 1), t, l * q * .92, .06); if (bar % 8 > 3) horn(tone(k), t, l * q * .92, .03); }
    if (bar % 8 === 7 && n > 9) drum(t, .08 + n * .012, 120 - n * 3); // a roll into the next part
  }
  // ---- the radio: a recording from voices/, done() when it ends
  const tapes = new Map(), tape = id => { if (!tapes.has(id)) tapes.set(id, fetch(new URL(`./voices/${id}.mp3`, import.meta.url)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b)).catch(e => { tapes.delete(id); throw e; })); return tapes.get(id); };
  function silence() { const p = speech; speech = null; if (p?.node) { p.node.onended = null; p.node.stop(); } }
  function radio(id, done, begun, fail) { silence(); if (c.state !== 'running') c.resume(); const me = speech = { node: null }; tape(id).catch(() => tape(id)).then(b => { if (speech !== me) return; const n = me.node = c.createBufferSource(); n.buffer = b; n.connect(speaker); n.onended = () => { if (speech === me) speech = null; done(); }; n.start(); begun?.(b.duration); }).catch(() => { if (speech === me) { speech = null; (fail || done)(); } }); }

  // insects: a dry trill that swells and stops
  function insects(at, near) { const f = 3400 + Math.random() * 1500, len = 1.5 + Math.random() * 3, o = c.createOscillator(), a = c.createOscillator(), m = G(.5), g = G(0), p = c.createStereoPanner(); p.pan.value = Math.random() * 1.6 - .8; o.frequency.value = f; a.type = 'square'; a.frequency.value = 18 + Math.random() * 22; const v = G(.5); a.connect(m).connect(v.gain); o.connect(v).connect(g).connect(p).connect(nature); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.011 * near, at + len * .4); g.gain.linearRampToValueAtTime(0, at + len); o.start(at); a.start(at); o.stop(at + len); a.stop(at + len); }
  // An animal's voice. kind: hunter, giant, horn, small, air or sea; L its length, vol 0..1, pan -1..1
  const rasp = new Float32Array(513).map((_, i) => Math.tanh((i / 256 - 1) * 3.2));
  function voice(kind, L, vol, pan = 0, angry) {
    if (vol < .01) return; const t = c.currentTime + .02, g = G(0), p = c.createStereoPanner(), f = filter('lowpass', 900), o = c.createOscillator(), sub = c.createOscillator(), w = c.createWaveShaper(), flutter = c.createOscillator(), fg = G(0), n = loop(true), nf = filter('bandpass', 400, .8), ng = G(0); w.curve = rasp; p.pan.value = pan; p.connect(nature); p.connect(G(.25, hall));
    const loud = { small: .1, horn: .12, giant: .15, air: .15 }[kind] || .2, [base, len, top, air, rate] = { hunter: [230 / Math.sqrt(L), 1.5 + L * .09, 1.7, .9, 23], giant: [200 / Math.sqrt(L), 2.8, 1.25, .25, 5], horn: [128, 2, 1.18, .05, 6], small: [760 / Math.sqrt(L), .35, 1.5, .1, 30], air: [1900 / Math.sqrt(L), .7, 1.55, .35, 42], sea: [70, 1.6, 1.3, .8, 12] }[kind], e = len * (angry ? 1.25 : 1) * (.9 + Math.random() * .2);
    o.type = kind === 'horn' ? 'square' : 'sawtooth'; sub.type = 'triangle'; for (const [q, m] of [[o, 1], [sub, .5]]) { q.frequency.setValueAtTime(base * m * .8, t); q.frequency.linearRampToValueAtTime(base * m * top, t + e * .25); q.frequency.linearRampToValueAtTime(base * m * 1.05, t + e * .65); q.frequency.linearRampToValueAtTime(base * m * .6, t + e); }
    flutter.frequency.value = rate; fg.gain.value = base * (kind === 'hunter' ? .16 : .05); flutter.connect(fg); fg.connect(o.frequency); f.frequency.setValueAtTime(base * 3, t); f.frequency.linearRampToValueAtTime(Math.min(5000, base * (kind === 'horn' ? 6 : 11)), t + e * .3); f.frequency.linearRampToValueAtTime(base * 2.5, t + e); nf.frequency.setValueAtTime(260, t); nf.frequency.linearRampToValueAtTime(900, t + e * .3); nf.frequency.linearRampToValueAtTime(240, t + e);
    o.connect(w); sub.connect(w); w.connect(f); f.connect(g); n.connect(nf).connect(ng).connect(g); ng.gain.value = air * 1.6; g.connect(p); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * loud, t + e * .12); g.gain.setValueAtTime(vol * loud, t + e * .55); g.gain.linearRampToValueAtTime(0, t + e); for (const q of [o, sub, flutter]) { q.start(t); q.stop(t + e + .05); } n.stop(t + e + .05);
  }
  const drip = at => { const o = c.createOscillator(), g = G(0, nature), f = 380 + Math.random() * 900; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 1.7, at + .06); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.012, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + .08); o.connect(g); o.start(at); o.stop(at + .1); };

  let sing = c.currentTime + 3, beat = 0, wet = 0, trees = 0, tick = 0, open = 0, windy = c.currentTime + 4;
  const go = (p, v, t = .5) => p.setTargetAtTime(v, c.currentTime, t);
  // One gust of wind: it swells, wavers and dies away, with a faint howl that rises and falls with it
  function gust(power, len) {
    const t = c.currentTime, top = 480 + Math.random() * 260; for (const p of [blow.g, blow.f, howl.g, howl.f]) p.cancelScheduledValues(t);
    for (const [ch, vol, lo, hi] of [[blow, .3, 240, 520], [howl, .42, top * .72, top]]) { ch.g.setTargetAtTime(vol * power, t, len * .16); ch.g.setTargetAtTime(vol * power * .55, t + len * .42, len * .07); ch.g.setTargetAtTime(vol * power * .85, t + len * .55, len * .07); ch.g.setTargetAtTime(0, t + len * .72, len * .16); ch.f.setTargetAtTime(hi, t, len * .2); ch.f.setTargetAtTime(lo, t + len * .6, len * .2); }
  }
  // a knock (land or rock) and a footstep: a short burst of the round or the airy noise
  const burst = (round, f, vol, len) => { const b = loop(round), x = filter('lowpass', f), g = G(0, nature), t = c.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); b.connect(x).connect(g); b.stop(t + len); };
  return {
    gust, sting, wonder, radio, silence, warm(ids) { ids.forEach(id => tape(id).catch(() => {})); },
    rain(k) { const t = c.currentTime; go(shower.g, k * .085, .8); go(patter.g, k * .2, .8); if (k > .8 && t > rumble) { if (rumble) { const b = loop(true), f = filter('lowpass', 130), g = G(0, nature), v = .3 + Math.random() * .3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.setTargetAtTime(v * .5, t + .8, .5); g.gain.setTargetAtTime(0, t + 2, 1.1); b.connect(f).connect(g); b.stop(t + 7); } rumble = t + 9 + Math.random() * 16; } }, get open() { return open; }, get level() { return level; }, get part() { return FORM[Math.floor(step / 128) % FORM.length]; }, set part(p) { step = FORM.indexOf(p) * 128; },
    knock(v) { burst(true, 180 + v * 14, Math.min(.9, .12 + v * .035), .35); }, foot() { burst(false, 900 + Math.random() * 500, .11, .09); }, thud(v) { burst(true, 95, Math.min(.8, v * .75), .42); }, splash(v) { burst(false, 2600, .22 * v, .9); burst(true, 300, .35 * v, .5); }, voice,
    context: c, out: limit,
    mute(kind, off) { if (kind === 'music') muted = off; go((kind === 'music' ? music : nature).gain, off ? 0 : kind === 'music' ? .8 : 1.4, .25); },
    pause(off) { off ? c.suspend() : c.resume(); },
    update(s, k, danger = 0, dread = 0) { // danger: something is hunting you. dread: a hunter is near but has not seen you
      const now = c.currentTime, low = smooth(260, 10, s.y - Math.max(0, world.height(s.x, s.z))), want = danger > 0 ? 'hunt' : dread > (level === 'dread' ? .08 : .2) ? 'dread' : 'explore';
      if (want !== level && (step % 4 === 0 || want === 'hunt')) { level = want; step = want === 'explore' ? 128 : 0; if (want === 'hunt') hush2 = 0; }
      if (when < now - .1) when = now + .05; const q = 60 / (level === 'hunt' ? 138 : level === 'dread' ? 76 : 104) / 4; while (when < now + .18) { if (!muted && when > hush2) play(step, when, q, level === 'hunt' ? danger : dread); step++; when += q; }
      go(duck.gain, speech ? .38 : 1, .18);
      if (now - tick > .25) { tick = now; let n = 0, around = 0; for (let a = 0; a < 8; a++) for (const r of [12, 45, 95]) { const h = world.height(s.x + Math.cos(a * .785) * r, s.z + Math.sin(a * .785) * r); if (h < 0) n += r === 12 ? 2 : 1; if (r === 95) around += Math.max(h, 0) / 8; } open = smooth(6, 40, s.y - around); // how far you stand above the land around you
        wet = n / 32; const p = landAt(s.x, s.z); trees = p ? p.dense : 0; if (p && SCORE[p.id]) score = SCORE[p.id]; }
      const v = Math.abs(s.v), waver = .75 + .25 * Math.sin(now * .31) * Math.sin(now * .13 + 2);
      go(air.g, (s.mode === 'fly' ? .07 + v * .003 : .03 + v * .0032) * waver); go(air.f, 260 + v * 13 + (s.vy || 0) * 9); go(hush.g, (s.mode === 'fly' ? .02 : .016) * waver * (1 + trees));
      go(river.g, wet * low * (s.mode === 'boat' ? .1 + v * .004 : .15)); go(river.f, s.mode === 'boat' ? 520 + v * 22 : 760); go(deep.g, wet * low * .16 * (.8 + .2 * Math.sin(now * .5)));
      go(chop.g, s.mode === 'heli' ? (s.on && !k.rise ? .2 : .42) : 0, .5); go(chop.r, s.mode === 'heli' && s.on ? 9 : 12.5 + (k.rise ? 1 : 0), .6); go(chop.f, 360 + v * 4); go(fall.g, 0);
      if (muted && danger > 0 && now > beat) { const gap = mix(1.1, .48, danger), t0 = now + .02; for (const [d, q] of [[0, 1], [gap * .28, .7]]) { const o = c.createOscillator(), g = G(0, all); o.frequency.setValueAtTime(74, t0 + d); o.frequency.exponentialRampToValueAtTime(38, t0 + d + .16); g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime((.16 + danger * .3) * q, t0 + d + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + d + .24); o.connect(g); o.start(t0 + d); o.stop(t0 + d + .26); } beat = now + gap; }
      const on = s.mode !== 'drive' && s.mode !== 'boat' ? 0 : s.mode === 'drive' ? .035 + (k.gas > 0 ? .02 : 0) : .045 + (k.gas > 0 ? .02 : 0), f = s.mode === 'boat' ? 42 + v * 1.5 : 38 + (v % 13) * 2.1 + v * .7; go(motor.g, on); go(motor.a, f, .15); go(motor.b, f * 2.01, .15); go(motor.f, 150 + v * 7);
      if (now > windy) { const power = s.mode === 'fly' ? 1.5 + Math.random() * .8 : (s.mode === 'walk' ? .9 : .4) * open * (.6 + Math.random() * .4), len = 5 + Math.random() * 6; if (power > .12) gust(power, len); windy = now + (power > .12 ? len + 3 + Math.random() * 12 : 2); }
      if (now > sing) { if (low > .2 && Math.random() < trees) insects(now + .05, low); sing = now + 1.2 + Math.random() * 5; } if (wet * low > .2 && Math.random() < .12) drip(now + Math.random() * .1);
    },
  };
}
