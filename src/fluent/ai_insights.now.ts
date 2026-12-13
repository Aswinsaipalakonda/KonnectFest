import { UiPage } from '@servicenow/sdk/core'

const AI_INSIGHTS_HTML = `<?xml version="1.0" encoding="utf-8" ?>
<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide" xmlns:j2="null" xmlns:g2="null">
  <html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>KonnectFest — AI Commerce Insights</title>
    <script>window.g_ck = window.g_ck || '$[gs.getSessionToken()]';</script>
    <style>
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      body { margin: 0; background: #f5f7f8; color: #032d42; }
      .topbar { background: #032d42; color: #fff; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #62d84e; flex-wrap: wrap; gap: 12px; }
      .topbar h1 { margin: 0; font-size: 19px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
      .badge-ai { background: #62d84e; color: #032d42; font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; text-transform: uppercase; }
      .tabs { display: flex; gap: 8px; flex-wrap: wrap; }
      .tab { background: rgba(255,255,255,0.1); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.2); border-radius: 999px; padding: 7px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
      .tab.active { background: #62d84e; color: #032d42; border-color: #62d84e; }
      .wrap { max-width: 1160px; margin: 22px auto; padding: 0 16px 40px; }
      .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 20px; }
      .kpi { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 18px; }
      .kpi span { font-size: 12px; color: #64748b; font-weight: 600; text-transform: uppercase; }
      .kpi strong { display: block; font-size: 26px; font-weight: 800; color: #032d42; margin-top: 6px; }
      .grid { display: grid; grid-template-columns: 1.3fr 0.7fr; gap: 18px; }
      .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; }
      .card h2 { margin: 0 0 14px; font-size: 16px; font-weight: 700; color: #032d42; }
      .insight { border: 1px solid #e2e8f0; border-left: 4px solid #62d84e; border-radius: 12px; padding: 14px 16px; margin-bottom: 12px; background: #fbfcfd; }
      .insight.amber { border-left-color: #f59e0b; }
      .insight.navy { border-left-color: #032d42; }
      .insight-tag { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #166534; background: #dcfce7; padding: 2px 8px; border-radius: 999px; display: inline-block; margin-bottom: 6px; }
      .insight.amber .insight-tag { background: #fef3c7; color: #92400e; }
      .insight.navy .insight-tag { background: #e2ecf1; color: #032d42; }
      .insight h3 { margin: 0 0 4px; font-size: 15px; font-weight: 700; }
      .insight p { margin: 0; font-size: 13px; color: #475569; line-height: 1.45; }
      .row-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; }
      .row-item:last-child { border-bottom: none; }
      .bar-bg { height: 7px; background: #e2e8f0; border-radius: 999px; margin-top: 5px; overflow: hidden; }
      .bar-fill { height: 100%; background: #032d42; border-radius: 999px; }
      .na-card { background: linear-gradient(135deg, #032d42 0%, #083d56 100%); color: #fff; border-radius: 14px; padding: 18px 20px; margin-bottom: 20px; border: 1px solid #0e4f6e; }
      .na-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
      .na-title { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 700; margin: 0; }
      .na-btn { background: #62d84e; color: #032d42; border: none; border-radius: 999px; padding: 8px 16px; font-size: 13px; font-weight: 700; cursor: pointer; }
      .na-btn:disabled { opacity: 0.6; cursor: wait; }
      .na-body { font-size: 13.5px; line-height: 1.6; color: #e2e8f0; white-space: pre-line; margin: 0; }
      .na-meta { font-size: 11.5px; color: #94a3b8; margin-top: 8px; }
      @media (max-width: 820px) { .kpis { grid-template-columns: 1fr 1fr; } .grid { grid-template-columns: 1fr; } }
    </style>
  </head>
  <body>
    <header class="topbar">
      <h1>KonnectFest AI Commerce Insights <span class="badge-ai">Now Assist Ready</span></h1>
      <div class="tabs">
        <button type="button" class="tab active" id="tabOrg" onclick="loadScope('organizer')">Organizer Intelligence</button>
        <button type="button" class="tab" id="tabFin" onclick="loadScope('financer')">Financer Risk Brief</button>
        <button type="button" class="tab" onclick="loadScope(currentScope)">Refresh</button>
      </div>
    </header>
    <main class="wrap">
      <section class="na-card">
        <div class="na-head">
          <h2 class="na-title">Now Assist Executive Brief <span class="badge-ai" id="naModeBadge">On-Demand</span></h2>
          <button type="button" class="na-btn" id="naGenBtn" onclick="generateNowAssistBrief()">Generate Now Assist Brief</button>
        </div>
        <p class="na-body" id="naBody">Click "Generate Now Assist Brief" to synthesize a 3-point executive summary from live KonnectFest metrics via ServiceNow OneExtend.</p>
        <div class="na-meta" id="naMeta"></div>
      </section>
      <div class="kpis" id="kpiRow"></div>
      <div class="grid">
        <section class="card">
          <h2>AI-Synthesized Insights</h2>
          <div id="insightsBox">Loading live insights...</div>
        </section>
        <section class="card">
          <h2 id="sideTitle">Category &amp; Vendor Breakdown</h2>
          <div id="sideBox">Loading...</div>
        </section>
      </div>
    </main>
    <script>
      var currentScope = 'organizer';
      function apiHeaders() {
        var tok = window.g_ck || '';
        if (!tok && window.parent) tok = window.parent.g_ck || '';
        if (!tok && window.top) tok = window.top.g_ck || '';
        var h = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
        if (tok) h['X-UserToken'] = tok;
        return h;
      }
      function loadScope(scope) {
        currentScope = scope;
        document.getElementById('tabOrg').className = 'tab' + (scope === 'organizer' ? ' active' : '');
        document.getElementById('tabFin').className = 'tab' + (scope === 'financer' ? ' active' : '');
        document.getElementById('naModeBadge').textContent = 'On-Demand';
        document.getElementById('naBody').textContent = 'Click "Generate Now Assist Brief" to synthesize a 3-point executive summary from live KonnectFest metrics via ServiceNow OneExtend (' + scope + ').';
        document.getElementById('naMeta').textContent = '';
        fetch('/api/x_2327324_konnect/konnectfest/ai/insights?scope=' + scope, { credentials: 'same-origin', headers: apiHeaders() })
          .then(function(r) { return r.json(); })
          .then(function(res) {
            var d = res.result || res;
            var k = d.kpis || {};
            var kpiHtml = '';
            if (scope === 'organizer') {
              kpiHtml =
                '<div class="kpi"><span>Total Revenue</span><strong>₹' + (k.totalRevenue || 0) + '</strong></div>' +
                '<div class="kpi"><span>Confirmed Orders</span><strong>' + (k.totalTransactions || 0) + '</strong></div>' +
                '<div class="kpi"><span>Avg Order Value</span><strong>₹' + (k.avgOrderValue || 0) + '</strong></div>' +
                '<div class="kpi"><span>Active Vendors</span><strong>' + (k.activeVendors || 0) + '</strong></div>';
            } else {
              kpiHtml =
                '<div class="kpi"><span>Top-Up Volume</span><strong>₹' + (k.totalTopUpVolume || 0) + '</strong></div>' +
                '<div class="kpi"><span>Verification Rate</span><strong>' + (k.conversionRatePct || 0) + '%</strong></div>' +
                '<div class="kpi"><span>Unsettled Payables</span><strong>₹' + (k.unsettledPayables || 0) + '</strong></div>' +
                '<div class="kpi"><span>UTR Anomalies</span><strong>' + (k.anomalyCount || 0) + '</strong></div>';
            }
            document.getElementById('kpiRow').innerHTML = kpiHtml;

            var insHtml = '';
            (d.insights || []).forEach(function(item) {
              insHtml += '<div class="insight ' + (item.tone || '') + '"><span class="insight-tag">' + item.tag + '</span><h3>' + item.title + '</h3><p>' + item.detail + '</p></div>';
            });
            document.getElementById('insightsBox').innerHTML = insHtml || '<p>No insights available yet.</p>';

            var sideHtml = '';
            if (scope === 'organizer') {
              document.getElementById('sideTitle').textContent = 'Category Share & Top Vendors';
              (d.categoryBreakdown || []).forEach(function(cat) {
                sideHtml += '<div style="margin-bottom:12px;"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;"><span>' + cat.category + '</span><span>₹' + cat.amount + ' (' + cat.sharePct + '%)</span></div><div class="bar-bg"><div class="bar-fill" style="width:' + cat.sharePct + '%"></div></div></div>';
              });
              (d.leaderboard || []).forEach(function(v) {
                sideHtml += '<div class="row-item"><span><strong>' + v.name + '</strong> (' + v.count + ' orders)</span><strong>₹' + v.revenue + '</strong></div>';
              });
            } else {
              document.getElementById('sideTitle').textContent = 'Reconciliation Health';
              sideHtml = '<div class="row-item"><span>Gateway Verification Rate</span><strong>' + (k.conversionRatePct || 0) + '%</strong></div>' +
                '<div class="row-item"><span>Duplicate UTR Flags</span><strong>' + (k.anomalyCount || 0) + '</strong></div>' +
                '<div class="row-item"><span>Pending Vendor Payouts</span><strong>₹' + (k.unsettledPayables || 0) + '</strong></div>';
            }
            document.getElementById('sideBox').innerHTML = sideHtml || '<p style="color:#64748b;font-size:13px;">No vendor sales recorded yet.</p>';
          });
      }
      function generateNowAssistBrief() {
        var btn = document.getElementById('naGenBtn');
        var bodyEl = document.getElementById('naBody');
        var badgeEl = document.getElementById('naModeBadge');
        var metaEl = document.getElementById('naMeta');
        btn.disabled = true;
        btn.textContent = 'Generating...';
        bodyEl.textContent = 'Calling ServiceNow Now Assist (OneExtend) for ' + currentScope + ' insights...';
        metaEl.textContent = '';
        fetch('/api/x_2327324_konnect/konnectfest/ai/now_assist_brief?scope=' + encodeURIComponent(currentScope), {
          method: 'GET',
          credentials: 'same-origin',
          headers: { 'Accept': 'application/json' }
        })
          .then(function(r) { return r.json(); })
          .then(function(res) {
            if (res && res.error && res.error.message) {
              badgeEl.textContent = 'Error';
              bodyEl.textContent = 'Now Assist request error: ' + res.error.message;
              return;
            }
            var d = res.result || res;
            bodyEl.textContent = d.brief || d.message || 'No brief returned.';
            var isLive = d.mode === 'now_assist';
            badgeEl.textContent = isLive ? 'Now Assist Live' : 'Deterministic Fallback';
            metaEl.textContent = 'Source: ' + (d.provider || 'OneExtend') + ' | Scope: ' + (d.scope || currentScope) + ' | Generated: ' + (d.generatedAt || '') + (d.fallbackReason ? ' | Note: ' + d.fallbackReason : '');
          })
          .catch(function(err) {
            badgeEl.textContent = 'Error';
            bodyEl.textContent = 'Unable to reach Now Assist endpoint: ' + (err && err.message ? err.message : err);
          })
          .finally(function() {
            btn.disabled = false;
            btn.textContent = 'Generate Now Assist Brief';
          });
      }
      document.addEventListener('DOMContentLoaded', function() { loadScope('organizer'); });
    </script>
  </body>
  </html>
</j:jelly>`

export const uiPageAiInsights = UiPage({
    $id: Now.ID['uipage_ai_insights'],
    endpoint: 'x_2327324_konnect_ai_insights.do',
    description: 'KonnectFest AI Commerce Insights for Organizer and Financer roles',
    category: 'general',
    direct: true,
    html: AI_INSIGHTS_HTML,
})
