/* AI Security Lab UI. Content comes from window.AISEC (Jekyll data), scoring from window.AISecEngine. */
(function () {
  'use strict';
  const D = window.AISEC, X = window.AISecEngine, KEY = 'aiseclab-v1';
  const $ = id => document.getElementById(id);
  const ITEM = Object.fromEntries(D.items.map(i => [i.id, i]));
  const SES = Object.fromEntries(D.sessions.map(s => [s.id, s]));
  const ALR = Object.fromEntries(D.alerts.map(a => [a.id, a]));
  const FWI = {}; D.frameworks.forEach(f => f.items.forEach(i => { FWI[i.id] = Object.assign({ fw: f.id }, i); }));
  const CTL = D.controls;
  const TABS = [
    { id: 'overview', icon: '📊', name: 'Overview' }, { id: 'inventory', icon: '🗂️', name: 'Inventory' }, { id: 'runtime', icon: '⚡', name: 'Runtime' },
    { id: 'alerts', icon: '🚨', name: 'Alerts' }, { id: 'policies', icon: '📜', name: 'Policies' }, { id: 'missions', icon: '🎯', name: 'Missions' }, { id: 'frameworks', icon: '📚', name: 'Frameworks' }];
  const SEV = { critical: 0, high: 1, medium: 2, low: 3 };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n);
  const pcol = p => p >= 75 ? 'var(--ok)' : p >= 40 ? 'var(--warn)' : 'var(--bad)';
  const rcls = n => n >= 50 ? 'r-hi' : n >= 25 ? 'r-md' : 'r-lo';

  // ---------- state ----------
  function blank() { return { registry: {}, rules: [], verdicts: {}, maps: {}, quiz: {}, seen: { items: {}, sessions: {} }, tab: 'overview', rid: 1 }; }
  function cleanRule(r) {
    if (!r || !CTL[r.action]) return null;
    const t = r.target || {};
    return {
      id: String(r.id || '').replace(/[^\w-]/g, '').slice(0, 24) || 'r' + Math.random().toString(36).slice(2, 8),
      tpl: D.templates.some(x => x.id === r.tpl) ? r.tpl : undefined,
      name: String(r.name || CTL[r.action].name).slice(0, 90), action: r.action, on: r.on !== false,
      target: { cats: (Array.isArray(t.cats) ? t.cats : []).filter(c => D.cats[c]), items: (Array.isArray(t.items) ? t.items : []).filter(i => ITEM[i]),
        cond: D.conds[t.cond] ? t.cond : 'any', src: D.sources[t.src] ? t.src : 'any' }
    };
  }
  function clean(s) {
    const o = blank();
    if (!s || typeof s !== 'object') return o;
    Object.keys(s.registry || {}).forEach(k => { if (ITEM[k] && (s.registry[k] === 'allow' || s.registry[k] === 'block')) o.registry[k] = s.registry[k]; });
    (Array.isArray(s.rules) ? s.rules : []).slice(0, 80).forEach(r => { const c = cleanRule(r); if (c && !o.rules.some(x => x.id === c.id)) o.rules.push(c); });
    Object.keys(s.verdicts || {}).forEach(k => { if (ALR[k] && (s.verdicts[k] === 'tp' || s.verdicts[k] === 'fp')) o.verdicts[k] = s.verdicts[k]; });
    Object.keys(s.maps || {}).forEach(k => { if (ALR[k] && FWI[s.maps[k]]) o.maps[k] = s.maps[k]; });
    Object.keys(s.quiz || {}).forEach(k => { const i = +k, v = +s.quiz[k]; if (D.quiz[i] && v >= 0 && v < D.quiz[i].o.length) o.quiz[i] = v; });
    ['items', 'sessions'].forEach(k => Object.keys(((s.seen || {})[k]) || {}).forEach(id => { if ((k === 'items' ? ITEM : SES)[id]) o.seen[k][id] = 1; }));
    if (TABS.some(t => t.id === s.tab)) o.tab = s.tab;
    o.rid = Math.max(1, Math.min(1e6, +s.rid || 1), o.rules.length + 1);
    return o;
  }
  let st;
  try { st = clean(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { st = blank(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* private mode */ } };

  const ui = { inv: { q: '', cat: '', src: '', dec: '', sort: 'risk' }, sel: new Set(), session: null, alert: null, afilter: 'all', fw: 'owasp_llm', mapSel: {}, hints: {},
    b: { name: '', action: 'block', cats: [], cond: 'any', src: 'any' }, drawer: null };
  let P, G;
  function compute() { P = X.posture(D, st); G = X.progress(D, st, P); }

  // ---------- small helpers ----------
  function ring(p, col) {
    const r = 19, c = 2 * Math.PI * r;
    return `<svg class="ring" viewBox="0 0 46 46" aria-hidden="true"><circle class="bg" cx="23" cy="23" r="${r}"/><circle class="fg" cx="23" cy="23" r="${r}" stroke="${col}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - Math.max(0, Math.min(100, p)) / 100)).toFixed(1)}"/></svg>`;
  }
  const fwChips = ids => (ids || []).filter(id => FWI[id]).map(id => `<span class="chip fw" data-act="fw" data-id="${esc(id)}" title="${esc(FWI[id].name)}">${esc(id)}</span>`).join(' ');
  const decPill = e => `<span class="pill p-${e.decision}" title="${esc(e.via)}">${e.decision === 'review' ? 'Unreviewed' : e.decision === 'allow' ? 'Allowed' : 'Blocked'}</span>`;
  const srcIcons = it => it.src.map(s => `<span title="${esc(D.sources[s].name)}">${D.sources[s].icon}</span>`).join('');
  const bar = (p, col) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, p))}%;background:${col}"></i></div>`;
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 3400); }

  // Apply a change, save, re-render and report posture and mission changes.
  function commit(msg) {
    const before = P.score, doneBefore = new Set(G.missions.filter(m => m.done).map(m => m.id));
    save(); render();
    const newly = G.missions.filter(m => m.done && !doneBefore.has(m.id)).map(m => D.missions.find(x => x.id === m.id).name);
    if (newly.length) toast('🎯 Mission complete: ' + newly.join(', ') + ` · progress ${G.pct}%`);
    else if (P.score !== before) toast((msg ? msg + ' · ' : '') + `posture ${before}% → ${P.score}%`);
    else if (msg) toast(msg);
  }

  // ---------- strip & tabs ----------
  function nextMission() { const i = G.missions.findIndex(m => !m.done); return i < 0 ? null : { m: D.missions[i], r: G.missions[i] }; }
  function renderStrip() {
    const nm = nextMission(), T = X.triageStats(D, st);
    $('strip').innerHTML = `
      <div class="meter" title="Learning progress from missions">${ring(G.pct, 'var(--accent)')}<div><b>${G.pct}%</b><small>Learning progress · ${G.done}/${D.missions.length} missions</small></div></div>
      <div class="meter" title="Share of total AI risk mitigated, minus business disruption">${ring(P.score, pcol(P.score))}<div><b>${P.score}%</b><small>Security posture · risk ${P.res}/${P.init}${P.pen ? ` · <span style="color:var(--bad)">−${P.pen} disruption</span>` : ''}</small></div></div>
      <div class="nextm">${nm ? `<span style="font-size:1.4rem" aria-hidden="true">🎯</span><div class="t"><b>Next: ${esc(nm.m.name)} <span class="muted small">(${nm.r.have}/${nm.r.need})</span></b><small>${esc(nm.m.d)}</small></div><button class="btn sm pri" data-act="go-mission" data-id="${nm.m.id}">Go</button>`
        : `<span style="font-size:1.4rem">🏆</span><div class="t"><b>All missions complete</b><small>${esc(D.org.name)} is in much better shape. Try for 100% posture.</small></div>`}</div>
      <div class="meter tri" title="Correct alert verdicts">${ring(T.total ? 100 * T.done / T.total : 0, 'var(--accent2)')}<div><b>${T.right}/${T.done}</b><small>Correct verdicts · ${T.done}/${T.total} triaged</small></div></div>`;
  }
  function renderTabs() {
    const un = D.items.filter(i => P.E[i.id].decision === 'review').length;
    const open = D.sessions.reduce((a, s) => { const r = X.sessionEval(D, P.E, s); return a + r.risky - r.stopped; }, 0);
    const T = X.triageStats(D, st);
    const bd = { inventory: [un, un > 0], runtime: [open, open > 0], alerts: [T.total - T.done, T.total - T.done > 0], policies: [st.rules.filter(r => r.on).length, false], missions: [G.done + '/' + D.missions.length, false] };
    $('tabs').innerHTML = TABS.map(t => `<button class="${st.tab === t.id ? 'on' : ''}" data-act="tab" data-id="${t.id}" ${st.tab === t.id ? 'aria-current="page"' : ''}><span aria-hidden="true">${t.icon}</span>${t.name}${bd[t.id] ? `<span class="bd${bd[t.id][1] ? ' hot' : ''}">${bd[t.id][0]}</span>` : ''}</button>`).join('') +
      `<button class="reset" data-act="reset">↺ Reset lab</button>`;
    const tb = $('tabs'), on = tb.querySelector('.on');
    if (on && tb.scrollWidth > tb.clientWidth) tb.scrollLeft = on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2;
  }

  // ---------- overview ----------
  function vOverview() {
    const un = D.items.filter(i => P.E[i.id].decision === 'review').length;
    const hi = D.items.filter(i => P.risks[i.id].rscore >= 40).length;
    const mcps = D.items.filter(i => i.cat === 'mcp'), tools = mcps.reduce((a, i) => a + (i.tools || []).length, 0);
    const T = X.triageStats(D, st), tel = D.telemetry;
    const kpi = (v, l, act) => `<div class="card kpi"${act ? ` data-act="${act}" style="cursor:pointer"` : ''}><b>${v}</b><small>${l}</small></div>`;
    const cats = Object.keys(D.cats).map(c => { const x = P.byCat[c] || { base: 0, res: 0, n: 0 }; return { c, ...x }; }).filter(x => x.n);
    const maxb = Math.max(...cats.map(x => x.base));
    const top = D.items.slice().sort((a, b) => P.risks[b.id].res - P.risks[a.id].res).filter(i => P.risks[i.id].res > 0).slice(0, 7);
    const tiles = fid => D.frameworks.find(f => f.id === fid).items.map(i => {
      const x = P.byFw[i.id]; const p = x && x.base ? Math.round(100 * (1 - x.res / x.base)) : null;
      const col = p === null ? 'var(--muted)' : pcol(p);
      return `<div class="fwt" data-act="fw" data-id="${i.id}" style="border-color:color-mix(in srgb, ${col} 45%, transparent);background:color-mix(in srgb, ${col} ${p === null ? 4 : 10}%, transparent)"><b>${i.id}</b><span>${esc(i.name)}</span><i style="color:${col}">${p === null ? 'no exposure' : p + '% mitigated'}</i></div>`;
    }).join('');
    const dis = P.disruption.length ? `<div class="warnbox" style="margin-top:10px">⚠️ Business disruption (−${P.pen}): ${P.disruption.map(d => `<a data-act="item" data-id="${d.id}" style="text-decoration:underline;cursor:pointer">${esc(ITEM[d.id].name)}</a> (${esc(d.why)})`).join('; ')}.</div>` : '';
    return `<div class="vh"><div><h2>Overview</h2><p>${esc(D.org.name)} (${esc(D.org.size)}). Start with the inventory, or follow the next mission above.</p></div></div>
      <div class="grid g6">${kpi(D.items.length, 'AI assets discovered', 'tab-inventory')}${kpi(un, 'Unreviewed (shadow AI)', 'tab-inventory')}${kpi(hi, 'Items with residual risk ≥ 40', 'tab-inventory')}
        ${kpi(mcps.length + ' / ' + tools, 'MCP servers / tools', 'tab-inventory')}${kpi(fmt(tel.sessions), 'AI sessions (24h)', 'tab-runtime')}${kpi(T.total - T.done, 'Alerts awaiting triage', 'tab-alerts')}</div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h3>Security posture <span>${P.score}%</span></h3>
          <p class="small muted">Total risk across all assets is <b>${P.init}</b> points; <b>${P.init - P.res}</b> are mitigated by your decisions and policies. Posture = mitigated share${P.pen ? ', minus disruption penalties' : ''}.</p>
          <div style="margin:10px 0 6px">${bar(100 * (1 - P.res / P.init), pcol(P.score))}</div>${dis}
          <h3 style="margin-top:14px">Residual risk by category</h3>
          ${cats.map(x => `<div class="rowbar"><span>${D.cats[x.c].icon} ${esc(D.cats[x.c].name)}</span><div class="bar" title="${x.res} of ${x.base} risk points remain"><i style="width:${100 * x.base / maxb}%;background:var(--card2);outline:1px solid var(--border)"></i><i style="width:${100 * x.res / maxb}%;background:${x.res ? 'var(--bad)' : 'var(--ok)'}"></i></div><span class="mono small">${x.res}/${x.base}</span></div>`).join('')}
        </div>
        <div class="card"><h3>Top residual risks <span class="muted" style="text-transform:none;letter-spacing:0">click to fix</span></h3>
          ${top.length ? `<table class="t"><tbody>${top.map(i => `<tr class="click" data-act="item" data-id="${i.id}"><td>${D.cats[i.cat].icon}</td><td class="nm"><b>${esc(i.name)}</b><small>${esc(P.risks[i.id].factors.filter(f => !f.by).sort((x, y) => y.w - x.w).map(f => f.t)[0] || '')}</small></td><td><span class="risk ${rcls(P.risks[i.id].rscore)}">${P.risks[i.id].rscore}</span></td></tr>`).join('')}</tbody></table>` : '<p class="muted">No residual risk. Outstanding.</p>'}
          <h3 style="margin-top:14px">Discovery sources</h3>
          ${Object.keys(D.sources).map(s => `<div class="rowbar"><span>${D.sources[s].icon} ${esc(D.sources[s].name)}</span><span class="small muted">${esc(D.sources[s].desc)}</span><span class="mono small">${D.items.filter(i => i.src.includes(s)).length} items</span></div>`).join('')}
        </div>
      </div>
      <div class="card" style="margin-top:12px"><h3>OWASP Top 10 for LLM Applications · coverage <span class="muted" style="text-transform:none;letter-spacing:0">share of mapped risk mitigated</span></h3><div class="fwgrid">${tiles('owasp_llm')}</div></div>
      <div class="card" style="margin-top:12px"><h3>OWASP Top 10 for Agentic Applications · coverage</h3><div class="fwgrid">${tiles('owasp_agentic')}</div></div>
      <div class="card" style="margin-top:12px"><h3>OWASP MCP Top 10 · coverage</h3><div class="fwgrid">${tiles('owasp_mcp')}</div></div>`;
  }

  // ---------- inventory ----------
  function invRows() {
    const f = ui.inv, q = f.q.trim().toLowerCase();
    let rows = D.items.filter(i => (!f.cat || i.cat === f.cat) && (!f.src || i.src.includes(f.src)) && (!f.dec || P.E[i.id].decision === f.dec) &&
      (!q || (i.name + ' ' + i.vendor + ' ' + i.owner + ' ' + D.cats[i.cat].name + ' ' + (i.tools || []).map(t => t.n).join(' ')).toLowerCase().includes(q)));
    const k = { risk: (a, b) => P.risks[b.id].res - P.risks[a.id].res || P.risks[b.id].base - P.risks[a.id].base, base: (a, b) => P.risks[b.id].base - P.risks[a.id].base, name: (a, b) => a.name.localeCompare(b.name), users: (a, b) => b.users - a.users }[f.sort];
    return rows.sort(k);
  }
  function invBar() {
    const n = ui.sel.size, rows = invRows();
    return `${n ? `<b class="small">${n} selected</b><button class="btn sm ok" data-act="bulk" data-v="allow">✅ Allow</button><button class="btn sm danger" data-act="bulk" data-v="block">⛔ Block</button><button class="btn sm" data-act="bulk" data-v="clear">Clear decision</button><button class="btn sm" data-act="bulk" data-v="none">Deselect</button>` : `<span class="small muted">${rows.length} of ${D.items.length} items · select rows for bulk allow/block · click a row for details</span>`}`;
  }
  function invTable() {
    const rows = invRows(), all = rows.length && rows.every(i => ui.sel.has(i.id));
    return `<div class="tools" id="invBar" style="margin-bottom:6px;min-height:34px">${invBar()}</div>
      <div class="tw"><table class="t"><thead><tr><th><input type="checkbox" data-act="selall" ${all ? 'checked' : ''} aria-label="Select all shown"></th><th>Item</th><th class="hide-sm">Seen via</th><th class="hide-sm">Publisher</th><th class="hide-sm">Users</th><th>Decision</th><th>Risk</th></tr></thead><tbody>
      ${rows.map(i => { const r = P.risks[i.id], e = P.E[i.id]; return `<tr class="click" data-act="item" data-id="${i.id}">
        <td><input type="checkbox" data-act="sel" data-id="${i.id}" ${ui.sel.has(i.id) ? 'checked' : ''} aria-label="Select ${esc(i.name)}"></td>
        <td class="nm"><b>${D.cats[i.cat].icon} ${esc(i.name)}</b><small>${esc(D.cats[i.cat].name)} · ${i.status === 'sanctioned' ? 'Sanctioned' : 'Unsanctioned'}${i.biz === 'critical' ? ' · <span style="color:var(--accent2)">business-critical</span>' : ''}</small></td>
        <td class="src hide-sm">${srcIcons(i)}</td><td class="hide-sm small">${i.pub === 'verified' ? '✔ verified' : i.pub === 'community' ? 'community' : '<span style="color:var(--bad)">unknown</span>'}</td>
        <td class="hide-sm mono small">${fmt(i.users)}</td><td>${decPill(e)}</td>
        <td><div class="rb"><span class="risk ${rcls(r.rscore)}" title="Residual risk now">${r.rscore}</span>${r.res < r.base ? `<span class="small muted" title="Original risk">/${r.score}</span>` : ''}</div></td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">No items match.</td></tr>'}
      </tbody></table></div>`;
  }
  function vInventory() {
    const f = ui.inv, opt = (v, l, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`;
    return `<div class="vh"><div><h2>AI inventory</h2><p>Everything AI that ${esc(D.org.name)}'s endpoints, SaaS tenants and AI Gateway can see. Review each item, decide allow or block, and fix risk factors with controls.</p></div></div>
      <div class="tools">
        <input type="search" placeholder="Search items, vendors, tools…" value="${esc(f.q)}" data-ch="inv-q" aria-label="Search inventory">
        <select data-ch="inv-cat" aria-label="Category">${opt('', 'All categories', f.cat)}${Object.keys(D.cats).map(c => opt(c, D.cats[c].icon + ' ' + D.cats[c].name, f.cat)).join('')}</select>
        <select data-ch="inv-src" aria-label="Source">${opt('', 'All sources', f.src)}${Object.keys(D.sources).map(s => opt(s, D.sources[s].icon + ' ' + D.sources[s].name, f.src)).join('')}</select>
        <select data-ch="inv-dec" aria-label="Decision">${opt('', 'Any decision', f.dec)}${opt('review', 'Unreviewed', f.dec)}${opt('allow', 'Allowed', f.dec)}${opt('block', 'Blocked', f.dec)}</select>
        <select data-ch="inv-sort" aria-label="Sort">${opt('risk', 'Sort: residual risk', f.sort)}${opt('base', 'Sort: original risk', f.sort)}${opt('users', 'Sort: users', f.sort)}${opt('name', 'Sort: name', f.sort)}</select>
      </div><div id="invTable">${invTable()}</div>`;
  }

  // ---------- item drawer ----------
  function drawerItem(id) {
    const it = ITEM[id], e = P.E[id], r = P.risks[id], reg = st.registry[id];
    const rel = D.alerts.filter(a => a.item === id), ses = D.sessions.filter(s => s.app === id || s.events.some(ev => ev.it === id));
    const rules = st.rules.filter(x => e.rules.includes(x.id));
    const fac = r.factors.map(f => {
      const c = CTL[f.fix];
      let act = '';
      if (!f.by) {
        if (f.fix === 'review') act = `<span class="small muted">Fix: make an allow or block decision above.</span>`;
        else if (f.fix === 'block') act = `<span class="small muted">Only blocking removes this risk.</span><button class="btn sm danger" data-act="dec" data-id="${id}" data-v="block">⛔ Block item</button>`;
        else act = `<span class="small muted">Fix: ${c.icon} ${esc(c.name)}</span><button class="btn sm" data-act="apply" data-id="${id}" data-v="${f.fix}">Apply to this item</button>`;
      }
      return `<div class="fac${f.by ? ' ok' : ''}"><div class="top"><b>${esc(f.t)}</b><span class="w">+${f.w}</span></div>
        <div class="row">${f.by ? `<span class="small" style="color:var(--ok)">✓ ${esc(f.by)}</span>` : act}</div><div class="row">${fwChips(f.map)}</div></div>`;
    }).join('');
    const tools = (it.tools || []).map(t => `<div class="tool${t.poison ? ' poison' : ''}"><code>${esc(t.n)}</code> ${t.risky ? '<span class="chip">write / execute</span>' : '<span class="chip">read</span>'}<div class="desc mono">${esc(t.d)}</div></div>`).join('');
    const pubTxt = { verified: '✔ Verified publisher', community: 'Community (not verified)', unknown: 'Unknown publisher' }[it.pub];
    return `<div class="dh"><h3>${D.cats[it.cat].icon} ${esc(it.name)}</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${decPill(e)}<span class="chip">${esc(D.cats[it.cat].name)}</span><span class="chip">${it.status === 'sanctioned' ? 'Sanctioned' : 'Unsanctioned'}</span>${it.biz === 'critical' ? '<span class="chip" style="color:var(--accent2)">Business-critical</span>' : ''}</div>
        <button class="btn sm x" data-act="close" aria-label="Close">✕</button></div>
      <div class="db">
        <p>${esc(it.note)}</p>
        <div><h4>Registry decision</h4><div class="verdict">
          <button class="btn ok" data-act="dec" data-id="${id}" data-v="allow" ${reg === 'allow' ? 'disabled' : ''}>✅ Allow</button>
          <button class="btn danger" data-act="dec" data-id="${id}" data-v="block" ${reg === 'block' ? 'disabled' : ''}>⛔ Block</button>
          ${reg ? `<button class="btn" data-act="dec" data-id="${id}" data-v="clear">Clear (${reg}list)</button>` : ''}</div>
          <p class="small muted" style="margin-top:6px">Current: <b>${esc(e.via)}</b>${e.overridden ? ' (overrides a block rule)' : ''}.${it.biz === 'critical' ? ' Blocking this business-critical tool costs 10 posture points.' : ''}</p></div>
        <div><h4>Risk · ${r.rscore} now (was ${r.score})</h4>${bar(r.base ? 100 * r.res / r.base : 0, r.res ? 'var(--bad)' : 'var(--ok)')}</div>
        <div><h4>Risk factors</h4><div style="display:grid;gap:8px">${fac || '<p class="small" style="color:var(--ok)">✓ No known risk factors. Managed, approved and configured well: nothing to fix.</p>'}</div></div>
        ${tools ? `<div><h4>MCP tools (as the model sees them)</h4><div style="display:grid;gap:6px">${tools}</div></div>` : ''}
        <div><h4>Details</h4><dl class="kv"><dt>Vendor</dt><dd>${esc(it.vendor)}</dd><dt>Publisher</dt><dd>${pubTxt}</dd><dt>Version</dt><dd class="mono">${esc(it.ver)}</dd>
          <dt>Users</dt><dd>${it.users.toLocaleString()}</dd><dt>Owner</dt><dd>${esc(it.owner)}</dd><dt>Seen via</dt><dd>${it.src.map(s => D.sources[s].icon + ' ' + esc(D.sources[s].name)).join(', ')}</dd></dl></div>
        ${rules.length ? `<div><h4>Policies matching this item</h4>${rules.map(x => `<div class="small">• ${CTL[x.action].icon} ${esc(x.name)}</div>`).join('')}</div>` : ''}
        ${rel.length || ses.length ? `<div><h4>Related activity</h4>${rel.map(a => `<div class="small" style="margin-bottom:4px"><a data-act="open-alert" data-id="${a.id}" style="cursor:pointer;text-decoration:underline">🚨 ${a.id}: ${esc(a.title)}</a></div>`).join('')}${ses.map(s => `<div class="small" style="margin-bottom:4px"><a data-act="open-session" data-id="${s.id}" style="cursor:pointer;text-decoration:underline">⚡ ${s.id}: ${esc(s.title)}</a></div>`).join('')}</div>` : ''}
      </div>`;
  }
  function renderDrawer() {
    const d = $('drawer');
    if (!ui.drawer) { d.classList.remove('open'); $('scrim').classList.remove('on'); return; }
    d.innerHTML = drawerItem(ui.drawer);
    d.classList.add('open'); $('scrim').classList.add('on');
  }
  function openItem(id) {
    if (!ITEM[id]) return;
    const fresh = !st.seen.items[id]; st.seen.items[id] = 1; ui.drawer = id;
    if (fresh) commit(); else renderDrawer();
    $('drawer').scrollTop = 0;
  }

  // ---------- runtime ----------
  function chart() {
    const h = D.telemetry.hourly, srcs = Object.keys(h), W = 720, H = 150, bw = W / 24;
    const tot = i => srcs.reduce((a, s) => a + h[s][i], 0), mx = Math.max(...h[srcs[0]].map((_, i) => tot(i)));
    const col = { endpoint: 'var(--accent)', saas: 'var(--accent3)', gateway: 'var(--accent2)' };
    let out = '';
    for (let i = 0; i < 24; i++) { let y = H - 18; srcs.forEach(s => { const v = h[s][i] / mx * (H - 26); y -= v; out += `<rect x="${(i * bw + 2).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${v.toFixed(1)}" fill="${col[s]}" rx="2"><title>${i}:00 ${D.sources[s].name}: ${h[s][i]} sessions</title></rect>`; }); if (i % 3 === 0) out += `<text x="${(i * bw + bw / 2).toFixed(1)}" y="${H - 4}" font-size="10" fill="var(--muted)" text-anchor="middle">${i}:00</text>`; }
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="AI sessions per hour by source">${out}</svg>
      <div class="small muted" style="display:flex;gap:14px;flex-wrap:wrap">${srcs.map(s => `<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${col[s]}"></i> ${esc(D.sources[s].name)} · ${D.telemetry.by_source[s].toLocaleString()}</span>`).join('')}</div>`;
  }
  function graph(s) {
    const g = s.graph, nodes = g.nodes.map(n => ({ id: n[0], label: n[1], kind: n[2] })), by = Object.fromEntries(nodes.map(n => [n.id, n]));
    const depth = Object.fromEntries(nodes.map(n => [n.id, 0]));
    for (let k = 0; k < nodes.length; k++) g.edges.forEach(e => { if (depth[e[1]] < depth[e[0]] + 1 && depth[e[0]] + 1 < nodes.length) depth[e[1]] = depth[e[0]] + 1; });
    const cols = {}; nodes.forEach(n => { (cols[depth[n.id]] = cols[depth[n.id]] || []).push(n); });
    const NW = 168, NH = 42, CX = 230, RY = 66, ncol = Object.keys(cols).length, nrow = Math.max(...Object.values(cols).map(c => c.length));
    const W = 40 + (ncol - 1) * CX + NW, H = 30 + nrow * RY;
    Object.keys(cols).forEach(k => cols[k].forEach((n, i) => { n.x = 20 + k * CX; n.y = 15 + (H - 30 - cols[k].length * RY) / 2 + i * RY; }));
    const kc = { user: 'var(--accent2)', app: 'var(--accent)', model: 'var(--accent3)', mcp: 'var(--warn)', data: 'var(--muted)', ext: 'var(--bad)' };
    const ki = { user: '👤', app: '🧠', model: '✨', mcp: '🛠️', data: '📄', ext: '🌐' };
    let es = '', ls = ''; const pair = {};
    g.edges.forEach((e, i) => {
      const key = e[0] + '>' + e[1], k = pair[key] = (pair[key] || 0) + 1, tot = g.edges.filter(x => x[0] === e[0] && x[1] === e[1]).length, off = (k - (tot + 1) / 2) * 16;
      const a = by[e[0]], b = by[e[1]]; let x1 = a.x + NW, y1 = a.y + NH / 2 + off * .6, x2 = b.x, y2 = b.y + NH / 2 + off * .6, d;
      let c1, c2;
      if (b.x <= a.x) { x1 = a.x + NW / 2; y1 = a.y + NH; x2 = b.x + NW / 2; y2 = b.y + (b.y > a.y ? 0 : NH); c1 = [x1, y1 + 30]; c2 = [x2, y2 + (b.y > a.y ? -30 : 30)]; }
      else { const dx = (x2 - x1) / 2; c1 = [x1 + dx, y1]; c2 = [x2 - dx, y2]; }
      d = `M${x1} ${y1} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${x2} ${y2}`;
      const t = 0.64, u = 1 - t, bz = (p0, p1, p2, p3) => u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
      const lx = bz(x1, c1[0], c2[0], x2), ly = bz(y1, c1[1], c2[1], y2);
      es += `<path class="e${e[3] ? ' f' : ''}" d="${d}" marker-end="url(#ar${e[3] ? 'f' : ''})"/>`;
      ls += `<text class="el${e[3] ? ' f' : ''}" x="${lx.toFixed(0)}" y="${(ly - 5).toFixed(0)}" text-anchor="middle" paint-order="stroke" stroke="var(--bg2)" stroke-width="4">${esc(e[2])}</text>`;
    });
    const ns = nodes.map(n => `<g class="n"><rect x="${n.x}" y="${n.y}" width="${NW}" height="${NH}" fill="color-mix(in srgb, ${kc[n.kind]} 14%, var(--bg2))" stroke="${kc[n.kind]}"/><text x="${n.x + 12}" y="${n.y + 26}" font-size="13">${ki[n.kind]} ${esc(n.label.length > 21 ? n.label.slice(0, 20) + '…' : n.label)}</text><title>${esc(n.label)} (${n.kind})</title></g>`).join('');
    return `<svg class="sg" viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.15}px;margin:0 auto" role="img" aria-label="Session graph"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker><marker id="arf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--bad)"/></marker></defs>${es}${ns}${ls}</svg>`;
  }
  function vSession(s) {
    const r = X.sessionEval(D, P.E, s), app = ITEM[s.app], mdl = s.model ? ITEM[s.model] : null;
    const evs = s.events.map((ev, i) => { const o = r.out[i]; return `<div class="ev ${o ? (o.st === 'stopped' ? 'good' : 'bad') : ''}"><span class="tm">${esc(ev.t)}</span><span class="k">${esc(ev.k)}</span>
      <div class="x"><span class="muted small">${esc(ev.a)}:</span> <code>${esc(ev.x)}</code> ${ev.tag ? `<span class="chip">${esc(ev.tag)}</span>` : ''} ${ev.al ? `<span class="chip" data-act="open-alert" data-id="${ev.al}" style="cursor:pointer;color:var(--bad)">🚨 ${ev.al}</span>` : ''}
      ${o ? `<div class="out ${o.st}">${o.st === 'stopped' ? '✓ ' : '✗ '}${esc(o.txt)}</div>` : ''}</div></div>`; }).join('');
    return `<div class="vh"><div><button class="btn sm" data-act="back-sessions">← All sessions</button><h2 style="margin-top:8px">${esc(s.title)}</h2>
        <p>${r.risky ? `Your current policies stop <b style="color:${r.stopped === r.risky ? 'var(--ok)' : 'var(--bad)'}">${r.stopped} of ${r.risky}</b> risky steps in this session.` : 'No risky steps in this session.'}</p></div></div>
      <div class="card"><h3>Session graph <span class="muted" style="text-transform:none;letter-spacing:0">red = risky flow</span></h3>${graph(s)}</div>
      <div class="grid g2" style="margin-top:12px"><div class="card"><h3>Telemetry</h3><dl class="kv"><dt>User</dt><dd>${esc(s.user)}</dd><dt>Device</dt><dd class="mono">${esc(s.device)}</dd><dt>Seen via</dt><dd>${D.sources[s.src].icon} ${esc(D.sources[s.src].name)}</dd>
          <dt>App / agent</dt><dd><a data-act="item" data-id="${s.app}" style="cursor:pointer;text-decoration:underline">${esc(app.name)}</a> ${decPill(P.E[s.app])}</dd>${mdl ? `<dt>Model</dt><dd><a data-act="item" data-id="${mdl.id}" style="cursor:pointer;text-decoration:underline">${esc(mdl.name)}</a></dd>` : ''}
          <dt>Started</dt><dd>${esc(s.start)} · ${esc(s.dur)}</dd><dt>Tokens</dt><dd class="mono">${fmt(s.tin)} in · ${fmt(s.tout)} out</dd><dt>Cost</dt><dd>${esc(s.cost)}</dd>
          <dt>Data classes</dt><dd>${s.data.length ? s.data.map(x => `<span class="chip">${esc(x)}</span>`).join(' ') : '<span class="muted">none detected</span>'}</dd>
          <dt>Tool calls</dt><dd>${s.events.filter(e => e.k === 'tool').length}</dd></dl></div>
        <div class="card"><h3>Timeline</h3><div class="tl">${evs}</div></div></div>`;
  }
  function vRuntime() {
    if (ui.session && SES[ui.session]) return vSession(SES[ui.session]);
    const t = D.telemetry, k = (v, l) => `<div class="card kpi"><b>${v}</b><small>${l}</small></div>`;
    let risky = 0, stopped = 0; const ev = D.sessions.map(s => { const r = X.sessionEval(D, P.E, s); risky += r.risky; stopped += r.stopped; return r; });
    return `<div class="vh"><div><h2>Runtime</h2><p>Prompts, responses, tool calls and data flows from AI sessions in the last 24 hours. Open a session to see its timeline, graph and what your policies would have done.</p></div></div>
      <div class="grid g6">${k(fmt(t.sessions), 'Sessions')}${k(fmt(t.prompts), 'Prompts')}${k(fmt(t.tool_calls), 'Tool calls')}${k(t.tokens, 'Tokens')}${k(t.cost, 'Model spend')}${k(t.dlp_hits, 'DLP matches')}</div>
      <div class="grid g2" style="margin-top:12px"><div class="card"><h3>Sessions per hour by source</h3>${chart()}</div>
        <div class="card"><h3>Policy effect on notable sessions</h3><p style="font-size:1.6rem;font-weight:800;color:${stopped === risky ? 'var(--ok)' : stopped ? 'var(--warn)' : 'var(--bad)'}">${stopped} / ${risky}</p><p class="small muted">risky steps your current policies would stop. Every policy you add is replayed against these sessions.</p>
          <div style="margin-top:8px">${bar(risky ? 100 * stopped / risky : 0, pcol(risky ? 100 * stopped / risky : 0))}</div>
          <p class="small muted" style="margin-top:10px">${t.agents_active} agents active · ${D.sessions.length} notable sessions shown of ${t.sessions.toLocaleString()}</p></div></div>
      <div class="card" style="margin-top:12px"><h3>Notable sessions</h3><div class="tw"><table class="t"><thead><tr><th>Time</th><th>Session</th><th class="hide-sm">Via</th><th class="hide-sm">App</th><th>Stopped</th><th class="hide-sm">Alerts</th></tr></thead><tbody>
        ${D.sessions.map((s, i) => { const r = ev[i], al = [...new Set(s.events.filter(e => e.al).map(e => e.al))]; return `<tr class="click" data-act="open-session" data-id="${s.id}"><td class="mono small">${esc(s.start)}</td>
          <td class="nm"><b>${st.seen.sessions[s.id] ? '' : '<span style="color:var(--accent2)">● </span>'}${esc(s.title)}</b><small>${esc(s.user)}</small></td><td class="hide-sm">${D.sources[s.src].icon}</td><td class="hide-sm small">${esc(ITEM[s.app].name)}</td>
          <td>${r.risky ? `<span class="risk ${r.stopped === r.risky ? 'r-lo' : r.stopped ? 'r-md' : 'r-hi'}">${r.stopped}/${r.risky}</span>` : '<span class="muted small">—</span>'}</td><td class="hide-sm small">${al.map(a => `<span class="pill s-${ALR[a].sev}">${a}</span>`).join(' ')}</td></tr>`; }).join('')}
      </tbody></table></div></div>`;
  }

  // ---------- alerts ----------
  function vAlerts() {
    const T = X.triageStats(D, st);
    let list = D.alerts.slice().sort((a, b) => SEV[a.sev] - SEV[b.sev]);
    if (ui.afilter === 'open') list = list.filter(a => !st.verdicts[a.id]); else if (ui.afilter === 'done') list = list.filter(a => st.verdicts[a.id]);
    if (!ui.alert || !ALR[ui.alert]) ui.alert = (D.alerts.find(a => !st.verdicts[a.id]) || D.alerts[0]).id;
    const a = ALR[ui.alert], v = st.verdicts[a.id], mp = st.maps[a.id], ses = a.session ? SES[a.session] : null;
    const owaspOpts = ['owasp_llm', 'owasp_agentic', 'owasp_mcp'].map(fid => { const f = D.frameworks.find(x => x.id === fid); return `<optgroup label="${esc(f.name)}">${f.items.map(i => `<option value="${i.id}"${(ui.mapSel[a.id] || '') === i.id ? ' selected' : ''}>${i.id} ${esc(i.name)}</option>`).join('')}</optgroup>`; }).join('');
    const okV = v && v === a.truth, okM = mp && a.map.includes(mp);
    return `<div class="vh"><div><h2>Alerts</h2><p>Decide whether each alert is a true or a false positive, then name the OWASP risk it detects. Answers lock when you commit, and an explanation appears.</p></div>
        <div class="small muted">Triaged <b>${T.done}/${T.total}</b> · correct <b>${T.right}</b>${T.done ? ` (${Math.round(100 * T.right / T.done)}%)` : ''} · mappings correct <b>${T.mright}</b></div></div>
      <div class="tools">${['all', 'open', 'done'].map(f => `<button class="btn sm${ui.afilter === f ? ' pri' : ''}" data-act="afilter" data-v="${f}">${{ all: 'All', open: 'Awaiting triage', done: 'Triaged' }[f]}</button>`).join('')}</div>
      <div class="split"><div class="alist">${list.map(x => { const vv = st.verdicts[x.id]; return `<button class="ai${x.id === a.id ? ' on' : ''}" data-act="alert" data-id="${x.id}"><b>${esc(x.title)}</b>
          <span class="meta"><span class="pill s-${x.sev}">${x.sev}</span>${x.id} · ${D.sources[x.src].icon} ${esc(D.sources[x.src].name)}${vv ? ` · ${vv === x.truth ? '<span style="color:var(--ok)">✓ ' : '<span style="color:var(--bad)">✗ '}${vv.toUpperCase()}</span>` : ''}</span></button>`; }).join('') || '<p class="muted small">Nothing here.</p>'}</div>
        <div class="card" style="display:grid;gap:14px">
          <div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill s-${a.sev}">${a.sev}</span><span class="mono small muted">${a.id}</span><span class="small muted">${D.sources[a.src].icon} ${esc(D.sources[a.src].name)}</span></div>
            <h3 style="font-size:1.1rem;text-transform:none;letter-spacing:0;color:var(--text);margin:6px 0 0">${esc(a.title)}</h3></div>
          <div><h4 class="small muted" style="margin-bottom:6px">EVIDENCE</h4><div class="evid">${esc(a.ev)}</div></div>
          <div class="small">Asset: <a data-act="item" data-id="${a.item}" style="cursor:pointer;text-decoration:underline">${esc(ITEM[a.item].name)}</a>${ses ? ` · Session: <a data-act="open-session" data-id="${ses.id}" style="cursor:pointer;text-decoration:underline">${esc(ses.title)}</a>` : ''}</div>
          <div><h4 class="small muted" style="margin-bottom:6px">1 · VERDICT</h4>${v ? `<div class="reveal ${okV ? 'right' : 'wrong'}"><b>${okV ? '✓ Correct' : '✗ Not quite'}: this is a ${a.truth === 'tp' ? 'true positive' : 'false positive'}.</b> ${esc(a.why)}</div>`
            : `<div class="verdict"><button class="btn" data-act="verdict" data-id="${a.id}" data-v="tp">🔴 True positive</button><button class="btn" data-act="verdict" data-id="${a.id}" data-v="fp">⚪ False positive</button></div>`}</div>
          <div><h4 class="small muted" style="margin-bottom:6px">2 · WHICH OWASP RISK DOES THIS DETECTION COVER?</h4>${mp ? `<div class="reveal ${okM ? 'right' : 'wrong'}"><b>${okM ? '✓ Correct' : '✗ Not the best fit'}.</b> Mapped to: ${fwChips(a.map)}${a.atlas.length ? ` · MITRE ATLAS: ${fwChips(a.atlas)}` : ''}</div>`
            : `<div class="tools" style="margin:0"><select data-ch="mapsel" data-id="${a.id}" aria-label="OWASP risk"><option value="">Choose a risk…</option>${owaspOpts}</select><button class="btn" data-act="map" data-id="${a.id}">Check</button></div>`}</div>
          ${v ? `<div><h4 class="small muted" style="margin-bottom:6px">3 · RESPOND</h4><p class="small">${a.truth === 'tp' ? 'Fix the root cause: open the asset and mitigate its risk factors, or add a policy.' : 'Tune the detection rather than deleting it; no policy change needed.'}</p>
            ${a.truth === 'tp' ? `<button class="btn sm" data-act="item" data-id="${a.item}">Open ${esc(ITEM[a.item].name)}</button>` : ''}</div>` : ''}
        </div></div>`;
  }

  // ---------- policies ----------
  function targetText(t) {
    const what = t.items && t.items.length ? t.items.map(i => ITEM[i].name).join(', ') : t.cats && t.cats.length ? t.cats.map(c => D.cats[c].name).join(', ') : 'All categories';
    return what + (t.cond && t.cond !== 'any' ? ' · ' + D.conds[t.cond] : '') + (t.src && t.src !== 'any' ? ' · via ' + D.sources[t.src].name : '');
  }
  function preview() {
    const b = ui.b, rule = { action: b.action, target: { cats: b.cats, items: [], cond: b.cond, src: b.src } };
    const m = D.items.filter(i => X.matches(rule, i));
    let warn = '';
    if (b.action === 'block') {
      const crit = m.filter(i => i.biz === 'critical'), useful = m.filter(i => i.biz === 'normal' && !i.factors.some(f => f.fix === 'block'));
      if (crit.length) warn += `<div class="warnbox">⚠️ Blocks business-critical tools: ${crit.map(i => esc(i.name)).join(', ')} (−10 each).</div>`;
      if (useful.length) warn += `<div class="warnbox" style="margin-top:6px">⚠️ Also blocks useful tools whose risk controls could fix: ${useful.map(i => esc(i.name)).join(', ')} (−3 each). Add allowlist exceptions or narrow the rule.</div>`;
    } else if (b.action !== 'allow') {
      const helps = m.filter(i => i.factors.some(f => f.fix === b.action)).length;
      warn = `<p class="small muted">Mitigates <b>${helps}</b> of the matched items' "${esc(CTL[b.action].name)}" factors.</p>`;
    }
    return `<p class="small"><b>Matches ${m.length} item${m.length === 1 ? '' : 's'}</b>${m.length ? ': ' + m.slice(0, 14).map(i => esc(i.name)).join(', ') + (m.length > 14 ? '…' : '') : ''}</p>${warn}`;
  }
  function vPolicies() {
    const b = ui.b, opt = (v, l, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`;
    const allow = Object.keys(st.registry).filter(k => st.registry[k] === 'allow'), block = Object.keys(st.registry).filter(k => st.registry[k] === 'block');
    const regList = (ids, kind) => ids.length ? ids.map(id => `<div style="display:flex;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid var(--border)"><span>${D.cats[ITEM[id].cat].icon}</span><a data-act="item" data-id="${id}" style="flex:1;cursor:pointer" class="small">${esc(ITEM[id].name)}</a><button class="btn sm" data-act="dec" data-id="${id}" data-v="clear" aria-label="Remove from ${kind}">✕</button></div>`).join('') : `<p class="small muted">Empty. Use Allow or Block in the inventory.</p>`;
    const counts = Object.fromEntries(st.rules.map(r => [r.id, D.items.filter(i => X.matches(r, i)).length]));
    return `<div class="vh"><div><h2>Policies</h2><p>Rules decide what is allowed, blocked or controlled. <b>Order of precedence:</b> allowlist/blocklist entries win, then any matching block rule, then allow rules; sanctioned items are allowed by default. Controls (approval, DLP, guardrails…) apply to every allowed item they match.</p></div></div>
      <div class="grid g2">
        <div class="card"><h3>Rule builder</h3><div style="display:grid;gap:10px">
          <label class="fld">Name<input type="text" maxlength="90" placeholder="e.g. Approval for agent write tools" value="${esc(b.name)}" data-ch="b-name"></label>
          <label class="fld">Action<select data-ch="b-action">${Object.keys(CTL).map(k => opt(k, CTL[k].icon + ' ' + CTL[k].name, b.action)).join('')}</select></label>
          <p class="small muted" style="margin-top:-4px">${esc(CTL[b.action].desc)}</p>
          <div class="fld">Categories (none selected = all)<div class="catpick">${Object.keys(D.cats).map(c => `<label><input type="checkbox" data-ch="b-cat" value="${c}" ${b.cats.includes(c) ? 'checked' : ''}>${D.cats[c].icon} ${esc(D.cats[c].name)}</label>`).join('')}</div></div>
          <div class="grid g2"><label class="fld">Condition<select data-ch="b-cond">${Object.keys(D.conds).map(k => opt(k, D.conds[k], b.cond)).join('')}</select></label>
            <label class="fld">Seen via<select data-ch="b-src">${opt('any', 'Any source', b.src)}${Object.keys(D.sources).map(s => opt(s, D.sources[s].icon + ' ' + D.sources[s].name, b.src)).join('')}</select></label></div>
          <div id="bprev">${preview()}</div>
          <div><button class="btn pri" data-act="add-rule">Add rule</button></div></div></div>
        <div class="card"><h3>Your rules <span>${st.rules.length}</span></h3>
          ${st.rules.length ? `<div class="tw"><table class="t"><thead><tr><th>On</th><th>Rule</th><th>Matches</th><th></th></tr></thead><tbody>${st.rules.map(r => `<tr><td><label class="switch"><input type="checkbox" data-ch="r-on" data-id="${r.id}" ${r.on ? 'checked' : ''} aria-label="Enable ${esc(r.name)}"><span></span></label></td>
            <td class="nm"><b>${CTL[r.action].icon} ${esc(r.name)}</b><small>${esc(CTL[r.action].name)} · ${esc(targetText(r.target))}</small></td><td class="mono small">${counts[r.id]}</td><td><button class="btn sm" data-act="del-rule" data-id="${r.id}" aria-label="Delete rule">✕</button></td></tr>`).join('')}</tbody></table></div>`
            : '<p class="small muted">No rules yet. Build one, or start from a template below.</p>'}</div>
      </div>
      <div class="card" style="margin-top:12px"><h3>Templates</h3><div class="grid g3">${D.templates.map(t => { const has = st.rules.some(r => r.tpl === t.id); return `<div class="card tpl"><b>${CTL[t.action].icon} ${esc(t.name)}</b><p>${esc(t.why)}</p><div class="small muted">${esc(targetText({ cats: t.cats, cond: t.cond }))}</div><div>${fwChips(t.map)}</div><div><button class="btn sm${has ? '' : ' pri'}" data-act="add-tpl" data-id="${t.id}" ${has ? 'disabled' : ''}>${has ? 'Added' : 'Add rule'}</button></div></div>`; }).join('')}</div></div>
      <div class="grid g2" style="margin-top:12px"><div class="card"><h3>✅ Allowlist (approved AI registry) <span>${allow.length}</span></h3>${regList(allow, 'allowlist')}</div><div class="card"><h3>⛔ Blocklist <span>${block.length}</span></h3>${regList(block, 'blocklist')}</div></div>`;
  }

  // ---------- missions ----------
  function vMissions() {
    return `<div class="vh"><div><h2>Missions</h2><p>Each mission practises a real AI security task and maps to the frameworks it teaches. Progress counts partial work, so every step moves the needle.</p></div><b>${G.pct}% complete</b></div>
      <div class="grid g2">${D.missions.map((m, i) => { const r = G.missions[i]; return `<div class="card mis${r.done ? ' done' : ''}"><div class="hd"><span style="font-size:1.2rem">${r.done ? '✅' : '🎯'}</span><b>${esc(m.name)}</b><span class="pts">${Math.round(r.pts * 10) / 10}/${m.pts} pts</span></div>
        <p>${esc(m.d)}</p>${bar(100 * r.frac, r.done ? 'var(--ok)' : 'var(--accent)')}<div class="small muted">${r.have} / ${r.need}${r.note ? ` · <span style="color:var(--bad)">${esc(r.note)}</span>` : ''}</div>
        <p class="why">${esc(m.why)}</p><div>${fwChips(m.fw)}</div>
        ${ui.hints[m.id] ? `<div class="hintx">💡 ${esc(m.hint)}</div>` : ''}
        <div style="display:flex;gap:8px"><button class="btn sm" data-act="hint" data-id="${m.id}">${ui.hints[m.id] ? 'Hide hint' : '💡 Hint'}</button>${r.done ? '' : `<button class="btn sm pri" data-act="go-mission" data-id="${m.id}">Go →</button>`}</div></div>`; }).join('')}</div>`;
  }

  // ---------- frameworks ----------
  function vFrameworks() {
    const f = D.frameworks.find(x => x.id === ui.fw) || D.frameworks[0], Q = X.quizStats(D, st);
    const cards = f.items.map(i => {
      const x = P.byFw[i.id], p = x && x.base ? Math.round(100 * (1 - x.res / x.base)) : null;
      const nf = D.items.reduce((a, it) => a + it.factors.filter(fc => (fc.map || []).includes(i.id)).length, 0);
      const na = D.alerts.filter(a => a.map.includes(i.id) || a.atlas.includes(i.id)).length;
      return `<div class="card" id="fw-${i.id}"><div style="display:flex;justify-content:space-between;gap:8px"><b class="mono" style="color:var(--accent2)">${i.id}</b>${p === null ? '<span class="small muted">no exposure</span>' : `<span class="small" style="color:${pcol(p)};font-weight:700">${p}% mitigated</span>`}</div>
        <h4 style="margin:4px 0">${esc(i.name)}</h4><p class="small muted">${esc(i.d)}</p>${p === null ? '' : `<div style="margin:8px 0">${bar(p, pcol(p))}</div>`}
        <p class="small">In this lab: ${nf} risk factor${nf === 1 ? '' : 's'} · ${na} alert${na === 1 ? '' : 's'}</p>
        ${i.fix.length ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:6px">${i.fix.map(c => `<span class="chip">${CTL[c].icon} ${esc(CTL[c].name)}</span>`).join('')}</div>` : ''}</div>`;
    }).join('');
    const quiz = D.quiz.map((q, i) => { const ans = st.quiz[i]; return `<div class="card q"><b>${i + 1}. ${esc(q.q)}</b><div class="opts">${q.o.map((o, j) => `<button data-act="quiz" data-id="${i}" data-v="${j}" class="${ans === undefined ? '' : j === q.a ? 'right' : j === ans ? 'wrong' : ''}" ${ans === undefined ? '' : 'disabled'}>${esc(o)}</button>`).join('')}</div>${ans === undefined ? '' : `<p class="small ${ans === q.a ? '' : 'muted'}">${ans === q.a ? '✓ ' : '✗ '}${esc(q.e)}</p>`}</div>`; }).join('');
    return `<div class="vh"><div><h2>Frameworks</h2><p>Coverage updates live from your decisions and policies. Framework chips anywhere in the lab jump here.</p></div><a class="small" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent2)">Official source ↗</a></div>
      <div class="tools">${D.frameworks.map(x => `<button class="btn sm${x.id === f.id ? ' pri' : ''}" data-act="fwtab" data-id="${x.id}">${esc(x.name)}</button>`).join('')}</div>
      <div class="grid g3">${cards}</div>
      <div class="vh" style="margin-top:20px"><div><h2>Quiz</h2><p>${Q.right} correct of ${Q.done} answered (${D.quiz.length} questions). One try each.</p></div></div>
      <div class="grid g2">${quiz}</div>`;
  }

  // ---------- render & navigation ----------
  const VIEWS = { overview: vOverview, inventory: vInventory, runtime: vRuntime, alerts: vAlerts, policies: vPolicies, missions: vMissions, frameworks: vFrameworks };
  function render() { compute(); renderStrip(); renderTabs(); $('view').innerHTML = VIEWS[st.tab](); renderDrawer(); }
  function go(tab) { st.tab = tab; ui.drawer = null; save(); render(); const top = $('strip').getBoundingClientRect().top + window.scrollY - 70; if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' }); }
  const MGO = { m_shadow: () => { ui.inv = { q: '', cat: '', src: '', dec: 'review', sort: 'risk' }; }, m_poison: () => { ui.inv = { q: '', cat: 'mcp', src: '', dec: '', sort: 'risk' }; },
    m_supply: () => { ui.inv = { q: '', cat: '', src: '', dec: '', sort: 'risk' }; }, m_map: () => { ui.inv = { q: '', cat: '', src: '', dec: '', sort: 'risk' }; }, m_sessions: () => { ui.session = null; }, m_triage: () => { ui.afilter = 'open'; ui.alert = null; }, m_mapfw: () => { ui.afilter = 'all'; } };

  const H = {
    tab: el => { ui.session = null; go(el.dataset.id); },
    'tab-inventory': () => go('inventory'), 'tab-runtime': () => { ui.session = null; go('runtime'); }, 'tab-alerts': () => go('alerts'),
    reset: () => { if (confirm('Reset all progress, decisions, rules and answers?')) { st = blank(); ui.sel.clear(); ui.drawer = null; ui.session = null; ui.alert = null; save(); render(); toast('Lab reset'); } },
    item: (el, e) => { if (e.target.closest('input')) return; openItem(el.dataset.id); },
    close: () => { ui.drawer = null; renderDrawer(); },
    sel: (el, e) => {
      e.stopPropagation(); el.checked ? ui.sel.add(el.dataset.id) : ui.sel.delete(el.dataset.id); $('invBar').innerHTML = invBar();
      const all = document.querySelector('[data-act="selall"]'), rows = invRows(); if (all) all.checked = rows.length > 0 && rows.every(i => ui.sel.has(i.id));
    },
    selall: el => { invRows().forEach(i => el.checked ? ui.sel.add(i.id) : ui.sel.delete(i.id)); $('invTable').innerHTML = invTable(); },
    bulk: el => {
      const v = el.dataset.v, ids = [...ui.sel];
      if (v !== 'none') {
        if (v === 'block') { const crit = ids.filter(id => ITEM[id].biz === 'critical'); if (crit.length && !confirm('This blocks business-critical tools (' + crit.map(id => ITEM[id].name).join(', ') + '). Continue?')) return; }
        ids.forEach(id => { if (v === 'clear') delete st.registry[id]; else st.registry[id] = v; });
      }
      ui.sel.clear(); commit(v === 'none' ? '' : `${ids.length} item${ids.length === 1 ? '' : 's'} ${v === 'clear' ? 'cleared' : v === 'allow' ? 'allowed' : 'blocked'}`);
    },
    dec: el => { const id = el.dataset.id, v = el.dataset.v; if (v === 'clear') delete st.registry[id]; else st.registry[id] = v; commit(ITEM[id].name + (v === 'clear' ? ' cleared' : v === 'allow' ? ' allowed' : ' blocked')); },
    apply: el => {
      const id = el.dataset.id, a = el.dataset.v;
      if (!st.rules.some(r => r.action === a && r.target.items.length === 1 && r.target.items[0] === id)) st.rules.push({ id: 'r' + st.rid++, name: CTL[a].name + ': ' + ITEM[id].name, action: a, on: true, target: { cats: [], items: [id], cond: 'any', src: 'any' } });
      commit(CTL[a].name + ' applied');
    },
    'open-session': el => { const id = el.dataset.id; ui.session = id; ui.drawer = null; const fresh = !st.seen.sessions[id]; st.seen.sessions[id] = 1; st.tab = 'runtime'; if (fresh) commit(); else { save(); render(); } window.scrollTo({ top: $('strip').getBoundingClientRect().top + window.scrollY - 70, behavior: 'instant' }); },
    'back-sessions': () => { ui.session = null; render(); },
    'open-alert': el => { ui.alert = el.dataset.id; ui.afilter = 'all'; go('alerts'); },
    alert: el => { ui.alert = el.dataset.id; render(); },
    afilter: el => { ui.afilter = el.dataset.v; render(); },
    verdict: el => { const id = el.dataset.id; if (st.verdicts[id]) return; st.verdicts[id] = el.dataset.v; commit(el.dataset.v === ALR[id].truth ? '✓ Correct verdict' : '✗ Wrong verdict: read the explanation'); },
    map: el => { const id = el.dataset.id, v = ui.mapSel[id]; if (!v) return toast('Choose a risk first'); if (st.maps[id]) return; st.maps[id] = v; commit(ALR[id].map.includes(v) ? '✓ Correct mapping' : '✗ Not the best fit'); },
    'add-rule': () => {
      const b = ui.b, name = b.name.trim() || CTL[b.action].name + ' · ' + (b.cats.length ? b.cats.map(c => D.cats[c].name).join(', ') : 'all') + (b.cond !== 'any' ? ' · ' + D.conds[b.cond] : '');
      st.rules.push({ id: 'r' + st.rid++, name: name.slice(0, 90), action: b.action, on: true, target: { cats: b.cats.slice(), items: [], cond: b.cond, src: b.src } });
      ui.b = { name: '', action: b.action, cats: [], cond: 'any', src: 'any' }; commit('Rule added');
    },
    'add-tpl': el => { const t = D.templates.find(x => x.id === el.dataset.id); if (!t || st.rules.some(r => r.tpl === t.id)) return; st.rules.push({ id: 'r' + st.rid++, tpl: t.id, name: t.name, action: t.action, on: true, target: { cats: t.cats.slice(), items: [], cond: t.cond, src: 'any' } }); commit('Template added'); },
    'del-rule': el => { st.rules = st.rules.filter(r => r.id !== el.dataset.id); commit('Rule deleted'); },
    hint: el => { ui.hints[el.dataset.id] = !ui.hints[el.dataset.id]; render(); },
    'go-mission': el => { const m = D.missions.find(x => x.id === el.dataset.id); if (!m) return; (MGO[m.id] || (() => {}))(); if (m.tab === 'policies') ui.b = { name: '', action: (m.chk.fix || ['block'])[0], cats: [], cond: 'any', src: 'any' }; go(m.tab); },
    quiz: el => { const i = +el.dataset.id; if (st.quiz[i] !== undefined) return; st.quiz[i] = +el.dataset.v; commit(+el.dataset.v === D.quiz[i].a ? '✓ Correct' : '✗ Not quite'); },
    fwtab: el => { ui.fw = el.dataset.id; render(); },
    fw: el => {
      const id = el.dataset.id; if (!FWI[id]) return; ui.fw = FWI[id].fw; go('frameworks');
      const c = document.getElementById('fw-' + id); if (c) { c.scrollIntoView({ block: 'center', behavior: 'instant' }); c.style.outline = '2px solid var(--accent2)'; setTimeout(() => { c.style.outline = ''; }, 1600); }
    }
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const f = H[el.dataset.act]; if (f) f(el, e); });
  $('scrim').addEventListener('click', () => { ui.drawer = null; renderDrawer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ui.drawer && !e.target.closest('details')) { ui.drawer = null; renderDrawer(); } });

  const CH = {
    'inv-q': el => { ui.inv.q = el.value; $('invTable').innerHTML = invTable(); },
    'inv-cat': el => { ui.inv.cat = el.value; $('invTable').innerHTML = invTable(); }, 'inv-src': el => { ui.inv.src = el.value; $('invTable').innerHTML = invTable(); },
    'inv-dec': el => { ui.inv.dec = el.value; $('invTable').innerHTML = invTable(); }, 'inv-sort': el => { ui.inv.sort = el.value; $('invTable').innerHTML = invTable(); },
    mapsel: el => { ui.mapSel[el.dataset.id] = el.value; },
    'b-name': el => { ui.b.name = el.value; },
    'b-action': el => { ui.b.action = el.value; render(); },
    'b-cat': el => { const c = el.value; ui.b.cats = el.checked ? [...new Set([...ui.b.cats, c])] : ui.b.cats.filter(x => x !== c); $('bprev').innerHTML = preview(); },
    'b-cond': el => { ui.b.cond = el.value; $('bprev').innerHTML = preview(); }, 'b-src': el => { ui.b.src = el.value; $('bprev').innerHTML = preview(); },
    'r-on': el => { const r = st.rules.find(x => x.id === el.dataset.id); if (r) { r.on = el.checked; commit(r.name + (r.on ? ' enabled' : ' disabled')); } }
  };
  const onCh = e => { const el = e.target.closest('[data-ch]'); if (!el) return; const f = CH[el.dataset.ch]; if (!f) return; const isText = el.type === 'text' || el.type === 'search'; if (isText !== (e.type === 'input')) return; f(el); };
  document.addEventListener('input', onCh); document.addEventListener('change', onCh);

  // theme
  (function () {
    const root = document.documentElement, b = $('theme'), s = localStorage.getItem('theme'); if (s) root.dataset.theme = s;
    const p = () => { b.textContent = root.dataset.theme === 'dark' ? '☀ Light' : '☾ Dark'; }; p();
    b.onclick = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('theme', root.dataset.theme); p(); };
  })();

  render();
})();
