/* Video course: theme button, chapter links, watched marks. Everything works without it except the marks. */
(function () {
  var root = document.documentElement, b = document.getElementById('theme');
  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: marks last for this page only */ } }
  function paint() { b.textContent = root.dataset.theme === 'dark' ? '☀ Light' : '☾ Dark'; } paint();
  b.onclick = function () { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {} paint(); };

  var done = read('course-done'), page = document.querySelector('[data-video]'), key = page && page.dataset.video;
  var links = [].slice.call(document.querySelectorAll('a[data-key]')), mark = document.getElementById('mark');

  function show() {
    var n = 0, per = {};
    links.forEach(function (a) { var d = !!done[a.dataset.key], m = a.dataset.key.split('.')[0]; a.classList.toggle('done', d); if (d) { n++; per[m] = (per[m] || 0) + 1; } });
    document.querySelectorAll('[data-done]').forEach(function (s) { var c = per[s.dataset.done]; s.textContent = c ? c + ' of ' : ''; });
    document.querySelectorAll('.co-bar i').forEach(function (i) { i.style.width = (links.length ? 100 * n / links.length : 0) + '%'; });
    if (mark) { mark.setAttribute('aria-pressed', !!done[key]); mark.textContent = done[key] ? '✓ Watched' : 'Mark as watched'; }
  }
  if (mark) mark.onclick = function () { if (done[key]) delete done[key]; else done[key] = 1; store('course-done', done); show(); };
  show();

  // on the course home page: continue with the first video not marked yet
  var go = document.getElementById('go');
  if (go && Object.keys(done).length) { var next = links.filter(function (a) { return !done[a.dataset.key]; })[0]; if (next) { go.href = next.href; go.textContent = 'Continue with ' + next.dataset.key + ' →'; } }

  var player = document.getElementById('player');
  function seek(t) { player.src = player.dataset.src + '&autoplay=1&start=' + t; }
  document.querySelectorAll('a[data-t]').forEach(function (a) {
    a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); seek(a.dataset.t); player.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  });
  var t = parseInt(new URLSearchParams(location.search).get('t'), 10);
  if (key && t > 0) player.src = player.dataset.src + '&start=' + t;

  var tr = document.querySelector('.tr');
  if (tr && innerWidth <= 1000) tr.open = false; // one column: keep the video list within reach

  var cur = document.querySelector('.co a[aria-current]'), box = document.querySelector('.co');
  if (cur && box && box.scrollHeight > box.clientHeight) box.scrollTop = cur.offsetTop - box.clientHeight / 2;

  document.addEventListener('click', function (e) { var a = e.target.closest('[data-follow]'); if (a && typeof window.gtag === 'function') window.gtag('event', 'follow_click', { method: a.dataset.follow, page_path: location.pathname }); });
})();
