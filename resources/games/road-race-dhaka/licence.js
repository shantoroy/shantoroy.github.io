// The driving licence handed over at the end of a ride. Separate from the race score: you can win the race and still lose the licence.
export const TIERS = [
  { min: 85, name: 'Green', title: 'Are you sure you’re from Dhaka?', bg: '#1b7a43', ink: '#ffffff' },
  { min: 65, name: 'Lime', title: 'Your mother would ride with you', bg: '#a5d13c', ink: '#1a1210' },
  { min: 45, name: 'Yellow', title: 'Average Dhaka rider', bg: '#ffd43a', ink: '#1a1210' },
  { min: 25, name: 'Orange', title: 'Known to the traffic police', bg: '#f58a2b', ink: '#1a1210' },
  { min: 0, name: 'Red', title: 'Licence cancelled. Please walk.', bg: '#c51d12', ink: '#ffffff' },
];
// key: [one, many, cost of a hit, cost of a scrape]. In the order they are listed.
export const WHO = {
  pedPath: ['person on the footpath', 'people on the footpath', 15, 15],
  pedRoad: ['person on the road', 'people on the road', 10, 10],
  bike: ['motorbike', 'motorbikes', 5, 2],
  cycle: ['bicycle', 'bicycles', 5, 2],
  rickshaw: ['rickshaw', 'rickshaws', 5, 2],
  cng: ['CNG', 'CNGs', 5, 2],
  car: ['car', 'cars', 5, 2],
  bus: ['bus', 'buses', 5, 2],
  truck: ['truck', 'trucks', 5, 2],
  stall: ['tea stall', 'tea stalls', 5, 2],
  divider: ['road divider', 'road dividers', 5, 2],
};
const VISIT = 3, SECOND = .5;
// Level 10 has far more to hit than level 1, so each mistake weighs less there. Set so that a careless ride lands around yellow to red on every level.
const weight = level => .5 - .3 * (level - 1) / 9;
export const tierOf = score => TIERS.find(t => score >= t.min) ?? TIERS.at(-1);
export const count = (n, key) => `${n} ${WHO[key][n === 1 ? 0 : 1]}`;

// r = Sim.result
export function grade(r, level) {
  const w = weight(level), parts = [];
  for (const [key, [, , hit, scrape]] of Object.entries(WHO)) {
    const h = r.hits[key];
    if (h) parts.push({ key, n: h.crash + h.scrape, cost: (h.crash * hit + h.scrape * scrape) * w, units: [...Array(h.crash).fill(hit * w), ...Array(h.scrape).fill(scrape * w)] });
  }
  for (const key of ['footpath', 'wrong']) {
    const { n, t } = r.off[key], cost = (n * VISIT + t * SECOND) * w;
    if (n) parts.push({ key, n, t, cost, units: Array(n).fill(cost / n) });
  }
  const raw = 100 - parts.reduce((sum, p) => sum + p.cost, 0), score = Math.max(0, Math.floor(raw + 1e-9));
  const worst = parts.reduce((a, b) => (b.cost > (a?.cost ?? 0) ? b : a), null);
  return { raw, score, tier: tierOf(score), parts, worst, people: (r.hits.pedPath?.crash ?? 0) + (r.hits.pedRoad?.crash ?? 0), hits: parts.reduce((n, p) => n + (WHO[p.key] ? p.n : 0), 0) };
}

const people = n => n === 1 ? 'The person' : `The ${n} people`;
const secs = t => { const n = Math.max(1, Math.round(t)); return n < 90 ? `${n} second${n === 1 ? '' : 's'}` : `${Math.round(n / 60)} minutes`; };
const place = n => n + (['st', 'nd', 'rd'][n - 1] ?? 'th');

// Two jokes for each mix of result and driving. The joke is always on the rider, never on the people who got hit.
const JOKES = {
  first: {
    clean: () => ['First place, and the traffic police only stopped you for a selfie.', 'You won without hitting half the city. Scientists would like to study you.'],
    fair: r => [`First, ${secs(r.left)} before the boss. A few people did learn your number plate by heart.`, 'You won. Your bike would like to discuss how.'],
    wild: (r, g) => [g.people ? `You beat the boss by ${secs(r.left)}. ${people(g.people)} you hit will be late too.` : `You beat the boss by ${secs(r.left)}. The mechanic beat you to your salary.`, '1st place. Also 1st on the traffic police’s list.'],
  },
  passed: {
    clean: r => [`${place(r.rank)}, on time, and nobody is chasing you. Is this even Dhaka?`, 'On time and polite. Your colleagues will say you took the metro.'],
    fair: r => [`${place(r.rank)} place. You drove like everybody else, which is exactly the problem.`, `${secs(r.left)} to spare. Enough for tea, or for a few apologies.`],
    wild: r => [`You saved ${secs(r.left)}. Explaining yourself at the police box takes three hours.`, `${place(r.rank)} at the office, and your helmet is the only thing without a dent.`],
  },
  behind: {
    clean: r => [`${place(r.rank)}, but everyone got home. In real life, that is a win.`, 'You were polite in Dhaka traffic. Now you know why nobody else is.'],
    fair: r => [`${place(r.rank)}. Not fast, not careful. Very well balanced.`, 'You were neither early nor innocent.'],
    wild: r => [`You broke every rule and still came ${place(r.rank)}. The rules were not the problem.`, 'All that chaos, and the good chairs are gone anyway.'],
  },
  late: {
    clean: () => ['You were late, and everyone got home. In real life, that is a win.', 'Clean licence, angry boss. Bosses calm down. Broken bones take longer.'],
    fair: () => ['Late, with a few dents. Tell the boss it was the jam. It was partly the jam.', 'You hurried just enough to hit things and not enough to arrive.'],
    wild: () => ['You broke the rules to save time. There was no time saved.', 'Late AND wanted. The boss is now your second biggest problem.'],
  },
  wrecked: {
    clean: () => ['Your bike gave up before your manners did.', 'Good driving, bad luck. The mechanic sends his regards.'],
    fair: () => ['The bike has resigned. It mentioned you in the letter.', 'You will be finishing this trip by rickshaw. Be nice to him.'],
    wild: () => ['Your bike did not break down. It escaped.', 'The mechanic saw you coming and ordered a new motorbike. For himself.'],
  },
};
// One sincere tip, about whatever cost this rider the most.
const TIPS = {
  pedPath: 'People on a footpath are not looking for a motorbike, and have nowhere to jump. Keep it for feet only.',
  pedRoad: 'People cross where they can, because crossings are few. Slow down when you see one: there is usually another behind.',
  footpath: 'The footpath is the only safe place pedestrians have. Leave ten minutes earlier instead.',
  wrong: 'Nobody looks for traffic coming the wrong way, and in a head-on crash both speeds add up. The next U-turn is quicker than a hospital.',
  bike: 'Another rider can wobble or swerve at any moment. Leave an arm’s length on both sides.',
  cycle: 'Cyclists swerve round potholes you cannot see. Give them a full metre.',
  rickshaw: 'Rickshaws turn without signals and cannot stop quickly. Pass wide, and only when you can see past them.',
  cng: 'A CNG stops wherever a passenger waves. Keep enough space to stop too.',
  car: 'Car doors open without warning. Leave a door’s width when you pass.',
  bus: 'If you cannot see the bus driver’s mirror, the driver cannot see you. Never squeeze between a bus and the kerb.',
  truck: 'Trucks have big blind spots on both sides. Pass quickly or stay well back, never ride alongside.',
  stall: 'If you can smell the tea, you are too close to the edge of the road.',
  divider: 'Look where you want to go. Bikes follow your eyes, dividers included.',
};
export function advice(r, g, rand = Math.random) {
  const race = r.why !== 'win' ? r.why : r.rank === 1 ? 'first' : r.passed ? 'passed' : 'behind';
  const jokes = JOKES[race][g.score >= 65 && !g.people ? 'clean' : g.score >= 45 ? 'fair' : 'wild'](r, g);
  return { joke: jokes[Math.floor(rand() * jokes.length)], tip: g.worst ? TIPS[g.worst.key] : 'Do exactly this on a real road, with a helmet on. Your family will thank you.' };
}

// The nearest better colour, and the fewest changes that reach it.
export function goal(g) {
  const next = TIERS[TIERS.indexOf(g.tier) - 1];
  if (!next) return null;
  const need = next.min - g.raw, enough = units => { let sum = 0; const i = units.toSorted((a, b) => b - a).findIndex(u => (sum += u) >= need - 1e-9); return i + 1; };
  const [best] = g.parts.map(p => ({ key: p.key, n: p.n, k: enough(p.units) })).filter(p => p.k).sort((a, b) => a.k - b.k);
  let text;
  if (!best) text = `Avoid your ${enough(g.parts.flatMap(p => p.units))} worst mistakes`;
  else if (WHO[best.key]) text = best.k === best.n ? `Hit no ${WHO[best.key][1]}` : `Hit ${best.k} fewer ${WHO[best.key][best.k === 1 ? 0 : 1]}`;
  else { const where = best.key === 'footpath' ? 'the footpath' : 'the wrong side'; text = best.k === best.n ? `Stay off ${where}` : `Use ${where} ${best.k === 1 ? 'one time' : `${best.k} times`} less`; }
  return { next, text: `${text} and your licence turns ${next.name.toLowerCase()}.` };
}
