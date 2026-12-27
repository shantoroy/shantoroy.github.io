// node test/test_not_found.js
const assert = require('assert'), find = require('../assets/js/not-found.js');
const pages = ['/', '/about/', '/latex/a-table/', '/labs/', '/labs/kev-triage/', '/git/set-password/', '/x/same/', '/y/same/', '/ai-news-digest/2026-12-26/', '/resources/interview/soc-analyst/', '/monitoring/Filter-in-Grafana/'];
assert.deepEqual(find('/About', pages), { go: '/about/' });
assert.deepEqual(find('/python/set-password/', pages), { go: '/git/set-password/' });
assert.deepEqual(find('/set-password.html', pages), { go: '/git/set-password/' });
assert.deepEqual(find('/monitoring/filter-in-grafana', pages), { go: '/monitoring/Filter-in-Grafana/' });
assert.deepEqual(find('/latex/', pages), { go: '/categories/#latex' });
assert.deepEqual(find('/z/same/', pages), { near: ['/x/same/', '/y/same/'] });
assert.deepEqual(find('/soc-analyst-interview/', pages), { near: ['/resources/interview/soc-analyst/'] });
assert.deepEqual(find('/wp-login.php', pages), { near: [] });
assert.deepEqual(find('/%E0%A4%A', pages), { near: [] });
console.log('ok');
