/* AI Security Lab engine: policy decisions, risk, posture, session outcomes and mission progress.
   Pure functions over D (content) and st (learner state). Works in the browser (window.AISecEngine) and in Node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AISecEngine = factory();
})(this, function () {
  'use strict';
  var PENALTY = { critical: 10, normal: 3 };

  function baseOf(it) { return it.factors.reduce(function (a, f) { return a + f.w; }, 0); }
  function score100(n) { return Math.min(100, n); }

  function cond(c, it) {
    switch (c) {
      case 'unsanctioned': return it.status !== 'sanctioned';
      case 'sanctioned': return it.status === 'sanctioned';
      case 'unverified': return it.pub !== 'verified';
      case 'risky_tools': return it.factors.some(function (f) { return f.fix === 'approval'; }) || (it.tools || []).some(function (t) { return t.risky; });
      case 'high_risk': return baseOf(it) >= 50;
      default: return true;
    }
  }
  function matches(rule, it) {
    var t = rule.target || {};
    if (t.items && t.items.length) { if (t.items.indexOf(it.id) < 0) return false; }
    else if (t.cats && t.cats.length && t.cats.indexOf(it.cat) < 0) return false;
    if (t.src && t.src !== 'any' && it.src.indexOf(t.src) < 0) return false;
    return cond(t.cond || 'any', it);
  }

  // Decision and controls per item. Precedence: allowlist/blocklist > block rule > allow rule > sanctioned > unreviewed.
  function effective(D, st) {
    var out = {};
    D.items.forEach(function (it) {
      var e = { decision: 'review', via: 'Not reviewed', ctl: {}, rules: [] }, rb = null, ra = null;
      (st.rules || []).forEach(function (r) {
        if (r.on === false || !matches(r, it)) return;
        e.rules.push(r.id);
        if (r.action === 'block') rb = rb || r;
        else if (r.action === 'allow') ra = ra || r;
        else if (!e.ctl[r.action]) e.ctl[r.action] = r.name;
      });
      var reg = (st.registry || {})[it.id];
      if (reg === 'allow' || reg === 'block') { e.decision = reg; e.via = reg === 'block' ? 'Blocklist' : 'Allowlist'; }
      else if (rb) { e.decision = 'block'; e.via = 'Rule: ' + rb.name; }
      else if (ra) { e.decision = 'allow'; e.via = 'Rule: ' + ra.name; }
      else if (it.status === 'sanctioned') { e.decision = 'allow'; e.via = 'Sanctioned'; }
      e.overridden = !!(reg === 'allow' && rb);
      out[it.id] = e;
    });
    return out;
  }

  // Each factor: mitigated or not, and by what.
  function itemRisk(D, it, e) {
    var fs = it.factors.map(function (f) {
      var by = null;
      if (e.decision === 'block') by = 'Blocked';
      else if (f.fix === 'review') by = e.decision === 'allow' ? 'Reviewed and allowed' : null;
      else if (f.fix !== 'block' && e.ctl[f.fix]) by = e.ctl[f.fix];
      return { t: f.t, w: f.w, fix: f.fix, map: f.map || [], by: by };
    });
    var base = baseOf(it), res = fs.reduce(function (a, f) { return a + (f.by ? 0 : f.w); }, 0);
    return { base: base, res: res, score: score100(base), rscore: score100(res), factors: fs };
  }

  function disruption(D, E) {
    var list = [];
    D.items.forEach(function (it) {
      var e = E[it.id];
      if (e.decision !== 'block') return;
      if (it.biz === 'critical') list.push({ id: it.id, pts: PENALTY.critical, why: 'business-critical tool blocked' });
      else if (it.biz === 'normal' && !it.factors.some(function (f) { return f.fix === 'block'; })) list.push({ id: it.id, pts: PENALTY.normal, why: 'useful tool blocked when controls could fix its risk' });
    });
    return list;
  }

  function posture(D, st, E) {
    E = E || effective(D, st);
    var init = 0, res = 0, risks = {}, byCat = {}, byFw = {};
    D.items.forEach(function (it) {
      var r = itemRisk(D, it, E[it.id]); risks[it.id] = r;
      init += r.base; res += r.res;
      var c = byCat[it.cat] = byCat[it.cat] || { base: 0, res: 0, n: 0 }; c.base += r.base; c.res += r.res; c.n++;
      r.factors.forEach(function (f) { f.map.forEach(function (id) { var x = byFw[id] = byFw[id] || { base: 0, res: 0 }; x.base += f.w; if (!f.by) x.res += f.w; }); });
    });
    var dis = disruption(D, E), pen = dis.reduce(function (a, d) { return a + d.pts; }, 0);
    var raw = init ? Math.floor(100 * (1 - res / init)) : 100;
    return { score: Math.max(0, raw - pen), raw: raw, init: init, res: res, pen: pen, disruption: dis, risks: risks, byCat: byCat, byFw: byFw, E: E };
  }

  // What would happen to a risky session event under the current policies.
  function eventOutcome(D, E, s, ev) {
    if (!ev.fix) return null;
    var name = function (id) { var it = D.items.filter(function (x) { return x.id === id; })[0]; return it ? it.name : id; };
    if (E[s.app] && E[s.app].decision === 'block') return { st: 'stopped', txt: 'Prevented: ' + name(s.app) + ' is blocked' };
    var e = E[ev.it];
    if (e && e.decision === 'block') return { st: 'stopped', txt: 'Blocked: ' + name(ev.it) + ' is denied' };
    if (ev.fix !== 'block' && e && e.ctl[ev.fix]) return { st: 'stopped', txt: D.controls[ev.fix].out + ' (' + e.ctl[ev.fix] + ')' };
    return { st: 'open', txt: 'Not covered yet: needs ' + (ev.fix === 'block' ? 'blocking ' + name(ev.it) : D.controls[ev.fix].name + ' on ' + name(ev.it)) };
  }
  function sessionEval(D, E, s) {
    var risky = 0, stopped = 0;
    var evs = s.events.map(function (ev) { var o = eventOutcome(D, E, s, ev); if (o) { risky++; if (o.st === 'stopped') stopped++; } return o; });
    return { risky: risky, stopped: stopped, out: evs };
  }

  function triageStats(D, st) {
    var v = st.verdicts || {}, m = st.maps || {}, done = 0, right = 0, mapped = 0, mright = 0;
    D.alerts.forEach(function (a) {
      if (v[a.id]) { done++; if (v[a.id] === a.truth) right++; }
      if (m[a.id]) { mapped++; if (a.map.indexOf(m[a.id]) >= 0) mright++; }
    });
    return { done: done, right: right, mapped: mapped, mright: mright, total: D.alerts.length };
  }
  function quizStats(D, st) {
    var q = st.quiz || {}, done = 0, right = 0;
    D.quiz.forEach(function (x, i) { if (q[i] !== undefined) { done++; if (+q[i] === x.a) right++; } });
    return { done: done, right: right, total: D.quiz.length };
  }

  function mission(D, st, P, m) {
    var c = m.chk, have = 0, need = 1, note = '';
    if (c.type === 'viewed') { have = Object.keys((st.seen || {})[c.kind] || {}).length; need = c.n; }
    else if (c.type === 'reviewed') {
      var un = D.items.filter(function (it) { return it.status !== 'sanctioned'; });
      have = un.filter(function (it) { return P.E[it.id].decision !== 'review'; }).length; need = un.length;
    } else if (c.type === 'blocked') { have = c.items.filter(function (id) { return P.E[id] && P.E[id].decision === 'block'; }).length; need = c.items.length; }
    else if (c.type === 'fixed') {
      need = 0;
      D.items.forEach(function (it) { P.risks[it.id].factors.forEach(function (f) { if (c.fix.indexOf(f.fix) >= 0) { need++; if (f.by) have++; } }); });
    } else if (c.type === 'coverage') {
      var fw = D.frameworks.filter(function (f) { return f.id === c.fw; })[0], b = 0, r = 0;
      fw.items.forEach(function (i) { var x = P.byFw[i.id]; if (x) { b += x.base; r += x.res; } });
      need = b; have = b - r;
    } else if (c.type === 'triage') { have = triageStats(D, st).right; need = c.n; }
    else if (c.type === 'mapped') { have = triageStats(D, st).mright; need = c.n; }
    else if (c.type === 'quiz') { have = quizStats(D, st).right; need = c.n; }
    else if (c.type === 'posture') {
      have = P.raw; need = c.min;
      if (P.disruption.length) { note = 'Business disruption: unblock or allowlist critical and useful tools.'; have = Math.min(have, need - 1); }
    }
    have = Math.min(have, need);
    var frac = need ? have / need : 0;
    return { id: m.id, have: have, need: need, frac: frac, done: frac >= 1, pts: m.pts * frac, note: note };
  }
  function progress(D, st, P) {
    P = P || posture(D, st);
    var ms = D.missions.map(function (m) { return mission(D, st, P, m); });
    var total = D.missions.reduce(function (a, m) { return a + m.pts; }, 0), got = ms.reduce(function (a, m) { return a + m.pts; }, 0);
    var pct = Math.floor(100 * got / total + 1e-9);
    return { pct: pct, missions: ms, done: ms.filter(function (m) { return m.done; }).length };
  }

  return { effective: effective, itemRisk: itemRisk, posture: posture, matches: matches, cond: cond, baseOf: baseOf,
    eventOutcome: eventOutcome, sessionEval: sessionEval, triageStats: triageStats, quizStats: quizStats, progress: progress };
});
