/* System Design Lab engine: scoring, single points of failure and simple traffic models.
   Pure functions over (D = content data, scn = scenario, st = {nodes, edges}). Works in the browser and in Node.
   D.model picks the traffic model ("classic" web systems or "agentic" LLM systems); D.ha, D.standalone and
   D.penalties configure failure points, connection-free blocks and penalties per lab. */
(function (root) {
  'use strict';
  var DEF = { replicas: 1, autoscale: false, session: 'local', idem: false, zones: '1', shards: 1, key: 'hash',
    nodes: 1, policy: 'aside', dlq: false, count: 1, layer: 'L7',
    units: 1, fallback: false, stream: false, budget: false, scope: 'broad', tenant: false, inject: false, pii: false, output: false };
  var HA_DEFAULT = { compute: ['app', 'ws'], zonal: ['sql', 'nosql', 'cache', 'search', 'geo'], model: [], lb: true, core: ['sql', 'nosql'] };
  var DIRECT_DEFAULT = ['sql', 'nosql', 'cache', 'search', 'replica', 'queue', 'stream'];
  var COMPUTE = ['app', 'ws', 'worker', 'fn', 'media'];
  var STORES = ['sql', 'nosql'];
  var FRONT = ['lb', 'gateway', 'waf', 'ratelimit'];
  function standalone(D) { return D.standalone || ['obs', 'logs', 'trace']; }
  function haCfg(D) { var h = D.ha || {}, o = {}; Object.keys(HA_DEFAULT).forEach(function (k) { o[k] = h[k] !== undefined ? h[k] : HA_DEFAULT[k]; }); return o; }
  var TIER_ORDER = { b: 0, i: 1, a: 2 };

  function opt(n, k) { return n.o && n.o[k] !== undefined ? n.o[k] : DEF[k]; }
  function arr(x) { return Array.isArray(x) ? x : [x]; }

  function index(st) {
    var byId = {}, out = {}, inc = {};
    st.nodes.forEach(function (n) { byId[n.id] = n; out[n.id] = []; inc[n.id] = []; });
    st.edges.forEach(function (e) { if (byId[e[0]] && byId[e[1]]) { out[e[0]].push(e[1]); inc[e[1]].push(e[0]); } });
    var client = st.nodes.filter(function (n) { return n.t === 'client'; })[0];
    var reach = {};
    if (client) {
      var q = [client.id]; reach[client.id] = true;
      while (q.length) { var c = q.shift(); out[c].forEach(function (x) { if (!reach[x]) { reach[x] = true; q.push(x); } }); }
    }
    return { byId: byId, out: out, inc: inc, reach: reach, client: client };
  }

  function typeIs(n, types) { return arr(types).indexOf(n.t) >= 0; }
  function cmp(v, op, x) {
    switch (op) { case '==': return v === x; case '!=': return v !== x; case '>=': return v >= x; case '<=': return v <= x; }
    return false;
  }

  function check(c, st, ix, ctx) {
    if (c.all) return c.all.every(function (x) { return check(x, st, ix, ctx); });
    if (c.any) return c.any.some(function (x) { return check(x, st, ix, ctx); });
    if (c.not) return !check(c.not, st, ix, ctx);
    if (c.reach) return st.nodes.some(function (n) { return ix.reach[n.id] && n.t !== 'client' && typeIs(n, c.reach); });
    if (c.has) return st.nodes.some(function (n) { return typeIs(n, c.has); });
    if (c.edge) return st.edges.some(function (e) {
      var a = ix.byId[e[0]], b = ix.byId[e[1]]; return a && b && typeIs(a, c.edge[0]) && typeIs(b, c.edge[1]); });
    if (c.path) return st.edges.some(function (e) {
      var a = ix.byId[e[0]], b = ix.byId[e[1]];
      return a && b && typeIs(a, c.path[0]) && typeIs(b, c.path[1]) &&
        ix.out[b.id].some(function (z) { return typeIs(ix.byId[z], c.path[2]); });
    });
    if (c.node) return st.nodes.some(function (n) {
      if (!typeIs(n, c.node[0])) return false;
      var w = c.node[1] || {};
      return Object.keys(w).every(function (k) { return cmp(opt(n, k), w[k][0], w[k][1]); });
    });
    if (c.ha) return ctx.spof.length === 0 && ctx.hasStore;
    if (c.load) return ctx.hasStore && ctx.peakOk;
    return false;
  }

  // Components whose failure takes the app down.
  function spofs(st, ix, D) {
    var list = [], h = haCfg(D || {});
    st.nodes.forEach(function (n) {
      if (!ix.reach[n.id] || n.t === 'client') return;
      var why = null;
      if (h.compute.indexOf(n.t) >= 0) {
        if (opt(n, 'replicas') < 2) why = 'only 1 instance';
        else if (opt(n, 'zones') === '1') why = 'all instances in one zone';
        else if (h.lb && ix.inc[n.id].some(function (p) { return ix.byId[p].t === 'client'; })) why = 'no load balancer in front';
      } else if (h.zonal.indexOf(n.t) >= 0) {
        if (opt(n, 'zones') === '1') why = 'single zone';
      } else if (h.model.indexOf(n.t) >= 0) {
        if (opt(n, 'units') < 2 && !opt(n, 'fallback')) why = 'one deployment and no fallback provider';
      }
      if (why) list.push({ id: n.id, t: n.t, why: why });
    });
    return list;
  }

  function fedByBalancer(n, ix) {
    return ix.inc[n.id].some(function (p) { return ['lb', 'gateway'].indexOf(ix.byId[p].t) >= 0; });
  }

  // Agentic model: requests fan out into several LLM calls (scn.steps). Models are the usual bottleneck,
  // fixed by throughput units, a fallback provider, a semantic cache and routing easy calls to a small model.
  function loadsAgentic(D, scn, st, level, ix) {
    var B = D.blocks, R = scn.rps[level], u = {};
    var reached = function (n) { return ix.reach[n.id]; };
    var of = function (t) { return st.nodes.filter(function (n) { return n.t === t && reached(n); }); };
    var hasEdge = function (ta, tb) {
      return st.edges.some(function (e) { var a = ix.byId[e[0]], b = ix.byId[e[1]]; return a && b && typeIs(a, ta) && typeIs(b, tb) && reached(a); });
    };
    var Rp = R * (hasEdge(['api', 'agent', 'gateway'], 'semcache') ? 0.75 : 1), calls = Rp * scn.steps;
    var routed = hasEdge('router', 'slm') && hasEdge('router', 'llm');
    var big = routed ? calls * 0.3 : (of('llm').length ? calls : 0), small = routed ? calls * 0.7 : (of('llm').length ? 0 : calls);
    st.nodes.forEach(function (n) {
      if (!reached(n) || n.t === 'client') { u[n.id] = null; return; }
      var cap = (B[n.t] && B[n.t].cap) || 0, load = 0, k = function (t) { return Math.max(1, of(t).length); };
      if (!cap) { u[n.id] = null; return; }
      switch (n.t) {
        case 'api': load = R; cap *= opt(n, 'replicas') * (opt(n, 'autoscale') ? 2 : 1); break;
        case 'agent': load = Rp / k('agent'); cap *= opt(n, 'replicas'); break;
        case 'sub': load = Rp * 0.5 / k('sub'); cap *= opt(n, 'replicas'); break;
        case 'llm': load = big / k('llm'); cap *= opt(n, 'units') * (opt(n, 'fallback') ? 1.5 : 1); break;
        case 'slm': load = small / k('slm'); cap *= opt(n, 'units'); break;
        case 'vdb': load = Rp / k('vdb'); cap *= opt(n, 'replicas'); break;
        case 'tools': load = calls * 0.4 / k('tools'); cap *= opt(n, 'replicas'); break;
        case 'sandbox': load = calls * 0.1; cap *= opt(n, 'replicas'); break;
        case 'guard': load = R * 2; break;
        case 'gateway': case 'router': load = calls; break;
        case 'embed': case 'rerank': load = Rp; break;
        case 'db': case 'memory': load = Rp * 2; break;
        case 'semcache': load = R; break;
        default: load = Rp;
      }
      u[n.id] = load / cap;
    });
    return u;
  }

  // Utilization per node (load / capacity) at a scale level. null = not modelled or not connected.
  function loads(D, scn, st, level, ix) {
    ix = ix || index(st);
    if (D.model === 'agentic') return loadsAgentic(D, scn, st, level, ix);
    var B = D.blocks, R = scn.rps[level], u = {};
    var reached = function (n) { return ix.reach[n.id]; };
    var of = function (t) { return st.nodes.filter(function (n) { return n.t === t && reached(n); }); };
    var hasEdge = function (ta, tb) {
      return st.edges.some(function (e) { var a = ix.byId[e[0]], b = ix.byId[e[1]]; return a && b && typeIs(a, ta) && typeIs(b, tb) && reached(a); });
    };
    var hasCDN = hasEdge('client', 'cdn'), cdnOrigin = hasCDN && hasEdge('cdn', 'object');
    var staticR = R * scn.st, wsN = of('ws'), wsR = wsN.length ? R * scn.rt : 0;
    var dyn = R - staticR, reads = dyn * scn.rr, writes = dyn * (1 - scn.rr);
    var staticToApp = hasCDN ? (cdnOrigin ? 0 : staticR * 0.05) : staticR;
    var appR = Math.max(0, dyn - wsR) + staticToApp;
    var frontR = R - (hasCDN ? staticR : 0);
    var cached = hasEdge(['app', 'ws'], 'cache');
    var buffered = st.edges.some(function (e) {
      var a = ix.byId[e[0]], b = ix.byId[e[1]];
      return a && b && typeIs(a, ['app', 'ws']) && b.t === 'queue' && ix.out[b.id].some(function (w) { return typeIs(ix.byId[w], ['worker', 'fn']); });
    });
    st.nodes.forEach(function (n) {
      if (!reached(n) || n.t === 'client') { u[n.id] = null; return; }
      var cap = (B[n.t] && B[n.t].cap) || 0, load = 0;
      if (!cap) { u[n.id] = null; return; }
      if (n.t === 'cdn') load = staticR;
      else if (FRONT.indexOf(n.t) >= 0) load = frontR;
      else if (n.t === 'app' || n.t === 'fn') {
        var apps = of('app').concat(of('fn').filter(function (f) { return ix.inc[f.id].some(function (p) { return ['client', 'lb', 'gateway'].indexOf(ix.byId[p].t) >= 0; }); }));
        load = apps.indexOf(n) >= 0 ? appR / apps.length : writes * 0.1;
        if (n.t === 'app') cap *= fedByBalancer(n, ix) ? opt(n, 'replicas') * (opt(n, 'autoscale') ? 2 : 1) : 1;
      } else if (n.t === 'ws') { load = wsR / wsN.length; cap *= fedByBalancer(n, ix) ? opt(n, 'replicas') : 1; }
      else if (n.t === 'worker') { load = writes * 0.1; cap *= opt(n, 'replicas'); }
      else if (n.t === 'cache') { load = cached ? reads / Math.max(1, of('cache').length) : 0; cap *= opt(n, 'nodes'); }
      else if (n.t === 'sql' || n.t === 'nosql') {
        var stores = st.nodes.filter(function (s) {
          return typeIs(s, STORES) && reached(s) && ix.inc[s.id].some(function (p) { return COMPUTE.indexOf(ix.byId[p].t) >= 0; });
        });
        if (stores.indexOf(n) < 0) { u[n.id] = 0; return; }
        var rep = ix.out[n.id].reduce(function (s, x) { return s + (ix.byId[x].t === 'replica' ? opt(ix.byId[x], 'count') : 0); }, 0);
        var r = reads * (cached ? 0.15 : 1) / stores.length, w = writes * (buffered ? 0.6 : 1) / stores.length;
        load = r / (1 + rep) + w; cap *= opt(n, 'shards');
      } else if (n.t === 'search') load = reads * 0.05;
      else if (n.t === 'queue' || n.t === 'pubsub') load = writes;
      else if (n.t === 'stream') load = dyn;
      else if (n.t === 'object') load = staticR * 0.05 + writes;
      else load = R;
      u[n.id] = load / cap;
    });
    return u;
  }

  function evaluate(D, scn, st) {
    var ix = index(st), sp = spofs(st, ix, D), h = haCfg(D), SA = standalone(D);
    var hasStore = st.nodes.some(function (n) { return typeIs(n, h.core) && ix.reach[n.id]; });
    var peak = loads(D, scn, st, D.levels.length - 1, ix);
    var peakOk = Object.keys(peak).every(function (k) { return peak[k] === null || peak[k] <= 1 + 1e-9; }) &&
      st.nodes.some(function (n) { return n.t === h.compute[0] && ix.reach[n.id]; });
    var ctx = { spof: sp, hasStore: hasStore, peakOk: peakOk };
    var caps = scn.caps.map(function (id) {
      var c = D.caps[id]; return { id: id, c: c, ok: check(c.check, st, ix, ctx) };
    });
    var total = 0, got = 0, tiers = { b: [0, 0], i: [0, 0], a: [0, 0] };
    caps.forEach(function (x) { total += x.c.w; tiers[x.c.tier][1] += x.c.w; if (x.ok) { got += x.c.w; tiers[x.c.tier][0] += x.c.w; } });
    var pen = [], P = D.penalties;
    var direct = P.direct_db.targets || DIRECT_DEFAULT;
    if (st.edges.some(function (e) { var a = ix.byId[e[0]], b = ix.byId[e[1]]; return a && b && a.t === 'client' && direct.indexOf(b.t) >= 0; }))
      pen.push({ id: 'direct_db', pts: P.direct_db.pts, label: P.direct_db.label, why: P.direct_db.why });
    var extra = st.nodes.filter(function (n) { return (scn.avoid || []).indexOf(n.t) >= 0; });
    if (extra.length) {
      var names = extra.map(function (n) { return D.blocks[n.t].name; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      pen.push({ id: 'extra', pts: Math.min(P.extra.max, P.extra.pts * extra.length), label: P.extra.label + ': ' + names.join(', '), why: P.extra.why });
    }
    var penalty = pen.reduce(function (s, p) { return s + p.pts; }, 0);
    var score = got === total ? 100 : Math.floor(100 * got / total);
    score = Math.max(0, Math.min(100, score - penalty));
    var warn = [];
    var OFF = D.offline || ['cron'];
    st.nodes.forEach(function (n) {
      if (n.t === 'client' || SA.indexOf(n.t) >= 0) return;
      var off = OFF.indexOf(n.t) >= 0;
      if (!ix.out[n.id].length && !ix.inc[n.id].length) { if (!off) warn.push(D.blocks[n.t].name + ' is not connected to anything yet.'); }
      else if (!ix.reach[n.id] && !off && !ix.inc[n.id].some(function (p) { return OFF.indexOf(ix.byId[p].t) >= 0; }))
        warn.push(D.blocks[n.t].name + ' is not reachable from the Client, so it receives no traffic.');
      if (n.t === 'app' && opt(n, 'replicas') > 1 && !fedByBalancer(n, ix)) warn.push('App server has ' + opt(n, 'replicas') + ' replicas but no load balancer or gateway in front, so only one gets traffic.');
      if (n.t === 'app' && opt(n, 'replicas') > 1 && opt(n, 'session') === 'local') warn.push('In-memory sessions with several app servers log users out when they hit another server.');
      if (n.t === 'cache' && opt(n, 'policy') === 'back') warn.push('Write-back caching is fast but loses recent writes if the cache fails.');
    });
    var next = caps.filter(function (x) { return !x.ok; }).sort(function (a, b) {
      return (TIER_ORDER[a.c.tier] - TIER_ORDER[b.c.tier]) || ((a.id === 'load' || a.id === 'ha') - (b.id === 'load' || b.id === 'ha')) || (b.c.w - a.c.w);
    })[0] || null;
    return { score: score, got: got, total: total, tiers: tiers, caps: caps, pen: pen, penalty: penalty,
      warn: warn, spof: sp, peak: peak, next: next, reach: ix.reach };
  }

  var api = { DEF: DEF, opt: opt, index: index, loads: loads, evaluate: evaluate, spofs: spofs, standalone: standalone };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SDEngine = api;
})(this);
