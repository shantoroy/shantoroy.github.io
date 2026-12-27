/* 404 page: go to the page that was probably meant, or suggest the closest ones. Moved pages with a known new home use redirect_from. */
(function (root) {
  function norm(p) { try { p = decodeURIComponent(p); } catch (e) {} return p.toLowerCase().replace(/(\/index)?\.(html?|md)\/?$/, '/').replace(/[\s_]+/g, '-').replace(/\/*$/, '/'); }
  function last(p) { return norm(p).split('/').slice(-2)[0]; }
  function words(p) { return norm(p).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2; }); }

  // pages: every address in the sitemap. Returns {go: address} or {near: [addresses]}
  function find(path, pages) {
    var p = norm(path), end = last(path);
    var same = pages.filter(function (x) { return norm(x) === p; });
    if (!same.length && end) same = pages.filter(function (x) { return last(x) === end; });
    if (same.length === 1) return { go: same[0] };
    if (same.length) return { near: same.slice(0, 5) };
    if (/^\/[^/]+\/$/.test(p) && pages.some(function (x) { return norm(x).indexOf(p) === 0; })) return { go: '/categories/#' + end };
    var want = words(path), scored = pages.map(function (x) { var w = words(x); return [want.filter(function (t) { return w.indexOf(t) >= 0; }).length / Math.max(want.length, 1), x]; });
    return { near: scored.filter(function (s) { return s[0] >= .5; }).sort(function (a, b) { return b[0] - a[0] || a[1].length - b[1].length; }).slice(0, 5).map(function (s) { return s[1]; }) };
  }
  if (typeof module === 'object') { module.exports = find; return; }

  var box = document.getElementById('nf');
  if (!box || /^\/404(\.html)?\/?$/.test(location.pathname)) return;
  fetch('/sitemap.xml').then(function (r) { return r.text(); }).then(function (xml) {
    var pages = (xml.match(/<loc>[^<]+/g) || []).map(function (l) { return decodeURIComponent(new URL(l.slice(5).replace(/&amp;/g, '&')).pathname); });
    var hit = find(location.pathname, pages);
    if (hit.go) return location.replace(hit.go + (hit.go.indexOf('#') < 0 ? location.search + location.hash : ''));
    if (!hit.near.length) return;
    var p = document.createElement('p'), ul = document.createElement('ul'); p.textContent = 'Were you looking for one of these?';
    hit.near.forEach(function (u) { var li = document.createElement('li'), a = document.createElement('a'); a.href = u; a.textContent = last(u).replace(/-/g, ' ') + ' (' + u + ')'; li.append(a); ul.append(li); });
    box.append(p, ul);
  }).catch(function () {});
})(typeof window === 'object' ? window : this);
