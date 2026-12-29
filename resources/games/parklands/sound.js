// All sound is made here, live: slow chords, a few quiet notes, moving air, water and birds. No recordings.
import { clamp, mix, smooth, PLACES } from './world.js';
const A = 440, hz = n => A * Math.pow(2, (n - 69) / 12);
// Chords (low note first) and the notes a melody may use, for each part of the map
const MOODS = {
  north: { chords: [[38, 57, 62, 66, 73], [43, 55, 62, 66, 71], [35, 54, 62, 66, 69], [45, 57, 61, 64, 71]], notes: [62, 64, 66, 69, 71, 74, 76, 78, 81], voice: 'bell' },
  desert: { chords: [[40, 55, 59, 64, 71], [36, 55, 60, 64, 71], [43, 55, 62, 66, 71], [38, 57, 62, 64, 69]], notes: [64, 67, 69, 71, 74, 76, 79], voice: 'flute' },
  peru: { chords: [[45, 57, 60, 64, 71], [41, 57, 60, 65, 72], [48, 55, 60, 64, 71], [43, 55, 59, 62, 69]], notes: [69, 72, 74, 76, 79, 81, 84], voice: 'flute' },
  south: { chords: [[43, 55, 62, 66, 69], [45, 57, 61, 64, 69], [40, 55, 59, 66, 71], [36, 55, 60, 64, 67]], notes: [67, 69, 71, 74, 76, 79, 81, 83], voice: 'bell' },
};
const moodAt = (x, z) => z > 3300 ? 'south' : z > 1700 ? 'peru' : x > 100 && z > -3600 || z > -300 ? 'desert' : 'north';

export function sound(world) {
  const c = new (window.AudioContext || window.webkitAudioContext)(), G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const limit = c.createDynamicsCompressor(); limit.threshold.value = -12; limit.ratio.value = 6; limit.connect(c.destination);
  const all = G(0, limit), music = G(.8, all), nature = G(1.4, all); all.gain.setTargetAtTime(1, c.currentTime, 1.5);
  const hall = c.createConvolver(); { const n = c.sampleRate * 5, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * mix(.7, .12, i / n); d[i] = l * Math.pow(1 - i / n, 2.6) * Math.min(1, i / 900); } } hall.buffer = b; } hall.connect(G(.8, music));
  // two long noises: even ("air") and rounder ("water")
  const noises = {}, noiseOf = round => { const n = c.sampleRate * 7, f = c.sampleRate / 2 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = new Float32Array(n + f); let p = 0, q = 0, r = 0; for (let i = 0; i < n + f; i++) { const w = Math.random() * 2 - 1; p = .997 * p + w * .029; q = .963 * q + w * .075; r = .57 * r + w * .3; d[i] = round ? p * 2.2 : (p + q + r) * .8; } const o = b.getChannelData(k); for (let i = 0; i < n; i++) o[i] = i < f ? d[i] * (i / f) + d[n + i] * (1 - i / f) : d[i]; } return b; }, loop = round => { const s = c.createBufferSource(); s.buffer = noises[round] ||= noiseOf(round); s.loop = true; s.start(0, Math.random() * 5); return s; };
  const filter = (type, f, q = .7) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const channel = (round, type, f, q) => { const s = loop(round), x = filter(type, f, q), g = G(0, nature); s.connect(x).connect(g); return { f: x.frequency, g: g.gain }; };
  const air = channel(false, 'bandpass', 400, .5), hush = channel(false, 'bandpass', 1500, .8), river = channel(false, 'bandpass', 700, .6), deep = channel(true, 'lowpass', 260), fall = channel(false, 'lowpass', 1800, .3), blow = channel(false, 'bandpass', 320, .8), howl = channel(false, 'bandpass', 560, 11);
  const engine = () => { const g = G(0, nature), f = filter('lowpass', 220), a = c.createOscillator(), b = c.createOscillator(); a.type = 'triangle'; b.type = 'sawtooth'; const h = G(.22, f); a.connect(f); b.connect(h); f.connect(g); a.start(); b.start(); return { a: a.frequency, b: b.frequency, f: f.frequency, g: g.gain }; }, motor = engine(), passing = engine();

  function pad(n, at, len, vol) { const g = G(0, music), f = filter('lowpass', 420, .4), w = G(.75, hall); f.frequency.setValueAtTime(300, at); f.frequency.linearRampToValueAtTime(820, at + len * .5); f.frequency.linearRampToValueAtTime(300, at + len); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + len * .38); g.gain.setValueAtTime(vol, at + len * .6); g.gain.linearRampToValueAtTime(0, at + len); f.connect(g); f.connect(w); w.gain.setValueAtTime(0, at); w.gain.linearRampToValueAtTime(vol, at + len * .4); w.gain.linearRampToValueAtTime(0, at + len);
    for (const d of [-5, 4]) { const o = c.createOscillator(), p = c.createStereoPanner(); o.type = n < 50 ? 'sine' : 'triangle'; o.frequency.value = hz(n); o.detune.value = d; p.pan.value = d / 9; o.connect(p).connect(f); o.start(at); o.stop(at + len + .1); } }
  function note(n, at, voice, vol) {
    const g = G(0), p = c.createStereoPanner(); p.pan.value = Math.random() * 1.1 - .55; g.connect(p); p.connect(G(.4, music)); p.connect(hall);
    if (voice === 'flute') { const len = 1.6 + Math.random() * 1.6, o = c.createOscillator(), o2 = c.createOscillator(), v = c.createOscillator(), vg = G(0), b = loop(false), bf = filter('bandpass', hz(n) * 1.5, 5), bg = G(.05, g); o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(hz(n) * .985, at); o.frequency.linearRampToValueAtTime(hz(n), at + .12); o2.frequency.value = hz(n); v.frequency.value = 4.6; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(hz(n) * .007, at + len * .7); v.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); o.connect(g); o2.connect(G(.16, g)); b.connect(bf).connect(bg); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * .8, at + .18); g.gain.setTargetAtTime(vol * .6, at + .3, .4); g.gain.setTargetAtTime(0, at + len, .28); [o, o2, v].forEach(q => { q.start(at); q.stop(at + len + 2); }); b.stop(at + len + 2); }
    else { for (const [m, a, d] of [[1, 1, 3.2], [2, .28, 1.7], [3.01, .09, .8], [5.4, .03, .25]]) { const o = c.createOscillator(), e = G(0, g); o.frequency.value = hz(n) * m; e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(a, at + .012); e.gain.setTargetAtTime(0, at + .015, d / 2.4); o.connect(e); o.start(at); o.stop(at + d * 3); } g.gain.value = vol; }
  }
  function bird(at, near) { const f = 2300 + Math.random() * 2200, n = 2 + Math.random() * 5 | 0, p = c.createStereoPanner(), kind = Math.random(); p.pan.value = Math.random() * 1.8 - .9; p.connect(G(.55, nature)); p.connect(G(.10, hall)); for (let i = 0; i < n; i++) { const t = at + i * (kind < .5 ? .13 : .28) * (1 + Math.random() * .2), o = c.createOscillator(), g = G(0, p), k = f * (1 + (Math.random() - .5) * .25), l = kind < .5 ? .07 : .2; o.frequency.setValueAtTime(k, t); o.frequency.exponentialRampToValueAtTime(k * (kind < .5 ? 1.3 : .8), t + l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022 * near, t + l * .3); g.gain.linearRampToValueAtTime(0, t + l); o.connect(g); o.start(t); o.stop(t + l + .02); } }
  const drip = at => { const o = c.createOscillator(), g = G(0, nature), f = 380 + Math.random() * 900; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * 1.7, at + .06); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.012, at + .008); g.gain.exponentialRampToValueAtTime(.0001, at + .08); o.connect(g); o.start(at); o.stop(at + .1); };

  let chord = c.currentTime + .3, turn = 0, tune = c.currentTime + 7, at = 3, sing = c.currentTime + 3, wet = 0, trees = 0, tick = 0, open = 0, windy = c.currentTime + 4;
  const go = (p, v, t = .5) => p.setTargetAtTime(v, c.currentTime, t);
  // One gust of wind: it swells, wavers and dies away, with a faint howl that rises and falls with it
  function gust(power, len) {
    const t = c.currentTime, top = 480 + Math.random() * 260; for (const p of [blow.g, blow.f, howl.g, howl.f]) p.cancelScheduledValues(t);
    for (const [ch, vol, lo, hi] of [[blow, .3, 240, 520], [howl, .42, top * .72, top]]) { ch.g.setTargetAtTime(vol * power, t, len * .16); ch.g.setTargetAtTime(vol * power * .55, t + len * .42, len * .07); ch.g.setTargetAtTime(vol * power * .85, t + len * .55, len * .07); ch.g.setTargetAtTime(0, t + len * .72, len * .16); ch.f.setTargetAtTime(hi, t, len * .2); ch.f.setTargetAtTime(lo, t + len * .6, len * .2); }
  }
  // a knock (land or rock) and a footstep: a short burst of the round or the airy noise
  const burst = (round, f, vol, len) => { const b = loop(round), x = filter('lowpass', f), g = G(0, nature), t = c.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); b.connect(x).connect(g); b.stop(t + len); };
  return {
    gust, get open() { return open; },
    knock(v) { burst(true, 180 + v * 14, Math.min(.9, .12 + v * .035), .35); }, foot() { burst(false, 900 + Math.random() * 500, .11, .09); },
    context: c, out: limit,
    mute(kind, off) { go((kind === 'music' ? music : nature).gain, off ? 0 : kind === 'music' ? .8 : 1.4, .25); },
    pause(off) { off ? c.suspend() : c.resume(); },
    update(s, k, near = 0) {
      const now = c.currentTime, M = MOODS[moodAt(s.x, s.z)], low = smooth(260, 10, s.y - Math.max(0, world.height(s.x, s.z)));
      if (now > chord - 1) { const len = 15; M.chords[turn++ % M.chords.length].forEach((n, i) => pad(n, chord, len, i ? .042 : .075)); chord += 10; }
      if (now > tune - .5) { const many = 1 + Math.random() * 4 | 0; let t = tune; for (let i = 0; i < many; i++) { at = clamp(at + (Math.random() * 5 | 0) - 2, 0, M.notes.length - 1); note(M.notes[at], t, M.voice, .05 + Math.random() * .025); t += [.9, 1.3, 1.8, 2.4][Math.random() * 4 | 0]; } tune = t + 3 + Math.random() * 7; }
      if (now - tick > .25) { tick = now; let n = 0, around = 0; for (let a = 0; a < 8; a++) for (const r of [12, 45, 95]) { const h = world.height(s.x + Math.cos(a * .785) * r, s.z + Math.sin(a * .785) * r); if (h < 0) n += r === 12 ? 2 : 1; if (r === 95) around += Math.max(h, 0) / 8; } open = smooth(6, 40, s.y - around); // how far you stand above the land around you
        wet = n / 32; const p = PLACES.reduce((b, q) => { const d = Math.hypot(s.x - q.x, s.z - q.z) / q.r; return d < b[1] ? [q, d] : b; }, [null, 1])[0]; trees = p ? { fir: 1, pine: .8, sequoia: 1, jungle: 1, cottonwood: .8, lenga: .6 }[p.trees[0]] || .12 : .4; }
      const v = Math.abs(s.v), waver = .75 + .25 * Math.sin(now * .31) * Math.sin(now * .13 + 2);
      go(air.g, (s.mode === 'fly' ? .07 + v * .003 : .03 + v * .0032) * waver); go(air.f, 260 + v * 13 + (s.vy || 0) * 9); go(hush.g, (s.mode === 'fly' ? .02 : .016) * waver * (1 + trees));
      go(river.g, wet * low * (s.mode === 'boat' ? .1 + v * .004 : .15)); go(river.f, s.mode === 'boat' ? 520 + v * 22 : 760); go(deep.g, wet * low * .16 * (.8 + .2 * Math.sin(now * .5)));
      let d = 1e9; for (const f of world.falls || []) d = Math.min(d, Math.hypot(s.x - f[0], s.y - f[1], s.z - f[2])); go(fall.g, .34 * smooth(420, 20, d)); go(fall.f, mix(2600, 500, smooth(20, 420, d)));
      const on = s.mode === 'fly' || s.mode === 'walk' ? 0 : s.mode === 'drive' ? .035 + (k.gas > 0 ? .02 : 0) : .045 + (k.gas > 0 ? .02 : 0), f = s.mode === 'boat' ? 42 + v * 1.5 : 38 + (v % 13) * 2.1 + v * .7; go(motor.g, on); go(motor.a, f, .15); go(motor.b, f * 2.01, .15); go(motor.f, 150 + v * 7); go(passing.g, near * .06, .3); go(passing.a, 46 + near * 16, .4); go(passing.b, 93 + near * 32, .4); go(passing.f, 160 + near * 160);
      if (now > windy) { const power = s.mode === 'fly' ? 1.5 + Math.random() * .8 : (s.mode === 'walk' ? .9 : .4) * open * (.6 + Math.random() * .4), len = 5 + Math.random() * 6; if (power > .12) gust(power, len); windy = now + (power > .12 ? len + 3 + Math.random() * 12 : 2); }
      if (now > sing) { if (low > .2 && Math.random() < trees) bird(now + .05, low); sing = now + 1.2 + Math.random() * 5; } if (wet * low > .2 && Math.random() < .12) drip(now + Math.random() * .1);
    },
  };
}
