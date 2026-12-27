// node test/test_progress.js
const assert = require('assert'), P = require('../assets/js/progress.js');
const q = (date, answer = 1) => ({ date, answer, question: 'SECRET question', options: ['SECRET a', 'b', 'c', 'd'] });
const all = [q('2026-12-26'), q('2026-12-25'), q('2026-12-24'), q('2026-12-23')];
const d = (...days) => Object.fromEntries(days.map(([n, p]) => ['2026-12-' + n, p]));

assert.equal(P.streak(all, {}), 0);
assert.equal(P.streak(all, d([26, 1])), 1);
assert.equal(P.streak(all, d([26, 0], [25, 1], [24, 1])), 3, 'a wrong answer still counts');
assert.equal(P.streak(all, d([25, 1], [24, 1])), 2, 'today is still open');
assert.equal(P.streak(all, d([24, 1], [23, 1])), 0, 'a full missed day ends it');
assert.equal(P.streak(all, d([26, 1], [24, 1])), 1);
assert.equal(P.streak([], {}), 0);

const text = P.shareText(all, d([26, 1], [25, 0]), all[0]);
assert.equal(text, 'AI Security Daily Challenge, Dec 26: correct, 2-day streak\n🟥🟩\nhttps://shantoroy.com/resources/challenge/#2026-12-26');
assert.ok(!text.includes('SECRET'));
assert.ok(P.shareText(all, d([26, 1], [25, 0]), all[1]).startsWith('AI Security Daily Challenge, Dec 25: missed it\n🟥\n'));

const videos = [{ key: '1.1', url: '/v1/', title: 'One' }, { key: '1.2', url: '/v2/', title: 'Two' }];
const roles = { ase: { name: 'AI Security Engineer', url: '/resources/interview/ai-security-engineer/' } };
const next = o => P.nextStep({ videos, roles, watched: {}, career: {}, lab: 0, ...o });
const rated = { lv: [0, 2], role: 'ase' }, watched = { 1.1: 1, 1.2: 1 };
assert.equal(next({}), null, 'new visitors keep the Career Lab card');
assert.equal(next({ career: { lv: [0, 0], role: 'ase' } }), null, 'opening the Career Lab is not rating skills');
assert.equal(next({ watched: { 1.1: 1 } }).url, '/v2/');
assert.equal(next({ career: rated }).title, 'Start the course: 1.1 One');
assert.equal(next({ lab: 40 }).id, 'lab');
assert.equal(next({ career: rated, watched }).title, 'Practice in the AI Security Lab');
assert.equal(next({ career: rated, watched, lab: 100 }).url, roles.ase.url);
assert.equal(next({ career: { lv: [1], role: 'gone' }, watched, lab: 100 }).url, '/resources/interview/');
assert.equal(next({ watched }), null);
console.log('ok');
