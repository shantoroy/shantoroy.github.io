/* Data-driven animated diagrams for the Resources cheatsheets.
   Each figure.viz[data-viz=type][data-spec=JSON] gets T[type](body, spec) -> {play()}.
   Generic types: flow, seq, stack, cycle, log, bars, matrix, tabs.
   Widgets: hash, jwt, subnet, errbudget, threshold, ztaccess, iameval, reconcile, risk, kmeans, backoff, gd, cloudpick.
   Flow nodes and stack rows take ic: "aws/lambda" for an official service icon from /resources/cloud-icons/.
   Plain SVG/HTML, themed by CSS variables; it plays once when scrolled into view. */
(function () {
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = {}, UID = 0;

  function sched() {
    var ids = [];
    return { at: function (ms, fn) { ids.push(setTimeout(fn, REDUCED ? 0 : ms)); }, clear: function () { ids.forEach(clearTimeout); ids = []; } };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  function col(c) { return c ? 'var(--' + c + ')' : ''; }
  function svg(w, h, body, label) {
    var id = 'ah' + (++UID);
    return { id: id, html: '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label || '') + '"><defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>' + body.replace(/MARK/g, id) + '</svg>' };
  }
  function fs(text, w, base) { base = base || 12; var need = String(text).length * base * .56; return need > w - 10 ? Math.max(8, (w - 10) / (String(text).length * .56)) : base; }
  function txt(x, y, t, cls, size, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '" text-anchor="middle" style="font-size:' + size.toFixed(1) + 'px"' + (extra || '') + '>' + esc(t) + '</text>'; }
  var ICONS = '/resources/cloud-icons/';
  function icon(ic, x, y, z) { return '<image href="' + ICONS + esc(ic) + '.svg" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + z + '" height="' + z + '" preserveAspectRatio="xMidYMid meet"/>'; }
  /* ic = "aws/lambda" etc. Tall boxes (h >= 58) put the icon above the label, others to its left. */
  function boxSvg(x, y, w, h, t, s, c, key, ic) {
    var b = '<g data-n="' + esc(key) + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9" fill="var(--bg2)"/>' +
      '<rect class="s-box nb" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="9"/>';
    if (ic && h >= 58) {
      var z = Math.min(30, h - (s ? 34 : 24));
      b += icon(ic, x + (w - z) / 2, y + 6, z);
      var ty = y + z + 21, words = String(t).split(' ');
      if (fs(t, w, 11.5) < 9.5 && words.length > 1) {
        /* two lines: split at the space nearest the middle */
        var best = 1, bd = 1e9;
        for (var k = 1; k < words.length; k++) { var dd = Math.abs(words.slice(0, k).join(' ').length - words.slice(k).join(' ').length); if (dd < bd) { bd = dd; best = k; } }
        var l1 = words.slice(0, best).join(' '), l2 = words.slice(best).join(' '), sz = Math.min(fs(l1, w, 11), fs(l2, w, 11));
        b += txt(x + w / 2, ty - 4, l1, 's-tx', sz) + txt(x + w / 2, ty + 8, l2, 's-tx', sz); ty += 8;
      } else b += txt(x + w / 2, ty, t, 's-tx', fs(t, w, 11.5));
      if (s) b += txt(x + w / 2, ty + 13, s, 's-mu', fs(s, w, 9.5));
      return b + '</g>';
    }
    var ix = 0;
    if (ic) { var zz = Math.min(24, h - 10); b += icon(ic, x + 6, y + (h - zz) / 2, zz); ix = zz + 6; }
    var cx = x + ix + (w - ix) / 2, tw = w - ix;
    b += txt(cx, y + h / 2 + (s ? -1 : 4), t, 's-tx', fs(t, tw, 12));
    if (s) b += txt(cx, y + h / 2 + 12, s, 's-mu', fs(s, tw, 9.5));
    return b + '</g>';
  }
  function paint(g, c) {
    if (!g) return; var r = $(g, '.nb');
    r.style.stroke = c ? col(c) : ''; r.style.fill = c ? col(c) : ''; r.style.fillOpacity = c ? '.18' : '';
  }
  function hl(g, on) { if (g) $(g, '.nb').classList.toggle('s-hl', !!on); }
  function note(vb) { var p = document.createElement('p'); p.className = 'vnote'; p.setAttribute('aria-live', 'polite'); vb.appendChild(p); return p; }
  function setNote(p, t, c) { p.innerHTML = t || '&nbsp;'; p.style.color = c ? col(c) : ''; }
  function moveDot(dot, path, ms, cb) {
    var L = path.getTotalLength(), t0 = null; dot.style.opacity = 1;
    if (REDUCED || !L) { var e = path.getPointAtLength(L); dot.setAttribute('cx', e.x); dot.setAttribute('cy', e.y); if (cb) cb(); return; }
    function f(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / ms), p = path.getPointAtLength(L * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)); dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); if (k < 1) requestAnimationFrame(f); else if (cb) cb(); }
    requestAnimationFrame(f);
  }
  function clip(cx, cy, w, h, dx, dy) {
    var ax = Math.abs(dx) || 1e-6, ay = Math.abs(dy) || 1e-6, t = Math.min((w / 2 + 3) / ax, (h / 2 + 3) / ay);
    return [cx + dx * t, cy + dy * t];
  }

  /* ---------- flow: boxes + arrows, steps light them up and move a dot ---------- */
  T.flow = function (vb, S) {
    var W = S.w || 360, H = S.h || 200, N = {}, b = '';
    S.nodes.forEach(function (n) { n.w = n.w || 96; n.h = n.h || (n.s ? 42 : 34); N[n.id] = n; });
    (S.groups || []).forEach(function (g) {
      b += '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" rx="12" fill="' + (g.c ? col(g.c) : 'var(--accent)') + '" fill-opacity=".06" stroke="' + (g.c ? col(g.c) : 'var(--border)') + '" stroke-dasharray="' + (g.dash === false ? '' : '5 4') + '"/>';
      if (g.t) b += '<text class="s-mu" x="' + (g.x + 8) + '" y="' + (g.y + 13) + '" style="font-size:9.5px" font-weight="700">' + esc(g.t) + '</text>';
    });
    (S.edges || []).forEach(function (e, i) {
      var a = N[e.f], z = N[e.t], ax = a.x + a.w / 2, ay = a.y + a.h / 2, zx = z.x + z.w / 2, zy = z.y + z.h / 2;
      var mx = (ax + zx) / 2, my = (ay + zy) / 2, len = Math.hypot(zx - ax, zy - ay) || 1, k = e.bend || 0;
      var qx = mx - (zy - ay) / len * k, qy = my + (zx - ax) / len * k;
      var p1 = clip(ax, ay, a.w, a.h, qx - ax, qy - ay), p2 = clip(zx, zy, z.w, z.h, qx - zx, qy - zy);
      var d = 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + ' Q' + qx.toFixed(1) + ' ' + qy.toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      b += '<path class="s-ln" d="' + d + '"' + (e.dash ? ' stroke-dasharray="4 4"' : '') + (e.both ? ' marker-start="url(#MARK)"' : '') + (e.none ? '' : ' marker-end="url(#MARK)"') + ' fill="none"/>';
      b += '<path class="s-flow ef" data-e="' + i + '" d="' + d + '" style="opacity:0"/>';
      if (e.l) { var lx = .25 * p1[0] + .5 * qx + .25 * p2[0], ly = .25 * p1[1] + .5 * qy + .25 * p2[1]; b += txt(lx + (e.lx || 0), ly - 5 + (e.ly || 0), e.l, 's-mu', 9.5, ' paint-order="stroke" stroke="var(--bg2)" stroke-width="4"'); }
    });
    S.nodes.forEach(function (n) { b += boxSvg(n.x, n.y, n.w, n.h, n.t, n.s, null, n.id, n.ic); });
    (S.labels || []).forEach(function (l) { b += txt(l.x, l.y, l.t, l.c === 'tx' ? 's-tx' : 's-mu', l.size || 10, l.b ? ' font-weight="700"' : ''); });
    b += '<circle class="fdot" r="6" fill="var(--accent2)" style="opacity:0"/>';
    var g = svg(W, H, b, S.label || S.cap);
    vb.innerHTML = g.html; var nt = note(vb);
    var s = sched(), dot = $(vb, '.fdot'), efs = $$(vb, '.ef');
    var steps = S.steps || (S.edges || []).map(function (e, i) { return { hl: [e.f, e.t], e: [i], d: i, n: e.n }; });
    function G(id) { return $(vb, 'g[data-n="' + id + '"]'); }
    function reset() { S.nodes.forEach(function (n) { hl(G(n.id), 0); paint(G(n.id), n.c); }); efs.forEach(function (e) { e.style.opacity = 0; }); dot.style.opacity = 0; setNote(nt, S.n0 || ''); }
    return { play: function () {
      s.clear(); reset(); var ms = S.ms || 1500;
      steps.forEach(function (st, i) {
        s.at(400 + i * ms, function () {
          S.nodes.forEach(function (n) { hl(G(n.id), (st.hl || []).indexOf(n.id) >= 0); });
          efs.forEach(function (e) { e.style.opacity = (st.e || []).indexOf(+e.dataset.e) >= 0 ? 1 : 0; });
          Object.keys(st.c || {}).forEach(function (id) { paint(G(id), st.c[id]); });
          if (st.d != null && efs[st.d]) { dot.style.fill = st.dc ? col(st.dc) : 'var(--accent2)'; moveDot(dot, efs[st.d], Math.min(900, ms * .6)); } else dot.style.opacity = 0;
          setNote(nt, st.n, st.nc);
        });
      });
      if (S.end) s.at(400 + steps.length * ms, function () { S.nodes.forEach(function (n) { hl(G(n.id), 0); }); efs.forEach(function (e) { e.style.opacity = 0; }); dot.style.opacity = 0; setNote(nt, S.end, 'ok'); });
    } };
  };

  /* ---------- seq: sequence diagram, one message at a time ---------- */
  T.seq = function (vb, S) {
    var A = S.actors, n = A.length, W = 360, row = S.row || 30, top = 48, H = top + S.msgs.length * row + 8;
    var gap = n > 1 ? (W - 80) / (n - 1) : 0, X = A.map(function (_, i) { return 40 + i * gap; }), bw = Math.min(88, gap - 6 || 88), b = '';
    A.forEach(function (a, i) {
      b += '<line class="s-ln" x1="' + X[i] + '" y1="32" x2="' + X[i] + '" y2="' + (H - 4) + '" stroke-dasharray="3 4"/>';
      b += boxSvg(X[i] - bw / 2, 4, bw, 26, a, null, null, 'a' + i);
    });
    S.msgs.forEach(function (m, i) {
      var y = top + i * row + 6, x1 = X[m.f], x2 = X[m.t], c = m.c ? col(m.c) : 'var(--accent2)', d;
      if (m.f === m.t) d = 'M' + x1 + ' ' + (y - 6) + ' h26 v12 h-24';
      else d = 'M' + (x1 + (x2 > x1 ? 3 : -3)) + ' ' + y + ' L' + (x2 + (x2 > x1 ? -3 : 3)) + ' ' + y;
      var self = m.f === m.t, size = fs(m.l, 340, 10.5), tw = String(m.l).length * size * .56;
      var lx = self ? Math.min(x1 + 30, 356 - tw) : Math.max(tw / 2 + 2, Math.min(358 - tw / 2, (x1 + x2) / 2));
      if (self && x1 + 30 > 356 - tw) { lx = Math.max(2, x1 - 6 - tw); }
      b += '<g class="sm" style="opacity:0"><path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.8"' + (m.r ? ' stroke-dasharray="5 4"' : '') + ' marker-end="url(#MARK)"/>' +
        '<text class="s-tx" x="' + lx.toFixed(1) + '" y="' + (y - 5) + '" text-anchor="' + (self ? 'start' : 'middle') + '" paint-order="stroke" stroke="var(--bg2)" stroke-width="3" style="font-size:' + size.toFixed(1) + 'px' + (m.c ? ';fill:' + c : '') + '">' + esc(m.l) + '</text></g>';
    });
    var g = svg(W, H, b, S.label || S.cap); vb.innerHTML = g.html; var nt = note(vb), s = sched(), ms = $$(vb, '.sm');
    return { play: function () {
      s.clear(); ms.forEach(function (m) { m.style.opacity = 0; }); setNote(nt, S.n0 || ''); A.forEach(function (_, i) { hl($(vb, 'g[data-n="a' + i + '"]'), 0); });
      S.msgs.forEach(function (m, i) { s.at(400 + i * (S.ms || 1100), function () {
        ms[i].style.opacity = 1; A.forEach(function (_, j) { hl($(vb, 'g[data-n="a' + j + '"]'), j === m.f || j === m.t); }); setNote(nt, m.n || '', m.c === 'bad' ? 'bad' : null);
      }); });
      if (S.end) s.at(400 + S.msgs.length * (S.ms || 1100), function () { A.forEach(function (_, j) { hl($(vb, 'g[data-n="a' + j + '"]'), 0); }); setNote(nt, S.end, 'ok'); });
    } };
  };

  /* ---------- stack: layers, a marker walks through them ---------- */
  T.stack = function (vb, S) {
    var R = S.rows, rh = S.rh || 30, gap = 5, x = S.side ? 96 : 30, w = S.side ? 230 : 300, H = R.length * (rh + gap) + 6, b = '';
    R.forEach(function (r, i) {
      var y = 4 + i * (rh + gap);
      b += boxSvg(x, y, w, rh, r.t, r.s, null, 'r' + i, r.ic);
      if (S.side) b += '<text class="s-mu" x="' + (x - 8) + '" y="' + (y + rh / 2 + 4) + '" text-anchor="end" style="font-size:' + fs(r.l || '', 90, 10).toFixed(1) + 'px">' + esc(r.l || '') + '</text>';
    });
    b += '<circle class="sdot" r="6" cx="' + (x + w + 14) + '" cy="-20" fill="var(--accent2)" style="transition:cy .5s ease,opacity .3s;opacity:0"/>';
    var g = svg(360, H, b, S.label || S.cap); vb.innerHTML = g.html; var nt = note(vb), s = sched(), dot = $(vb, '.sdot');
    var steps = S.steps;
    if (!steps) {
      steps = [];
      if (S.walk !== 'up') R.forEach(function (r, i) { steps.push({ hl: [i], n: r.n }); });
      if (S.walk === 'up' || S.walk === 'downup') R.slice().reverse().forEach(function (r, j) { steps.push({ hl: [R.length - 1 - j], n: r.u || r.n }); });
    }
    function G(i) { return $(vb, 'g[data-n="r' + i + '"]'); }
    return { play: function () {
      s.clear(); R.forEach(function (r, i) { hl(G(i), 0); paint(G(i), r.c); }); dot.style.opacity = 0; setNote(nt, S.n0 || '');
      steps.forEach(function (st, k) { s.at(400 + k * (S.ms || 1200), function () {
        R.forEach(function (_, i) { hl(G(i), st.hl.indexOf(i) >= 0); });
        Object.keys(st.c || {}).forEach(function (i) { paint(G(i), st.c[i]); });
        var i0 = st.hl[0]; dot.style.opacity = 1; dot.setAttribute('cy', 4 + i0 * (rh + gap) + rh / 2); setNote(nt, st.n, st.nc);
      }); });
      if (S.end) s.at(400 + steps.length * (S.ms || 1200), function () { R.forEach(function (_, i) { hl(G(i), 0); }); dot.style.opacity = 0; setNote(nt, S.end, 'ok'); });
    } };
  };

  /* ---------- cycle: stages around a loop ---------- */
  T.cycle = function (vb, S) {
    var I = S.items, n = I.length, cx = 180, rx = S.rx || 112, ry = S.ry || (n > 4 ? 82 : 70), bw = S.bw || 104, bh = 36, cy = ry + bh / 2 + 6, H = 2 * cy, b = '';
    b += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="none" class="s-ln" stroke-dasharray="4 5"/>';
    if (S.center) b += txt(cx, cy + 4, S.center, 's-tx', fs(S.center, 2 * rx - 2 * bw / 2 + 60, 12.5), ' font-weight="700"');
    var P = I.map(function (it, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
    I.forEach(function (it, i) { b += boxSvg(P[i][0] - bw / 2, P[i][1] - bh / 2, bw, bh, it.t, it.s, null, 'c' + i); });
    b += '<circle class="cdot" r="6" fill="var(--accent2)" style="opacity:0"/>';
    var g = svg(360, H, b, S.label || S.cap); vb.innerHTML = g.html; var nt = note(vb), s = sched(), dot = $(vb, '.cdot');
    var ang = -Math.PI / 2, raf;
    function put(a) { dot.setAttribute('cx', cx + rx * Math.cos(a)); dot.setAttribute('cy', cy + ry * Math.sin(a)); }
    function go(to, ms) {
      cancelAnimationFrame(raf); var from = ang, t0 = null; dot.style.opacity = 1;
      if (REDUCED) { ang = to; put(to); return; }
      function f(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / ms); ang = from + (to - from) * k; put(ang); if (k < 1) raf = requestAnimationFrame(f); }
      raf = requestAnimationFrame(f);
    }
    function G(i) { return $(vb, 'g[data-n="c' + i + '"]'); }
    return { play: function () {
      s.clear(); ang = -Math.PI / 2; put(ang); dot.style.opacity = 0; I.forEach(function (it, i) { hl(G(i), 0); paint(G(i), it.c); }); setNote(nt, S.n0 || '');
      var ms = S.ms || 1400;
      for (var k = 0; k <= n; k++) (function (k) { s.at(300 + k * ms, function () {
        var i = k % n; I.forEach(function (_, j) { hl(G(j), j === i); }); go(-Math.PI / 2 + k * 2 * Math.PI / n, k ? ms * .55 : 1);
        setNote(nt, k === n ? (S.end || I[0].n) : I[i].n, k === n && S.end ? 'ok' : null);
      }); })(k);
    } };
  };

  /* ---------- log: lines appear like a trace ---------- */
  T.log = function (vb, S) {
    vb.innerHTML = (S.chips ? '<div class="tabs" aria-hidden="true">' + S.chips.map(function (c) { return '<span class="vbtn" data-s="' + esc(c[0]) + '">' + esc(c[1]) + '</span>'; }).join('') + '</div>' : '') + '<div class="log"></div>';
    var log = $(vb, '.log'), chips = $$(vb, '[data-s]'), s = sched();
    return { play: function () {
      s.clear(); log.innerHTML = ''; chips.forEach(function (c) { c.setAttribute('aria-pressed', false); });
      S.lines.forEach(function (l, i) { s.at(250 + i * (S.ms || 950), function () {
        var d = document.createElement('div'); d.className = l[0]; d.innerHTML = (l[1] ? '<b>' + esc(l[1]) + (S.nocolon ? '' : ':') + '</b>' : '') + esc(l[2]); log.appendChild(d);
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.s === l[0]); });
      }); });
    } };
  };

  /* ---------- bars: animated horizontal bars, optional data sets ---------- */
  T.bars = function (vb, S) {
    var sets = S.sets || [{ rows: S.rows, n: S.n }], cur = 0;
    vb.innerHTML = (sets.length > 1 ? '<div class="tabs">' + sets.map(function (x, i) { return '<button class="vbtn" data-i="' + i + '">' + esc(x.b) + '</button>'; }).join('') + '</div>' : '') + (S.title ? '<p class="vtitle">' + esc(S.title) + '</p>' : '') + '<div class="bars"></div>';
    var bars = $(vb, '.bars'), nt = note(vb), s = sched();
    if (S.lw) bars.style.setProperty('--lw', S.lw + 'px');
    function render(i, anim) {
      cur = i; var set = sets[i], max = S.max || Math.max.apply(null, set.rows.map(function (r) { return r.v; }));
      $$(vb, '[data-i]').forEach(function (bt) { bt.setAttribute('aria-pressed', +bt.dataset.i === i); });
      bars.innerHTML = set.rows.map(function (r) { return '<div class="bar"><span>' + esc(r.l) + '</span><span class="tr"><span class="fl" style="width:0' + (r.c ? ';background:' + col(r.c) : '') + '"></span></span><span>' + esc(r.t != null ? r.t : r.v + (S.unit || '')) + '</span></div>'; }).join('');
      setNote(nt, set.n || S.n || '');
      var fl = $$(bars, '.fl');
      set.rows.forEach(function (r, k) { s.at((anim ? 150 + k * 260 : 30), function () { fl[k].style.width = Math.max(1.5, r.v / max * 100) + '%'; }); });
    }
    $$(vb, '[data-i]').forEach(function (bt) { bt.onclick = function () { s.clear(); render(+bt.dataset.i, true); }; });
    return { play: function () { s.clear(); render(0, true); if (sets.length > 1 && S.auto !== false) sets.forEach(function (_, i) { if (i) s.at(i * 3200 + 600, function () { render(i, true); }); }); } };
  };

  /* ---------- matrix: table whose cells reveal and colour ---------- */
  T.matrix = function (vb, S) {
    var sets = S.sets || [S], b = '';
    vb.innerHTML = (sets.length > 1 ? '<div class="tabs">' + sets.map(function (x, i) { return '<button class="vbtn" data-i="' + i + '">' + esc(x.b) + '</button>'; }).join('') + '</div>' : '') + '<div class="mxw"></div>' + (S.legend ? '<div class="mxl">' + Object.keys(S.legend).map(function (k) { var L = S.legend[k]; return '<span><i style="background:' + col(L.c) + '"></i>' + esc(L.t) + '</span>'; }).join('') + '</div>' : '');
    var wrap = $(vb, '.mxw'), nt = note(vb), s = sched();
    function render(i, anim) {
      var M = sets[i], cols = M.cols || S.cols, rows = M.rows || S.rows, map = S.map || {};
      $$(vb, '[data-i]').forEach(function (bt) { bt.setAttribute('aria-pressed', +bt.dataset.i === i); });
      var h = '<table class="mx"><tr><th>' + esc(S.corner || '') + '</th>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>';
      rows.forEach(function (r, ri) {
        h += '<tr><th>' + esc(r) + '</th>';
        M.cells[ri].forEach(function (v, ci) {
          var m = map[v], c = m ? m.c : null;
          h += '<td data-r="' + ri + '" data-c="' + ci + '" style="opacity:' + (anim ? 0 : 1) + (c ? ';background:color-mix(in srgb,' + col(c) + ' 22%,transparent);border-color:color-mix(in srgb,' + col(c) + ' 55%,transparent)' : '') + '">' + esc(m ? m.t : v) + '</td>';
        });
        h += '</tr>';
      });
      wrap.innerHTML = h + '</table>'; setNote(nt, M.n || S.n || '');
      if (anim) {
        var by = S.reveal || 'col', tds = $$(wrap, 'td');
        tds.forEach(function (td) { var k = by === 'row' ? +td.dataset.r : by === 'cell' ? (+td.dataset.r * cols.length + +td.dataset.c) : +td.dataset.c; s.at(200 + k * (by === 'cell' ? 120 : 520), function () { td.style.opacity = 1; }); });
        if (M.notes) M.notes.forEach(function (t, k) { s.at(200 + k * 520, function () { setNote(nt, t); }); });
      }
    }
    $$(vb, '[data-i]').forEach(function (bt) { bt.onclick = function () { s.clear(); render(+bt.dataset.i, true); }; });
    return { play: function () { s.clear(); render(0, true); } };
  };

  /* ---------- tabs: several sub-diagrams behind buttons ---------- */
  T.tabs = function (vb, S) {
    vb.innerHTML = '<div class="tabs">' + S.tabs.map(function (x, i) { return '<button class="vbtn" data-i="' + i + '">' + esc(x.b) + '</button>'; }).join('') + '</div><div class="tsub"></div>';
    var sub = $(vb, '.tsub'), cur = 0, v;
    function open(i) {
      cur = i; $$(vb, '[data-i]').forEach(function (bt) { bt.setAttribute('aria-pressed', +bt.dataset.i === i); });
      sub.innerHTML = ''; var spec = S.tabs[i]; v = T[spec.type](sub, spec); v.play();
    }
    $$(vb, '[data-i]').forEach(function (bt) { bt.onclick = function () { open(+bt.dataset.i); }; });
    return { play: function () { open(cur); } };
  };

  /* ================= widgets ================= */

  /* SHA-256 avalanche */
  T.hash = function (vb, S) {
    vb.innerHTML = '<div class="wid"><label>Input <input class="win" type="text" value="' + esc(S.text || 'hello world') + '" maxlength="80" spellcheck="false"></label>' +
      '<div class="hx"><small>SHA-256</small><code class="h1"></code></div>' +
      '<label>Change one character <input class="win w2" type="text" spellcheck="false" maxlength="80"></label>' +
      '<div class="hx"><small>SHA-256</small><code class="h2"></code></div><p class="vnote hn"></p></div>';
    var a = $(vb, '.win'), z = $(vb, '.w2'), h1 = $(vb, '.h1'), h2 = $(vb, '.h2'), hn = $(vb, '.hn'), s = sched();
    function sha(t) {
      if (!(window.crypto && crypto.subtle)) return Promise.resolve(null);
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (buf) { return [].map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    }
    function run() {
      Promise.all([sha(a.value), sha(z.value)]).then(function (r) {
        if (!r[0]) { h1.textContent = 'Needs a secure (https) page.'; return; }
        h1.textContent = r[0]; var bits = 0, out = '';
        for (var i = 0; i < 64; i++) { var x = parseInt(r[0][i], 16) ^ parseInt(r[1][i], 16); bits += (x & 1) + (x >> 1 & 1) + (x >> 2 & 1) + (x >> 3 & 1); out += x ? '<b>' + r[1][i] + '</b>' : r[1][i]; }
        h2.innerHTML = out;
        hn.textContent = a.value === z.value ? 'Same input, same hash, every time.' : bits + ' of 256 bits changed (' + Math.round(bits / 2.56) + '%). Highlighted characters differ.';
      });
    }
    a.oninput = z.oninput = run;
    return { play: function () {
      s.clear(); var t = a.value; z.value = t; run();
      s.at(1200, function () { var last = t.slice(-1); z.value = t.slice(0, -1) + (last === last.toUpperCase() ? last.toLowerCase() : last.toUpperCase()); if (z.value === t) z.value = t + '.'; run(); });
    } };
  };

  /* JWT decoder: decode, verify HS256 with a demo key, tamper */
  T.jwt = function (vb, S) {
    var key = S.secret || 'demo-secret-key';
    vb.innerHTML = '<div class="wid jw"><label>Token (edit it)<textarea class="win jt" rows="2" spellcheck="false" aria-label="JWT"></textarea></label>' +
      '<div class="hx"><small>header . payload . signature</small><code class="jc"></code></div>' +
      '<div class="jgrid"><div class="hx"><small>Header</small><pre class="jd jh"></pre></div><div class="hx"><small>Payload (claims)</small><pre class="jd jp"></pre></div></div>' +
      '<div class="vrow"><button class="vbtn tam">✏️ Tamper: role → admin</button><button class="vbtn rst">↺ Fresh token</button></div><p class="vnote jn"></p></div>';
    var ta = $(vb, '.jt'), jc = $(vb, '.jc'), jh = $(vb, '.jh'), jp = $(vb, '.jp'), jn = $(vb, '.jn'), s = sched();
    var enc = new TextEncoder();
    function b64u(bytes) { var b = ''; for (var i = 0; i < bytes.length; i++) b += String.fromCharCode(bytes[i]); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function ub64(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); }
    function sign(data) {
      if (!(window.crypto && crypto.subtle)) return Promise.resolve(null);
      return crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
        .then(function (k) { return crypto.subtle.sign('HMAC', k, enc.encode(data)); }).then(function (sig) { return b64u(new Uint8Array(sig)); });
    }
    function fresh() {
      var now = Math.floor(Date.now() / 1000), claims = Object.assign({}, S.claims || { sub: 'user-42', name: 'Ada', role: 'user' });
      claims.iat = now; claims.exp = now + 3600;
      var h = b64u(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))), p = b64u(enc.encode(JSON.stringify(claims)));
      return sign(h + '.' + p).then(function (sg) { ta.value = h + '.' + p + '.' + (sg || 'signature'); run(); });
    }
    function run() {
      var t = ta.value.trim(), parts = t.split('.');
      jc.innerHTML = parts.map(function (x, i) { return '<span class="p' + (i + 1) + '">' + esc(x) + '</span>'; }).join('.');
      if (parts.length !== 3) { jh.textContent = jp.textContent = ''; jn.textContent = 'A JWT has three base64url parts separated by dots.'; return; }
      var hd, pl;
      try { hd = JSON.parse(ub64(parts[0])); pl = JSON.parse(ub64(parts[1])); } catch (e) { jn.textContent = 'Could not decode: not valid base64url JSON.'; return; }
      jh.textContent = JSON.stringify(hd, null, 2); jp.textContent = JSON.stringify(pl, null, 2);
      if (hd.alg !== 'HS256') { jn.innerHTML = '<b style="color:var(--bad)">Rejected:</b> alg “' + esc(String(hd.alg)) + '” is not the expected HS256. Never let the token choose its own algorithm.'; return; }
      sign(parts[0] + '.' + parts[1]).then(function (sg) {
        if (sg === null) { jn.textContent = 'Signature check needs a secure (https) page.'; return; }
        var now = Date.now() / 1000;
        if (sg !== parts[2]) jn.innerHTML = '<b style="color:var(--bad)">✗ Invalid signature.</b> The payload was changed after signing, so the server must reject it. Anyone can read a JWT; only the key holder can produce a valid one.';
        else if (pl.exp && pl.exp < now) jn.innerHTML = '<b style="color:var(--warn)">Signature valid, but expired.</b> Reject it.';
        else jn.innerHTML = '<b style="color:var(--ok)">✓ Signature valid</b> (HS256, demo key). Expires in ' + Math.round(((pl.exp || now) - now) / 60) + ' min. Still check iss, aud and exp before trusting it.';
      });
    }
    function tamper() {
      var parts = ta.value.trim().split('.'); if (parts.length !== 3) return;
      try { var pl = JSON.parse(ub64(parts[1])); pl.role = 'admin'; parts[1] = b64u(enc.encode(JSON.stringify(pl))); ta.value = parts.join('.'); run(); } catch (e) { }
    }
    ta.oninput = run; $(vb, '.tam').onclick = tamper; $(vb, '.rst').onclick = function () { s.clear(); fresh(); };
    return { play: function () { s.clear(); fresh().then(function () { if (!REDUCED) s.at(2600, tamper); }); } };
  };

  /* IPv4 subnet calculator */
  T.subnet = function (vb, S) {
    vb.innerHTML = '<div class="wid"><div class="vrow"><label>Address <input class="win ip" type="text" value="' + esc(S.ip || '192.168.10.37') + '" size="15" spellcheck="false"></label><label>Prefix /<output class="po"></output></label><input class="pr" type="range" min="8" max="32" value="' + (S.prefix || 26) + '" aria-label="Prefix length"></div>' +
      '<div class="bits"></div><dl class="kv"></dl></div>';
    var ip = $(vb, '.ip'), pr = $(vb, '.pr'), po = $(vb, '.po'), bits = $(vb, '.bits'), kv = $(vb, '.kv'), s = sched();
    function toS(n) { return [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255].join('.'); }
    function run() {
      var p = +pr.value, parts = ip.value.trim().split('.').map(Number); po.textContent = p;
      if (parts.length !== 4 || parts.some(function (x) { return !(x >= 0 && x <= 255) || isNaN(x); })) { kv.innerHTML = '<dt>Error</dt><dd>Enter an IPv4 address like 10.0.4.20</dd>'; bits.innerHTML = ''; return; }
      var n = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0, mask = p ? (0xffffffff << (32 - p)) >>> 0 : 0, net = (n & mask) >>> 0, bc = (net | (~mask >>> 0)) >>> 0;
      var hosts = p >= 31 ? (p === 32 ? 1 : 2) : Math.pow(2, 32 - p) - 2, b = '';
      for (var i = 31; i >= 0; i--) { b += '<i class="' + (31 - i < p ? 'nb1' : 'hb1') + '">' + (n >>> i & 1) + '</i>'; if (i % 8 === 0 && i) b += '<span>.</span>'; }
      bits.innerHTML = b;
      kv.innerHTML = '<dt>Network</dt><dd>' + toS(net) + '/' + p + '</dd><dt>Subnet mask</dt><dd>' + toS(mask) + '</dd><dt>First – last host</dt><dd>' + (p >= 31 ? toS(net) + ' – ' + toS(bc) : toS(net + 1) + ' – ' + toS(bc - 1)) + '</dd><dt>Broadcast</dt><dd>' + (p >= 31 ? 'n/a' : toS(bc)) + '</dd><dt>Usable hosts</dt><dd>' + hosts.toLocaleString() + '</dd>';
    }
    pr.oninput = ip.oninput = run;
    return { play: function () { s.clear(); [24, 25, 26].forEach(function (p, i) { s.at(i * 900, function () { pr.value = p; run(); }); }); } };
  };

  /* SLO error budget */
  T.errbudget = function (vb, S) {
    var L = [99, 99.5, 99.9, 99.95, 99.99, 99.999];
    vb.innerHTML = '<div class="wid"><div class="vrow"><span>SLO</span><input class="sl" type="range" min="0" max="5" value="2" aria-label="SLO target"><output class="so"></output></div>' +
      '<dl class="kv big"></dl><div class="vrow"><span>Outage so far this month</span><input class="ol" type="range" min="0" max="240" value="20" aria-label="Outage minutes"><output class="oo"></output></div>' +
      '<div class="bars"><div class="bar"><span>Budget</span><span class="tr"><span class="fl"></span></span><span class="bl"></span></div></div><p class="vnote"></p></div>';
    var sl = $(vb, '.sl'), so = $(vb, '.so'), kv = $(vb, '.kv'), ol = $(vb, '.ol'), oo = $(vb, '.oo'), fl = $(vb, '.fl'), bl = $(vb, '.bl'), nt = $(vb, '.vnote'), s = sched();
    function dur(min) { if (min >= 1440) return (min / 1440).toFixed(1) + ' days'; if (min >= 60) return (min / 60).toFixed(1) + ' h'; if (min >= 1) return min.toFixed(1) + ' min'; return Math.round(min * 60) + ' s'; }
    function run() {
      var slo = L[+sl.value], bad = 1 - slo / 100, m = 30 * 1440 * bad, used = +ol.value; so.textContent = slo + '%'; oo.textContent = used + ' min';
      kv.innerHTML = '<dt>Allowed downtime / 30 days</dt><dd>' + dur(m) + '</dd><dt>Per week</dt><dd>' + dur(7 * 1440 * bad) + '</dd><dt>Per year</dt><dd>' + dur(365 * 1440 * bad) + '</dd>';
      var left = Math.max(0, 1 - used / m); fl.style.width = (left * 100) + '%'; fl.style.background = left > .5 ? 'var(--ok)' : left > 0 ? 'var(--warn)' : 'var(--bad)';
      bl.textContent = Math.round(left * 100) + '%';
      nt.textContent = left > .5 ? 'Plenty of budget: ship features.' : left > 0 ? 'Budget running low: slow down risky changes.' : 'Budget spent: freeze risky releases and fix reliability first.';
    }
    sl.oninput = ol.oninput = run;
    return { play: function () { s.clear(); sl.value = 2; ol.value = 20; run(); s.at(1400, function () { ol.value = 36; run(); }); s.at(2800, function () { sl.value = 4; run(); }); s.at(4200, function () { sl.value = 2; ol.value = 20; run(); }); } };
  };

  /* classification threshold → confusion matrix */
  T.threshold = function (vb, S) {
    var P = [[.05, 0], [.12, 0], [.18, 0], [.22, 1], [.27, 0], [.31, 0], [.36, 0], [.41, 1], [.44, 0], [.49, 0], [.53, 1], [.57, 0], [.61, 1], [.66, 1], [.7, 0], [.74, 1], [.79, 1], [.84, 1], [.9, 1], [.95, 1]];
    var b = '<line class="s-ln" x1="10" y1="60" x2="350" y2="60"/>';
    P.forEach(function (p, i) { var x = 10 + p[0] * 340; b += p[1] ? '<rect class="pt" x="' + (x - 6) + '" y="' + (i % 2 ? 30 : 42) + '" width="12" height="12" rx="2"/>' : '<circle class="pt" cx="' + x + '" cy="' + (i % 2 ? 82 : 70) + '" r="6.5"/>'; });
    b += '<line class="thl" x1="180" y1="18" x2="180" y2="100" stroke="var(--warn)" stroke-width="2.5"/><text class="s-mu" x="10" y="114" style="font-size:10px">score 0</text><text class="s-mu" x="350" y="114" style="font-size:10px" text-anchor="end">score 1</text>';
    b += '<text class="s-mu" x="356" y="40" style="font-size:9.5px" text-anchor="end">■ positive</text><text class="s-mu" x="356" y="90" style="font-size:9.5px" text-anchor="end">● negative</text>';
    vb.innerHTML = svg(360, 118, b, 'Scored examples and a movable decision threshold').html +
      '<div class="vrow"><span>Threshold</span><input class="th" type="range" min="0" max="100" value="50" aria-label="Threshold"><output class="tho"></output></div><div class="cm"></div>';
    var th = $(vb, '.th'), tho = $(vb, '.tho'), cm = $(vb, '.cm'), ln = $(vb, '.thl'), pts = $$(vb, '.pt'), s = sched();
    function run() {
      var t = th.value / 100, tp = 0, fp = 0, tn = 0, fn = 0; tho.textContent = t.toFixed(2); var x = 10 + t * 340; ln.setAttribute('x1', x); ln.setAttribute('x2', x);
      P.forEach(function (p, i) { var pr = p[0] >= t; if (pr && p[1]) tp++; else if (pr) fp++; else if (p[1]) fn++; else tn++; pts[i].style.fill = pr === !!p[1] ? 'var(--ok)' : 'var(--bad)'; });
      var prec = tp + fp ? tp / (tp + fp) : 0, rec = tp / (tp + fn);
      cm.innerHTML = '<table class="mx"><tr><th></th><th>Predicted +</th><th>Predicted −</th></tr><tr><th>Actual +</th><td class="g">TP ' + tp + '</td><td class="r">FN ' + fn + '</td></tr><tr><th>Actual −</th><td class="r">FP ' + fp + '</td><td class="g">TN ' + tn + '</td></tr></table>' +
        '<p class="vnote">Precision <b>' + (prec * 100).toFixed(0) + '%</b> · Recall <b>' + (rec * 100).toFixed(0) + '%</b> · Accuracy <b>' + ((tp + tn) / 20 * 100).toFixed(0) + '%</b><br>Green = correct, red = wrong. Raise the threshold: fewer false alarms, more misses.</p>';
    }
    th.oninput = run;
    return { play: function () { s.clear(); [50, 30, 70, 50].forEach(function (v, i) { s.at(i * 1500, function () { th.value = v; run(); }); }); } };
  };

  /* zero-trust access decision */
  T.ztaccess = function (vb, S) {
    var F = [['mfa', 'Phishing-resistant MFA', 1], ['dev', 'Managed, patched device', 1], ['loc', 'Usual location & network', 1], ['beh', 'Normal behaviour', 1], ['sens', 'Resource is highly sensitive', 0]];
    vb.innerHTML = '<div class="wid"><div class="tg">' + F.map(function (f) { return '<label><input type="checkbox" data-f="' + f[0] + '"' + (f[2] ? ' checked' : '') + '> ' + f[1] + '</label>'; }).join('') + '</div><div class="dec"></div></div>';
    var box = $(vb, '.dec'), cb = $$(vb, 'input'), s = sched();
    function v(k) { return $(vb, '[data-f="' + k + '"]').checked; }
    function run() {
      var risk = 0, why = [];
      if (!v('mfa')) { risk += 2; why.push('weak or no MFA'); } if (!v('dev')) { risk += 2; why.push('unmanaged or unpatched device'); }
      if (!v('loc')) { risk += 1; why.push('unusual location'); } if (!v('beh')) { risk += 2; why.push('anomalous behaviour'); }
      var lim = v('sens') ? 1 : 2, d = risk === 0 ? ['Allow', 'ok', 'All signals healthy; access granted for this session only.'] : risk <= lim ? ['Step-up', 'warn', 'Ask for stronger proof, or allow read-only: ' + why.join(', ') + '.'] : ['Deny', 'bad', 'Too risky for this resource: ' + why.join(', ') + '.'];
      box.innerHTML = '<b style="color:' + col(d[1]) + '">' + d[0] + '</b><span>' + d[2] + '</span>';
    }
    cb.forEach(function (c) { c.onchange = run; });
    var sc = [{}, { loc: 0 }, { loc: 0, sens: 1 }, { dev: 0, sens: 1 }, {}];
    return { play: function () { s.clear(); sc.forEach(function (o, i) { s.at(i * 1700, function () { F.forEach(function (f) { $(vb, '[data-f="' + f[0] + '"]').checked = o[f[0]] != null ? !!o[f[0]] : !!f[2]; }); run(); }); }); } };
  };

  /* cloud IAM policy evaluation (simplified, single account) */
  T.iameval = function (vb, S) {
    var F = [['deny', 'An explicit Deny matches', 0], ['scp', 'Org guardrail (SCP) allows', 1], ['pb', 'Permission boundary allows', 1], ['id', 'Identity policy allows', 1], ['res', 'Resource policy allows', 0]];
    var steps = [['Explicit deny?', 'deny'], ['Guardrail allows?', 'scp'], ['Boundary allows?', 'pb'], ['Any Allow?', 'id']];
    var b = ''; steps.forEach(function (st, i) { b += boxSvg(8 + i * 88, 20, 80, 40, st[0], null, null, 'q' + i); if (i) b += '<line class="s-ln" x1="' + (i * 88) + '" y1="40" x2="' + (8 + i * 88) + '" y2="40" marker-end="url(#MARK)"/>'; });
    b += '<text class="res s-tx" x="180" y="92" text-anchor="middle" style="font-size:15px" font-weight="700"></text>';
    vb.innerHTML = '<div class="wid"><div class="tg">' + F.map(function (f) { return '<label><input type="checkbox" data-f="' + f[0] + '"' + (f[2] ? ' checked' : '') + '> ' + f[1] + '</label>'; }).join('') + '</div>' + svg(360, 104, b, 'Policy evaluation order').html + '<p class="vnote"></p></div>';
    var res = $(vb, '.res'), nt = $(vb, '.vnote'), s = sched();
    function v(k) { return $(vb, '[data-f="' + k + '"]').checked; }
    function run(anim) {
      s.clear(); var path = [], out;
      if (v('deny')) { path = [0]; out = ['Denied', 'bad', 'An explicit Deny always wins, whatever else allows it.']; }
      else if (!v('scp')) { path = [0, 1]; out = ['Denied', 'bad', 'The organisation guardrail does not allow it, so nothing below can.']; }
      else if (!v('pb')) { path = [0, 1, 2]; out = ['Denied', 'bad', 'The permission boundary caps what identity policies can grant.']; }
      else if (v('id') || v('res')) { path = [0, 1, 2, 3]; out = ['Allowed', 'ok', 'No deny, guardrails pass and at least one policy allows it.']; }
      else { path = [0, 1, 2, 3]; out = ['Denied (implicit)', 'bad', 'Nothing allows it. The default is deny.']; }
      steps.forEach(function (_, i) { var g = $(vb, 'g[data-n="q' + i + '"]'); hl(g, 0); paint(g, null); });
      res.textContent = ''; nt.textContent = '';
      path.forEach(function (i, k) { s.at(anim ? k * 450 : 0, function () { var g = $(vb, 'g[data-n="q' + i + '"]'); hl(g, 1); if (k === path.length - 1) { paint(g, out[1]); res.textContent = out[0]; res.style.fill = col(out[1]); nt.textContent = out[2]; } }); });
    }
    $$(vb, 'input').forEach(function (c) { c.onchange = function () { run(true); }; });
    var sc = [{}, { deny: 1 }, { id: 0 }, { id: 0, res: 1 }, { pb: 0 }, {}], s2 = sched();
    return { play: function () { s2.clear(); sc.forEach(function (o, i) { s2.at(i * 2600, function () { F.forEach(function (f) { $(vb, '[data-f="' + f[0] + '"]').checked = o[f[0]] != null ? !!o[f[0]] : !!f[2]; }); run(true); }); }); } };
  };

  /* Kubernetes desired vs actual state */
  T.reconcile = function (vb, S) {
    vb.innerHTML = '<div class="wid"><div class="vrow"><span>Desired replicas</span><input class="rp" type="range" min="1" max="6" value="3" aria-label="Desired replicas"><output class="ro"></output><button class="vbtn kill">💥 Kill a pod</button></div><div class="pods"></div><div class="log rlog"></div></div>';
    var rp = $(vb, '.rp'), ro = $(vb, '.ro'), pods = $(vb, '.pods'), log = $(vb, '.rlog'), s = sched(), list = [], seq = 0, timer;
    function draw() { pods.innerHTML = list.map(function (p) { return '<span class="pod ' + p.st + '">' + p.n + '</span>'; }).join(''); ro.textContent = rp.value; }
    function say(t, c) { var d = document.createElement('div'); d.className = c || 'ac'; d.textContent = t; log.appendChild(d); while (log.children.length > 4) log.removeChild(log.firstChild); }
    function name() { seq++; return 'web-' + 'x7k2q9mb4z'.substr(seq % 7, 3) + seq; }
    function loop() {
      clearTimeout(timer); list = list.filter(function (p) { return p.st !== 'dead'; });
      var want = +rp.value, live = list.length;
      if (live < want) { var p = { n: name(), st: 'new' }; list.push(p); say('desired ' + want + ', actual ' + live + ' → create ' + p.n); setTimeout(function () { p.st = ''; draw(); }, 500); }
      else if (live > want) { var q = list.pop(); say('desired ' + want + ', actual ' + live + ' → delete ' + q.n, 'ob'); }
      draw(); if (list.length !== want) timer = setTimeout(loop, 700);
    }
    rp.oninput = function () { draw(); timer = setTimeout(loop, 300); };
    $(vb, '.kill').onclick = function () { var live = list.filter(function (p) { return p.st !== 'dead'; }); if (!live.length) return; var v = live[Math.floor(Math.random() * live.length)]; v.st = 'dead'; draw(); say(v.n + ' crashed', 'bd'); timer = setTimeout(loop, 800); };
    return { play: function () {
      s.clear(); clearTimeout(timer); list = []; log.innerHTML = ''; rp.value = 3; draw(); loop();
      s.at(3000, function () { $(vb, '.kill').click(); }); s.at(5600, function () { rp.value = 5; rp.oninput(); });
    } };
  };

  /* risk = likelihood × impact */
  T.risk = function (vb, S) {
    var items = S.items || [];
    var h = '<table class="mx risk"><tr><th>Likelihood ↓ / Impact →</th>' + [1, 2, 3, 4, 5].map(function (i) { return '<th>' + i + '</th>'; }).join('') + '</tr>';
    for (var l = 5; l >= 1; l--) { h += '<tr><th>' + l + '</th>'; for (var i = 1; i <= 5; i++) { var sc = l * i, c = sc >= 15 ? 'bad' : sc >= 8 ? 'warn' : sc >= 4 ? 'accent2' : 'ok'; h += '<td data-l="' + l + '" data-i="' + i + '" style="background:color-mix(in srgb,' + col(c) + ' 20%,transparent)">' + sc + '</td>'; } h += '</tr>'; }
    vb.innerHTML = '<div class="wid">' + h + '</table><div class="vrow"><span>Likelihood</span><input class="lk" type="range" min="1" max="5" value="3" aria-label="Likelihood"><span>Impact</span><input class="im" type="range" min="1" max="5" value="3" aria-label="Impact"></div><p class="vnote"></p></div>';
    var lk = $(vb, '.lk'), im = $(vb, '.im'), nt = $(vb, '.vnote'), s = sched();
    function run(label) {
      var l = +lk.value, i = +im.value, sc = l * i; $$(vb, 'td').forEach(function (td) { td.classList.toggle('on', +td.dataset.l === l && +td.dataset.i === i); });
      var r = sc >= 15 ? ['Critical', 'bad', 'fix before release'] : sc >= 8 ? ['High', 'warn', 'fix this cycle'] : sc >= 4 ? ['Medium', 'accent2', 'plan a fix'] : ['Low', 'ok', 'accept or monitor'];
      nt.innerHTML = (label ? esc(label) + '<br>' : '') + 'Score <b>' + sc + '</b> = ' + l + ' × ' + i + ' → <b style="color:' + col(r[1]) + '">' + r[0] + '</b>: ' + r[2] + '.';
    }
    lk.oninput = im.oninput = function () { run(); };
    return { play: function () { s.clear(); items.forEach(function (it, k) { s.at(k * 2000, function () { lk.value = it.l; im.value = it.i; run(it.t); }); }); if (!items.length) run(); } };
  };

  /* k-means clustering iterations */
  T.kmeans = function (vb, S) {
    var r = (function (seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; })(11), pts = [], C0 = [[80, 60], [250, 70], [170, 160]];
    C0.forEach(function (c) { for (var i = 0; i < 14; i++) pts.push([c[0] + (r() + r() + r() - 1.5) * 56, c[1] + (r() + r() + r() - 1.5) * 40]); });
    var colors = ['var(--accent)', 'var(--ok)', 'var(--warn)'], b = '';
    pts.forEach(function (p, i) { b += '<circle class="kp" data-i="' + i + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="var(--muted)" style="transition:fill .4s"/>'; });
    [0, 1, 2].forEach(function (k) { b += '<g class="kc" style="transition:transform .7s ease"><path d="M-8 -8L8 8M8 -8L-8 8" stroke="' + colors[k] + '" stroke-width="3.5"/></g>'; });
    vb.innerHTML = svg(360, 220, b, 'k-means moves centroids and reassigns points').html;
    var nt = note(vb), kp = $$(vb, '.kp'), kc = $$(vb, '.kc'), s = sched();
    return { play: function () {
      s.clear(); var cen = [[40, 200], [60, 190], [80, 205]], asg = [];
      kp.forEach(function (p) { p.style.fill = 'var(--muted)'; }); kc.forEach(function (g, k) { g.style.transform = 'translate(' + cen[k][0] + 'px,' + cen[k][1] + 'px)'; });
      setNote(nt, 'Start: pick k = 3 random centroids (✕).');
      for (var it = 0; it < 4; it++) {
        s.at(1300 + it * 2400, function () {
          asg = pts.map(function (p) { var best = 0, bd = 1e9; cen.forEach(function (c, k) { var d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < bd) { bd = d; best = k; } }); return best; });
          kp.forEach(function (p, i) { p.style.fill = colors[asg[i]]; }); setNote(nt, 'Assign: each point joins its nearest centroid.');
        });
        s.at(2500 + it * 2400, function () {
          cen = cen.map(function (c, k) { var m = pts.filter(function (_, i) { return asg[i] === k; }); if (!m.length) return c; return [m.reduce(function (a, p) { return a + p[0]; }, 0) / m.length, m.reduce(function (a, p) { return a + p[1]; }, 0) / m.length]; });
          kc.forEach(function (g, k) { g.style.transform = 'translate(' + cen[k][0] + 'px,' + cen[k][1] + 'px)'; }); setNote(nt, 'Update: move each centroid to the mean of its points. Repeat until nothing moves.');
        });
      }
      s.at(1300 + 4 * 2400, function () { setNote(nt, 'Converged: three clusters found without any labels.', 'ok'); });
    } };
  };

  /* retries: fixed vs exponential backoff with jitter */
  T.backoff = function (vb, S) {
    var b = '<text class="s-tx" x="4" y="14" style="font-size:11px" font-weight="700">Immediate retries</text><text class="s-tx" x="4" y="104" style="font-size:11px" font-weight="700">Exponential backoff + jitter</text>';
    b += '<line class="s-ln" x1="4" y1="80" x2="356" y2="80"/><line class="s-ln" x1="4" y1="170" x2="356" y2="170"/>';
    var r = (function (seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; })(5), A = '', B = '';
    for (var c = 0; c < 8; c++) for (var k = 0; k < 6; k++) A += '<rect class="rq" x="' + (10 + k * 14 + c * 1.2) + '" y="' + (74 - c * 6) + '" width="5" height="5" rx="1" fill="var(--bad)" style="opacity:0" data-t="' + k + '"/>';
    for (c = 0; c < 8; c++) { var t = 0; for (k = 0; k < 5; k++) { t += Math.pow(2, k) * 6 * (0.5 + r()); if (10 + t > 352) break; B += '<rect class="rq" x="' + (10 + t).toFixed(1) + '" y="' + (164 - c * 6) + '" width="5" height="5" rx="1" fill="var(--ok)" style="opacity:0" data-t="' + k + '"/>'; } }
    b += A + B + '<text class="s-mu" x="356" y="94" text-anchor="end" style="font-size:9.5px">time →  (each row = one client)</text>';
    vb.innerHTML = svg(360, 180, b, 'Retry storms vs backoff with jitter').html;
    var nt = note(vb), q = $$(vb, '.rq'), s = sched();
    return { play: function () {
      s.clear(); q.forEach(function (x) { x.style.opacity = 0; }); setNote(nt, 'The service blips. 8 clients retry…');
      for (var k = 0; k < 6; k++) (function (k) { s.at(500 + k * 600, function () { q.forEach(function (x) { if (+x.dataset.t === k) x.style.opacity = 1; }); }); })(k);
      s.at(4300, function () { setNote(nt, 'Top: synchronised retries hammer the recovering service. Bottom: waits double and spread out, so it can recover.'); });
    } };
  };


  /* gradient descent on a 1-D loss curve, three learning rates */
  T.gd = function (vb, S) {
    var L = [['Too small (0.05)', .05], ['Good (0.3)', .3], ['Too large (1.02)', 1.02]], cur = 1;
    function X(x) { return 180 + x * 52; } function Y(x) { return 170 - Math.min(160, x * x * 9.5); }
    var d = ''; for (var x = -3.3; x <= 3.3; x += .1) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(x).toFixed(1);
    var b = '<path d="' + d + '" fill="none" stroke="var(--accent)" stroke-width="2.5"/><text class="s-mu" x="180" y="186" text-anchor="middle" style="font-size:10px">weight →   (lowest point = least loss)</text><g class="trail"></g><circle class="ball" r="8" fill="var(--warn)"/>';
    vb.innerHTML = '<div class="tabs">' + L.map(function (l, i) { return '<button class="vbtn" data-i="' + i + '">' + l[0] + '</button>'; }).join('') + '</div>' + svg(360, 192, b, 'Gradient descent steps on a loss curve').html;
    var nt = note(vb), ball = $(vb, '.ball'), trail = $(vb, '.trail'), s = sched();
    function run(i) {
      cur = i; s.clear(); trail.innerHTML = ''; $$(vb, '[data-i]').forEach(function (bt) { bt.setAttribute('aria-pressed', +bt.dataset.i === i); });
      var x = -3, lr = L[i][1];
      ball.setAttribute('cx', X(x)); ball.setAttribute('cy', Y(x)); setNote(nt, 'Start with a random weight. Step size = learning rate × slope.');
      for (var k = 1; k <= 12; k++) (function (k) { s.at(k * 420, function () {
        var nx = x - lr * 2 * x;
        trail.innerHTML += '<line x1="' + X(x).toFixed(1) + '" y1="' + Y(x).toFixed(1) + '" x2="' + X(Math.max(-3.4, Math.min(3.4, nx))).toFixed(1) + '" y2="' + Y(Math.max(-3.4, Math.min(3.4, nx))).toFixed(1) + '" stroke="var(--warn)" stroke-dasharray="3 3" opacity=".7"/>';
        x = nx; var cx = Math.max(-3.4, Math.min(3.4, x)); ball.setAttribute('cx', X(cx)); ball.setAttribute('cy', Y(cx));
        if (k === 12) setNote(nt, i === 0 ? 'Still creeping down: training takes forever.' : i === 1 ? 'Settled at the minimum in a few steps.' : 'Overshoots further each time: training diverges.', i === 1 ? 'ok' : 'bad');
        else setNote(nt, 'Step ' + k + ': loss ' + (x * x).toFixed(2));
      }); })(k);
    }
    $$(vb, '[data-i]').forEach(function (bt) { bt.onclick = function () { run(+bt.dataset.i); }; });
    ball.style.transition = 'cx .35s ease, cy .35s ease';
    return { play: function () { run(cur); } };
  };

  /* ---------- runner ---------- */
  var figs = [].slice.call(document.querySelectorAll('figure.viz[data-viz][data-spec]'));
  /* ---------- cloudpick: choose a use case, see the AWS / Azure / Google Cloud services for it ---------- */
  T.cloudpick = function (vb, S) {
    var V = [['aws', 'AWS'], ['azr', 'Azure'], ['gcp', 'Google Cloud']], D = { aws: 'aws', azr: 'azure', gcp: 'gcp' };
    vb.innerHTML = '<div class="wid cp"><div class="cpu" role="group" aria-label="Use case">' + S.uses.map(function (u, i) { return '<button class="vbtn" data-u="' + i + '">' + esc(u.t) + '</button>'; }).join('') +
      '</div><div class="cpg">' + V.map(function (v) { return '<div class="cpc ' + v[0] + '"><small>' + v[1] + '</small><div class="cps" data-v="' + v[0] + '"></div></div>'; }).join('') + '</div><p class="vnote cpn" aria-live="polite"></p></div>';
    var s = sched(), cur = 0;
    function show(i) {
      cur = i; var u = S.uses[i];
      $$(vb, '[data-u]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.u === i); });
      V.forEach(function (v) {
        $(vb, '[data-v="' + v[0] + '"]').innerHTML = (u[v[0] === 'azr' ? 'az' : v[0]] || []).map(function (x) {
          return '<span class="svc"><img src="' + ICONS + D[v[0]] + '/' + esc(x[0]) + '.svg" alt="" width="28" height="28">' + esc(x[1]) + '</span>';
        }).join('');
      });
      $(vb, '.cpn').innerHTML = u.n || '&nbsp;';
    }
    $$(vb, '[data-u]').forEach(function (b) { b.onclick = function () { s.clear(); show(+b.dataset.u); }; });
    return { play: function () { s.clear(); show(0); if (!REDUCED) [1, 2].forEach(function (k) { if (S.uses[k]) s.at(k * 3200, function () { show(k); }); }); } };
  };

  function init(f) {
    if (f._v) return f._v;
    var fn = T[f.dataset.viz]; if (!fn) return null;
    try { f._v = fn(f.querySelector('.vb'), JSON.parse(f.dataset.spec || '{}')); } catch (e) { if (window.console) console.error('viz ' + f.dataset.viz, e); return null; }
    var r = f.querySelector('.replay'); if (r) r.addEventListener('click', function () { f._v.play(); if (window.gtag) gtag('event', 'viz_replay', { viz: f.dataset.viz, page_path: location.pathname }); });
    return f._v;
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var v = init(e.target); if (v) v.play(); io.unobserve(e.target); } }); }, { threshold: .3 });
    figs.forEach(function (f) { io.observe(f); });
  } else figs.forEach(function (f) { var v = init(f); if (v) v.play(); });
  window.CViz = { types: T, init: init };
})();
