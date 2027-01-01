// The guide on the radio: what there is to say, and when to say it.
// The recordings in voices/ are made from LINES by scripts/dinosaur_guide.mjs. Change a line here, then run that again.
import { SPECIES } from './species.js';
import { ISLANDS, landAt } from './world.js';

const an = n => (/^[AEIO]/.test(n) ? 'an ' : 'a ') + n, CALM = ['That is', 'You are looking at', 'Good spot. That is', 'I see it too. That is', 'There, look.  That is'], WARN = ['Careful. That is', 'Eyes open. That is', 'Keep your distance. That is'];
export const LINES = {
  hello: 'Hello, this is your guide on the radio. The helipad is right ahead of you. Come down slowly onto the big H.',
  triassic: 'Welcome to the Late Triassic. It is hot and dry here, and the first dinosaurs are still small. Other reptiles are in charge.',
  'early-jurassic': 'This is the Early Jurassic. The land is tearing apart, so watch for lava cliffs and long, deep lakes.',
  'late-jurassic': 'This is the Late Jurassic, the land of the giants. Look above the trees for long necks.',
  'early-cretaceous': 'Welcome to the Early Cretaceous. Raptors hunt in the green hills, and the first flowers are opening.',
  'late-cretaceous': 'This is the Late Cretaceous. T rex lives here. If you leave your vehicle, know your way back.',
  volcano: 'That is the volcano. It is still awake, and nothing lives there. Nice view, though.',
  sea: 'You are out over the sea. Big swimmers live close to each island, so stay out of the water.',
  drive: 'You have the car. There are no roads, so pick your own way. Nothing can break in, even if it tries.',
  fly: 'Nice and quiet up there. Watch for flying reptiles. They can knock you about, but you will stay in the air.',
  boat: 'Keep the boat moving. If something big bumps you, just hold on. It cannot get in.',
  walk: 'You are on foot now, so stay close to your vehicle. Big hunters can see you from far away.',
  glass: 'Hold still and keep the animal in the middle. I will tell you what it is.',
  useglass: 'You have binoculars. Use them to look at the dangerous ones from far away.',
  listen: 'Listen for heavy steps. If the ground shakes, something very big is close.',
  plants: 'Plant eaters will not hunt you. But give the big ones room, because they do not look where they step.',
  run: 'Some hunters are slower than you, and some are much faster. Do not wait to find out which.',
  water: 'Stay back from the water. Crocodiles wait in the shallows, and you will not see them until it is too late.',
  ahead: 'Something is hunting you, straight ahead! Turn around and run!', behind: 'Behind you! Run, and do not look back!', left: 'On your left! It has seen you. Get away from it!', right: 'On your right! It has seen you. Get away from it!',
  swimmer: 'Something is in the water, right by you. Get away from the shore!', diver: 'Look up! It is diving at you. Get to your vehicle!',
  rammed: 'It is coming for you. You are safe in there. Keep moving and it will give up.',
  padahead: 'The nearest helipad is straight ahead.', padbehind: 'The nearest helipad is behind you.', padleft: 'The nearest helipad is to your left.', padright: 'The nearest helipad is to your right.',
  atpad: 'You are safe at the helipad. The lights and the noise keep the hunters away.',
  caught: 'Oh no. Hold on, I am sending the helicopter.', again: 'You are back. Let us be more careful this time.',
  lost: 'Okay, it has given up. You can breathe again.',
  ten: 'That is ten different animals. You have a good eye.', fifty: 'Fifty different animals! You know this place better than I do.', all: 'That was the last one. You have seen every kind of animal on all five islands. Well done!',
  'tree-conifer': 'Those pointed trees are conifers, relatives of pines. They grew all over the world, long before the first flower.',
  'tree-araucaria': 'That tall one is a monkey puzzle tree. They still grow in Chile today. Only the longest necks could reach the top.',
  'tree-redwood': 'Look up. That is a redwood, as tall as a fifteen floor building. Its relatives still grow in California.',
  'tree-ginkgo': 'That is a ginkgo, with leaves like little fans. You can still find them on city streets today.',
  'tree-magnolia': 'See the flowers? That is a magnolia, one of the oldest kinds of flowering tree. Beetles carried its pollen, before there were many bees.',
  'tree-treefern': 'Those are tree ferns. They have no flowers and no seeds. They spread by dust, called spores.',
  'tree-cycad': 'That short one is a cycad. It looks like a palm, but it is not one. The leaves are tough, and many are poisonous.',
  'tree-palm': 'Those are palms. They came late, near the end of the dinosaurs.',
  'tree-horsetail': 'Those green reeds are horsetails. Their family is older than the dinosaurs, and it still grows in wet ditches today.',
  'do-mixed': 'Look, two kinds of plant eater feeding side by side. More eyes means a better chance of spotting a hunter.',
  'do-guard': 'See the one with its head up? It is keeping watch while the others eat. They take turns.',
  'do-shadow': 'Look at the edge of the herd. Hunters are shadowing it. They want one that strays too far.',
  'do-rush': 'There they go! And the herd closes up. Not this time.',
  'do-dust': 'That one is taking a dust bath. Elephants and birds still do that today, to look after their skin.',
  'do-groom': 'Those two are grooming each other. It keeps them clean, and it may keep them friends.',
  'do-play': 'Those are young ones, play fighting. That is how they learn.',
  'do-call': 'It is calling to the herd. Listen, one of them answers.',
  'do-huddle': 'They are huddling together until the rain stops. The small ones stay in the middle.',
  'do-leap': 'Look at that! It jumped right out of the water. Whales do the same thing today, and nobody is sure why.',
  'do-wallow': 'A mud bath. On a hot day, mud keeps them cool and keeps the insects off.',
  rain: 'Here comes the rain. Watch the herds, they will move close together.',
  hot: 'It is getting hot. Look for animals around the mud.',
};
SPECIES.forEach((p, i) => { LINES[p.id] = `${p.big ? WARN[i % 3] : CALM[i % 5]} ${an(p.name)}, ${Math.round(p.L * 3.281)} feet ${p.kind === 'air' ? 'from wing tip to wing tip' : 'long'}. ${p.note}`.replace('  ', ' '); });

// play(id, done, begun) makes the sound and calls begun when it can be heard; show(text) writes what is being said, '' clears it. Words only appear together with the voice.
export function guide(play, show, stopSound) {
  const said = new Set(), rest = {}; let now = null, next = null, quiet = 0, on = true, started = 0, hunter = null, place = '', mode = '', clock = 0, tip = 0, wasCaught = false;
  const finish = id => { if (now?.id === id) { now = null; quiet = 0; show(''); } };
  const start = q => { if (now) stopSound(); now = q; started = clock; quiet = 0; said.add(q.id); rest[q.id] = clock; show(''); const id = q.id; q.length = 2 + LINES[id].length * .075; play(id, () => finish(id), () => { if (now === q) show(LINES[id], id); }); };
  // rank: 3 danger, cuts in at once; 2 something new; 1 advice; 0 small talk. A waiting line is dropped when it is no longer true.
  const say = (id, rank = 1, keep = 9) => { if (!on || !LINES[id] || now?.id === id) return false; const q = { id, rank, until: clock + keep }; if (!now || (rank === 3 && now.rank < 3)) start(q); else if (!next || rank >= next.rank) next = q; else return false; return true; };
  const once = (id, rank, keep) => !said.has(id) && say(id, rank, keep), since = id => clock - (rest[id] ?? -1e9);
  const side = (s, x, z, yaw) => { const a = Math.atan2(x - s.x, z - s.z) - yaw, t = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(t) < .8 ? 'ahead' : Math.abs(t) > 2.35 ? 'behind' : t > 0 ? 'left' : 'right'; };
  const TIPS = { walk: ['useglass', 'listen', 'plants', 'run', 'water'], drive: ['useglass', 'plants', 'listen'], heli: ['useglass'], fly: ['useglass'], boat: ['water'] };
  return {
    say, once, has: id => said.has(id), get talking() { return now?.id || ''; }, get on() { return on; },
    turn(v) { on = v; if (!v) { if (now) stopSound(); now = next = null; show(''); } },
    hush() { if (now) stopSound(); now = next = null; show(''); quiet = 0; },
    visit() { place = mode = ''; hunter = null; said.delete('hello'); },
    met(p, count) { if (p) say(p.id, 2, 12); if (count === 10) next = { id: 'ten', rank: 2, until: clock + 20 }; if (count === 50) next = { id: 'fifty', rank: 2, until: clock + 20 }; if (count === SPECIES.length) next = { id: 'all', rank: 2, until: clock + 30 }; },
    // s: you; about: { threat, caught, plants, stops, yaw (where you look), glass }
    update(dt, s, about) {
      clock += dt; if (!on) return; if (now && clock - started > now.length + 6) finish(now.id); // a recording that never ended
      if (!now) { quiet += dt; if (next && quiet > .5) { const q = next; next = null; if (clock < q.until) start(q); } }
      const foot = s.mode === 'walk', w = about.threat;
      if (about.caught) { if (!wasCaught) { next = null; say('caught', 3); } wasCaught = true; return; } if (wasCaught) { wasCaught = false; hunter = null; say('again', 2); }
      if (w && w !== hunter) { const id = !foot ? 'rammed' : w.sp.kind === 'sea' ? 'swimmer' : w.sp.kind === 'air' ? 'diver' : side(s, w.x, w.z, about.yaw); if (since(id) > (foot ? 7 : 40)) say(id, 3); hunter = w; } else if (!w && hunter) { if (foot && since('lost') > 60) say('lost', 1, 4); hunter = null; }
      if (w) return; const p = landAt(s.x, s.z), id = p ? p.id : 'sea';
      if (s.mode !== mode) { mode = s.mode; if (mode === 'heli' && !s.on) once('hello', 2); else once(mode, 1, 14); }
      if (id !== place && quiet > 1.5) { place = id; if (id !== 'sea' || s.y > 30) once(id, 2, 10); }
      if (about.glass) { once('glass', 2); return; } if (now || next || s.mode === 'heli' && !s.on && quiet < 25) return;
      if (quiet > 9 && s.safe && foot) { if (once('atpad', 1)) return; }
      if (quiet > 10 && (foot || s.mode === 'drive')) { let best = null, d = 16; for (const [x, z, kind, tall] of about.plants(s.x, s.z)) { const l = Math.hypot(x - s.x, z - s.z) - tall * .25; if (l < d && !said.has('tree-' + kind)) { d = l; best = kind; } } if (best) { say('tree-' + best, 0, 4); return; } }
      if (quiet > 24 && foot && !s.safe) { const q = about.stops.reduce((m, o) => Math.hypot(o.x - s.x, o.z - s.z) < Math.hypot(m.x - s.x, m.z - s.z) ? o : m), id = 'pad' + side(s, q.x, q.z, about.yaw); if (clock - tip > 110 && Math.hypot(q.x - s.x, q.z - s.z) > 180) { tip = clock; say(id, 0, 3); return; } }
      if (quiet > 32) { const t = (TIPS[s.mode] || []).find(t => !said.has(t)); if (t) say(t, 0, 4); else quiet = 0; }
    },
  };
}
