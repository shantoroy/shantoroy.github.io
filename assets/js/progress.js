/* Daily Challenge streak and sharing, and the homepage's next step. Everything is read from this browser's storage. */
(function (root) {
  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function track(name, params) { if (typeof root.gtag === 'function') root.gtag('event', name, params); }

  // questions are newest first, one a day; saved is {date: picked option}
  function picked(c, saved) { return c.options[saved[c.date]] === undefined ? null : saved[c.date]; }
  // questions answered in a row up to question `from`. The newest one may still be open: the streak lasts until the next arrives.
  function streak(all, saved, from) {
    var i = from || 0, n = 0;
    if (!i && all[0] && picked(all[0], saved) === null) i = 1;
    while (all[i + n] && picked(all[i + n], saved) !== null) n++;
    return n;
  }
  // result to paste anywhere: no question, no answer
  function shareText(all, saved, c) {
    var at = all.indexOf(c), n = streak(all, saved, at);
    var date = new Date(c.date + 'T00:00Z').toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    var week = all.slice(at, at + 7).reverse().map(function (q) { var p = picked(q, saved); return p === null ? '⬜' : p === q.answer ? '🟩' : '🟥'; });
    while (week.length > 1 && week[0] === '⬜') week.shift();
    return 'AI Security Daily Challenge, ' + date + ': ' + (picked(c, saved) === c.answer ? 'correct' : 'missed it') + (n > 1 ? ', ' + n + '-day streak' : '') + '\n' + week.join('') + '\nhttps://shantoroy.com/resources/challenge/#' + c.date;
  }

  // one suggestion: finish what was started, otherwise the next stop on the path
  function nextStep(p) {
    var left = p.videos.filter(function (v) { return !p.watched[v.key]; }), seen = p.videos.length - left.length;
    var rated = Array.isArray(p.career.lv) && p.career.lv.some(function (n) { return n > 0; });
    var role = rated && p.roles[p.career.role], goal = role ? 'Your goal: ' + role.name + '. ' : '';
    var video = left[0] && { id: 'course', url: left[0].url, title: (seen ? 'Continue the course: ' : 'Start the course: ') + left[0].key + ' ' + left[0].title,
      text: goal + (seen ? seen + ' of ' + p.videos.length + ' videos watched.' : 'Short video lessons on how AI systems get attacked and defended.'), go: seen ? 'Keep watching' : 'Watch the first video' };
    if (seen && video) return video;
    if (p.lab > 0 && p.lab < 100) return { id: 'lab', url: '/labs/ai-security/', title: 'Finish the AI Security Lab', text: goal + p.lab + '% of the missions done.', go: 'Back to the lab' };
    if (!rated) return null;
    if (video) return video;
    if (!p.lab) return { id: 'lab', url: '/labs/ai-security/', title: 'Practice in the AI Security Lab', text: goal + "Secure a company's agents, tools and MCP servers.", go: 'Open the lab' };
    return { id: 'interview', url: role ? role.url : '/resources/interview/', title: 'Prepare for interviews', text: goal + 'Practice explaining what you know, with model answers.', go: 'Practice questions' };
  }

  var api = { read: read, track: track, picked: picked, streak: streak, shareText: shareText, nextStep: nextStep };
  if (typeof module === 'object') module.exports = api; else root.Progress = api;
})(typeof window === 'object' ? window : this);
