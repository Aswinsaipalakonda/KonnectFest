import { UiPage } from '@servicenow/sdk/core'
import { SHARED_CSS, SHARED_CLIENT_JS } from './ui_helpers'

const VENDOR_POS_HTML = `<?xml version="1.0" encoding="utf-8" ?>
<j:jelly trim="false" xmlns:j="jelly:core" xmlns:g="glide" xmlns:j2="null" xmlns:g2="null">
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>KonnectFest — Vendor POS Terminal</title>
<style>
${SHARED_CSS}
.pos-header-left { display: flex; align-items: center; gap: 14px; }
.event-logo-img { width: 42px; height: 42px; border-radius: 10px; object-fit: cover; background: #fff; border: 1px solid rgba(255,255,255,0.35); display: none; }
.pos-grid { display: grid; grid-template-columns: 1.45fr 1fr; gap: 20px; align-items: start; }
@media (max-width: 900px) { .pos-grid { grid-template-columns: 1fr; } }
.menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 12px; }
.menu-card { border: 1px solid var(--border); border-radius: 10px; padding: 14px; background: #fff; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: border-color 0.15s, box-shadow 0.15s; }
.menu-card.selected { border-color: var(--primary); box-shadow: 0 0 0 2px rgba(15,76,129,0.12); background: #f8fbff; }
.menu-item-cat { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--muted); }
.menu-item-name { font-size: 15px; font-weight: 700; color: var(--text); margin-top: 2px; }
.menu-item-price { font-size: 16px; font-weight: 800; color: var(--primary); }
.qty-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 4px; }
.qty-controls { display: inline-flex; align-items: center; gap: 8px; }
.qty-btn { width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--border); background: #f8fafc; font-size: 16px; font-weight: 700; cursor: pointer; color: var(--text); }
.qty-btn:hover { background: #e2e8f0; }
.qty-val { min-width: 24px; text-align: center; font-weight: 700; font-size: 14px; }
.order-summary-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px dashed var(--border); font-size: 13px; }
.total-bar { display: flex; justify-content: space-between; align-items: center; margin: 14px 0; padding: 12px 14px; background: #f8fafc; border-radius: 10px; border: 1px solid var(--border); }
.total-bar-label { font-size: 13px; font-weight: 700; color: var(--muted); text-transform: uppercase; }
.total-bar-value { font-size: 24px; font-weight: 800; color: var(--primary); }
.qr-panel-empty { text-align: center; padding: 36px 16px; color: var(--muted); font-size: 13px; }
.status-pill { display: inline-block; padding: 5px 14px; border-radius: 999px; font-size: 12px; font-weight: 800; letter-spacing: 0.5px; }
.status-pending { background: var(--warning-bg); color: #b45309; }
.status-confirmed { background: var(--success-bg); color: #065f46; }
.status-expired { background: var(--danger-bg); color: #991b1b; }
.manage-row { display: grid; grid-template-columns: 1.5fr 0.8fr 1fr auto; gap: 8px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border); }
</style>
</head>
<body>
<header class="topbar">
    <div class="pos-header-left">
        <img id="eventLogoImg" class="event-logo-img" alt="Event Logo" />
        <div>
            <h1 id="posHeaderTitle">KonnectFest Vendor POS</h1>
            <div id="posHeaderSub" style="font-size:12px; opacity:0.85;">Loading stall context...</div>
        </div>
    </div>
    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span id="stallBadge" class="role-pill">Stall</span>
        <button class="btn btn-sm btn-outline" style="background:rgba(255,255,255,0.12); color:#fff; border-color:rgba(255,255,255,0.35);" onclick="openManageItemsModal()">Manage Selling Items</button>
        <a href="/x/2327324/konnectfest-vendor/home" class="btn btn-sm btn-outline" style="background:#fff; color:var(--primary);">Vendor Workspace</a>
    </div>
</header>

<main class="container">
    <div id="posBanner" class="alert"></div>
    <div id="aiStallBanner" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#f0fdf4;border:1px solid #bbf7d0;color:#032d42;padding:10px 16px;border-radius:12px;margin-bottom:16px;font-size:13px;">
        <div><strong>&#10024; AI Stall Insights:</strong> <span id="aiStallText">Analyzing stall orders...</span></div>
        <button type="button" class="btn btn-sm btn-outline" style="padding:4px 10px;font-size:12px;border-radius:999px;" onclick="loadVendorAiInsights()">Refresh</button>
    </div>

    <div class="pos-grid">
        <section class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px; flex-wrap:wrap;">
                <div>
                    <div class="card-title">Selling Items Menu</div>
                    <div class="card-sub" style="margin-bottom:0;">Tap + to add quantities (e.g. 2x) and generate a 120-second payment QR.</div>
                </div>
                <button class="btn btn-sm btn-outline" onclick="clearCart()">Clear Order</button>
            </div>
            <div id="menuGrid" class="menu-grid"></div>
        </section>

        <section class="card">
            <div class="card-title">Order &amp; 120s Payment QR</div>
            <div class="card-sub">Customer scans this QR in Participant Portal to confirm payment.</div>

            <div id="cartItemsList" style="margin-bottom:8px;">
                <div style="color:var(--muted); font-size:13px;">No items selected yet.</div>
            </div>

            <div class="total-bar">
                <span class="total-bar-label">Total Amount</span>
                <span id="cartTotalAmt" class="total-bar-value">₹0.00</span>
            </div>

            <button id="btnGenerateQr" class="btn btn-primary btn-block" onclick="generatePosQr()" disabled>Generate QR (Valid 120s)</button>

            <div id="qrActivePanel" style="display:none; margin-top:20px; text-align:center;">
                <div style="margin-bottom:10px;">
                    <span id="txStatusBadge" class="status-pill status-pending">PENDING</span>
                </div>
                <div id="qrSvgBox" class="qr-box"></div>
                <div style="margin-top:12px; font-size:13px;">
                    <div>Transaction ID: <strong id="txCodeText">TXN-...</strong></div>
                    <div style="margin-top:4px;">Amount: <strong id="txAmtText">₹0.00</strong></div>
                    <div id="txParticipantInfo" style="margin-top:4px; color:var(--success); font-weight:600;"></div>
                </div>
                <div style="margin-top:12px;">
                    <div style="font-size:13px; font-weight:700;">Time Remaining: <span id="countdownText">120s</span></div>
                    <div class="progress-track">
                        <div id="countdownBar" class="progress-fill" style="width:100%;"></div>
                    </div>
                </div>
            </div>

            <div id="qrEmptyPanel" class="qr-panel-empty">
                Select items on the left and click <strong>Generate QR (Valid 120s)</strong>.
            </div>
        </section>
    </div>
</main>

<div id="manageItemsModal" class="modal-backdrop">
    <div class="modal-card" style="max-width:640px; max-height:88vh; overflow-y:auto;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h2 style="font-size:18px; font-weight:800;">Manage Selling Items</h2>
            <button class="btn btn-sm btn-outline" onclick="closeManageItemsModal()">Close</button>
        </div>
        <p class="card-sub">Add, edit, or remove menu items &amp; prices for your stall.</p>

        <div id="manageItemsList" style="margin-bottom:16px;"></div>

        <div style="background:#f8fafc; border:1px solid var(--border); border-radius:10px; padding:12px; margin-bottom:16px;">
            <div style="font-size:13px; font-weight:700; margin-bottom:8px;">Add New Item</div>
            <div style="display:grid; grid-template-columns:1.5fr 0.8fr 1fr auto; gap:8px;">
                <input id="newItemName" class="form-input" placeholder="Item name" />
                <input id="newItemPrice" class="form-input" type="number" min="1" step="1" placeholder="Price" />
                <input id="newItemCat" class="form-input" placeholder="Category (Food)" />
                <button class="btn btn-accent btn-sm" onclick="addMenuItem()">+ Add</button>
            </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px;">
            <button class="btn btn-outline" onclick="closeManageItemsModal()">Cancel</button>
            <button class="btn btn-primary" onclick="saveMenuItems()">Save Selling Items</button>
        </div>
    </div>
</div>

<script>window.g_ck = window.g_ck || '$[gs.getSessionToken()]';</script>
<script>//<![CDATA[
${SHARED_CLIENT_JS}

var vendorCtx = null;
var menuItems = [];
var draftMenuItems = [];
var cartQty = {};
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
            var stallLabel = (v.name || 'Vendor Stall') + (v.stall_number ? ' (' + v.stall_number + ')' : '');
            document.getElementById('posHeaderTitle').textContent = stallLabel + ' — POS';
            document.getElementById('posHeaderSub').textContent = (ev.name ? 'Event: ' + ev.name : 'KonnectFest Event') + ' • 120s Cashless QR';
            document.getElementById('stallBadge').textContent = stallLabel;

            var logoEl = document.getElementById('eventLogoImg');
            if (ev.logo_url) {
                logoEl.src = ev.logo_url;
                logoEl.style.display = 'block';
                logoEl.onerror = function() { logoEl.style.display = 'none'; };
            } else {
                logoEl.style.display = 'none';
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
            renderMenuGrid();
            renderCart();
        })
        .catch(function(err) {
            showBanner('posBanner', 'Failed to load menu items: ' + err.message, 'error');
        });
}

function renderMenuGrid() {
    var grid = document.getElementById('menuGrid');
    if (!menuItems || menuItems.length === 0) {
        grid.innerHTML = '<div style="color:var(--muted); font-size:13px;">No selling items configured. Click Manage Selling Items to add menu items.</div>';
        return;
    }
    var html = '';
    menuItems.forEach(function(item) {
        var q = cartQty[item.id] || 0;
        html += '<div class="menu-card' + (q > 0 ? ' selected' : '') + '">' +
            '<div>' +
                '<div class="menu-item-cat">' + esc(item.category || 'Menu') + '</div>' +
                '<div class="menu-item-name">' + esc((item.icon ? item.icon + ' ' : '') + item.name) + '</div>' +
            '</div>' +
            '<div class="qty-row">' +
                '<span class="menu-item-price">' + formatINR(item.price) + '</span>' +
                '<div class="qty-controls">' +
                    '<button class="qty-btn" onclick="changeQty(\\'' + esc(item.id) + '\\', -1)">-</button>' +
                    '<span class="qty-val">' + q + '</span>' +
                    '<button class="qty-btn" onclick="changeQty(\\'' + esc(item.id) + '\\', 1)">+</button>' +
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
    menuItems.forEach(function(item) {
        var q = cartQty[item.id] || 0;
        if (q > 0) {
            var price = parseFloat(item.price || 0);
            lines.push({ id: item.id, name: item.name, qty: q, price: price });
            total += q * price;
        }
    });
    return { lines: lines, total: Math.round(total * 100) / 100 };
}

function renderCart() {
    var summary = getSelectedLineItems();
    var box = document.getElementById('cartItemsList');
    var totalEl = document.getElementById('cartTotalAmt');
    var btn = document.getElementById('btnGenerateQr');

    totalEl.textContent = formatINR(summary.total);
    btn.disabled = summary.lines.length === 0 || summary.total <= 0;

    if (summary.lines.length === 0) {
        box.innerHTML = '<div style="color:var(--muted); font-size:13px;">No items selected yet.</div>';
        return;
    }

    var html = '';
    summary.lines.forEach(function(it) {
        html += '<div class="order-summary-row">' +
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

    document.getElementById('qrEmptyPanel').style.display = 'none';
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
            } else if (st === 'expired' || st === 'rejected' || st === 'cancelled' || forceExpireFallback) {
                stopActiveTimers();
                badge.className = 'status-pill status-expired';
                badge.textContent = (st === 'rejected' ? 'REJECTED' : (st === 'cancelled' ? 'CANCELLED' : 'EXPIRED'));
            }
        })
        .catch(function() {});
}

function openManageItemsModal() {
    draftMenuItems = menuItems.map(function(it) {
        return { id: it.id, name: it.name, price: it.price, category: it.category || 'Food', icon: it.icon || '' };
    });
    renderManageItemsList();
    document.getElementById('manageItemsModal').style.display = 'flex';
}

function closeManageItemsModal() {
    document.getElementById('manageItemsModal').style.display = 'none';
}

function renderManageItemsList() {
    var box = document.getElementById('manageItemsList');
    if (draftMenuItems.length === 0) {
        box.innerHTML = '<div style="color:var(--muted); font-size:13px;">No items in catalog yet. Add an item below.</div>';
        return;
    }
    var html = '';
    draftMenuItems.forEach(function(it, idx) {
        html += '<div class="manage-row">' +
            '<input class="form-input" value="' + esc(it.name) + '" onchange="updateDraftItem(' + idx + ', \\'name\\', this.value)" />' +
            '<input class="form-input" type="number" min="1" step="1" value="' + esc(it.price) + '" onchange="updateDraftItem(' + idx + ', \\'price\\', this.value)" />' +
            '<input class="form-input" value="' + esc(it.category || 'Food') + '" onchange="updateDraftItem(' + idx + ', \\'category\\', this.value)" />' +
            '<button class="btn btn-danger btn-sm" onclick="removeDraftItem(' + idx + ')">Remove</button>' +
        '</div>';
    });
    box.innerHTML = html;
}

function updateDraftItem(idx, field, val) {
    if (!draftMenuItems[idx]) return;
    if (field === 'price') draftMenuItems[idx].price = parseFloat(val) || 0;
    else draftMenuItems[idx][field] = String(val || '').trim();
}

function removeDraftItem(idx) {
    draftMenuItems.splice(idx, 1);
    renderManageItemsList();
}

function addMenuItem() {
    var nameEl = document.getElementById('newItemName');
    var priceEl = document.getElementById('newItemPrice');
    var catEl = document.getElementById('newItemCat');
    var name = (nameEl.value || '').trim();
    var price = parseFloat(priceEl.value || '0');
    var cat = (catEl.value || '').trim() || 'Food';
    if (!name || isNaN(price) || price <= 0) {
        return showBanner('posBanner', 'Enter a valid item name and price > 0.', 'error');
    }
    draftMenuItems.push({
        id: 'item_' + Date.now(),
        name: name,
        price: price,
        category: cat,
        icon: ''
    });
    nameEl.value = '';
    priceEl.value = '';
    catEl.value = '';
    renderManageItemsList();
}

function saveMenuItems() {
    var vid = vendorCtx && vendorCtx.vendor ? vendorCtx.vendor.sys_id : '';
    var cleaned = draftMenuItems.filter(function(it) { return it.name && parseFloat(it.price) > 0; });
    fetch('/api/x_2327324_konnect/konnectfest/vendor/menu', {
        credentials: 'same-origin',
        method: 'POST',
        headers: apiHeaders(true),
        body: JSON.stringify({ vendor_sys_id: vid, items: cleaned })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        if (!d.success) {
            return showBanner('posBanner', d.message || 'Failed to save menu items.', 'error');
        }
        menuItems = d.items || cleaned;
        cartQty = {};
        renderMenuGrid();
        renderCart();
        closeManageItemsModal();
        loadMenuItems();
        showBanner('posBanner', 'Selling items updated successfully!', 'success');
    })
    .catch(function(err) {
        showBanner('posBanner', 'Error saving menu: ' + err.message, 'error');
    });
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
//]]></script>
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
