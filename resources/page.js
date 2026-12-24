/* Cheatsheet page chrome: table of contents, scroll spy, reading progress, filter, glossary letters. */
(function () {
  var content = document.getElementById('content');
  var tocl = document.getElementById('tocl');
  var chapters = [].slice.call(content.querySelectorAll('section.chapter'));
  var links = {};

  function add(parent, id, text, cls) {
    var li = document.createElement('li'); if (cls) li.className = cls;
    var a = document.createElement('a'); a.href = '#' + id; a.textContent = text; li.appendChild(a);
    parent.appendChild(li); links[id] = a; return li;
  }
  add(tocl, 'at-a-glance', '⚡ At a glance', 'ch');
  chapters.forEach(function (ch) {
    var h = ch.querySelector('h2'), n = h.querySelector('.n');
    var li = add(tocl, ch.id, (n ? n.textContent + ' · ' : '') + h.textContent.replace(n ? n.textContent : '', '').trim(), 'ch');
    var arts = ch.querySelectorAll('article.concept');
    if (arts.length) {
      var ol = document.createElement('ol'); li.appendChild(ol);
      [].forEach.call(arts, function (a) { add(ol, a.id, a.querySelector('h3').firstChild.textContent.trim()); });
    }
  });

  // scroll spy + progress
  var targets = [document.getElementById('at-a-glance')].concat([].slice.call(content.querySelectorAll('section.chapter, article.concept')));
  var prog = document.getElementById('prog'), current = null, ticking = false;
  function spy() {
    ticking = false;
    var y = window.scrollY + 120, hit = null;
    for (var i = 0; i < targets.length; i++) { var t = targets[i]; if (t.offsetParent !== null && t.getBoundingClientRect().top + window.scrollY <= y) hit = t; }
    if (hit && hit !== current) {
      if (current && links[current.id]) links[current.id].classList.remove('on');
      current = hit; var a = links[hit.id];
      if (a) { a.classList.add('on'); var toc = document.getElementById('toc'); if (getComputedStyle(toc).position === 'sticky') { var r = a.getBoundingClientRect(), tr = toc.getBoundingClientRect(); if (r.top < tr.top + 40 || r.bottom > tr.bottom - 20) toc.scrollTop += r.top - tr.top - tr.height / 3; } }
    }
    var top = content.getBoundingClientRect().top + window.scrollY, h = content.offsetHeight - window.innerHeight;
    prog.style.width = Math.max(0, Math.min(100, (window.scrollY - top) / Math.max(1, h) * 100)) + '%';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();

  // label cells so wide tables can stack on phones (cheat.css)
  [].forEach.call(content.querySelectorAll('table.t'), function (t) {
    var heads = [].map.call(t.rows[0].cells, function (c) { return c.tagName === 'TH' ? c.textContent.trim() : ''; });
    if (heads.length < 3 || !heads[1]) return;
    t.classList.add('stack');
    [].forEach.call(t.rows, function (r) { [].forEach.call(r.cells, function (c, i) { c.setAttribute('data-h', heads[i] || ''); }); });
  });

  // mobile contents drawer
  var toc = document.getElementById('toc'), btn = document.getElementById('tocbtn');
  btn.onclick = function () { var o = toc.classList.toggle('open'); btn.setAttribute('aria-expanded', o); };
  toc.addEventListener('click', function (e) { if (e.target.tagName === 'A') { toc.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });

  // filter
  var find = document.getElementById('find'), findn = document.getElementById('findn');
  var concepts = [].slice.call(content.querySelectorAll('article.concept'));
  var glossItems = [].slice.call(document.querySelectorAll('#gloss > div'));
  find.addEventListener('input', function () {
    var q = find.value.trim().toLowerCase(), shown = 0;
    concepts.forEach(function (c) {
      var hay = (c.dataset.k + ' ' + c.querySelector('h3').textContent + ' ' + (q.length > 2 ? c.textContent : '')).toLowerCase();
      var ok = !q || hay.indexOf(q) >= 0; c.classList.toggle('hide', !ok); if (ok) shown++;
      if (links[c.id]) links[c.id].parentNode.style.display = ok ? '' : 'none';
    });
    chapters.forEach(function (ch) {
      if (ch.id === 'glossary') return;
      var any = ch.querySelector('article.concept:not(.hide)'); ch.style.display = any ? '' : 'none';
    });
    glossItems.forEach(function (g) { g.style.display = !q || g.textContent.toLowerCase().indexOf(q) >= 0 ? '' : 'none'; });
    findn.textContent = q ? shown + ' of ' + concepts.length + ' concepts' : '';
    if (window.gtag && q.length > 2) { clearTimeout(find._t); find._t = setTimeout(function () { gtag('event', 'search', { search_term: q, page_path: location.pathname }); }, 1200); }
    spy();
  });

  // glossary letter index
  var glaz = document.getElementById('glaz'), seen = {};
  glossItems.forEach(function (g) {
    var L = g.querySelector('dt').textContent.trim()[0].toUpperCase();
    if (!seen[L]) { seen[L] = 1; g.id = 'g-' + L; var a = document.createElement('a'); a.href = '#g-' + L; a.textContent = L; glaz.appendChild(a); }
  });
})();
