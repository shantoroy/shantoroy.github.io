/* The briefing's day on the visitor's own calendar. date: "2026-12-27", updated: "2026-12-27 00:45 UTC" (the Hub's last run). */
(function (root) {
  function localDay(date, updated, now) {
    now = now || new Date();
    var d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(date || ''), u = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)/.exec(updated || '');
    if (!d) return { text: '', today: false };
    var shown = new Date(+d[1], d[2] - 1, +d[3]), run = u && new Date(Date.UTC(+u[1], u[2] - 1, +u[3], +u[4], +u[5]));
    // written in the last run (its date is that run's UTC or US Central day): use the run's exact time. Otherwise it is an older briefing.
    var hours = run ? (run - Date.UTC(+d[1], d[2] - 1, +d[3])) / 36e5 : -1;
    if (hours >= 0 && hours < 30) shown = run;
    if (shown > now) shown = now;
    return { text: shown.toLocaleDateString('en', { month: 'long', day: 'numeric' }), today: shown.toDateString() === now.toDateString() };
  }
  if (typeof module === 'object') module.exports = localDay; else root.localDay = localDay;
})(typeof window === 'object' ? window : this);
