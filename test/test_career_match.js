// node test/test_career_match.js
const assert = require('assert'), fs = require('fs'), path = require('path');
const { BASE, WORDS, JOB, match } = require('../labs/ai-security-career/match.js');
const yml = fs.readFileSync(path.join(__dirname, '../_data/ai_sec_career.yml'), 'utf8');
const [domains, rest] = [yml.split(/^roles:/m)[0], yml.split(/^roles:/m)[1]];
const has = (text, s) => text.includes(s + '"') || text.includes(s + ',') || text.includes(s + '\n') || text.includes(s + '}');

// everything named here still exists in the data file
Object.keys(WORDS).forEach(t => assert(has(domains, t), 'unknown topic: ' + t));
assert.deepEqual(Object.keys(BASE), Object.keys(JOB));
Object.entries(BASE).forEach(([bg, d]) => {
  assert(has(rest, 'id: ' + bg), 'unknown background: ' + bg);
  Object.entries(d).forEach(([dom, lv]) => { assert(has(domains, 'id: ' + dom), 'unknown domain: ' + dom); assert(/^[0-2]{5}$/.test(lv), bg + ' ' + dom); });
});

const topics = Object.keys(WORDS), pad = ' Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';
const level = (text, topic) => { const h = match(text + pad, topics).hits.find(x => x.i === topics.indexOf(topic)); return h ? h.v : 0; };
assert.equal(match('too short', topics), null);
assert.equal(level('Python', 'Python & scripting'), 1);
assert.equal(level('Python and Bash', 'Python & scripting'), 2);
assert.equal(level('MCP (Model Context Protocol)', 'MCP security'), 1); // two names for one thing
assert.equal(level('storage, average, fragile', 'Embeddings & RAG'), 0); // whole words only
assert.equal(level('Set up IAM roles', 'Cloud & identity security'), 1);
assert.equal(match('AI Platform Security Engineer. Led governance and compliance reviews.' + pad, topics).bg, 'secops');
assert.equal(match('Site Reliability Engineer working with software engineers.' + pad, topics).bg, 'sre');
assert.equal(match('GRC Analyst, vendor risk.' + pad, topics).bg, 'grc');
assert(match('a'.repeat(5e5) + pad, topics)); // long input finishes
console.log('ok');
