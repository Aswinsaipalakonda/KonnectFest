import { UiPage } from '@servicenow/sdk/core'
import { SHARED_CLIENT_JS } from './ui_helpers'

const VENDOR_POS_HTML = `<?xml version="1.0" encoding="utf-8" ?>
<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide" xmlns:j2="null" xmlns:g2="null">
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>KonnectFest Vendor POS</title>
<style>
:root {
    --sn-navy: #032d42;
    --sn-navy-dark: #022130;
    --sn-green: #62d84e;
    --sn-green-hover: #52c63f;
    --bg: #f4f7f9;
    --card: #ffffff;
    --text: #0f172a;
    --muted: #64748b;
    --border: #e2e8f0;
    --accent-blue: #0284c7;
    --danger: #dc2626;
    --success: #059669;
}
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif; }
body { background: var(--bg); color: var(--text); line-height: 1.45; min-height: 100vh; }

/* Top Navy Bar */
.pos-topbar {
    background: var(--sn-navy);
    color: #ffffff;
    padding: 12px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
}
.pos-brand {
    display: flex;
    align-items: center;
    gap: 14px;
}
.event-logo-img {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    object-fit: cover;
    background: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.25);
    display: none;
    flex-shrink: 0;
}
.event-logo-fallback {
    width: 42px;
    height: 42px;
    border-radius: 10px;
    background: var(--sn-green);
    color: var(--sn-navy);
    font-size: 16px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.pos-title-wrap h1 {
    font-size: 16px;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
}
.pos-sub {
    font-size: 12px;
    color: #cbd5e1;
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
}
.status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--sn-green);
    display: inline-block;
}
.btn-back-ws {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.35);
    color: #ffffff;
    text-decoration: none;
    font-size: 13px;
    font-weight: 600;
    transition: background 0.15s;
}
.btn-back-ws:hover { background: rgba(255, 255, 255, 0.22); }

/* Sub-Nav Tabs */
.subnav-bar {
    background: #ffffff;
    border-bottom: 1px solid var(--border);
    padding: 0 24px;
    display: flex;
    align-items: center;
    gap: 6px;
}
.subnav-tab {
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 12px 16px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--muted);
    cursor: pointer;
    transition: all 0.15s;
}
.subnav-tab:hover { color: var(--sn-navy); }
.subnav-tab.active {
    color: var(--sn-navy);
    border-bottom-color: var(--sn-navy);
    background: #f8fafc;
}

/* Main Content */
.pos-container {
    max-width: 1240px;
    margin: 22px auto;
    padding: 0 20px 40px;
}
.alert {
    padding: 11px 16px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 16px;
    display: none;
}
.alert-success { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
.alert-error { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
.alert-info { background: #e0f2fe; color: #075985; border: 1px solid #bae6fd; }

/* POS 2-Column Layout */
.pos-grid {
    display: grid;
    grid-template-columns: 1.55fr 1fr;
    gap: 20px;
    align-items: start;
}
@media (max-width: 900px) {
    .pos-grid { grid-template-columns: 1fr; }
}
.panel-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}
.catalog-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 14px;
}
.catalog-head h2 {
    font-size: 16px;
    font-weight: 700;
    color: var(--sn-navy);
}
.catalog-head p {
    font-size: 12.5px;
    color: var(--muted);
    margin-top: 2px;
}
.search-input {
    width: 220px;
    max-width: 100%;
    padding: 8px 12px;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 13px;
    background: #ffffff;
    color: var(--text);
}
.search-input:focus { outline: none; border-color: var(--sn-navy); }

/* Category Pills */
.cat-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;
}
.cat-pill {
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: #ffffff;
    color: var(--text);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.15s;
}
.cat-pill:hover { border-color: #94a3b8; }
.cat-pill.active {
    background: var(--sn-green);
    border-color: var(--sn-green);
    color: var(--sn-navy);
}

/* Menu Grid */
.menu-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}
@media (max-width: 620px) {
    .menu-grid { grid-template-columns: 1fr; }
}
.menu-card {
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px 16px;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
    transition: border-color 0.15s, box-shadow 0.15s;
}
.menu-card.selected {
    border-color: var(--sn-green);
    box-shadow: 0 0 0 2px rgba(98, 216, 78, 0.22);
}
.item-cat-badge {
    display: inline-block;
    padding: 2px 9px;
    border-radius: 999px;
    background: #e0f2fe;
    color: #0369a1;
    font-size: 11px;
    font-weight: 700;
    margin-bottom: 6px;
}
.item-name {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--text);
}
.item-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}
.item-price {
    font-size: 15px;
    font-weight: 800;
    color: var(--text);
}
.stepper {
    display: inline-flex;
    align-items: center;
    gap: 10px;
}
.step-btn {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: #ffffff;
    color: var(--text);
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.step-btn:hover { background: #f1f5f9; }
.step-val {
    min-width: 16px;
    text-align: center;
    font-size: 13.5px;
    font-weight: 700;
}

/* Right Cart Panel */
.order-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
}
.order-head h2 {
    font-size: 15.5px;
    font-weight: 700;
    color: var(--sn-navy);
}
.btn-clear-link {
    background: transparent;
    border: none;
    color: var(--muted);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
}
.btn-clear-link:hover { color: var(--danger); }
.cart-list {
    min-height: 36px;
    margin-bottom: 14px;
}
.cart-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 7px 0;
    border-bottom: 1px dashed var(--border);
    font-size: 13.5px;
}
.total-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 0 12px;
    border-top: 1px solid var(--border);
}
.total-label {
    font-size: 14.5px;
    font-weight: 700;
    color: var(--sn-navy);
}
.total-val {
    font-size: 20px;
    font-weight: 800;
    color: var(--sn-navy);
}
.btn-generate-qr {
    width: 100%;
    padding: 12px 16px;
    border: none;
    border-radius: 8px;
    background: var(--sn-green);
    color: var(--sn-navy);
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.15s;
}
.btn-generate-qr:hover:not(:disabled) { background: var(--sn-green-hover); }
.btn-generate-qr:disabled { opacity: 0.6; cursor: not-allowed; }

/* Active QR Panel */
.qr-active-box {
    display: none;
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid var(--border);
    text-align: center;
}
.qr-frame {
    display: inline-flex;
    padding: 12px;
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 12px;
    margin: 10px 0;
}
.status-pill {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 800;
    text-transform: uppercase;
}
.status-pending { background: #fef3c7; color: #92400e; }
.status-confirmed { background: #d1fae5; color: #065f46; }
.status-expired { background: #fee2e2; color: #991b1b; }
.progress-track {
    width: 100%;
    height: 7px;
    background: #e2e8f0;
    border-radius: 999px;
    overflow: hidden;
    margin-top: 6px;
}
.progress-fill {
    height: 100%;
    background: var(--sn-green);
    transition: width 0.3s linear;
}
.ai-chip {
    margin-top: 14px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    font-size: 12px;
    color: var(--sn-navy);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}

/* Manage Selling Items Tab */
.manage-wrap {
    max-width: 960px;
    margin: 0 auto;
}
.add-form-grid {
    display: grid;
    grid-template-columns: 1.6fr 0.8fr 1fr;
    gap: 12px;
    margin-top: 12px;
    margin-bottom: 14px;
}
@media (max-width: 680px) {
    .add-form-grid { grid-template-columns: 1fr; }
}
.form-input {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 13.5px;
    color: var(--text);
    background: #ffffff;
}
.form-input:focus { outline: none; border-color: var(--sn-navy); }
.btn-add-save {
    padding: 10px 20px;
    border: none;
    border-radius: 8px;
    background: #16a34a;
    color: #ffffff;
    font-size: 13.5px;
    font-weight: 700;
    cursor: pointer;
    margin-bottom: 18px;
}
.btn-add-save:hover { background: #15803d; }
.manage-item-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 16px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: #ffffff;
    margin-bottom: 10px;
}
.manage-item-title {
    font-size: 14px;
    font-weight: 700;
    color: var(--text);
}
.manage-item-cat {
    font-weight: 500;
    color: var(--muted);
    font-size: 13px;
}
.manage-item-price {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--accent-blue);
    margin-top: 2px;
}
.btn-edit {
    padding: 7px 14px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: #ffffff;
    color: var(--sn-navy);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
}
.btn-edit:hover { background: #f1f5f9; border-color: #cbd5e1; }
.btn-save-inline {
    padding: 7px 14px;
    border: none;
    border-radius: 8px;
    background: #16a34a;
    color: #ffffff;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
}
.btn-save-inline:hover { background: #15803d; }
.edit-inline-grid {
    display: grid;
    grid-template-columns: 1.5fr 0.7fr 1fr auto;
    gap: 10px;
    width: 100%;
    align-items: center;
}
@media (max-width: 680px) {
    .edit-inline-grid { grid-template-columns: 1fr; }
}
.btn-remove {
    padding: 7px 14px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: #ffffff;
    color: var(--danger);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
}
.btn-remove:hover { background: #fef2f2; border-color: #fecaca; }
</style>
</head>
<body>

<header class="pos-topbar">
    <div class="pos-brand">
        <img id="eventLogoImg" class="event-logo-img" alt="Event Logo" />
        <div id="eventLogoFallback" class="event-logo-fallback">KF</div>
        <div class="pos-title-wrap">
            <h1>KonnectFest Vendor POS</h1>
            <div class="pos-sub">
                <span class="status-dot"></span>
                <span id="posHeaderSub">Loading stall context...</span>
            </div>
        </div>
    </div>
    <a href="/x/2327324/konnectfest-vendor/home" target="_top" class="btn-back-ws">&#8592; Back to Vendor Workspace</a>
</header>

<nav class="subnav-bar">
    <button type="button" id="tabBtnPos" class="subnav-tab active" onclick="switchPosTab('pos')">POS &amp; 120s QR</button>
    <button type="button" id="tabBtnManage" class="subnav-tab" onclick="switchPosTab('manage')">Manage Selling Items</button>
</nav>

<main class="pos-container">
    <div id="posBanner" class="alert"></div>

    <!-- TAB 1: POS & 120s QR -->
    <div id="viewPosTab" class="pos-grid">
        <section class="panel-card">
            <div class="catalog-head">
                <div>
                    <h2>Catalog &#8211; Selling Items</h2>
                    <p>Add items to cart and generate a dynamic QR (valid for 120 seconds).</p>
                </div>
                <input id="itemSearchInput" class="search-input" type="text" placeholder="Search items..." oninput="onSearchItems(this.value)" />
            </div>

            <div id="categoryPills" class="cat-pills"></div>
            <div id="menuGrid" class="menu-grid"></div>
        </section>

        <section class="panel-card">
            <div class="order-head">
                <h2 id="orderCountTitle">Current Order (0 Items)</h2>
                <button type="button" class="btn-clear-link" onclick="clearCart()">Clear All</button>
            </div>

            <div id="cartItemsList" class="cart-list">
                <div style="color:var(--muted); font-size:13px;">No items selected yet.</div>
            </div>

            <div class="total-row">
                <span class="total-label">Total Amount</span>
                <span id="cartTotalAmt" class="total-val">₹0.00</span>
            </div>

            <button type="button" id="btnGenerateQr" class="btn-generate-qr" onclick="generatePosQr()" disabled="disabled">Generate QR (Valid 120s)</button>

            <div id="qrActivePanel" class="qr-active-box">
                <div style="margin-bottom:6px;">
                    <span id="txStatusBadge" class="status-pill status-pending">PENDING</span>
                </div>
                <div id="qrSvgBox" class="qr-frame"></div>
                <div style="font-size:13px; margin-top:4px;">
                    <div>Transaction ID: <strong id="txCodeText">TXN-...</strong></div>
                    <div style="margin-top:3px;">Amount: <strong id="txAmtText">₹0.00</strong></div>
                    <div id="txParticipantInfo" style="margin-top:4px; color:var(--success); font-weight:700;"></div>
                </div>
                <div style="margin-top:10px;">
                    <div style="font-size:12.5px; font-weight:700;">Time Remaining: <span id="countdownText">120s</span></div>
                    <div class="progress-track">
                        <div id="countdownBar" class="progress-fill" style="width:100%;"></div>
                    </div>
                </div>
            </div>

            <div class="ai-chip">
                <span><strong>AI Stall Insights:</strong> <span id="aiStallText">Analyzing stall orders...</span></span>
                <button type="button" class="btn-clear-link" style="color:var(--sn-navy);" onclick="loadVendorAiInsights()">Refresh</button>
            </div>
        </section>
    </div>

    <!-- TAB 2: MANAGE SELLING ITEMS -->
    <div id="viewManageTab" class="manage-wrap" style="display:none;">
        <section class="panel-card">
            <h2 style="font-size:16px; font-weight:700; color:var(--sn-navy);">Add Selling Item</h2>
            <div class="add-form-grid">
                <input id="newItemName" class="form-input" type="text" placeholder="Item Name (e.g. Veg Sandwich)" />
                <input id="newItemPrice" class="form-input" type="number" min="1" step="1" placeholder="Price (INR)" />
                <input id="newItemCat" class="form-input" type="text" value="Food" placeholder="Category (Food)" />
            </div>
            <button type="button" class="btn-add-save" onclick="addAndSaveItem()">+ Add &amp; Save Item</button>

            <div id="manageItemsList"></div>
        </section>
    </div>
</main>

<script>
if (!window.g_ck || String(window.g_ck).indexOf('$' + '[') === 0) {
    window.g_ck = (window.parent ? window.parent.g_ck : '') || (window.top ? window.top.g_ck : '') || '';
}
${SHARED_CLIENT_JS}
var _origApiHeaders = apiHeaders;
apiHeaders = function(isJson) {
    var h = {};
    if (isJson) h['Content-Type'] = 'application/json';
    var tok = window.g_ck || (window.parent ? window.parent.g_ck : '') || (window.top ? window.top.g_ck : '') || '';
    if (tok && String(tok).indexOf('$' + '[') !== 0) h['X-UserToken'] = tok;
    return h;
};

var vendorCtx = null;
var menuItems = [];
var cartQty = {};
var activeCategory = 'ALL';
var searchQuery = '';
var activeTxSysId = '';
var countdownTimer = null;
var pollTimer = null;
var totalQrSeconds = 120;
var remainingSeconds = 0;

function esc(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function cleanItemName(raw) {
    return String(raw || '').replace(/^[\\u0080-\\uFFFF\\sâœ¨]+/g, function(m) {
        return /[A-Za-z0-9]/.test(m) ? m : '';
    }).trim() || String(raw || '');
}

function switchPosTab(tab) {
    var posView = document.getElementById('viewPosTab');
    var manView = document.getElementById('viewManageTab');
    var btnPos = document.getElementById('tabBtnPos');
    var btnMan = document.getElementById('tabBtnManage');
    if (tab === 'manage') {
        posView.style.display = 'none';
        manView.style.display = 'block';
        btnPos.className = 'subnav-tab';
        btnMan.className = 'subnav-tab active';
        renderManageItemsList();
    } else {
        manView.style.display = 'none';
        posView.style.display = 'grid';
        btnMan.className = 'subnav-tab';
        btnPos.className = 'subnav-tab active';
        renderCategoryPills();
        renderMenuGrid();
    }
}

function initVendorPos() {
    fetch('/api/x_2327324_konnect/konnectfest/vendor/context?_t=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
        .then(function(r) { return r.json(); })
        .then(function(res) {
            var d = res.result || res;
            if (!d.success) {
                showBanner('posBanner', d.message || 'Unable to load vendor context.', 'error');
                return;
            }
            vendorCtx = d;
            totalQrSeconds = parseInt(d.qrExpirySeconds || 120, 10) || 120;
            var v = d.vendor || {};
            var ev = d.event || {};
            var stallNum = v.stall_number ? ' (Stall ' + v.stall_number + ')' : '';
            var subText = (v.name || 'Vendor Stall') + stallNum + ' \u2022 ' + (ev.name || 'KonnectFest 2026');
            document.getElementById('posHeaderSub').textContent = subText;
            var logoEl = document.getElementById('eventLogoImg');
            var fallbackEl = document.getElementById('eventLogoFallback');
            if (ev.logo_url && logoEl) {
                logoEl.src = ev.logo_url;
                logoEl.style.display = 'block';
                if (fallbackEl) fallbackEl.style.display = 'none';
                logoEl.onerror = function() {
                    logoEl.style.display = 'none';
                    if (fallbackEl) fallbackEl.style.display = 'inline-flex';
                };
            }
            loadMenuItems();
        })
        .catch(function(err) {
            showBanner('posBanner', 'Failed to load vendor POS context: ' + err.message, 'error');
        });
}

function loadMenuItems() {
    var vid = vendorCtx && vendorCtx.vendor ? vendorCtx.vendor.sys_id : '';
    fetch('/api/x_2327324_konnect/konnectfest/vendor/menu?vendor_sys_id=' + encodeURIComponent(vid) + '&_t=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
        .then(function(r) { return r.json(); })
        .then(function(res) {
            var d = res.result || res;
            menuItems = d.items || [];
            renderCategoryPills();
            renderMenuGrid();
            renderCart();
            renderManageItemsList();
        })
        .catch(function(err) {
            showBanner('posBanner', 'Failed to load menu items: ' + err.message, 'error');
        });
}

function renderCategoryPills() {
    var box = document.getElementById('categoryPills');
    if (!box) return;
    var counts = {};
    var cats = [];
    menuItems.forEach(function(it) {
        var c = (it.category || 'Menu').trim();
        if (!counts[c]) {
            counts[c] = 0;
            cats.push(c);
        }
        counts[c]++;
    });
    if (activeCategory !== 'ALL' && !counts[activeCategory]) {
        activeCategory = 'ALL';
    }
    var html = '<button type="button" class="cat-pill' + (activeCategory === 'ALL' ? ' active' : '') + '" onclick="selectCategory(\\'ALL\\')">All Items (' + menuItems.length + ')</button>';
    cats.forEach(function(c) {
        html += '<button type="button" class="cat-pill' + (activeCategory === c ? ' active' : '') + '" onclick="selectCategory(\\'' + esc(c) + '\\')">' + esc(c) + ' (' + counts[c] + ')</button>';
    });
    box.innerHTML = html;
}

function selectCategory(cat) {
    activeCategory = cat || 'ALL';
    renderCategoryPills();
    renderMenuGrid();
}

function onSearchItems(val) {
    searchQuery = String(val || '').trim().toLowerCase();
    renderMenuGrid();
}

function renderMenuGrid() {
    var grid = document.getElementById('menuGrid');
    if (!menuItems || menuItems.length === 0) {
        grid.innerHTML = '<div style="color:var(--muted); font-size:13px; grid-column:1/-1;">No selling items configured. Open <strong>Manage Selling Items</strong> tab to add items.</div>';
        return;
    }
    var filtered = menuItems.filter(function(item) {
        var c = (item.category || 'Menu').trim();
        if (activeCategory !== 'ALL' && c !== activeCategory) return false;
        if (searchQuery) {
            var hay = (cleanItemName(item.name) + ' ' + c).toLowerCase();
            if (hay.indexOf(searchQuery) === -1) return false;
        }
        return true;
    });
    if (filtered.length === 0) {
        grid.innerHTML = '<div style="color:var(--muted); font-size:13px; grid-column:1/-1;">No matching items found.</div>';
        return;
    }
    var html = '';
    filtered.forEach(function(item) {
        var q = cartQty[item.id] || 0;
        var displayName = cleanItemName(item.name);
        html += '<div class="menu-card' + (q > 0 ? ' selected' : '') + '">' +
            '<div>' +
                '<span class="item-cat-badge">' + esc(item.category || 'Menu') + '</span>' +
                '<div class="item-name">' + esc(displayName) + '</div>' +
            '</div>' +
            '<div class="item-footer">' +
                '<span class="item-price">\u20b9' + Number(item.price || 0) + '</span>' +
                '<div class="stepper">' +
                    '<button type="button" class="step-btn" onclick="changeQty(\\'' + esc(item.id) + '\\', -1)">-</button>' +
                    '<span class="step-val">' + q + '</span>' +
                    '<button type="button" class="step-btn" onclick="changeQty(\\'' + esc(item.id) + '\\', 1)">+</button>' +
                '</div>' +
            '</div>' +
        '</div>';
    });
    grid.innerHTML = html;
}

function changeQty(itemId, delta) {
    var cur = cartQty[itemId] || 0;
    var next = Math.max(0, cur + delta);
    if (next === 0) delete cartQty[itemId];
    else cartQty[itemId] = next;
    renderMenuGrid();
    renderCart();
}

function clearCart() {
    cartQty = {};
    renderMenuGrid();
    renderCart();
}

function getSelectedLineItems() {
    var lines = [];
    var total = 0;
    var itemCount = 0;
    menuItems.forEach(function(item) {
        var q = cartQty[item.id] || 0;
        if (q > 0) {
            var price = parseFloat(item.price || 0);
            lines.push({ id: item.id, name: cleanItemName(item.name), qty: q, price: price });
            total += q * price;
            itemCount += q;
        }
    });
    return { lines: lines, total: Math.round(total * 100) / 100, itemCount: itemCount };
}

function renderCart() {
    var summary = getSelectedLineItems();
    var box = document.getElementById('cartItemsList');
    var totalEl = document.getElementById('cartTotalAmt');
    var titleEl = document.getElementById('orderCountTitle');
    var btn = document.getElementById('btnGenerateQr');

    titleEl.textContent = 'Current Order (' + summary.itemCount + ' Items)';
    totalEl.textContent = formatINR(summary.total);
    btn.disabled = summary.lines.length === 0 || summary.total <= 0;

    if (summary.lines.length === 0) {
        box.innerHTML = '<div style="color:var(--muted); font-size:13px;">No items selected yet.</div>';
        return;
    }

    var html = '';
    summary.lines.forEach(function(it) {
        html += '<div class="cart-row">' +
            '<span><strong>' + it.qty + 'x</strong> ' + esc(it.name) + '</span>' +
            '<strong>' + formatINR(it.qty * it.price) + '</strong>' +
        '</div>';
    });
    box.innerHTML = html;
}

function stopActiveTimers() {
    if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

function generatePosQr() {
    if (!vendorCtx || !vendorCtx.vendor || !vendorCtx.event) {
        return showBanner('posBanner', 'Vendor stall or event context missing.', 'error');
    }
    var summary = getSelectedLineItems();
    if (summary.lines.length === 0 || summary.total <= 0) {
        return showBanner('posBanner', 'Select at least one item before generating a QR.', 'error');
    }

    var btn = document.getElementById('btnGenerateQr');
    btn.disabled = true;
    btn.textContent = 'Generating 120s QR...';

    fetch('/api/x_2327324_konnect/konnectfest/vendor/pos-qr', {
        credentials: 'same-origin',
        method: 'POST',
        headers: apiHeaders(true),
        body: JSON.stringify({
            event_sys_id: vendorCtx.event.sys_id,
            vendor_sys_id: vendorCtx.vendor.sys_id,
            line_items: summary.lines,
            total_amount: summary.total
        })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        btn.disabled = false;
        btn.textContent = 'Generate QR (Valid 120s)';
        var d = res.result || res;
        if (!d.success) {
            showBanner('posBanner', d.message || 'Failed to generate QR.', 'error');
            return;
        }
        startQrDisplay(d);
    })
    .catch(function(err) {
        btn.disabled = false;
        btn.textContent = 'Generate QR (Valid 120s)';
        showBanner('posBanner', 'QR generation error: ' + err.message, 'error');
    });
}

function startQrDisplay(d) {
    stopActiveTimers();
    activeTxSysId = d.transactionSysId || '';
    totalQrSeconds = parseInt(d.expirySeconds || 120, 10) || 120;
    remainingSeconds = totalQrSeconds;

    document.getElementById('qrActivePanel').style.display = 'block';
    document.getElementById('txParticipantInfo').textContent = '';

    var badge = document.getElementById('txStatusBadge');
    badge.className = 'status-pill status-pending';
    badge.textContent = 'PENDING';

    var txnLabel = d.transactionId || ('TXN-' + (d.transactionSysId || '').slice(0, 8));
    document.getElementById('txCodeText').textContent = txnLabel;
    document.getElementById('txAmtText').textContent = formatINR(d.amount || 0);

    var qrPayload = d.confirmUrl || d.qrToken || '';
    renderQRCode(document.getElementById('qrSvgBox'), qrPayload, 5);
    updateCountdownUi();

    countdownTimer = setInterval(function() {
        remainingSeconds--;
        if (remainingSeconds <= 0) {
            remainingSeconds = 0;
            updateCountdownUi();
            stopActiveTimers();
            pollTransactionStatus(true);
            return;
        }
        updateCountdownUi();
    }, 1000);

    pollTimer = setInterval(function() {
        pollTransactionStatus(false);
    }, 2000);
}

function updateCountdownUi() {
    document.getElementById('countdownText').textContent = remainingSeconds + 's';
    var pct = Math.max(0, Math.min(100, Math.round((remainingSeconds / totalQrSeconds) * 100)));
    document.getElementById('countdownBar').style.width = pct + '%';
}

function pollTransactionStatus(forceExpireFallback) {
    if (!activeTxSysId) return;
    var vid = vendorCtx && vendorCtx.vendor ? vendorCtx.vendor.sys_id : '';
    fetch('/api/x_2327324_konnect/konnectfest/vendor/tx-status?tx_sys_id=' + encodeURIComponent(activeTxSysId) + '&vendor_sys_id=' + encodeURIComponent(vid), { credentials: 'same-origin' })
        .then(function(r) { return r.json(); })
        .then(function(res) {
            var d = res.result || res;
            if (!d.success) return;
            if (d.transaction_id) {
                document.getElementById('txCodeText').textContent = d.transaction_id;
            }
            var st = (d.status || '').toLowerCase();
            var badge = document.getElementById('txStatusBadge');

            if (st === 'success' || st === 'completed') {
                stopActiveTimers();
                badge.className = 'status-pill status-confirmed';
                badge.textContent = 'CONFIRMED';
                document.getElementById('txParticipantInfo').textContent = 'Paid by ' + (d.participant_name || 'Participant');
                showBanner('posBanner', 'Payment CONFIRMED for ' + (d.transaction_id || 'transaction') + '!', 'success');
                loadVendorAiInsights();
            } else if (st === 'expired' || st === 'rejected' || st === 'cancelled' || forceExpireFallback) {
                stopActiveTimers();
                badge.className = 'status-pill status-expired';
                badge.textContent = (st === 'rejected' ? 'REJECTED' : (st === 'cancelled' ? 'CANCELLED' : 'EXPIRED'));
            }
        })
        .catch(function() {});
}

var editingItemIdx = -1;

function startEditItem(idx) {
    editingItemIdx = idx;
    renderManageItemsList();
}

function cancelEditItem() {
    editingItemIdx = -1;
    renderManageItemsList();
}

function saveEditedItem(idx) {
    var nameEl = document.getElementById('editItemName_' + idx);
    var priceEl = document.getElementById('editItemPrice_' + idx);
    var catEl = document.getElementById('editItemCat_' + idx);
    var name = nameEl ? (nameEl.value || '').trim() : '';
    var price = priceEl ? parseFloat(priceEl.value || '0') : 0;
    var cat = catEl ? ((catEl.value || '').trim() || 'Food') : 'Food';
    if (!name || isNaN(price) || price <= 0) {
        return showBanner('posBanner', 'Enter a valid item name and price > 0.', 'error');
    }
    var nextList = menuItems.map(function(it, i) {
        if (i === idx) {
            return { id: it.id, name: name, price: price, category: cat, icon: '' };
        }
        return { id: it.id, name: cleanItemName(it.name), price: it.price, category: it.category || 'Food', icon: '' };
    });
    editingItemIdx = -1;
    persistMenuItems(nextList, 'Updated "' + name + '" successfully!');
}

function renderManageItemsList() {
    var box = document.getElementById('manageItemsList');
    if (!box) return;
    if (!menuItems || menuItems.length === 0) {
        box.innerHTML = '<div style="color:var(--muted); font-size:13px;">No items in catalog yet. Add an item above.</div>';
        return;
    }
    var html = '';
    menuItems.forEach(function(it, idx) {
        if (editingItemIdx === idx) {
            html += '<div class="manage-item-row">' +
                '<div class="edit-inline-grid">' +
                    '<input id="editItemName_' + idx + '" class="form-input" type="text" value="' + esc(cleanItemName(it.name)) + '" placeholder="Item Name" />' +
                    '<input id="editItemPrice_' + idx + '" class="form-input" type="number" min="1" step="1" value="' + esc(it.price) + '" placeholder="Price" />' +
                    '<input id="editItemCat_' + idx + '" class="form-input" type="text" value="' + esc(it.category || 'Food') + '" placeholder="Category" />' +
                    '<div style="display:flex; gap:8px;">' +
                        '<button type="button" class="btn-save-inline" onclick="saveEditedItem(' + idx + ')">Save</button>' +
                        '<button type="button" class="btn-edit" onclick="cancelEditItem()">Cancel</button>' +
                    '</div>' +
                '</div>' +
            '</div>';
        } else {
            html += '<div class="manage-item-row">' +
                '<div>' +
                    '<div class="manage-item-title">' + esc(cleanItemName(it.name)) + ' <span class="manage-item-cat">(' + esc(it.category || 'Food') + ')</span></div>' +
                    '<div class="manage-item-price">' + formatINR(it.price) + '</div>' +
                '</div>' +
                '<div style="display:flex; gap:8px;">' +
                    '<button type="button" class="btn-edit" onclick="startEditItem(' + idx + ')">Edit</button>' +
                    '<button type="button" class="btn-remove" onclick="removeAndSaveItem(' + idx + ')">Remove</button>' +
                '</div>' +
            '</div>';
        }
    });
    box.innerHTML = html;
}

function persistMenuItems(updatedList, okMsg) {
    var vid = vendorCtx && vendorCtx.vendor ? vendorCtx.vendor.sys_id : '';
    fetch('/api/x_2327324_konnect/konnectfest/vendor/menu', {
        credentials: 'same-origin',
        method: 'POST',
        headers: apiHeaders(true),
        body: JSON.stringify({ vendor_sys_id: vid, items: updatedList })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        if (!d.success) {
            return showBanner('posBanner', d.message || 'Failed to save menu items.', 'error');
        }
        menuItems = d.items || updatedList;
        cartQty = {};
        renderCategoryPills();
        renderMenuGrid();
        renderCart();
        renderManageItemsList();
        showBanner('posBanner', okMsg || 'Selling items updated successfully!', 'success');
    })
    .catch(function(err) {
        showBanner('posBanner', 'Error saving menu: ' + err.message, 'error');
    });
}

function addAndSaveItem() {
    var nameEl = document.getElementById('newItemName');
    var priceEl = document.getElementById('newItemPrice');
    var catEl = document.getElementById('newItemCat');
    var name = (nameEl.value || '').trim();
    var price = parseFloat(priceEl.value || '0');
    var cat = (catEl.value || '').trim() || 'Food';
    if (!name || isNaN(price) || price <= 0) {
        return showBanner('posBanner', 'Enter a valid item name and price > 0.', 'error');
    }
    var nextList = menuItems.map(function(it) {
        return { id: it.id, name: cleanItemName(it.name), price: it.price, category: it.category || 'Food', icon: '' };
    });
    nextList.push({
        id: 'item_' + Date.now(),
        name: name,
        price: price,
        category: cat,
        icon: ''
    });
    nameEl.value = '';
    priceEl.value = '';
    persistMenuItems(nextList, 'Added "' + name + '" and saved catalog!');
}

function removeAndSaveItem(idx) {
    var removed = menuItems[idx];
    var nextList = menuItems.filter(function(_it, i) { return i !== idx; }).map(function(it) {
        return { id: it.id, name: cleanItemName(it.name), price: it.price, category: it.category || 'Food', icon: '' };
    });
    persistMenuItems(nextList, 'Removed "' + (removed ? cleanItemName(removed.name) : 'item') + '" from catalog.');
}

function loadVendorAiInsights() {
    fetch('/api/x_2327324_konnect/konnectfest/ai/insights?scope=vendor', {
        credentials: 'same-origin',
        headers: apiHeaders(false)
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        var el = document.getElementById('aiStallText');
        if (el && d && d.summary) el.textContent = d.summary;
    })
    .catch(function() {});
}

document.addEventListener('DOMContentLoaded', function() {
    initVendorPos();
    loadVendorAiInsights();
});
</script>
</body>
</html>
</j:jelly>`

export const uiPageVendorPos = UiPage({
    $id: Now.ID['uipage_vendor_pos'],
    endpoint: 'x_2327324_konnect_vendor_pos.do',
    description: 'KonnectFest Vendor POS Terminal (Menu Management, 120s QR Generation & Live Payment Sync)',
    category: 'general',
    direct: true,
    html: VENDOR_POS_HTML,
})
