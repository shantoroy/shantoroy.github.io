// node test/test_local_day.js
const assert = require('assert'), localDay = require('../assets/js/local-day.js');
const check = (tz, date, updated, now, text, today) => {
  process.env.TZ = tz; new Date().getTimezoneOffset();
  assert.deepEqual(localDay(date, updated, new Date(now)), { text, today }, `${tz} ${date} ${now}`);
};
const run = '2026-12-27 00:45 UTC'; // 6:45 pm on Dec 26 in Texas
check('America/Chicago', '2026-12-27', run, '2026-12-27T03:00Z', 'December 26', true);  // dated in UTC (old data)
check('America/Chicago', '2026-12-26', run, '2026-12-27T03:00Z', 'December 26', true);  // dated in Central (new data)
check('Asia/Dhaka', '2026-12-26', run, '2026-12-27T03:00Z', 'December 27', true);
check('Europe/London', '2026-12-26', run, '2026-12-27T03:00Z', 'December 27', true);
check('America/Chicago', '2026-12-26', run, '2026-12-27T15:00Z', 'December 26', false); // next morning, before the next run
check('America/Chicago', '2026-12-25', run, '2026-12-27T03:00Z', 'December 25', false); // an older briefing was kept
check('America/Chicago', '2026-12-27', '', '2026-12-27T03:00Z', 'December 26', true);   // no update time: still never tomorrow
check('America/Chicago', undefined, run, '2026-12-27T03:00Z', '', false);
console.log('ok');
