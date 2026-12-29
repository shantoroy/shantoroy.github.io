// Who says what, and when. Ids come from the dhaka_street_dialogue_bank dataset (bn-BD), without its road rage lines; x_* are extras.
// id: [Bangla, romanised, English caption, intensity 1-3]
import { DIVIDER, onFootpath } from './sim.js';

export const LINES = {
  fp_01: ['ওই মিয়া, ফুটপাত কি আপনার বাপের রাস্তা?', 'Oi mia, footpath ki apnar baper rasta?', 'Hey mister, is the footpath your father’s road?', 3],
  fp_02: ['ফুটপাতে বাইক উঠাইসেন কেন? মাথা ঠিক আছে?', 'Footpath-e bike uthaisen ken? Matha thik ase?', 'Why bring a bike onto the footpath? Are you in your right mind?', 2],
  fp_03: ['হর্ন দেন কেন? হাঁটতেও পারবো না নাকি?', 'Horn den ken? Hat-te o parbo na naki?', 'Why are you honking? Can’t we even walk now?', 2],
  fp_04: ['রাস্তা খালি থাকতে ফুটপাতে ঢুকেন কেন?', 'Rasta khali thakte footpath-e dhuken ken?', 'Why take the footpath when the road is empty?', 1],
  fp_05: ['গায়ের উপর উঠায় দেন একদম!', 'Gayer upor uthay den ekdom!', 'Go on, just run me over completely!', 2],
  fp_06: ['নামেন! এখনই বাইক নামান!', 'Nameen! Ekhon-i bike naman!', 'Get down! Take that bike off here right now!', 3],
  fp_07: ['চোখে দেখেন না মানুষ হাঁটতেসে?', 'Chokhe dekhen na manush hat-tese?', 'Can’t you see people are walking here?', 2],
  col_01: ['ওই মিয়া, চোখে দেখেন না? অন্ধ নাকি?', 'Oi mia, chokhe dekhen na? Ondho naki?', 'Hey mister, can’t you see? Are you blind?', 2],
  col_02: ['ব্রেক নাই গাড়িতে? উড়াইয়া দিবেন নাকি?', 'Brake nai garite? Uraiya diben naki?', 'No brakes on that thing? Trying to send me flying?', 2],
  col_03: ['চালানোর মুরোদ নাই তো রাস্তায় নামেন কেন?', 'Chalanor murad nai to rasta-y namen ken?', 'If you can’t ride, why come out on the road?', 3],
  col_04: ['ইন্ডিকেটর দিসে দেখেন নাই? কানা নাকি?', 'Indicator dise dekhen nai? Kana naki?', 'Didn’t you see the indicator? Are you blind?', 3],
  col_05: ['কি রে ভাই, গায়ের উপর চড়াইবেন নাকি?', 'Ki re bhai, gayer upor choraiben naki?', 'What’s up bro, trying to ride right over me?', 1],
  col_06: ['ধীরে চালাইতে পারেন না? জায়গা নাই তো ঢুকেন কেন?', 'Dheere chalaite paren na? Jaiga nai to dhuken ken?', 'Can’t you go slowly? Why squeeze in when there’s no space?', 2],
  col_07: ['বাপের রাস্তা পাইসেন? যে-সেইভাবে কাটতেসেন!', 'Bap-er rasta paisen? Je-sheibhabe kat-tesen!', 'Is this your father’s road? Cutting across however you please!', 3],
  col_08: ['ওস্তাদ, সামনে দেখেন! লাগাই দিলেন তো!', 'Ostad, samne dekhen! Lagai dilen to!', 'Look ahead, maestro! You nearly hit me!', 1],
  rk_01: ['মামা, দেইখা চালান! রিকশাটা ভাইঙ্গা ফালাইলেন তো!', 'Mama, dekha chalan! Rickshaw-ta bhainga falailen to!', 'Watch where you’re going, uncle! You just broke my rickshaw!', 2],
  rk_02: ['আমরা কি মানুষ না? আমাগো কি রাস্তা নাই?', 'Amra ki manush na? Amago ki rasta nai?', 'Aren’t we human too? Don’t we have a right to the road?', 2],
  rk_03: ['পিছনে দেখেন না? চাকাটা বাঁকা কইরা দিলেন!', 'Pichone dekhen na? Chaka-ta baka koira dilen!', 'Don’t you look? You bent my wheel!', 3],
  rk_04: ['জোরে টান দিসি বইলা বাইচা গেসেন!', 'Jore tan disi boila baicha gesen!', 'You’re lucky I pulled the brakes hard!', 1],
  rk_05: ['এতো তাড়া থাকলে উইড়া যান!', 'Eto tara thakle uira jan!', 'If you’re in such a hurry, fly over us!', 2],
  bus_drv_01: ['ওস্তাদ, বামে প্লাস্টিক!', 'Ostad, bame plastic!', 'Boss, plastic on the left! (a private car)', 1],
  bus_drv_02: ['ওস্তাদ, ডানে চাপেন, ডানে চাপেন!', 'Ostad, dane chapen, dane chapen!', 'Boss, squeeze right, squeeze right!', 2],
  bus_drv_03: ['ওস্তাদ, বামে গাড়ি, ছোট গাড়ি!', 'Ostad, bame gari, chhoto gari!', 'Boss, vehicle on the left, a small one!', 2],
  bus_drv_04: ['ওস্তাদ, ক্লিয়ার আসে, টান দেন!', 'Ostad, clear ase, tan den!', 'Boss, it’s clear, hit the gas!', 2],
  bus_drv_05: ['ওস্তাদ, একটা নামবে, স্লো!', 'Ostad, ekta nambe, slow!', 'Boss, one getting off, slow down!', 1],
  bus_drv_06: ['গুরু, বামে রিকশা, দেইখে!', 'Guru, bame rickshaw, dekhe!', 'Guru, rickshaw on the left, watch out!', 2],
  bus_drv_07: ['ওস্তাদ, পিছনে আরেকটা আইতেসে, চাপেন না!', 'Ostad, pichone arekta aitease, chhapen na!', 'Boss, another bus coming up behind, don’t let it pass!', 3],
  bus_rt_01: ['ফার্মগেট, শাহবাগ, গুলিস্তান! ডাইরেক্ট! ডাইরেক্ট!', 'Farmgate, Shahbagh, Gulistan! Direct! Direct!', 'Farmgate, Shahbag, Gulistan! Direct! Direct!', 2],
  bus_rt_02: ['উত্তরা, এয়ারপোর্ট, বনানী, মহাখালী! এই সিট আসে, সিট আসে!', 'Uttara, Airport, Banani, Mohakhali! Ei seat ase, seat ase!', 'Uttara, Airport, Banani, Mohakhali! Seats available, seats available!', 2],
  bus_rt_03: ['মিরপুর ১০, ১, টেকনিক্যাল, গাবতলী! উঠেন, উঠেন, গাড়ি ছাড়বো!', 'Mirpur 10, 1, Technical, Gabtoli! Uthen, uthen, gari chharbo!', 'Mirpur 10, 1, Technical, Gabtoli! Get on, get on, we’re leaving!', 3],
  bus_pax_01: ['মামা, ভিতরে যান! গেটে দাঁড়ায়েন না!', 'Mama, bhitore jan! Gate-e darayen na!', 'Move inside, uncle! Don’t stand at the gate!', 1],
  bus_pax_02: ['ভাড়া দেন, ভাড়া দেন! হাফ পাস নাই!', 'Vara den, vara den! Half pass nai!', 'Pay your fare! No student half-fare!', 2],
  bus_pax_03: ['এই বামে! বামে চাপায় নামায় দে!', 'Ei baam-e! Baam-e chapai namay de!', 'Hey, pull left! Pull over and let them off!', 1],
  bus_pax_04: ['মহিলা সিটে বইসেন কেন? উঠেন!', 'Mahila seat-e boisen ken? Uthen!', 'Why are you in the women’s seat? Get up!', 2],
  x_side: ['সাইড দেন, মামা!', 'Side den, mama!', 'Give me side, uncle!', 1],
  x_wrong: ['ওই, উল্টা আসেন কেন?', 'Oi, ulta ashen ken?', 'Hey, why are you coming the wrong way?', 2],
  x_paint: ['টাকা দেন! গাড়ির রং গেছে!', 'Taka den! Garir rong gese!', 'Pay up! You ruined my paint!', 3],
  x_licence: ['লাইসেন্স কে দিছে আপনারে?', 'Licence ke dise apnare?', 'Who gave you a licence?', 2],
};

const clear = (sim, e, gap) => !sim.vehicles.some(o => o !== e && (o.s - e.s) * e.dir > 0 && (o.s - e.s) * e.dir < e.hl + o.hl + gap && Math.abs(o.x - e.x) < e.hw + o.hw);
const roadEmpty = sim => sim.vehicles.filter(o => o.x > -6 && o.x < 6 && Math.abs(o.s - sim.player.s - 8) < 14).length < 3;

// Every line `by` could truthfully shout at the player who just hit or brushed past them. Nobody there, nothing to say.
export function forContact(sim, by, hit) {
  if (!by) return [];
  const p = sim.player, person = by.kind === 'person', type = by.type, lines = [];
  if (by.police) return ['x_licence'];
  if (type === 'rickshaw') return hit ? ['rk_01', 'rk_02', 'rk_03', 'col_01', 'col_02', 'x_licence'] : by.broken ? ['rk_05'] : ['rk_04', 'rk_05', 'rk_02', 'col_01', 'col_08'];
  if (onFootpath(p.x) && (person || type === 'stall')) return ['fp_01', 'fp_02', 'fp_06', ...(person ? ['fp_05', 'fp_07'] : []), ...(roadEmpty(sim) ? ['fp_04'] : [])];
  if (p.x > DIVIDER && (person || by.dir < 0)) lines.push('x_wrong', 'x_wrong', 'col_07'); // twice: it is the obvious thing to shout
  lines.push('col_01');
  if (person || type === 'cycle') lines.push('col_02');
  if (person && !hit) lines.push('col_05');
  if (hit) lines.push('col_03');
  if (person || type === 'stall') return lines;
  if (hit) lines.push('x_licence', 'col_02'); else if (!by.broken) lines.push('col_06', 'col_08');
  if (hit && ['car', 'bus', 'truck', 'cng'].includes(type)) lines.push('x_paint');
  if (type !== 'cycle' && Math.abs(by.vx) > .3) lines.push('col_04'); // only someone who is changing lanes has an indicator on
  return lines;
}

// Every line that is true of this bus right now. Often there is none, and then the helper keeps quiet.
export function forBus(sim, bus) {
  if (bus.broken) return [];
  const beside = o => o !== bus && Math.abs(o.s - bus.s) < bus.hl + o.hl + 2 && (o.x - bus.x) * bus.dir < 0 && Math.abs(o.x - bus.x) < 3.6; // the helper hangs off the left door
  const left = sim.vehicles.filter(beside), lines = [];
  if (bus.stopT > 0 && bus.v < 1) {
    lines.push('bus_pax_01', 'bus_pax_02', 'bus_pax_04');
    if (bus.dir < 0) lines.push('bus_rt_02'); else if (bus.s < 940) lines.push('bus_rt_01'); // no calling for Farmgate once past it
    if (bus.stopT < 1.2) lines.push('bus_rt_03');
    return lines;
  }
  if (beside(sim.player)) lines.push('bus_drv_03');
  if (left.some(o => o.type === 'rickshaw')) lines.push('bus_drv_06');
  if (left.some(o => o.type === 'car')) lines.push('bus_drv_01');
  if (sim.vehicles.some(o => o !== bus && o.type === 'bus' && o.dir === bus.dir && (bus.s - o.s) * o.dir > 0 && (bus.s - o.s) * o.dir < 22)) lines.push('bus_drv_07');
  if (bus.vx * bus.dir > .25) lines.push('bus_drv_02');
  if (bus.nextStop < 2.5) lines.push('bus_drv_05', 'bus_pax_03');
  else if (!bus.braking && clear(sim, bus, 10)) lines.push('bus_drv_04');
  return lines;
}

// How loud someone is, 0 to 1, by their distance in metres: full beside you, half at 12 m, gone at 45 m.
export const loudness = d => d <= 4 ? 1 : d >= 45 ? 0 : 11 / (d + 7) * (1 - ((d - 4) / 41) ** 2);
export const distance = (sim, e) => Math.hypot(e.s - sim.player.s, e.x - sim.player.x);
// The bus whose helper you would notice: on your side of the divider, ahead or just beside you, nearest first.
export const busesNear = sim => sim.vehicles.filter(o => o.type === 'bus' && (o.x > DIVIDER) === (sim.player.x > DIVIDER) && o.s - sim.player.s > -o.hl - 2 && distance(sim, o) < 30)
  .sort((a, b) => distance(sim, a) - distance(sim, b));

// Pick a line at random, never one heard in the last 25 seconds and never the same one twice running. If nothing fresh fits, say nothing.
const REST = 25000, heard = new Map();
let last;
export function choose(ids, now, rand = Math.random) {
  const fresh = [...new Set(ids)].filter(id => id !== last && now - (heard.get(id) ?? -Infinity) > REST);
  if (!fresh.length) return undefined;
  const draw = () => fresh[Math.floor(rand() * fresh.length)], a = draw(), b = draw();
  last = (heard.get(a) ?? 0) <= (heard.get(b) ?? 0) ? a : b; // of two draws, the one not heard for longer
  heard.set(last, now);
  return last;
}
