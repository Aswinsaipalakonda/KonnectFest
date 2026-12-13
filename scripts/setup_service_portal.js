/**
 * KonnectFest — Participant Service Portal Setup (/konnectfest)
 * Creates/updates sp_header_footer, sp_theme, sp_widget (home, scan, history),
 * sp_page, sp_container, sp_row, sp_column, sp_instance, and sp_portal.
 *
 * Usage:
 *   $env:SN_PASS="<admin-password>"; node scripts/setup_service_portal.js
 */
const https = require('https');

const INSTANCE = (process.env.SN_INSTANCE || 'https://sya-nov-1768-0008.lab.service-now.com').replace(/\/$/, '');
const USERNAME = process.env.SN_USER || 'admin';
const PASSWORD = process.env.SN_PASS || '';

if (!PASSWORD) {
    console.error('Missing SN_PASS environment variable.');
    process.exit(1);
}

const AUTH = 'Basic ' + Buffer.from(`${USERNAME}:${PASSWORD}`).toString('base64');

function req(method, path, body) {
    return new Promise((resolve, reject) => {
        const r = https.request(INSTANCE + path, {
            method,
            headers: {
                Authorization: AUTH,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
        }, res => {
            let d = '';
            res.on('data', c => (d += c));
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: d ? JSON.parse(d) : {} });
                } catch {
                    resolve({ status: res.statusCode, raw: d });
                }
            });
        });
        r.on('error', reject);
        if (body) r.write(JSON.stringify(body));
        r.end();
    });
}

async function upsert(table, query, data) {
    const q = encodeURIComponent(query);
    const existing = await req('GET', `/api/now/table/${table}?sysparm_query=${q}&sysparm_limit=1&sysparm_fields=sys_id`);
    const row = existing.body && existing.body.result && existing.body.result[0];
    if (row && row.sys_id) {
        const res = await req('PATCH', `/api/now/table/${table}/${row.sys_id}`, data);
        if (res.status >= 400) throw new Error(`PATCH ${table} failed: ${JSON.stringify(res.body)}`);
        return res.body.result.sys_id;
    } else {
        const res = await req('POST', `/api/now/table/${table}`, data);
        if (res.status >= 400) throw new Error(`POST ${table} failed: ${JSON.stringify(res.body)}`);
        return res.body.result.sys_id;
    }
}

// ---------------------------------------------------------------------------
// 1. HEADER WIDGET / SP_HEADER_FOOTER
// ---------------------------------------------------------------------------
const HEADER_HTML = `
<header class="kf-nav" role="banner">
  <div class="kf-nav-inner">
    <a href="/konnectfest" class="kf-brand">
      <img ng-if="data.eventLogoUrl" ng-src="{{data.eventLogoUrl}}" alt="KonnectFest Logo" class="kf-brand-logo" />
      <span ng-if="!data.eventLogoUrl" class="kf-brand-badge">KF</span>
      <span>KonnectFest</span>
    </a>
    <button type="button" class="kf-burger" ng-click="c.menuOpen = !c.menuOpen" aria-label="Toggle Menu">&#9776;</button>
    <nav class="kf-links" ng-class="{'open': c.menuOpen}">
      <a href="/konnectfest?id=konnectfest_home" class="kf-link"><i class="fa fa-home"></i> Home</a>
      <a href="/konnectfest?id=konnectfest_scan" class="kf-link"><i class="fa fa-qrcode"></i> Scan &amp; Pay</a>
      <a href="/konnectfest?id=konnectfest_history" class="kf-link"><i class="fa fa-exchange"></i> History</a>
      <a href="/konnectfest?id=konnectfest_topup" class="kf-link"><i class="fa fa-plus-circle"></i> Top-up</a>
    </nav>
    <div class="kf-user-box">
      <a href="/konnectfest?id=konnectfest_profile" class="kf-user-name" title="Profile &amp; Change Password"><i class="fa fa-user-circle"></i> {{data.userName}}</a>
      <a href="/logout.do" class="kf-logout" title="Sign Out">Logout</a>
    </div>
  </div>
</header>
<!-- Mobile Fixed Bottom Navigation Bar -->
<nav class="kf-bottom-nav" aria-label="Mobile Navigation">
  <a href="/konnectfest?id=konnectfest_home" class="kf-bnav-item" ng-class="{'active': c.activePage === 'konnectfest_home'}">
    <span class="kf-bnav-icon"><i class="fa fa-home"></i></span><span>Home</span>
  </a>
  <a href="/konnectfest?id=konnectfest_scan" class="kf-bnav-item" ng-class="{'active': c.activePage === 'konnectfest_scan'}">
    <span class="kf-bnav-icon"><i class="fa fa-qrcode"></i></span><span>Scan &amp; Pay</span>
  </a>
  <a href="/konnectfest?id=konnectfest_topup" class="kf-bnav-item" ng-class="{'active': c.activePage === 'konnectfest_topup'}">
    <span class="kf-bnav-icon"><i class="fa fa-plus-circle"></i></span><span>Top-up</span>
  </a>
  <a href="/konnectfest?id=konnectfest_history" class="kf-bnav-item" ng-class="{'active': c.activePage === 'konnectfest_history'}">
    <span class="kf-bnav-icon"><i class="fa fa-exchange"></i></span><span>History</span>
  </a>
  <a href="/konnectfest?id=konnectfest_profile" class="kf-bnav-item" ng-class="{'active': c.activePage === 'konnectfest_profile'}">
    <span class="kf-bnav-icon"><i class="fa fa-user-circle"></i></span><span>Profile</span>
  </a>
</nav>
`;

const HEADER_CSS = `
.kf-nav { background: #032d42; color: #fff; border-bottom: 1px solid rgba(255,255,255,0.1); position: sticky; top: 0; z-index: 100; }
.kf-nav-inner { max-width: 1140px; margin: 0 auto; padding: 11px 16px; display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.kf-brand { display: flex; align-items: center; gap: 10px; color: #fff !important; font-weight: 700; font-size: 17px; text-decoration: none !important; letter-spacing: -0.01em; }
.kf-brand-badge { background: #62d84e; color: #032d42; width: 30px; height: 30px; border-radius: 8px; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; }
.kf-brand-logo { width: 32px; height: 32px; object-fit: contain; border-radius: 8px; background: #fff; padding: 2px; }
.kf-links { display: flex; align-items: center; gap: 4px; }
.kf-link { color: #cbd5e1 !important; padding: 7px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 600; text-decoration: none !important; transition: background 0.15s, color 0.15s; white-space: nowrap; }
.kf-link:hover, .kf-link:focus { background: rgba(255,255,255,0.1); color: #ffffff !important; }
.kf-user-box { display: flex; align-items: center; gap: 10px; margin-left: auto; }
.kf-user-name { font-size: 13px; color: #e2e8f0 !important; font-weight: 600; text-decoration: none !important; padding: 6px 12px; border-radius: 8px; background: rgba(255,255,255,0.08); white-space: nowrap; transition: background 0.15s; }
.kf-user-name:hover { background: rgba(255,255,255,0.16); color: #fff !important; }
.kf-logout { font-size: 12.5px; color: #e2e8f0 !important; text-decoration: none !important; padding: 6px 14px; border: 1px solid rgba(255,255,255,0.28); border-radius: 999px; font-weight: 600; white-space: nowrap; transition: background 0.15s; }
.kf-logout:hover { background: rgba(255,255,255,0.12); color: #fff !important; }
.kf-burger { display: none; }
.kf-bottom-nav { display: none; }
@media (max-width: 767px) {
  .kf-links { display: none !important; }
  .kf-user-name { display: none !important; }
  .kf-user-box { width: auto; margin-left: auto; }
  body { padding-bottom: 96px !important; }
  .kf-wrap, .sp-page-root, section.page { padding-bottom: 112px !important; }
  .kf-bottom-nav {
    display: grid; grid-template-columns: repeat(5, 1fr); position: fixed; bottom: 0; left: 0; right: 0;
    background: #032d42; border-top: 1px solid rgba(98,216,78,0.28); z-index: 9990; padding: 7px 6px env(safe-area-inset-bottom, 8px);
    box-shadow: 0 -6px 20px rgba(3,45,66,0.28);
  }
  .kf-bnav-item {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
    color: #93aebc !important; text-decoration: none !important; font-size: 11px; font-weight: 600; padding: 4px 2px; border-radius: 10px;
    transition: color 0.15s, transform 0.15s;
  }
  .kf-bnav-icon {
    width: 44px; height: 28px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center;
    color: #93aebc; transition: background 0.15s, color 0.15s;
  }
  .kf-bnav-icon i { font-size: 21px; }
  .kf-bnav-item.active { color: #62d84e !important; font-weight: 700; }
  .kf-bnav-item.active .kf-bnav-icon { background: #62d84e; color: #032d42; box-shadow: 0 2px 8px rgba(98,216,78,0.35); }
  .kf-bnav-item:active { transform: scale(0.95); }
}
`;

const HEADER_SERVER = `
(function() {
  data.userName = gs.getUserDisplayName() || gs.getUserName();
  data.eventLogoUrl = '';
  var evId = '';
  var pGr = new GlideRecord('x_2327324_konnect_participant');
  pGr.addQuery('sys_user', gs.getUserID());
  pGr.orderByDesc('sys_created_on');
  pGr.setLimit(1);
  pGr.query();
  if (pGr.next()) evId = pGr.getValue('event');
  if (!evId) {
    var evGr = new GlideRecord('x_2327324_konnect_event');
    evGr.addQuery('state', 'active');
    evGr.orderByDesc('sys_created_on');
    evGr.setLimit(1);
    evGr.query();
    if (evGr.next()) evId = evGr.getUniqueValue();
  }
  if (evId) {
    var att = new GlideRecord('sys_attachment');
    att.addQuery('table_name', 'x_2327324_konnect_event');
    att.addQuery('table_sys_id', evId);
    att.addQuery('content_type', 'STARTSWITH', 'image/');
    att.orderByDesc('sys_created_on');
    att.setLimit(1);
    att.query();
    if (att.next()) {
      data.eventLogoUrl = '/sys_attachment.do?sys_id=' + att.getUniqueValue();
    }
  }
})();
`;

// ---------------------------------------------------------------------------
// 2. HOME WIDGET (konnectfest-participant-home) — 100% Dynamic + Guided Tour
// ---------------------------------------------------------------------------
const HOME_HTML = `
<div class="kf-wrap">
  <!-- Hero Banner -->
  <div class="kf-hero">
    <div class="kf-hero-left">
      <div class="kf-hero-logo" ng-if="data.eventLogoUrl">
        <img ng-src="{{data.eventLogoUrl}}" alt="Event Logo" />
      </div>
      <div class="kf-hero-icon" ng-if="!data.eventLogoUrl">
        <i class="fa fa-ticket"></i>
      </div>
      <div>
        <h1 class="kf-hero-title">{{data.eventName}}</h1>
        <p class="kf-hero-sub">Participant Portal</p>
      </div>
    </div>
    <button type="button" class="kf-tour-replay" ng-click="c.startTour()" title="Portal Guide">
      <i class="fa fa-question-circle"></i> Guide
    </button>
  </div>

  <!-- Event Ended Banner -->
  <div class="kf-alert" ng-if="data.eventEnded" style="background:#fef2f2;color:#991b1b;border:1px solid #fecaca;">
    <i class="fa fa-calendar-times-o"></i>
    <span><strong>Event Ended:</strong> {{data.eventName}} has concluded. Wallet top-ups and Scan &amp; Pay are now closed.</span>
  </div>

  <!-- Alert if not linked to a participant record -->
  <div class="kf-alert" ng-if="!data.hasParticipant">
    <i class="fa fa-info-circle"></i>
    <span>No active participant profile found for your account ({{data.userEmail}}). Please contact the event organizer.</span>
  </div>

  <!-- Two Cards Grid: My Wallet + My Registration -->
  <div class="kf-grid" ng-if="data.hasParticipant">
    <!-- My Wallet Card -->
    <div class="kf-card" id="kf-wallet-card">
      <div class="kf-card-head">
        <div class="kf-card-title"><i class="fa fa-credit-card"></i> My Wallet</div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="kf-icon-btn" ng-click="c.refreshBalance()" title="Refresh Balance" aria-label="Refresh Balance">
            <i class="fa fa-refresh" ng-class="{'fa-spin': c.refreshing}"></i>
          </button>
          <span class="kf-badge" ng-class="{'kf-badge-green': data.walletStatus === 'active', 'kf-badge-amber': data.walletStatus !== 'active'}">
            ● {{data.walletStatusLabel}}
          </span>
        </div>
      </div>
      <div class="kf-balance-wrap" id="kf-balance">
        <div class="kf-balance-val">₹{{data.availableBalanceFormatted}}</div>
        <div class="kf-balance-lbl">Available Balance</div>
      </div>
      <div class="kf-actions" ng-if="!data.eventEnded">
        <a id="kf-topup" href="{{data.topUpUrl}}" class="kf-btn kf-btn-primary">
          <i class="fa fa-plus-circle"></i> Top-up Wallet
        </a>
        <a id="kf-scanpay" href="/konnectfest?id=konnectfest_scan" class="kf-btn kf-btn-outline">
          <i class="fa fa-qrcode"></i> Scan &amp; Pay
        </a>
      </div>
      <div class="kf-actions" ng-if="data.eventEnded">
        <button type="button" class="kf-btn kf-btn-outline" disabled style="opacity:0.55;cursor:not-allowed;">
          <i class="fa fa-lock"></i> Event Ended
        </button>
        <a href="/konnectfest?id=konnectfest_history" class="kf-btn kf-btn-primary">
          <i class="fa fa-history"></i> View History
        </a>
      </div>
    </div>

    <!-- My Registration Card -->
    <div class="kf-card">
      <div class="kf-card-head">
        <div class="kf-card-title"><i class="fa fa-id-card-o"></i> My Registration</div>
      </div>
      <div class="kf-kv-list">
        <div class="kf-kv">
          <span class="kf-k">Event</span>
          <span class="kf-v">{{data.eventName}}</span>
        </div>
        <div class="kf-kv">
          <span class="kf-k">Wallet ID</span>
          <span class="kf-v" style="display:flex;align-items:center;gap:8px;">
            {{data.walletNumber}}
            <button type="button" class="kf-copy-btn" ng-click="c.copyWalletId()" title="Copy Wallet ID">
              <i class="fa" ng-class="{'fa-check': c.copied, 'fa-copy': !c.copied}"></i> {{c.copied ? 'Copied' : 'Copy'}}
            </button>
          </span>
        </div>
        <div class="kf-kv">
          <span class="kf-k">Status</span>
          <span class="kf-badge kf-badge-green">
            <i class="fa fa-check-circle"></i> {{data.participantStatusLabel}}
          </span>
        </div>
      </div>
    </div>
  </div>

  <!-- Recent Transactions Card -->
  <div class="kf-card kf-tx-card" id="kf-history" ng-if="data.hasParticipant">
    <div class="kf-card-head">
      <div class="kf-card-title"><i class="fa fa-list-ul"></i> Recent Transactions</div>
      <a href="/konnectfest?id=konnectfest_history" class="kf-view-all">View All &gt;</a>
    </div>
    <div class="table-responsive" ng-if="data.recentTx.length > 0">
      <table class="table kf-table">
        <thead>
          <tr>
            <th>Date &amp; Time</th>
            <th>Vendor / Type</th>
            <th>Items</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr ng-repeat="tx in data.recentTx track by $index">
            <td>{{tx.date}}</td>
            <td><strong>{{tx.vendor}}</strong></td>
            <td>{{tx.items}}</td>
            <td><strong>{{tx.amountPrefix}}₹{{tx.amountFormatted}}</strong></td>
            <td>
              <span class="kf-badge" ng-class="{'kf-badge-green': tx.isSuccess, 'kf-badge-amber': !tx.isSuccess}">
                {{tx.statusLabel}}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="kf-empty" ng-if="data.recentTx.length === 0">
      No transactions yet. Top up your wallet or scan a vendor QR to get started.
    </div>
  </div>

  <!-- Event Ended Popup Modal -->
  <div class="kf-tour-backdrop" ng-if="data.eventEnded && !c.eventEndedDismissed">
    <div class="kf-tour-modal" role="dialog" aria-modal="true">
      <div class="kf-tour-modal-head">
        <h3><i class="fa fa-calendar-check-o" style="color:#dc2626;"></i> Event Has Ended</h3>
        <button type="button" class="kf-tour-x" ng-click="c.eventEndedDismissed = true" aria-label="Close">&times;</button>
      </div>
      <p class="kf-tour-modal-desc" style="margin-top:12px;">
        <strong>{{data.eventName}}</strong> has been marked as completed by the organizer. New top-ups and QR payments are closed, while your wallet balance and transaction history remain available.
      </p>
      <div class="kf-tour-modal-foot">
        <a href="/konnectfest?id=konnectfest_history" class="kf-btn kf-btn-outline kf-btn-sm">View History</a>
        <button type="button" class="kf-btn kf-btn-primary kf-btn-sm" ng-click="c.eventEndedDismissed = true">Got it</button>
      </div>
    </div>
  </div>

  <!-- Guided Tour Welcome Modal (shows on every login/visit) -->
  <div class="kf-tour-backdrop" ng-if="c.tourPhase === 'welcome'">
    <div class="kf-tour-modal" role="dialog" aria-modal="true">
      <div class="kf-tour-modal-head">
        <h3>Welcome to {{data.eventName}} Portal</h3>
        <button type="button" class="kf-tour-x" ng-click="c.skipTour()" aria-label="Close">&times;</button>
      </div>
      <div class="kf-tour-illustration">
        <div class="kf-tour-pill"><i class="fa fa-credit-card"></i> Check Balance &rarr; <i class="fa fa-plus-circle"></i> Top-up &rarr; <i class="fa fa-qrcode"></i> Scan &amp; Pay</div>
      </div>
      <p class="kf-tour-modal-desc">
        Take a quick 4-step tour to see where to check your wallet balance, top up coupons, scan vendor QRs with your camera, and view your transaction history.
      </p>
      <div class="kf-tour-modal-foot">
        <button type="button" class="kf-btn kf-btn-outline kf-btn-sm" ng-click="c.skipTour()">Skip tour</button>
        <button type="button" class="kf-btn kf-btn-primary kf-btn-sm" ng-click="c.beginSteps()">Start tour</button>
      </div>
    </div>
  </div>

  <!-- Guided Tour Step Callout -->
  <div class="kf-tour-spotlight" ng-if="c.tourPhase === 'step'">
    <div class="kf-tour-callout" ng-style="c.calloutStyle">
      <div class="kf-tour-callout-top">
        <span class="kf-tour-count">{{c.stepIndex + 1}} / {{c.steps.length}}</span>
        <button type="button" class="kf-tour-x" ng-click="c.skipTour()" aria-label="Close">&times;</button>
      </div>
      <div class="kf-tour-step-title">{{c.currentStep.title}}</div>
      <div class="kf-tour-step-desc">{{c.currentStep.desc}}</div>
      <div class="kf-tour-callout-foot">
        <button type="button" class="kf-btn kf-btn-primary kf-btn-sm" ng-click="c.nextStep()">
          {{c.stepIndex === c.steps.length - 1 ? 'Done' : 'Next'}}
        </button>
      </div>
    </div>
  </div>
</div>
`;

const HOME_CSS = `
.kf-wrap { max-width: 1140px; margin: 0 auto; padding: 18px 16px 36px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1e293b; }
.kf-hero { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 22px; display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; box-shadow: 0 1px 3px rgba(15,23,42,0.05); }
.kf-hero-left { display: flex; align-items: center; gap: 14px; min-width: 0; }
.kf-hero-logo img { width: 46px; height: 46px; object-fit: contain; border-radius: 10px; background: #fff; padding: 3px; border: 1px solid #e2e8f0; }
.kf-hero-icon { width: 46px; height: 46px; border-radius: 10px; background: #032d42; color: #62d84e; display: flex; align-items: center; justify-content: center; font-size: 22px; flex-shrink: 0; }
.kf-hero-title { margin: 0; font-size: 21px; font-weight: 700; color: #032d42; letter-spacing: -0.01em; }
.kf-hero-sub { margin: 2px 0 0; font-size: 13px; color: #64748b; font-weight: 500; }
.kf-tour-replay { background: #f8fafc; border: 1px solid #cbd5e1; color: #032d42; border-radius: 999px; padding: 7px 14px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; flex-shrink: 0; transition: background 0.15s, border-color 0.15s; }
.kf-tour-replay:hover { background: #f1f5f9; border-color: #032d42; }
.kf-alert { background: #fef3c7; border: 1px solid #fcd34d; color: #92400e; padding: 14px 16px; border-radius: 12px; margin-bottom: 18px; display: flex; align-items: center; gap: 10px; }
.kf-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 18px; margin-bottom: 18px; }
.kf-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px 22px; box-shadow: 0 1px 3px rgba(15,23,42,0.05); }
.kf-card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.kf-card-title { font-size: 16px; font-weight: 700; color: #032d42; display: flex; align-items: center; gap: 8px; }
.kf-icon-btn { background: #f8fafc; border: 1px solid #e2e8f0; color: #475569; width: 32px; height: 32px; border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s, color 0.15s; }
.kf-icon-btn:hover { background: #f1f5f9; color: #032d42; }
.kf-copy-btn { background: #f8fafc; border: 1px solid #e2e8f0; color: #475569; border-radius: 999px; padding: 3px 10px; font-size: 11.5px; font-weight: 600; cursor: pointer; transition: background 0.15s; }
.kf-copy-btn:hover { background: #f1f5f9; color: #032d42; }
.kf-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
.kf-badge-green { background: #dcfce7; color: #166534; }
.kf-badge-amber { background: #fef3c7; color: #92400e; }
.kf-balance-wrap { margin-bottom: 18px; display: inline-block; padding: 4px 8px 4px 0; border-radius: 10px; }
.kf-balance-val { font-size: 34px; font-weight: 800; color: #032d42; line-height: 1.1; letter-spacing: -0.02em; }
.kf-balance-lbl { font-size: 13px; color: #64748b; margin-top: 4px; font-weight: 500; }
.kf-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.kf-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 18px; border-radius: 999px; font-size: 14px; font-weight: 600; text-decoration: none !important; cursor: pointer; border: 1px solid transparent; transition: background 0.15s, border-color 0.15s, transform 0.12s; }
.kf-btn:active { transform: scale(0.98); }
.kf-btn-primary { background: #032d42; color: #fff !important; }
.kf-btn-primary:hover, .kf-btn-primary:focus { background: #064463; color: #fff !important; }
.kf-btn-outline { background: #fff; color: #032d42 !important; border-color: #cbd5e1; }
.kf-btn-outline:hover, .kf-btn-outline:focus { background: #f8fafc; border-color: #032d42; color: #032d42 !important; }
.kf-btn-sm { padding: 8px 16px; font-size: 13px; }
.kf-kv-list { display: flex; flex-direction: column; gap: 12px; }
.kf-kv { display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; }
.kf-kv:last-child { border-bottom: none; padding-bottom: 0; }
.kf-k { font-size: 14px; color: #64748b; }
.kf-v { font-size: 14px; font-weight: 600; color: #0f172a; }
.kf-view-all { font-size: 13px; font-weight: 600; color: #1d4ed8 !important; text-decoration: none !important; }
.kf-table { margin-bottom: 0; }
.kf-table thead th { background: #f8fafc; color: #475569; font-size: 12px; text-transform: uppercase; letter-spacing: 0.03em; border-bottom: 1px solid #e2e8f0; }
.kf-table tbody td { font-size: 14px; vertical-align: middle; color: #1e293b; }
.kf-empty { text-align: center; color: #64748b; padding: 24px 12px; font-size: 14px; }
/* Guided Tour Styles */
.kf-tour-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,0.55); z-index: 9998; display: flex; align-items: center; justify-content: center; padding: 16px; }
.kf-tour-modal { background: #fff; border-radius: 14px; max-width: 480px; width: 100%; box-shadow: 0 24px 48px rgba(0,0,0,0.28); overflow: hidden; }
.kf-tour-modal-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid #e2e8f0; }
.kf-tour-modal-head h3 { margin: 0; font-size: 17px; font-weight: 700; }
.kf-tour-x { background: transparent; border: none; font-size: 22px; line-height: 1; color: #64748b; cursor: pointer; }
.kf-tour-illustration { background: linear-gradient(135deg, #032d42 0%, #0a5275 100%); padding: 28px 20px; text-align: center; }
.kf-tour-pill { display: inline-block; background: #62d84e; color: #032d42; padding: 10px 16px; border-radius: 999px; font-weight: 700; font-size: 13px; box-shadow: 0 8px 20px rgba(0,0,0,0.2); }
.kf-tour-modal-desc { padding: 18px 20px 8px; margin: 0; font-size: 14px; color: #334155; line-height: 1.5; }
.kf-tour-modal-foot { display: flex; justify-content: flex-end; gap: 10px; padding: 14px 20px 18px; }
.kf-tour-spotlight { position: fixed; inset: 0; background: rgba(3,45,66,0.32); z-index: 9998; pointer-events: auto; }
.kf-tour-callout { position: fixed; background: #fff; border: 2px solid #62d84e; border-radius: 12px; padding: 14px 16px; width: 300px; max-width: calc(100vw - 24px); box-shadow: 0 16px 36px rgba(3,45,66,0.28); z-index: 9999; }
.kf-tour-callout-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.kf-tour-count { font-size: 12px; font-weight: 700; color: #032d42; }
.kf-tour-step-title { font-size: 15px; font-weight: 700; color: #032d42; margin-bottom: 4px; }
.kf-tour-step-desc { font-size: 13px; color: #334155; line-height: 1.45; margin-bottom: 12px; }
.kf-tour-callout-foot { display: flex; justify-content: flex-end; }
.kf-tour-ring { outline: 3px solid #62d84e !important; outline-offset: 4px; position: relative; z-index: 9999; box-shadow: 0 0 0 6px rgba(98,216,78,0.25); }
@media (max-width: 767px) {
  .kf-grid { grid-template-columns: 1fr; }
  .kf-actions { grid-template-columns: 1fr; }
  .kf-hero-title { font-size: 20px; }
  .kf-balance-val { font-size: 28px; }
}
`;

const HOME_SERVER = `
(function() {
  var userId = gs.getUserID();
  var uGr = new GlideRecord('sys_user');
  if (uGr.get(userId)) {
    data.userEmail = uGr.getValue('email') || uGr.getValue('user_name') || '';
  }

  var pGr = new GlideRecord('x_2327324_konnect_participant');
  pGr.addQuery('sys_user', userId);
  pGr.orderByDesc('sys_created_on');
  pGr.setLimit(1);
  pGr.query();

  if (!pGr.next()) {
    data.hasParticipant = false;
    data.eventName = 'KonnectFest 2026';
    return;
  }

  data.hasParticipant = true;
  var partId = pGr.getUniqueValue();
  var eventId = pGr.getValue('event');
  data.participantCode = pGr.getValue('participant_id_code') || pGr.getValue('number') || '';
  var pStatus = pGr.getValue('status') || 'active';
  data.participantStatusLabel = pStatus.charAt(0).toUpperCase() + pStatus.slice(1).replace(/_/g, ' ');
  data.eventName = pGr.getDisplayValue('event') || 'KonnectFest 2026';
  data.eventEnded = false;
  if (eventId) {
    var evGr = new GlideRecord('x_2327324_konnect_event');
    if (evGr.get(eventId)) {
      var evSt = (evGr.getValue('state') || '').toLowerCase();
      if (evSt === 'completed' || evSt === 'closed') {
        data.eventEnded = true;
      }
    }
  }

  // Dynamic Event Logo from sys_attachment
  data.eventLogoUrl = '';
  if (eventId) {
    var att = new GlideRecord('sys_attachment');
    att.addQuery('table_name', 'x_2327324_konnect_event');
    att.addQuery('table_sys_id', eventId);
    att.addQuery('content_type', 'STARTSWITH', 'image/');
    att.orderByDesc('sys_created_on');
    att.setLimit(1);
    att.query();
    if (att.next()) {
      data.eventLogoUrl = '/sys_attachment.do?sys_id=' + att.getUniqueValue();
    }
  }

  // Dynamic Wallet
  var wGr = new GlideRecord('x_2327324_konnect_wallet');
  wGr.addQuery('participant', partId);
  if (eventId) wGr.addQuery('event', eventId);
  wGr.orderByDesc('sys_created_on');
  wGr.setLimit(1);
  wGr.query();

  var avail = 0;
  data.walletNumber = 'Pending';
  data.walletStatus = 'active';
  data.walletStatusLabel = 'Active';
  if (wGr.next()) {
    avail = parseFloat(wGr.getValue('available_balance') || '0');
    data.walletNumber = wGr.getValue('number') || 'Active';
    data.walletStatus = wGr.getValue('status') || 'active';
    data.walletStatusLabel = data.walletStatus.charAt(0).toUpperCase() + data.walletStatus.slice(1);
    if (avail === 0) {
      var recGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
      recGr.addQuery('wallet', wGr.getUniqueValue());
      recGr.query();
      var netBal = 0;
      while (recGr.next()) {
        var et = recGr.getValue('entry_type') || '';
        var la = parseFloat(recGr.getValue('amount') || '0');
        if (et === 'top_up' || et === 'initial_credit' || et === 'refund_release') netBal += la;
        else if (et === 'purchase' || et === 'debit' || et === 'refund_reserve') netBal -= la;
      }
      netBal = Math.round(netBal * 100) / 100;
      if (netBal > 0) avail = netBal;
    }
  }
  data.availableBalanceFormatted = avail.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  data.topUpUrl = '/konnectfest?id=konnectfest_topup';

  // Recent Transactions (Purchase Tx + Top-ups merged)
  var rows = [];
  var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
  txGr.addQuery('participant', partId);
  txGr.orderByDesc('sys_created_on');
  txGr.setLimit(5);
  txGr.query();
  while (txGr.next()) {
    var amt = parseFloat(txGr.getValue('amount') || '0');
    var st = txGr.getValue('status') || '';
    var vName = txGr.getDisplayValue('vendor') || 'Event Stall';
    rows.push({
      sortKey: txGr.getValue('confirmed_at') || txGr.getValue('sys_created_on'),
      date: txGr.getDisplayValue('confirmed_at') || txGr.getDisplayValue('sys_created_on'),
      vendor: vName,
      items: txGr.getValue('item_description') || 'POS Purchase',
      amountPrefix: '-',
      amountFormatted: amt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      statusLabel: st.charAt(0).toUpperCase() + st.slice(1),
      isSuccess: (st === 'success' || st === 'completed')
    });
  }

  var ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
  ledGr.addQuery('participant', partId);
  ledGr.addQuery('entry_type', 'IN', 'top_up,initial_credit');
  ledGr.orderByDesc('sys_created_on');
  ledGr.setLimit(5);
  ledGr.query();
  while (ledGr.next()) {
    var lAmt = parseFloat(ledGr.getValue('amount') || '0');
    rows.push({
      sortKey: ledGr.getValue('sys_created_on'),
      date: ledGr.getDisplayValue('sys_created_on'),
      vendor: 'Wallet Top-Up',
      items: ledGr.getValue('description') || ledGr.getValue('notes') || 'UPI Coupon Credit',
      amountPrefix: '+',
      amountFormatted: lAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      statusLabel: 'Credited',
      isSuccess: true
    });
  }

  rows.sort(function(a, b) { return (b.sortKey || '').localeCompare(a.sortKey || ''); });
  data.recentTx = rows.slice(0, 5);
})();
`;

const HOME_CLIENT = `
function($scope, $timeout) {
  var c = this;
  var tourKey = 'kf_tour_seen_' + ((c.data && c.data.userEmail) || 'participant');
  c.eventEndedDismissed = false;
  c.tourPhase = (c.data && c.data.eventEnded) ? 'done' : (sessionStorage.getItem(tourKey) ? 'done' : 'welcome'); // 1 time per login session
  c.stepIndex = 0;
  c.calloutStyle = {};
  c.refreshing = false;
  c.copied = false;

  c.refreshBalance = function() {
    c.refreshing = true;
    c.server.update().then(function() {
      c.refreshing = false;
    }, function() {
      c.refreshing = false;
    });
  };
  var onShow = function() {
    if (!document.hidden) c.server.update();
  };
  window.addEventListener('pageshow', onShow);
  document.addEventListener('visibilitychange', onShow);
  $scope.$on('$destroy', function() {
    window.removeEventListener('pageshow', onShow);
    document.removeEventListener('visibilitychange', onShow);
  });

  c.copyWalletId = function() {
    if (navigator.clipboard && c.data && c.data.walletNumber) {
      navigator.clipboard.writeText(c.data.walletNumber);
      c.copied = true;
      $timeout(function() { c.copied = false; }, 1800);
    }
  };

  c.steps = [
    { id: 'kf-balance', title: 'Available Balance', desc: 'Your live KonnectFest digital coupon balance updates automatically after every top-up or purchase.' },
    { id: 'kf-topup', title: 'Top-up Wallet', desc: 'Click here to add digital coupons to your wallet anytime using UPI.' },
    { id: 'kf-scanpay', title: 'Scan & Pay', desc: 'Click here to open your browser camera, scan a vendor QR code, and confirm payment.' },
    { id: 'kf-history', title: 'Recent Transactions & History', desc: 'Track your stall purchases and wallet top-ups here, or click View All for full history.' }
  ];

  function clearRings() {
    var els = document.querySelectorAll('.kf-tour-ring');
    for (var i = 0; i < els.length; i++) els[i].classList.remove('kf-tour-ring');
  }

  function positionStep() {
    clearRings();
    var step = c.steps[c.stepIndex];
    c.currentStep = step;
    var el = document.getElementById(step.id);
    if (!el) return;
    el.classList.add('kf-tour-ring');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $timeout(function() {
      var rect = el.getBoundingClientRect();
      var top = rect.bottom + 12;
      if (top + 160 > window.innerHeight) top = Math.max(12, rect.top - 165);
      var left = Math.min(Math.max(12, rect.left), window.innerWidth - 316);
      c.calloutStyle = { top: top + 'px', left: left + 'px' };
    }, 150);
  }

  c.startTour = function() {
    c.tourPhase = 'welcome';
    c.stepIndex = 0;
    clearRings();
  };

  c.skipTour = function() {
    sessionStorage.setItem(tourKey, '1');
    c.tourPhase = 'done';
    clearRings();
  };

  c.beginSteps = function() {
    c.tourPhase = 'step';
    c.stepIndex = 0;
    $timeout(positionStep, 50);
  };

  c.nextStep = function() {
    if (c.stepIndex < c.steps.length - 1) {
      c.stepIndex++;
      $timeout(positionStep, 50);
    } else {
      c.skipTour();
    }
  };
}
`;

// ---------------------------------------------------------------------------
// 3. SCAN & PAY WIDGET (konnectfest-scan-pay) — Browser Camera Access!
// ---------------------------------------------------------------------------
const SCAN_HTML = `
<div class="kf-wrap">
  <div class="kf-scan-head">
    <a href="/konnectfest" class="kf-back"><i class="fa fa-arrow-left"></i> Back to Home</a>
    <h2>Scan &amp; Pay</h2>
  </div>

  <div class="kf-card kf-scan-card" ng-if="data.eventEnded">
    <div class="kf-alert" style="margin-top:0;">
      <i class="fa fa-calendar-times-o"></i>
      <span><strong>Event Ended:</strong> {{data.eventName || 'This event'}} has concluded. QR payments are no longer accepted.</span>
    </div>
    <div style="margin-top:14px;">
      <a href="/konnectfest" class="kf-btn kf-btn-primary">Back to Home</a>
    </div>
  </div>

  <div class="kf-card kf-scan-card" ng-if="!data.eventEnded">
    <div class="kf-cam-box" ng-show="!c.tx">
      <video id="kf-cam-video" playsinline autoplay muted class="kf-video" ng-show="c.cameraActive"></video>
      <div class="kf-cam-placeholder" ng-show="!c.cameraActive">
        <i class="fa fa-camera"></i>
        <p>{{c.cameraMsg || 'Allow camera access in your browser to scan the vendor QR code.'}}</p>
      </div>
      <div class="kf-cam-controls">
        <button type="button" class="kf-btn kf-btn-primary" ng-click="c.startCamera()" ng-if="!c.cameraActive">
          <i class="fa fa-video-camera"></i> Allow Camera &amp; Scan QR
        </button>
        <button type="button" class="kf-btn kf-btn-outline" ng-click="c.stopCamera()" ng-if="c.cameraActive">
          Stop Camera
        </button>
      </div>
    </div>

    <div class="kf-alert" ng-if="c.errorMsg" style="margin-top:14px;">
      <i class="fa fa-exclamation-triangle"></i> <span>{{c.errorMsg}}</span>
    </div>

    <!-- Purchase Confirmation Card -->
    <div ng-if="c.tx && !c.paidSuccess" class="kf-confirm-box">
      <h3>Confirm Purchase</h3>
      <div class="kf-kv-list" style="margin:14px 0 18px;">
        <div class="kf-kv"><span class="kf-k">Vendor</span><span class="kf-v">{{c.tx.vendor_name}}</span></div>
        <div class="kf-kv"><span class="kf-k">Items</span><span class="kf-v">{{c.tx.item_description}}</span></div>
        <div class="kf-kv"><span class="kf-k">Amount</span><span class="kf-v" style="font-size:20px;color:#0f294d;">₹{{c.tx.amount}}</span></div>
      </div>
      <div class="kf-actions">
        <button type="button" class="kf-btn kf-btn-outline" ng-click="c.resetScan()">Cancel</button>
        <button type="button" class="kf-btn kf-btn-primary" ng-click="c.confirmPay()" ng-disabled="c.paying">
          {{c.paying ? 'Processing...' : 'Confirm & Pay ₹' + c.tx.amount}}
        </button>
      </div>
    </div>

    <!-- Success Receipt -->
    <div ng-if="c.paidSuccess" class="kf-success-box">
      <div class="kf-success-icon"><i class="fa fa-check-circle"></i></div>
      <h3>Payment Successful!</h3>
      <p>Paid <strong>₹{{c.tx.amount}}</strong> to <strong>{{c.tx.vendor_name}}</strong>.</p>
      <a href="/konnectfest" class="kf-btn kf-btn-primary" style="margin-top:12px;">Back to Home</a>
    </div>
  </div>
</div>
`;

const SCAN_CSS = `
.kf-wrap { max-width: 680px; margin: 0 auto; padding: 20px 16px 40px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
.kf-scan-head { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.kf-scan-head h2 { margin: 0; font-size: 22px; font-weight: 800; }
.kf-back { color: #1d4ed8 !important; font-weight: 600; text-decoration: none !important; font-size: 14px; }
.kf-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px; box-shadow: 0 4px 14px rgba(15,23,42,0.05); }
.kf-video { width: 100%; max-height: 340px; border-radius: 12px; background: #000; object-fit: cover; }
.kf-cam-placeholder { background: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 36px 16px; text-align: center; color: #475569; }
.kf-cam-placeholder i { font-size: 36px; margin-bottom: 10px; color: #1e3a8a; }
.kf-cam-controls { margin-top: 14px; display: flex; justify-content: center; }
.kf-manual-box { margin-top: 20px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
.kf-manual-box label { font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 6px; display: block; }
.kf-manual-row { display: flex; gap: 8px; }
.kf-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; text-decoration: none !important; cursor: pointer; border: 1px solid transparent; }
.kf-btn-primary { background: #0f294d; color: #fff !important; }
.kf-btn-outline { background: #fff; color: #0f294d !important; border-color: #cbd5e1; }
.kf-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.kf-kv-list { display: flex; flex-direction: column; gap: 10px; }
.kf-kv { display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
.kf-k { color: #64748b; } .kf-v { font-weight: 600; }
.kf-alert { background: #fee2e2; color: #991b1b; padding: 12px; border-radius: 10px; font-size: 13px; }
.kf-success-box { text-align: center; padding: 20px 10px; }
.kf-success-icon { font-size: 48px; color: #16a34a; margin-bottom: 8px; }
`;

const SCAN_CLIENT = `
function($scope, $http, $timeout) {
  var c = this;
  c.cameraActive = false;
  c.cameraMsg = 'Requesting camera permission to scan QR...';
  c.errorMsg = '';
  c.tx = null;
  c.paidSuccess = false;
  var streamRef = null;
  var rafId = null;

  c.stopCamera = function() {
    if (rafId) cancelAnimationFrame(rafId);
    if (streamRef) {
      streamRef.getTracks().forEach(function(t) { t.stop(); });
      streamRef = null;
    }
    c.cameraActive = false;
  };

  function extractToken(raw) {
    if (!raw) return '';
    var m = raw.match(/qr_token=([^&]+)/i);
    if (m) return decodeURIComponent(m[1]);
    return raw.trim();
  }

  function ensureJsQr(cb) {
    if (window.jsQR) return cb();
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js';
    s.onload = cb;
    s.onerror = cb;
    document.head.appendChild(s);
  }

  var scanCanvas = null;
  var scanCtx = null;
  var lastScanAt = 0;

  function scanLoop(video) {
    if (!c.cameraActive) return;
    var now = Date.now();
    if (video.readyState >= 2 && now - lastScanAt >= 200) {
      lastScanAt = now;
      if ('BarcodeDetector' in window) {
        try {
          var detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          detector.detect(video).then(function(codes) {
            if (codes && codes.length > 0 && codes[0].rawValue) {
              var tok = extractToken(codes[0].rawValue);
              if (tok) {
                c.stopCamera();
                $scope.$applyAsync(function() { c.lookupToken(tok); });
                return;
              }
            }
            rafId = requestAnimationFrame(function() { scanLoop(video); });
          }).catch(function() {
            rafId = requestAnimationFrame(function() { scanLoop(video); });
          });
          return;
        } catch (_bdErr) {}
      }
      if (window.jsQR && video.videoWidth && video.videoHeight) {
        if (!scanCanvas) {
          scanCanvas = document.createElement('canvas');
          scanCtx = scanCanvas.getContext('2d');
        }
        scanCanvas.width = video.videoWidth;
        scanCanvas.height = video.videoHeight;
        scanCtx.drawImage(video, 0, 0, scanCanvas.width, scanCanvas.height);
        var imgData = scanCtx.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
        var code = window.jsQR(imgData.data, imgData.width, imgData.height);
        if (code && code.data) {
          var tok2 = extractToken(code.data);
          if (tok2) {
            c.stopCamera();
            $scope.$applyAsync(function() { c.lookupToken(tok2); });
            return;
          }
        }
      }
    }
    rafId = requestAnimationFrame(function() { scanLoop(video); });
  }

  c.startCamera = function() {
    c.errorMsg = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      c.cameraMsg = 'Camera API is not supported in this browser or requires HTTPS.';
      return;
    }
    if (!('BarcodeDetector' in window)) {
      ensureJsQr(function() {});
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(function(stream) {
        streamRef = stream;
        $scope.$applyAsync(function() {
          c.cameraActive = true;
          $timeout(function() {
            var v = document.getElementById('kf-cam-video');
            if (v) {
              v.srcObject = stream;
              v.play();
              scanLoop(v);
            }
          }, 100);
        });
      })
      .catch(function(err) {
        $scope.$applyAsync(function() {
          c.cameraActive = false;
          c.cameraMsg = 'Camera permission denied or unavailable (' + (err && err.message ? err.message : 'no camera') + '). Please allow camera access in your browser settings and tap Allow Camera & Scan QR.';
        });
      });
  };

  c.lookupToken = function(raw) {
    var tok = extractToken(raw);
    if (!tok) return;
    c.errorMsg = '';
    $http.get('/api/x_2327324_konnect/konnectfest/vendor/qr-details?qr_token=' + encodeURIComponent(tok))
      .then(function(resp) {
        var d = resp.data && resp.data.result ? resp.data.result : resp.data;
        if (d && d.valid && d.transaction) {
          var t = d.transaction;
          c.tx = {
            sysId: t.sysId,
            vendor_name: (t.vendorName || 'Vendor') + (t.stallNumber ? ' (' + t.stallNumber + ')' : ''),
            item_description: t.itemDescription || 'POS Purchase',
            amount: t.amount,
            qr_token: tok
          };
        } else {
          c.errorMsg = (d && d.message) || 'QR code expired or not found.';
        }
      }, function(err) {
        var msg = err && err.data && (err.data.message || (err.data.result && err.data.result.message));
        c.errorMsg = msg || 'QR code expired or not found. Please try again.';
      });
  };

  c.confirmPay = function() {
    if (!c.tx) return;
    c.paying = true;
    c.errorMsg = '';
    $http.post('/api/x_2327324_konnect/konnectfest/purchase/confirm', {
      transaction_sys_id: c.tx.sysId,
      qr_token: c.tx.qr_token
    })
      .then(function(resp) {
        c.paying = false;
        var d = resp.data && resp.data.result ? resp.data.result : resp.data;
        if (d && d.success) {
          c.paidSuccess = true;
        } else {
          c.errorMsg = (d && d.message) || 'Payment failed.';
        }
      }, function() {
        c.paying = false;
        c.errorMsg = 'Server error confirming purchase.';
      });
  };

  c.resetScan = function() {
    c.tx = null;
    c.paidSuccess = false;
    c.startCamera();
  };

  // Auto-request camera access on page open
  if (!(c.data && c.data.eventEnded)) {
    var qm = (window.location.search || '').match(/qr_token=([^&]+)/i);
    if (qm) {
      c.lookupToken(decodeURIComponent(qm[1]));
    } else {
      $timeout(c.startCamera, 50);
    }
  }

  $scope.$on('$destroy', c.stopCamera);
}
`;

// ---------------------------------------------------------------------------
// 4. HISTORY WIDGET (konnectfest-history)
// ---------------------------------------------------------------------------
const HISTORY_HTML = `
<div class="kf-wrap">
  <div class="kf-hist-head">
    <a href="/konnectfest" class="kf-back"><i class="fa fa-arrow-left"></i> Back to Home</a>
    <h2>Transaction &amp; Top-Up History</h2>
  </div>
  <div class="kf-spend-strip" ng-if="data.summary">
    <div class="kf-spend-chip"><span>Topped Up</span><strong>₹{{data.summary.toppedUp}}</strong></div>
    <div class="kf-spend-chip"><span>Total Spent</span><strong>₹{{data.summary.spent}}</strong></div>
    <div class="kf-spend-chip"><span>Favorite Stall</span><strong>{{data.summary.favVendor}}</strong></div>
  </div>
  <div class="kf-card">
    <div class="kf-filter-bar">
      <button type="button" class="kf-pill" ng-class="{'active': c.filter==='all'}" ng-click="c.filter='all'">All</button>
      <button type="button" class="kf-pill" ng-class="{'active': c.filter==='purchase'}" ng-click="c.filter='purchase'">Purchases</button>
      <button type="button" class="kf-pill" ng-class="{'active': c.filter==='topup'}" ng-click="c.filter='topup'">Top-Ups</button>
    </div>
    <div class="table-responsive" ng-if="c.filtered().length > 0">
      <table class="table kf-table">
        <thead>
          <tr><th>Date &amp; Time</th><th>Vendor / Type</th><th>Items / Notes</th><th>Amount</th><th>Status</th></tr>
        </thead>
        <tbody>
          <tr ng-repeat="tx in c.filtered() track by $index">
            <td>{{tx.date}}</td>
            <td><strong>{{tx.vendor}}</strong></td>
            <td>{{tx.items}}</td>
            <td><strong>{{tx.amountPrefix}}₹{{tx.amountFormatted}}</strong></td>
            <td><span class="kf-badge" ng-class="{'kf-badge-green': tx.isSuccess, 'kf-badge-amber': !tx.isSuccess}">{{tx.statusLabel}}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="kf-empty" ng-if="c.filtered().length === 0">No records found.</div>
  </div>
</div>
`;

const HISTORY_CSS = `
.kf-wrap { max-width: 1140px; margin: 0 auto; padding: 20px 16px 40px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
.kf-hist-head { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.kf-hist-head h2 { margin: 0; font-size: 22px; font-weight: 800; }
.kf-spend-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
.kf-spend-chip { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 3px; }
.kf-spend-chip span { font-size: 12px; color: #64748b; font-weight: 600; }
.kf-spend-chip strong { font-size: 16px; color: #032d42; font-weight: 800; }
@media (max-width: 767px) { .kf-spend-strip { grid-template-columns: 1fr; } }
.kf-back { color: #1d4ed8 !important; font-weight: 600; text-decoration: none !important; font-size: 14px; }
.kf-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; box-shadow: 0 4px 14px rgba(15,23,42,0.04); }
.kf-filter-bar { display: flex; gap: 8px; margin-bottom: 14px; }
.kf-pill { background: #f1f5f9; border: 1px solid #cbd5e1; color: #334155; padding: 6px 14px; border-radius: 999px; font-size: 13px; font-weight: 600; cursor: pointer; }
.kf-pill.active { background: #0f294d; color: #fff; border-color: #0f294d; }
.kf-table thead th { background: #f8fafc; color: #475569; font-size: 12px; text-transform: uppercase; }
.kf-badge { display: inline-flex; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
.kf-badge-green { background: #dcfce7; color: #166534; }
.kf-badge-amber { background: #fef3c7; color: #92400e; }
.kf-empty { text-align: center; color: #64748b; padding: 24px 12px; }
`;

const HISTORY_SERVER = `
(function() {
  var rows = [];
  var pGr = new GlideRecord('x_2327324_konnect_participant');
  pGr.addQuery('sys_user', gs.getUserID());
  pGr.orderByDesc('sys_created_on');
  pGr.setLimit(1);
  pGr.query();
  var totalSpent = 0;
  var totalToppedUp = 0;
  var vendorCounts = {};
  if (pGr.next()) {
    var partId = pGr.getUniqueValue();
    var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
    txGr.addQuery('participant', partId);
    txGr.orderByDesc('sys_created_on');
    txGr.setLimit(50);
    txGr.query();
    while (txGr.next()) {
      var amt = parseFloat(txGr.getValue('amount') || '0');
      var st = txGr.getValue('status') || '';
      var vName = txGr.getDisplayValue('vendor') || 'Vendor Stall';
      if (st === 'success' || st === 'completed') {
        totalSpent += amt;
        vendorCounts[vName] = (vendorCounts[vName] || 0) + 1;
      }
      rows.push({
        kind: 'purchase',
        sortKey: txGr.getValue('confirmed_at') || txGr.getValue('sys_created_on'),
        date: txGr.getDisplayValue('confirmed_at') || txGr.getDisplayValue('sys_created_on'),
        vendor: vName,
        items: txGr.getValue('item_description') || 'POS Purchase',
        amountPrefix: '-',
        amountFormatted: amt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        statusLabel: st.charAt(0).toUpperCase() + st.slice(1),
        isSuccess: (st === 'success' || st === 'completed')
      });
    }
    var ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
    ledGr.addQuery('participant', partId);
    ledGr.addQuery('entry_type', 'IN', 'top_up,initial_credit');
    ledGr.orderByDesc('sys_created_on');
    ledGr.setLimit(50);
    ledGr.query();
    while (ledGr.next()) {
      var lAmt = parseFloat(ledGr.getValue('amount') || '0');
      totalToppedUp += lAmt;
      rows.push({
        kind: 'topup',
        sortKey: ledGr.getValue('sys_created_on'),
        date: ledGr.getDisplayValue('sys_created_on'),
        vendor: 'Wallet Top-Up',
        items: ledGr.getValue('description') || ledGr.getValue('notes') || 'UPI Coupon Credit',
        amountPrefix: '+',
        amountFormatted: lAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        statusLabel: 'Credited',
        isSuccess: true
      });
    }
    rows.sort(function(a, b) { return (b.sortKey || '').localeCompare(a.sortKey || ''); });
  }
  var favVendor = 'None yet';
  var favCnt = 0;
  for (var vn in vendorCounts) {
    if (vendorCounts[vn] > favCnt) {
      favCnt = vendorCounts[vn];
      favVendor = vn;
    }
  }
  data.summary = {
    toppedUp: totalToppedUp.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    spent: totalSpent.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    favVendor: favVendor
  };
  data.rows = rows;
})();
`;

const HISTORY_CLIENT = `
function() {
  var c = this;
  c.filter = 'all';
  c.filtered = function() {
    if (c.filter === 'all') return c.data.rows || [];
    return (c.data.rows || []).filter(function(r) { return r.kind === c.filter; });
  };
}
`;

// ---------------------------------------------------------------------------
// 5. PROFILE & CHANGE PASSWORD WIDGET (konnectfest-profile)
// ---------------------------------------------------------------------------
const PROFILE_HTML = `
<div class="kf-wrap">
  <div class="kf-prof-head">
    <a href="/konnectfest" class="kf-back"><i class="fa fa-arrow-left"></i> Back to Home</a>
    <h2>My Profile &amp; Security</h2>
  </div>
  <div class="kf-grid">
    <div class="kf-card">
      <div class="kf-card-head">
        <div class="kf-card-title"><i class="fa fa-user"></i> Participant Details</div>
      </div>
      <div class="kf-kv-list">
        <div class="kf-kv"><span class="kf-k">Full Name</span><span class="kf-v">{{data.fullName}}</span></div>
        <div class="kf-kv"><span class="kf-k">Login Email</span><span class="kf-v">{{data.email}}</span></div>
        <div class="kf-kv"><span class="kf-k">Event</span><span class="kf-v">{{data.eventName}}</span></div>
        <div class="kf-kv"><span class="kf-k">Wallet ID</span><span class="kf-v">{{data.walletNumber}}</span></div>
      </div>
    </div>

    <div class="kf-card">
      <div class="kf-card-head">
        <div class="kf-card-title"><i class="fa fa-lock"></i> Change Password</div>
      </div>
      <form ng-submit="c.changePassword()">
        <div class="kf-field">
          <label>New Password</label>
          <input type="password" class="form-control" ng-model="c.newPassword" placeholder="Minimum 6 characters" required />
        </div>
        <div class="kf-field">
          <label>Confirm New Password</label>
          <input type="password" class="form-control" ng-model="c.confirmPassword" placeholder="Re-enter new password" required />
        </div>
        <div class="kf-msg-err" ng-if="c.errMsg">{{c.errMsg}}</div>
        <div class="kf-msg-ok" ng-if="c.okMsg">{{c.okMsg}}</div>
        <button type="submit" class="kf-btn kf-btn-primary" style="width:100%;margin-top:10px;" ng-disabled="c.saving">
          {{c.saving ? 'Updating...' : 'Update Password'}}
        </button>
      </form>
    </div>
  </div>
</div>
`;

const PROFILE_CSS = `
.kf-wrap { max-width: 1000px; margin: 0 auto; padding: 20px 16px 40px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
.kf-prof-head { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.kf-prof-head h2 { margin: 0; font-size: 22px; font-weight: 800; color: #032d42; }
.kf-back { color: #032d42 !important; font-weight: 600; text-decoration: none !important; font-size: 14px; }
.kf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.kf-card { background: #fff; border: 1px solid #dce3e8; border-radius: 14px; padding: 20px 22px; box-shadow: 0 4px 14px rgba(3,45,66,0.05); }
.kf-card-head { margin-bottom: 14px; }
.kf-card-title { font-size: 17px; font-weight: 700; color: #032d42; display: flex; align-items: center; gap: 8px; }
.kf-kv-list { display: flex; flex-direction: column; gap: 12px; }
.kf-kv { display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; }
.kf-kv:last-child { border-bottom: none; padding-bottom: 0; }
.kf-k { color: #64748b; } .kf-v { font-weight: 600; color: #032d42; }
.kf-field { margin-bottom: 12px; }
.kf-field label { display: block; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 5px; }
.kf-btn { display: inline-flex; align-items: center; justify-content: center; padding: 11px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer; border: none; }
.kf-btn-primary { background: #032d42; color: #fff !important; }
.kf-btn-primary:hover { background: #064463; color: #62d84e !important; }
.kf-msg-err { background: #fee2e2; color: #991b1b; padding: 10px; border-radius: 8px; font-size: 13px; margin-bottom: 8px; }
.kf-msg-ok { background: #dcfce7; color: #166534; padding: 10px; border-radius: 8px; font-size: 13px; margin-bottom: 8px; }
@media (max-width: 767px) { .kf-grid { grid-template-columns: 1fr; } }
`;

const PROFILE_SERVER = `
(function() {
  var userId = gs.getUserID();
  data.fullName = gs.getUserDisplayName() || gs.getUserName();
  data.email = '';
  data.eventName = 'KonnectFest 2026';
  data.walletNumber = 'Pending';

  var uGr = new GlideRecord('sys_user');
  if (uGr.get(userId)) {
    data.email = uGr.getValue('email') || uGr.getValue('user_name') || '';
  }

  var pGr = new GlideRecord('x_2327324_konnect_participant');
  pGr.addQuery('sys_user', userId);
  pGr.orderByDesc('sys_created_on');
  pGr.setLimit(1);
  pGr.query();
  if (pGr.next()) {
    data.eventName = pGr.getDisplayValue('event') || 'KonnectFest 2026';
  data.eventEnded = false;
  if (eventId) {
    var evGr = new GlideRecord('x_2327324_konnect_event');
    if (evGr.get(eventId)) {
      var evSt = (evGr.getValue('state') || '').toLowerCase();
      if (evSt === 'completed' || evSt === 'closed') {
        data.eventEnded = true;
      }
    }
  }
    var wGr = new GlideRecord('x_2327324_konnect_wallet');
    wGr.addQuery('participant', pGr.getUniqueValue());
    wGr.orderByDesc('sys_created_on');
    wGr.setLimit(1);
    wGr.query();
    if (wGr.next()) {
      data.walletNumber = wGr.getValue('number') || 'Active';
    }
  }

  if (input && input.action === 'change_password') {
    var np = (input.newPassword || '').trim();
    var cp = (input.confirmPassword || '').trim();
    if (np.length < 6) {
      data.pwError = 'Password must be at least 6 characters.';
      return;
    }
    if (np !== cp) {
      data.pwError = 'New password and confirmation do not match.';
      return;
    }
    var updU = new GlideRecord('sys_user');
    if (updU.get(userId)) {
      updU.user_password.setDisplayValue(np);
      updU.setValue('password_needs_reset', false);
      updU.update();
      if (pGr.isValidRecord()) {
        pGr.setValue('access_password', np);
        pGr.update();
      }
      data.pwSuccess = 'Password updated successfully! Use your new password on your next sign in.';
    } else {
      data.pwError = 'User account not found.';
    }
  }
})();
`;

const PROFILE_CLIENT = `
function() {
  var c = this;
  c.newPassword = '';
  c.confirmPassword = '';
  c.errMsg = '';
  c.okMsg = '';
  c.saving = false;

  c.changePassword = function() {
    c.errMsg = '';
    c.okMsg = '';
    if (!c.newPassword || c.newPassword.length < 6) {
      c.errMsg = 'Password must be at least 6 characters.';
      return;
    }
    if (c.newPassword !== c.confirmPassword) {
      c.errMsg = 'New password and confirmation do not match.';
      return;
    }
    c.saving = true;
    c.server.get({
      action: 'change_password',
      newPassword: c.newPassword,
      confirmPassword: c.confirmPassword
    }).then(function(resp) {
      c.saving = false;
      var d = resp.data || {};
      if (d.pwError) {
        c.errMsg = d.pwError;
      } else if (d.pwSuccess) {
        c.okMsg = d.pwSuccess;
        c.newPassword = '';
        c.confirmPassword = '';
      }
    }, function() {
      c.saving = false;
      c.errMsg = 'Failed to update password. Please try again.';
    });
  };
}
`;

async function createPageWithWidget(pageId, title, widgetId) {
    const pSysId = await upsert('sp_page', `id=${pageId}`, {
        id: pageId,
        title: title,
        public: false,
    });
    const contId = await upsert('sp_container', `sp_page=${pSysId}`, {
        sp_page: pSysId,
        order: 1,
        width: 'container-fluid',
    });
    const rowId = await upsert('sp_row', `sp_container=${contId}`, {
        sp_container: contId,
        order: 1,
    });
    const colId = await upsert('sp_column', `sp_row=${rowId}`, {
        sp_row: rowId,
        order: 1,
        size: 12,
    });
    await upsert('sp_instance', `sp_column=${colId}^sp_widget=${widgetId}`, {
        sp_column: colId,
        sp_widget: widgetId,
        order: 1,
    });
    return pSysId;
}

async function main() {
    console.log('1. Creating Header & Theme...');
    const headerId = await upsert('sp_header_footer', 'name=KonnectFest Participant Header', {
        name: 'KonnectFest Participant Header',
        id: 'konnectfest-header',
        template: HEADER_HTML,
        css: HEADER_CSS,
        script: HEADER_SERVER,
        client_script: `function($rootScope, $location) {
          var c = this;
          c.menuOpen = false;
          function syncActivePage() {
            var idParam = ($location.search() && $location.search().id) ? $location.search().id : '';
            if (!idParam) {
              var m = (window.location.search || '').match(/[?&]id=([^&]+)/);
              idParam = m ? decodeURIComponent(m[1]) : 'konnectfest_home';
            }
            c.activePage = idParam || 'konnectfest_home';
          }
          syncActivePage();
          $rootScope.$on('$locationChangeSuccess', syncActivePage);
        }`,
    });

    const themeId = await upsert('sp_theme', 'name=KonnectFest Participant Theme', {
        name: 'KonnectFest Participant Theme',
        header: headerId,
        navbar_fixed: true,
        css_variables: '$body-bg: #f5f7f8;',
    });

    console.log('2. Creating Widgets...');
    const wHomeId = await upsert('sp_widget', 'id=konnectfest-participant-home', {
        name: 'KonnectFest Participant Home',
        id: 'konnectfest-participant-home',
        template: HOME_HTML,
        css: HOME_CSS,
        script: HOME_SERVER,
        client_script: HOME_CLIENT,
    });

    const EVENT_CHECK_SERVER = `
(function() {
  data.eventEnded = false;
  data.eventName = 'KonnectFest 2026';
  var userId = gs.getUserID();
  var pGr = new GlideRecord('x_2327324_konnect_participant');
  pGr.addQuery('sys_user', userId);
  pGr.orderByDesc('sys_created_on');
  pGr.setLimit(1);
  pGr.query();
  if (pGr.next()) {
    data.eventName = pGr.getDisplayValue('event') || 'KonnectFest 2026';
    var evId = pGr.getValue('event');
    if (evId) {
      var evGr = new GlideRecord('x_2327324_konnect_event');
      if (evGr.get(evId)) {
        var evSt = (evGr.getValue('state') || '').toLowerCase();
        if (evSt === 'completed' || evSt === 'closed') {
          data.eventEnded = true;
        }
      }
    }
  }
})();
`;

    const wScanId = await upsert('sp_widget', 'id=konnectfest-scan-pay', {
        name: 'KonnectFest Scan & Pay',
        id: 'konnectfest-scan-pay',
        template: SCAN_HTML,
        css: SCAN_CSS,
        script: EVENT_CHECK_SERVER,
        client_script: SCAN_CLIENT,
    });

    const wHistId = await upsert('sp_widget', 'id=konnectfest-history', {
        name: 'KonnectFest Transaction History',
        id: 'konnectfest-history',
        template: HISTORY_HTML,
        css: HISTORY_CSS,
        script: HISTORY_SERVER,
        client_script: HISTORY_CLIENT,
    });

    const wProfId = await upsert('sp_widget', 'id=konnectfest-profile', {
        name: 'KonnectFest Participant Profile',
        id: 'konnectfest-profile',
        template: PROFILE_HTML,
        css: PROFILE_CSS,
        script: PROFILE_SERVER,
        client_script: PROFILE_CLIENT,
    });

    const wTopupId = await upsert('sp_widget', 'id=konnectfest-topup', {
        name: 'KonnectFest Wallet Top-Up Wrapper',
        id: 'konnectfest-topup',
        template: '<div class="kf-topup-frame-wrap"><div ng-if="data.eventEnded" style="background:#fef2f2;color:#991b1b;border:1px solid #fecaca;padding:18px;border-radius:14px;font-family:sans-serif;"><h3 style="margin:0 0 8px;">Event Has Ended</h3><p style="margin:0 0 12px;">{{data.eventName}} has concluded. Wallet top-ups are no longer available.</p><a href="/konnectfest" style="display:inline-block;background:#0f294d;color:#fff;padding:10px 16px;border-radius:10px;text-decoration:none;font-weight:600;">Back to Home</a></div><iframe ng-if="!data.eventEnded" id="kfTopupFrame" src="/x_2327324_konnect_gateway_pay.do?return_url=%2Fkonnectfest" class="kf-topup-frame" scrolling="no" title="KonnectFest Wallet Top-Up"></iframe></div>',
        css: '.kf-topup-frame-wrap{max-width:680px;margin:10px auto 32px;padding:0 12px;}.kf-topup-frame{width:100%;min-height:820px;height:820px;border:none;border-radius:16px;overflow:hidden;background:transparent;display:block;}',
        script: EVENT_CHECK_SERVER,
        client_script: `function() {
          window.addEventListener('message', function(ev) {
            if (ev && ev.data && ev.data.type === 'kfTopupHeight' && ev.data.height) {
              var f = document.getElementById('kfTopupFrame');
              if (f) f.style.height = Math.max(ev.data.height, 820) + 'px';
            }
          });
        }`,
    });

    console.log('3. Creating Pages...');
    const homePageId = await createPageWithWidget('konnectfest_home', 'KonnectFest Participant Home', wHomeId);
    await createPageWithWidget('konnectfest_scan', 'KonnectFest Scan & Pay', wScanId);
    await createPageWithWidget('konnectfest_history', 'KonnectFest History', wHistId);
    await createPageWithWidget('konnectfest_profile', 'KonnectFest Profile & Password', wProfId);
    await createPageWithWidget('konnectfest_topup', 'KonnectFest Wallet Top-Up', wTopupId);

    console.log('4. Creating Service Portal /konnectfest...');
    const portalId = await upsert('sp_portal', 'url_suffix=konnectfest', {
        title: 'KonnectFest Participant Portal',
        url_suffix: 'konnectfest',
        homepage: homePageId,
        theme: themeId,
        default: false,
    });

    console.log('Service Portal ready! sys_id =', portalId, 'URL =', INSTANCE + '/konnectfest');
}

main().catch(err => {
    console.error('Setup failed:', err);
    process.exit(1);
});
