/* Interview question pages: search, level filter, ready marks (localStorage, shared across pages), practice mode, topic nav. */
(function () {
  var KEY = 'iq-ready', ready = {};
  try { ready = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { ready = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ready)); } catch (e) {} }

  var qs = [].slice.call(document.querySelectorAll('.qa')), secs = [].slice.call(document.querySelectorAll('.iq-topic'));
  var find = document.getElementById('find'), hide = document.getElementById('hideready'), findn = document.getElementById('findn');
  var lv = 0, total = qs.length;
  qs.forEach(function (d) { d._txt = d.textContent.toLowerCase(); });

  function paintReady() {
    var n = 0;
    qs.forEach(function (d) { var r = !!ready[d.id]; d.classList.toggle('ready', r); if (r) n++; var m = d.querySelector('.mark'); if (m) m.textContent = r ? '✓ Ready (undo)' : '✓ I can answer this'; });
    document.getElementById('readyn').textContent = n;
    document.getElementById('progbar').style.width = (total ? 100 * n / total : 0) + '%';
  }
  function visible(d) {
    if (lv && d.dataset.l !== String(lv)) return false;
    if (hide.checked && ready[d.id]) return false;
    var t = find.value.trim().toLowerCase();
    if (t) { var ws = t.split(/\s+/); for (var i = 0; i < ws.length; i++) if (d._txt.indexOf(ws[i]) < 0) return false; }
    return true;
  }
  function apply() {
    var shown = 0;
    secs.forEach(function (s) {
      var n = 0;
      [].forEach.call(s.querySelectorAll('.qa'), function (d) { var v = visible(d); d.hidden = !v; if (v) n++; });
      s.hidden = n === 0; shown += n;
      var a = document.querySelector('.toc a[data-t="' + s.dataset.t + '"]');
      if (a) { a.querySelector('.tn').textContent = n; a.parentNode.hidden = n === 0; }
    });
    findn.textContent = shown === total ? total + ' questions' : shown + ' of ' + total;
    document.getElementById('none').hidden = shown > 0;
  }

  document.querySelectorAll('.seg button').forEach(function (b) {
    b.onclick = function () { document.querySelectorAll('.seg button').forEach(function (x) { x.classList.toggle('on', x === b); }); lv = +b.dataset.lv; apply(); };
  });
  find.addEventListener('input', apply); hide.addEventListener('change', apply);
  var ex = document.getElementById('expand');
  ex.onclick = function () { var open = ex.textContent === 'Expand all'; qs.forEach(function (d) { if (!d.hidden) d.open = open; }); ex.textContent = open ? 'Collapse all' : 'Expand all'; };
  document.addEventListener('click', function (e) {
    var m = e.target.closest('.mark'); if (!m) return;
    var d = m.closest('.qa'); if (ready[d.id]) delete ready[d.id]; else ready[d.id] = 1; save(); paintReady();
  });
  document.getElementById('reset').onclick = function () {
    if (!confirm('Clear every question you marked ready, on all interview pages?')) return;
    ready = {}; save(); paintReady(); apply();
  };

  // open a question linked by hash
  function openHash() { var h = decodeURIComponent(location.hash.slice(1)); var d = h && document.getElementById(h); if (d && d.classList.contains('qa')) { d.hidden = false; d.open = true; } }
  window.addEventListener('hashchange', openHash);

  // practice mode
  var pm = document.getElementById('pm'), pq = document.getElementById('pmq'), pa = document.getElementById('pma'), meta = document.getElementById('pmmeta');
  var bShow = document.getElementById('pmshow'), bAgain = document.getElementById('pmagain'), bKnew = document.getElementById('pmknew');
  var deck = [], cur = null, seen = 0, last = null;
  function pool() { return qs.filter(function (d) { return visible(d) && !ready[d.id]; }); }
  function next() {
    if (!deck.length) deck = pool().sort(function () { return Math.random() - .5; });
    if (deck.length > 1 && deck[0] === cur) deck.push(deck.shift());
    cur = deck.shift();
    if (!cur) { pq.textContent = 'Nothing left to practice with these filters. Nice work.'; pa.hidden = true; meta.textContent = ''; bShow.hidden = bAgain.hidden = bKnew.hidden = true; return; }
    seen++;
    var sec = cur.closest('.iq-topic');
    meta.textContent = sec.querySelector('h2').childNodes[1].textContent + ' · ' + cur.querySelector('.lv').textContent + ' · card ' + seen + ' · ' + pool().length + ' not yet ready';
    pq.textContent = cur.querySelector('.qt').textContent;
    pa.innerHTML = cur.querySelector('.ans').innerHTML; pa.hidden = true;
    bShow.hidden = false; bAgain.hidden = bKnew.hidden = true; bShow.focus();
  }
  document.getElementById('practice').onclick = function () { last = document.activeElement; deck = []; seen = 0; cur = null; pm.hidden = false; document.body.style.overflow = 'hidden'; next(); };
  function close() { pm.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
  document.getElementById('pmclose').onclick = close;
  pm.addEventListener('click', function (e) { if (e.target === pm) close(); });
  document.addEventListener('keydown', function (e) {
    if (pm.hidden) return;
    if (e.key === 'Escape') close();
    else if ((e.key === ' ' || e.key === 'Enter') && !bShow.hidden && document.activeElement === document.body) { e.preventDefault(); bShow.click(); }
  });
  bShow.onclick = function () { pa.hidden = false; bShow.hidden = true; bAgain.hidden = bKnew.hidden = false; bKnew.focus(); };
  bAgain.onclick = function () { deck.splice(Math.min(3, deck.length), 0, cur); next(); };
  bKnew.onclick = function () { ready[cur.id] = 1; save(); paintReady(); next(); };
  document.getElementById('pmskip').onclick = next;

  // topic nav highlight and mobile toggle
  var toc = document.getElementById('toc'), tb = document.getElementById('tocbtn'), links = [].slice.call(toc.querySelectorAll('a'));
  tb.onclick = function () { var o = toc.classList.toggle('open'); tb.setAttribute('aria-expanded', o); };
  links.forEach(function (a) { a.addEventListener('click', function () { toc.classList.remove('open'); tb.setAttribute('aria-expanded', false); }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.dataset.t === e.target.dataset.t); }); });
    }, { rootMargin: '-140px 0px -65% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }

  paintReady(); apply(); openHash();
})();
