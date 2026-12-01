const fs = require('fs');

console.log('Building enhanced client scripts for Organizer and Finance...');

// 1. ORGANIZER CLIENT SCRIPT
const organizerScript = `
var currentOverviewData = null;
var activeEventSysId = '';
var isFormFieldFocused = false;
var recentTxPage = 1;
var recentTxPageSize = 5;
var allTxList = [];
var filteredTxList = [];
var partList = [];
var vendorList = [];

function getAuthHeaders() {
    var h = { 'Content-Type': 'application/json' };
    var t = document.getElementById('g_ck_token');
    var tok = t ? t.value : (window.g_ck || '');
    if (tok) h['X-UserToken'] = tok;
    return h;
}

function showToast(msg, type) {
    var b = document.getElementById('toastBanner');
    if (!b) return;
    b.textContent = msg;
    b.className = 'toast-banner ' + (type === 'error' ? 'toast-error' : (type === 'info' ? 'toast-info' : 'toast-success'));
    b.style.display = 'block';
    setTimeout(function() { b.style.display = 'none'; }, 4000);
}

function openModal(id) {
    var el = document.getElementById(id);
    if (el) el.style.display = 'flex';
}

function closeModal(id) {
    var el = document.getElementById(id);
    if (el) el.style.display = 'none';
}

function onFormFieldFocus() { isFormFieldFocused = true; }
function onFormFieldBlur() { isFormFieldFocused = false; }

function switchView(viewId, menuItem) {
    var views = document.querySelectorAll('.workspace-view');
    views.forEach(function(v) { v.classList.remove('active'); });
    var target = document.getElementById(viewId);
    if (target) target.classList.add('active');

    if (menuItem) {
        var items = document.querySelectorAll('.nav-item');
        items.forEach(function(m) { m.classList.remove('active'); });
        menuItem.classList.add('active');
    }
}

function formatINR(val) {
    var n = parseFloat(val) || 0;
    return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function manualRefresh() {
    loadOverview();
    showToast('Telemetry refreshed.', 'info');
}

function loadOverview() {
    fetch('/api/x_2327324_konnect/konnectfest/organizer/overview', { credentials: 'omit' })
        .then(function(r) { return r.json(); })
        .then(function(res) {
            var d = res.result || res;
            currentOverviewData = d;
            renderOrganizerData(d);
            var now = new Date();
            var timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            var syncEl = document.getElementById('headerSyncTime');
            if (syncEl) syncEl.textContent = timeStr;
        })
        .catch(function(err) {
            console.error('Overview fetch failed:', err);
        });
}

function renderOrganizerData(d) {
    if (!d) return;

    // 1. Events Population
    var events = d.events || [];
    var dashSel = document.getElementById('dashEventSelect');
    var editSel = document.getElementById('editEventSelector');

    if (events.length === 0) {
        if (dashSel) dashSel.innerHTML = '<option value="">No events yet</option>';
        var heroEmpty = document.getElementById('heroEventTitle');
        if (heroEmpty) heroEmpty.textContent = 'No Events Created Yet';
    } else {
        if (!activeEventSysId) {
            var act = events.find(function(e) { return e.state === 'active' || e.state === 'registration_open'; });
            activeEventSysId = act ? act.sys_id : events[0].sys_id;
        }
        if (dashSel) {
            dashSel.innerHTML = '';
            events.forEach(function(ev) {
                var opt = document.createElement('option');
                opt.value = ev.sys_id;
                opt.textContent = ev.name + (ev.state === 'active' ? ' (Active)' : (ev.state === 'registration_open' ? ' (Open)' : ' (' + ev.state + ')'));
                if (ev.sys_id === activeEventSysId) opt.selected = true;
                dashSel.appendChild(opt);
            });
        }
        var currentEv = events.find(function(e) { return e.sys_id === activeEventSysId; }) || events[0];
        var heroTitle = document.getElementById('heroEventTitle');
        if (heroTitle) heroTitle.textContent = currentEv.name;
    }
    if (!isFormFieldFocused) {
        renderEventCards(events);
    }

    // 2. Dynamic Real KPIs (NO FALSY HARDCODED NUMBERS!)
    var kpis = d.kpis || {};
    var totalParts = (kpis.totalRegistrations !== undefined && kpis.totalRegistrations !== null) ? kpis.totalRegistrations : 0;
    var walletBal = (kpis.totalWalletLiability !== undefined && kpis.totalWalletLiability !== null) ? kpis.totalWalletLiability : 0;
    var totalTx = (kpis.successfulTxCount !== undefined && kpis.successfulTxCount !== null) ? kpis.successfulTxCount : 0;
    var redeemed = (kpis.totalSalesVolume !== undefined && kpis.totalSalesVolume !== null) ? kpis.totalSalesVolume : 0;
    var vendorsCount = (d.vendors || []).length;

    var elP = document.getElementById('kpiParticipants');
    if (elP) elP.textContent = totalParts.toLocaleString('en-IN');
    var elPSub = document.getElementById('kpiParticipantsSub');
    if (elPSub) elPSub.textContent = (kpis.verifiedParticipants || 0) + ' verified, ' + (kpis.pendingRegistrations || 0) + ' pending';

    var elW = document.getElementById('kpiWalletBalance');
    if (elW) elW.textContent = formatINR(walletBal);

    var elT = document.getElementById('kpiTransactions');
    if (elT) elT.textContent = totalTx.toLocaleString('en-IN');

    var elR = document.getElementById('kpiRedeemed');
    if (elR) elR.textContent = formatINR(redeemed);

    var elV = document.getElementById('kpiActiveVendors');
    if (elV) elV.textContent = vendorsCount.toLocaleString('en-IN');

    // 3. Dynamic Vendors List in Dashboard
    renderDashboardVendors(d.vendors || []);

    // 4. Dynamic Donut Settlement Breakdown
    var settledCount = kpis.settledCount || 0;
    var approvedCount = kpis.approvedCount || 0;
    var pendingCount = kpis.pendingSettlementCount || 0;
    var donutTotal = document.getElementById('donutTotalVendors');
    if (donutTotal) donutTotal.textContent = vendorsCount;
    var sS = document.getElementById('statSettledCount');
    if (sS) sS.textContent = settledCount;
    var sA = document.getElementById('statApprovedCount');
    if (sA) sA.textContent = approvedCount;
    var sP = document.getElementById('statPendingCount');
    if (sP) sP.textContent = pendingCount;

    // 5. Recent Transactions
    allTxList = d.recentTransactions || [];
    filteredTxList = allTxList.slice();
    renderRecentTransactions();

    // 6. Participants View
    partList = d.registrations || [];
    renderParticipantsTable(partList);

    // 7. Vendors View
    vendorList = d.vendors || [];
    renderVendorsTable(vendorList);

    // 8. Wallets View
    renderWalletsTable(d.wallets || []);

    // 9. Settlements View
    renderSettlementsTable(d.settlements || []);

    // 10. Audit Log View
    renderAuditTable(d.auditLogs || []);

    // 11. Dynamic Hourly Trend & AI Insights & Coupon Recipients
    renderHourlyTrend(d.hourlyTrend || []);
    renderAiInsights(d.aiInsights || []);
    populateCouponRecipients(d.registrations || []);
}

function renderHourlyTrend(trend) {
    var box = document.getElementById('trendBarsBox');
    if (!box) return;
    var maxC = 0;
    trend.forEach(function(b) { if ((b.count || 0) > maxC) maxC = b.count; });
    if (maxC === 0) {
        box.innerHTML = '<div style="width:100%; text-align:center; color:#94a3b8; font-size:12px; align-self:center;">No completed coupon transactions recorded yet. Bars will populate live as purchases occur.</div>';
        return;
    }
    var html = '';
    trend.forEach(function(b) {
        var pct = Math.max(6, Math.round(((b.count || 0) / maxC) * 100));
        var col = (b.count === maxC) ? '#0284c7' : '#38bdf8';
        html += '<div class="trend-col" title="' + escapeHtml(b.label) + ': ' + (b.count || 0) + ' transactions">' +
            '<div class="trend-bar" style="height:' + pct + '%; background:' + col + ';"></div>' +
            '<span class="trend-label">' + escapeHtml(b.label) + '</span>' +
        '</div>';
    });
    box.innerHTML = html;
}

function renderAiInsights(insights) {
    var box = document.getElementById('reportsAiInsightsBox');
    if (!box) return;
    if (!insights || insights.length === 0) {
        box.innerHTML = '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:14px; color:#64748b; font-size:13px;">No insights available yet.</div>';
        return;
    }
    var html = '';
    insights.forEach(function(ins) {
        var bg = ins.type === 'success' ? '#f0fdf4' : (ins.type === 'float' ? '#eff6ff' : '#f8fafc');
        var bd = ins.type === 'success' ? '#bbf7d0' : (ins.type === 'float' ? '#bfdbfe' : '#e2e8f0');
        var tc = ins.type === 'success' ? '#166534' : (ins.type === 'float' ? '#1e40af' : '#0f172a');
        html += '<div style="background:' + bg + '; border:1px solid ' + bd + '; border-radius:8px; padding:14px;">' +
            '<strong style="color:' + tc + '; font-size:13px;">' + escapeHtml(ins.title) + '</strong>' +
            '<p style="font-size:12px; color:#334155; margin-top:4px;">' + escapeHtml(ins.text) + '</p>' +
        '</div>';
    });
    box.innerHTML = html;
}

function populateCouponRecipients(regs) {
    var sel = document.getElementById('issueCouponTarget');
    if (!sel) return;
    var prev = sel.value || 'ALL_VERIFIED';
    sel.innerHTML = '<option value="ALL_VERIFIED">All Active Verified Participants</option>';
    (regs || []).forEach(function(p) {
        if (p.status === 'verified' || p.status === 'active') {
            var opt = document.createElement('option');
            opt.value = p.sys_id;
            opt.textContent = (p.full_name || 'Participant') + ' (' + (p.email || '') + ')';
            if (opt.value === prev) opt.selected = true;
            sel.appendChild(opt);
        }
    });
}

function submitIssueCoupons() {
    var target = document.getElementById('issueCouponTarget').value || 'ALL_VERIFIED';
    var amount = parseFloat(document.getElementById('issueCouponAmount').value || '0');
    var reason = (document.getElementById('issueCouponReason').value || '').trim() || 'Organizer Digital Coupon Distribution';
    if (!amount || amount <= 0) {
        return showToast('Please enter a valid coupon amount greater than 0.', 'error');
    }
    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            action: 'issue_coupons',
            target: target,
            amount: amount,
            reason: reason
        })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Coupons distributed!', d.success ? 'success' : 'error');
        if (d.success) {
            document.getElementById('issueCouponAmount').value = '';
            document.getElementById('issueCouponReason').value = '';
            loadOverview();
        }
    })
    .catch(function(err) {
        showToast('Coupon distribution error: ' + err.message, 'error');
    });
}

function renderDashboardVendors(vendors) {
    var box = document.getElementById('dashVendorList');
    if (!box) return;

    if (!vendors || vendors.length === 0) {
        box.innerHTML = '<div style="font-size:12px; color:#94a3b8; text-align:center; padding:16px 0;">No active stalls onboarded yet. Click <strong>+ Onboard Stall</strong> above.</div>';
        return;
    }

    var html = '';
    var maxVol = 1;
    vendors.forEach(function(v) {
        var vol = parseFloat(v.total_sales || 0);
        if (vol > maxVol) maxVol = vol;
    });

    vendors.slice(0, 5).forEach(function(v) {
        var vol = parseFloat(v.total_sales || 0);
        var pct = Math.max(8, Math.round((vol / maxVol) * 100));
        var tx = v.transaction_count || 0;
        html += '<div style="margin-bottom:8px;">' +
            '<div class="vendor-redempt-row">' +
                '<strong>' + escapeHtml(v.business_name || ('Stall ' + v.stall_number)) + '</strong>' +
                '<span>' + tx + ' tx • ' + formatINR(vol) + '</span>' +
            '</div>' +
            '<div class="vendor-progress-bar">' +
                '<div class="vendor-progress-fill" style="width:' + pct + '%;"></div>' +
            '</div>' +
        '</div>';
    });
    box.innerHTML = html;
}

function renderRecentTransactions() {
    var tbody = document.getElementById('txTableBody');
    var allTbody = document.getElementById('allTxTableBody');
    if (!tbody && !allTbody) return;

    var start = (recentTxPage - 1) * recentTxPageSize;
    var end = start + recentTxPageSize;
    var pageItems = filteredTxList.slice(start, end);

    var info = document.getElementById('txPaginationInfo');
    if (info) {
        info.textContent = 'Showing ' + (filteredTxList.length === 0 ? 0 : start + 1) + '-' + Math.min(end, filteredTxList.length) + ' of ' + filteredTxList.length;
    }

    if (pageItems.length === 0) {
        var emptyRow = '<tr><td colspan="6" style="text-align:center; color:#94a3b8; padding:20px;">No purchase transactions recorded yet.</td></tr>';
        if (tbody) tbody.innerHTML = emptyRow;
        if (allTbody) allTbody.innerHTML = emptyRow;
        return;
    }

    var html = '';
    pageItems.forEach(function(tx) {
        var amt = parseFloat(tx.amount || 0);
        html += '<tr>' +
            '<td><strong>' + escapeHtml(tx.tx_id || 'KF-TXN') + '</strong></td>' +
            '<td style="color:#64748b; font-size:12px;">' + escapeHtml(tx.time || '-') + '</td>' +
            '<td>' + escapeHtml(tx.participant || 'Participant') + '</td>' +
            '<td>' + escapeHtml(tx.vendor || 'Vendor Stall') + '</td>' +
            '<td><strong style="color:#0f172a;">' + formatINR(amt) + '</strong></td>' +
            '<td><span class="badge-status status-active">Completed</span></td>' +
        '</tr>';
    });

    if (tbody) tbody.innerHTML = html;
    if (allTbody) allTbody.innerHTML = html;
}

function changeTxPage(delta) {
    var maxPage = Math.ceil(filteredTxList.length / recentTxPageSize) || 1;
    var target = recentTxPage + delta;
    if (target >= 1 && target <= maxPage) {
        recentTxPage = target;
        renderRecentTransactions();
    }
}

function filterRecentTx(query) {
    query = (query || '').toLowerCase().trim();
    if (!query) {
        filteredTxList = allTxList.slice();
    } else {
        filteredTxList = allTxList.filter(function(tx) {
            return (tx.tx_id || '').toLowerCase().includes(query) ||
                   (tx.participant || '').toLowerCase().includes(query) ||
                   (tx.vendor || '').toLowerCase().includes(query);
        });
    }
    recentTxPage = 1;
    renderRecentTransactions();
}

function filterAllTx(q) { filterRecentTx(q); }

function renderParticipantsTable(list) {
    var tbody = document.getElementById('partTableBody');
    if (!tbody) return;

    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#94a3b8; padding:20px;">No registered participants yet.</td></tr>';
        return;
    }

    var html = '';
    list.forEach(function(p) {
        var st = p.status || 'pending_verification';
        var stClass = st === 'active' ? 'status-active' : (st === 'verified' ? 'status-pending' : 'status-closed');
        var stLabel = st === 'active' ? 'Active (Wallet Ready)' : (st === 'verified' ? 'Finance Verified' : 'Fee Pending');
        var actionCell = st === 'active'
            ? '<code>' + escapeHtml(p.access_password || 'Sent') + '</code>'
            : (st === 'verified'
                ? '<button class="sn-btn sn-btn-emerald" style="padding:4px 10px; font-size:11px;" data-pid="' + p.sys_id + '" onclick="createSingleWallet(this.dataset.pid)">+ Create Wallet</button>'
                : '<span style="color:#94a3b8; font-size:11px;">Awaiting Finance</span>');

        html += '<tr>' +
            '<td><strong>' + escapeHtml(p.full_name) + '</strong></td>' +
            '<td style="color:#0284c7;">' + escapeHtml(p.email) + '</td>' +
            '<td>' + escapeHtml(p.phone || '-') + '</td>' +
            '<td>' + escapeHtml(p.event || '-') + '</td>' +
            '<td><strong>₹' + (p.initial_wallet_amount || 0) + '</strong></td>' +
            '<td><span class="badge-status ' + stClass + '">' + stLabel + '</span></td>' +
            '<td>' + actionCell + '</td>' +
        '</tr>';
    });
    tbody.innerHTML = html;
}

function filterParticipants(q) {
    q = (q || '').toLowerCase().trim();
    if (!q) return renderParticipantsTable(partList);
    var filtered = partList.filter(function(p) {
        return (p.full_name || '').toLowerCase().includes(q) ||
               (p.email || '').toLowerCase().includes(q) ||
               (p.phone || '').toLowerCase().includes(q);
    });
    renderParticipantsTable(filtered);
}

function renderVendorsTable(list) {
    var tbody = document.getElementById('vendorTableBody');
    if (!tbody) return;

    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#94a3b8; padding:20px;">No stalls onboarded. Click <strong>+ Onboard New Stall</strong> to add one.</td></tr>';
        return;
    }

    var html = '';
    list.forEach(function(v) {
        html += '<tr>' +
            '<td><strong>' + escapeHtml(v.stall_number || '-') + '</strong></td>' +
            '<td>' + escapeHtml(v.business_name || '-') + '</td>' +
            '<td><span class="badge-status status-active">' + escapeHtml(v.category || 'F&B') + '</span></td>' +
            '<td>' + escapeHtml(v.contact_person || '-') + ' (' + escapeHtml(v.contact_phone || '-') + ')</td>' +
            '<td><strong>' + formatINR(v.total_sales || 0) + '</strong></td>' +
            '<td><span style="color:#ea580c; font-weight:600;">' + formatINR(v.unsettled_balance || 0) + '</span></td>' +
            '<td><span class="badge-status status-active">Operational</span></td>' +
        '</tr>';
    });
    tbody.innerHTML = html;
}

function filterVendors(q) {
    q = (q || '').toLowerCase().trim();
    if (!q) return renderVendorsTable(vendorList);
    var filtered = vendorList.filter(function(v) {
        return (v.business_name || '').toLowerCase().includes(q) ||
               (v.stall_number || '').toLowerCase().includes(q) ||
               (v.category || '').toLowerCase().includes(q);
    });
    renderVendorsTable(filtered);
}

function renderWalletsTable(list) {
    var tbody = document.getElementById('walletTableBody');
    if (!tbody) return;

    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#94a3b8; padding:20px;">No wallets allocated yet.</td></tr>';
        return;
    }

    var html = '';
    list.forEach(function(w) {
        html += '<tr>' +
            '<td><strong>' + escapeHtml(w.wallet_id || 'WLT') + '</strong></td>' +
            '<td>' + escapeHtml(w.participant || '-') + '</td>' +
            '<td><strong style="color:#16a34a;">' + formatINR(w.available_balance || 0) + '</strong></td>' +
            '<td>' + formatINR(w.reserved_balance || 0) + '</td>' +
            '<td><span class="badge-status status-active">' + escapeHtml(w.status || 'Active') + '</span></td>' +
        '</tr>';
    });
    tbody.innerHTML = html;
}

function renderSettlementsTable(list) {
    var tbody = document.getElementById('settlementTableBody');
    if (!tbody) return;

    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#94a3b8; padding:20px;">No settlement requests logged yet.</td></tr>';
        return;
    }

    var html = '';
    list.forEach(function(s) {
        html += '<tr>' +
            '<td><strong>' + escapeHtml(s.settlement_id || 'SETTLE') + '</strong></td>' +
            '<td>' + escapeHtml(s.vendor || '-') + '</td>' +
            '<td><strong>' + formatINR(s.amount || 0) + '</strong></td>' +
            '<td><code>' + escapeHtml(s.bank_ref || '-') + '</code></td>' +
            '<td style="color:#64748b;">' + escapeHtml(s.created_on || '-') + '</td>' +
            '<td><span class="badge-status status-active">' + escapeHtml(s.status || 'Settled') + '</span></td>' +
        '</tr>';
    });
    tbody.innerHTML = html;
}

function renderAuditTable(list) {
    var tbody = document.getElementById('auditTableBody');
    if (!tbody) return;

    if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#94a3b8; padding:20px;">No audit logs recorded yet.</td></tr>';
        return;
    }

    var html = '';
    list.slice(0, 20).forEach(function(a) {
        html += '<tr>' +
            '<td><strong>' + escapeHtml(a.action) + '</strong></td>' +
            '<td>' + escapeHtml(a.target || '-') + '</td>' +
            '<td><code>' + escapeHtml(a.previous_status || '-') + '</code></td>' +
            '<td><code>' + escapeHtml(a.new_status || '-') + '</code></td>' +
            '<td style="color:#64748b;">' + escapeHtml(a.timestamp || '-') + '</td>' +
            '<td style="font-size:12px;">' + escapeHtml(a.reason || '-') + '</td>' +
        '</tr>';
    });
    tbody.innerHTML = html;
}


var walletList = [];

function renderEventCards(events) {
    var grid = document.getElementById('eventCardsGrid');
    if (!grid) return;
    if (!events || events.length === 0) {
        grid.innerHTML = '<div class="event-card-item" style="grid-column:1/-1; text-align:center; padding:36px;">' +
            '<p style="color:#64748b; font-size:14px; margin-bottom:12px;">No festival events created yet.</p>' +
            '<button class="sn-btn sn-btn-primary" onclick="openCreateEventModal()">+ Create First Event</button>' +
        '</div>';
        return;
    }

    var html = '';
    events.forEach(function(ev) {
        var st = ev.state || 'draft';
        var isEventOn = (st !== 'draft');
        var isRegOpen = (st === 'registration_open' || st === 'active');
        var badgeCls = !isEventOn ? 'status-closed' : (isRegOpen ? 'status-active' : 'status-pending');
        var badgeTxt = !isEventOn ? 'EVENT OFF' : (isRegOpen ? 'ON • REG OPEN' : 'ON • REG CLOSED');

        html += '<div class="event-card-item">' +
            '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; cursor:pointer;" data-ev-id="' + ev.sys_id + '" onclick="openEditEventModal(this.dataset.evId)">' +
                '<div>' +
                    '<h3 style="font-size:16px; font-weight:700; color:#0f172a; margin-bottom:2px;">' + escapeHtml(ev.name) + '</h3>' +
                    '<span style="font-size:11px; color:#0284c7; font-weight:600;">Click card to edit details ✎</span>' +
                '</div>' +
                '<span class="badge-status ' + badgeCls + '">' + escapeHtml(badgeTxt) + '</span>' +
            '</div>' +
            '<div style="font-size:12px; color:#475569; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:10px;">' +
                '<div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>Reg Fee:</span><strong>' + formatINR(ev.registration_fee || 0) + '</strong></div>' +
                '<div style="display:flex; justify-content:space-between; margin-bottom:4px;"><span>Receiving UPI:</span><code>' + escapeHtml(ev.upi_id || '-') + '</code></div>' +
                '<div style="display:flex; justify-content:space-between;"><span>Payee Name:</span><strong>' + escapeHtml(ev.upi_payee_name || '-') + '</strong></div>' +
            '</div>' +
            '<div class="form-grid-2" style="gap:10px;">' +
                '<div>' +
                    '<label class="form-label" style="font-size:11px;">Event</label>' +
                    '<select id="cardEvOn_' + ev.sys_id + '" class="sn-select" style="width:100%; font-size:12px;" onfocus="onFormFieldFocus()" onblur="onFormFieldBlur()">' +
                        '<option value="on"' + (isEventOn ? ' selected' : '') + '>ON</option>' +
                        '<option value="off"' + (!isEventOn ? ' selected' : '') + '>OFF</option>' +
                    '</select>' +
                '</div>' +
                '<div>' +
                    '<label class="form-label" style="font-size:11px;">Registrations</label>' +
                    '<select id="cardRegOpen_' + ev.sys_id + '" class="sn-select" style="width:100%; font-size:12px;" onfocus="onFormFieldFocus()" onblur="onFormFieldBlur()">' +
                        '<option value="open"' + (isRegOpen ? ' selected' : '') + '>Open</option>' +
                        '<option value="closed"' + (!isRegOpen ? ' selected' : '') + '>Closed</option>' +
                    '</select>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-top:4px;">' +
                '<button class="sn-btn sn-btn-secondary" style="padding:6px 10px; font-size:12px;" data-ev-id="' + ev.sys_id + '" onclick="copyEventRegLink(this.dataset.evId)" title="Copy direct registration link">🔗 Link</button>' +
                '<button class="sn-btn sn-btn-primary" style="flex:1; justify-content:center; font-size:12px;" data-ev-id="' + ev.sys_id + '" onclick="saveEventCard(this.dataset.evId)">Save</button>' +
                '<button class="sn-btn sn-btn-danger" style="padding:6px 10px; font-size:12px;" data-ev-id="' + ev.sys_id + '" onclick="deleteEventCard(this.dataset.evId)">🗑 Delete</button>' +
            '</div>' +
        '</div>';
    });
    grid.innerHTML = html;
}

function openEditEventModal(evSysId) {
    var events = (currentOverviewData && currentOverviewData.events) || [];
    var ev = events.find(function(e) { return e.sys_id === evSysId; });
    if (!ev) return;
    document.getElementById('editEvSysId').value = ev.sys_id;
    document.getElementById('editEvName').value = ev.name || '';
    document.getElementById('editEvFee').value = ev.registration_fee !== undefined ? ev.registration_fee : 300;
    document.getElementById('editEvUpi').value = ev.upi_id || '';
    document.getElementById('editEvPayee').value = ev.upi_payee_name || '';
    document.getElementById('editEvDesc').value = ev.description || '';
    openModal('modalEditEvent');
}

function submitModalEditEvent() {
    var evId = document.getElementById('editEvSysId').value;
    var name = (document.getElementById('editEvName').value || '').trim();
    var fee = parseFloat(document.getElementById('editEvFee').value) || 0;
    var upi = (document.getElementById('editEvUpi').value || '').trim();
    var payee = (document.getElementById('editEvPayee').value || '').trim();
    var desc = (document.getElementById('editEvDesc').value || '').trim();

    if (!name || !upi || !payee) {
        return showToast('Event Name, Receiving UPI ID, and Payee Name are required.', 'error');
    }

    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            action: 'update_event',
            event_sys_id: evId,
            name: name,
            registration_fee: fee,
            upi_id: upi,
            upi_payee_name: payee,
            description: desc
        })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        closeModal('modalEditEvent');
        showToast(d.message || 'Event details updated!', d.success ? 'success' : 'error');
        isFormFieldFocused = false;
        loadOverview();
    })
    .catch(function(err) {
        showToast('Update failed: ' + err.message, 'error');
    });
}

function saveEventCard(evSysId) {
    var onSel = document.getElementById('cardEvOn_' + evSysId);
    var regSel = document.getElementById('cardRegOpen_' + evSysId);
    var isOn = onSel ? (onSel.value === 'on') : true;
    var isOpen = regSel ? (regSel.value === 'open') : true;
    var targetState = !isOn ? 'draft' : (isOpen ? 'registration_open' : 'closed');

    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            action: 'update_event',
            event_sys_id: evSysId,
            state: targetState
        })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast('Saved! Event: ' + (isOn ? 'ON' : 'OFF') + ', Registrations: ' + (isOpen ? 'Open' : 'Closed'), d.success ? 'success' : 'error');
        isFormFieldFocused = false;
        loadOverview();
    })
    .catch(function(err) {
        showToast('Save error: ' + err.message, 'error');
    });
}

function deleteEventCard(evSysId) {
    if (!confirm('Are you sure you want to permanently delete this event?')) return;
    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            action: 'delete_event',
            event_sys_id: evSysId
        })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Event deleted.', d.success ? 'success' : 'error');
        if (activeEventSysId === evSysId) activeEventSysId = '';
        loadOverview();
    })
    .catch(function(err) {
        showToast('Delete error: ' + err.message, 'error');
    });
}

function copyEventRegLink(evSysId) {
    var url = window.location.origin + '/x_2327324_konnect_register.do?event=' + encodeURIComponent(evSysId);
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(function() {
            showToast('Direct event registration link copied!', 'success');
        });
    } else {
        prompt('Copy direct event registration link:', url);
    }
}

function filterWallets(q) {
    q = (q || '').toLowerCase().trim();
    var list = (currentOverviewData && currentOverviewData.wallets) || [];
    if (!q) return renderWalletsTable(list);
    var filtered = list.filter(function(w) {
        return (w.wallet_id || '').toLowerCase().includes(q) ||
               (w.participant || '').toLowerCase().includes(q);
    });
    renderWalletsTable(filtered);
}

function onDashEventChange(val) {
    if (val) {
        activeEventSysId = val;
        loadOverview();
    }
}

function onSelectEventToEdit(val) {
    if (!val) return;
    activeEventSysId = val;
    var events = (currentOverviewData && currentOverviewData.events) || [];
    var ev = events.find(function(e) { return e.sys_id === val; });
    if (ev) {
        document.getElementById('fEvName').value = ev.name || '';
        document.getElementById('fEvFee').value = ev.registration_fee !== undefined ? ev.registration_fee : 300;
        document.getElementById('fEvUpi').value = ev.upi_id || '';
        document.getElementById('fEvPayee').value = ev.upi_payee_name || '';
        document.getElementById('fEvState').value = ev.state || 'registration_open';
        document.getElementById('fEvDesc').value = ev.description || '';
    }
}

function submitUpdateEventForm() {
    var name = (document.getElementById('fEvName').value || '').trim();
    var fee = parseFloat(document.getElementById('fEvFee').value) || 300;
    var upi = (document.getElementById('fEvUpi').value || '').trim();
    var payee = (document.getElementById('fEvPayee').value || '').trim();
    var state = document.getElementById('fEvState').value;
    var desc = (document.getElementById('fEvDesc').value || '').trim();

    if (!name || !upi || !payee) {
        return showToast('Event Name, Registration Fee, Receiving UPI ID, and Payee Name are required.', 'error');
    }

    var payload = {
        action: 'update_event',
        event_sys_id: activeEventSysId,
        name: name,
        registration_fee: fee,
        upi_id: upi,
        upi_payee_name: payee,
        state: state,
        description: desc
    };

    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Event parameters updated successfully!', d.success ? 'success' : 'error');
        loadOverview();
        switchView('viewDashboard');
    })
    .catch(function(err) {
        showToast('Event update failed: ' + err.message, 'error');
    });
}

function quickTransitionState(st) {
    if (!activeEventSysId) return showToast('Please select an event first.', 'error');
    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            action: 'update_event',
            event_sys_id: activeEventSysId,
            state: st
        })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast('Event state transitioned to: ' + st, 'success');
        loadOverview();
    })
    .catch(function(err) {
        showToast('Transition error: ' + err.message, 'error');
    });
}

function openCreateEventModal() {
    document.getElementById('mEvName').value = '';
    document.getElementById('mEvFee').value = '';
    document.getElementById('mEvUpi').value = '';
    document.getElementById('mEvPayee').value = '';
    document.getElementById('mEvDesc').value = '';
    document.getElementById('mEvActive').value = 'on';
    document.getElementById('mEvReg').value = 'open';
    var btn = document.getElementById('btnCreateEvSubmit');
    if (btn) { btn.disabled = false; btn.textContent = 'Create Event'; }
    openModal('modalCreateEvent');
}

function submitModalCreateEvent() {
    var btn = document.getElementById('btnCreateEvSubmit');
    if (btn && btn.disabled) return;

    var name = (document.getElementById('mEvName').value || '').trim();
    var feeStr = (document.getElementById('mEvFee').value || '').trim();
    var fee = parseFloat(feeStr);
    var upi = (document.getElementById('mEvUpi').value || '').trim();
    var payee = (document.getElementById('mEvPayee').value || '').trim();
    var isOn = (document.getElementById('mEvActive').value === 'on');
    var isOpen = (document.getElementById('mEvReg').value === 'open');
    var state = !isOn ? 'draft' : (isOpen ? 'registration_open' : 'closed');
    var desc = (document.getElementById('mEvDesc').value || '').trim();

    if (!name || !upi || !payee || feeStr === '' || isNaN(fee) || fee < 0) {
        return showToast('Please enter Event Name, Registration Fee, Receiving UPI ID, and Payee Name.', 'error');
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Creating...'; }

    var payload = {
        action: 'create',
        name: name,
        registration_fee: fee,
        upi_id: upi,
        upi_payee_name: payee,
        state: state,
        description: desc
    };

    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        if (btn) { btn.disabled = false; btn.textContent = 'Create Event'; }
        var d = res.result || res;
        if (!d.success) return showToast(d.message || 'Creation failed', 'error');
        closeModal('modalCreateEvent');
        showToast('Event "' + name + '" created successfully!', 'success');
        if (d.eventSysId) activeEventSysId = d.eventSysId;
        loadOverview();
    })
    .catch(function(err) {
        if (btn) { btn.disabled = false; btn.textContent = 'Create Event'; }
        showToast('Error creating event: ' + err.message, 'error');
    });
}

function openOnboardStallModal() {
    document.getElementById('mStallBrand').value = '';
    document.getElementById('mStallNumber').value = 'Stall #' + (((currentOverviewData && currentOverviewData.vendors) || []).length + 1);
    document.getElementById('mStallContact').value = '';
    document.getElementById('mStallPhone').value = '';
    document.getElementById('mStallUpi').value = '';
    openModal('modalOnboardStall');
}

function submitModalOnboardStall() {
    var brand = (document.getElementById('mStallBrand').value || '').trim();
    var stallNo = (document.getElementById('mStallNumber').value || '').trim();
    var cat = document.getElementById('mStallCategory').value;
    var contact = (document.getElementById('mStallContact').value || '').trim();
    var phone = (document.getElementById('mStallPhone').value || '').trim();
    var upi = (document.getElementById('mStallUpi').value || '').trim();

    if (!brand || !stallNo) {
        return showToast('Brand Name and Stall Number are required.', 'error');
    }

    fetch('/api/x_2327324_konnect/konnectfest/organizer/vendor', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
            action: 'create',
            name: brand,
            business_name: brand,
            event_sys_id: activeEventSysId,
            stall_number: stallNo,
            category: cat,
            contact_person: contact,
            contact_phone: phone,
            upi_id: upi
        })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        closeModal('modalOnboardStall');
        showToast('Merchant stall onboarded successfully!', 'success');
        loadOverview();
    })
    .catch(function(err) {
        showToast('Error onboarding stall: ' + err.message, 'error');
    });
}

function createSingleWallet(partSysId) {
    fetch('/api/x_2327324_konnect/konnectfest/organizer/bulk-allocate', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ event_sys_id: activeEventSysId, participant_sys_id: partSysId })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Wallet created and welcome email sent!', d.success ? 'success' : 'error');
        loadOverview();
    })
    .catch(function(err) {
        showToast('Wallet creation error: ' + err.message, 'error');
    });
}

function bulkAllocateWallets() {
    if (!confirm('Activate and allocate digital wallets for all finance-verified participants?')) return;

    fetch('/api/x_2327324_konnect/konnectfest/organizer/bulk-allocate', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ event_sys_id: activeEventSysId })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Wallets allocated successfully!', d.success ? 'success' : 'info');
        loadOverview();
    })
    .catch(function(err) {
        showToast('Bulk allocation error: ' + err.message, 'error');
    });
}

function triggerPurgeTestData() {
    if (!confirm('CAUTION: Are you sure you want to purge all demo data (stalls, test attendees, transactions)? This action cannot be undone.')) return;

    fetch('/api/x_2327324_konnect/konnectfest/organizer/event', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ action: 'purge_all_test_data' })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Demo data purged successfully!', 'success');
        loadOverview();
    })
    .catch(function(err) {
        showToast('Purge error: ' + err.message, 'error');
    });
}

// Initial Boot & 5-Second Telemetry Loop
document.addEventListener('DOMContentLoaded', function() {
    loadOverview();
    setInterval(loadOverview, 5000);
});
`;

// 2. FINANCE CLIENT SCRIPT
const financeScript = `
var currentFinanceQueues = null;
var activeProofItem = null;

function getAuthHeaders() {
    var h = { 'Content-Type': 'application/json' };
    var t = document.getElementById('g_ck_token');
    var tok = t ? t.value : (window.g_ck || '');
    if (tok) h['X-UserToken'] = tok;
    return h;
}

function showToast(msg, type) {
    var b = document.getElementById('fToast');
    if (!b) return;
    b.textContent = msg;
    b.className = 'toast-banner ' + (type === 'error' ? 'toast-error' : 'toast-success');
    b.style.display = 'block';
    setTimeout(function() { b.style.display = 'none'; }, 4000);
}

function switchFinTab(tabId, btn) {
    var cards = document.querySelectorAll('.table-card');
    cards.forEach(function(c) { c.classList.remove('active'); });
    var target = document.getElementById(tabId);
    if (target) target.classList.add('active');

    if (btn) {
        var btns = document.querySelectorAll('.tab-btn');
        btns.forEach(function(b) { b.classList.remove('active'); });
        btn.classList.add('active');
    }
}

function formatINR(val) {
    var n = parseFloat(val) || 0;
    return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function loadFinanceQueues() {
    fetch('/api/x_2327324_konnect/konnectfest/finance/queues', { credentials: 'omit' })
        .then(function(r) { return r.json(); })
        .then(function(res) {
            var d = res.result || res;
            currentFinanceQueues = d;
            renderFinanceData(d);
            var now = new Date();
            var timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            var syncEl = document.getElementById('finSyncTime');
            if (syncEl) syncEl.textContent = timeStr;
        })
        .catch(function(err) {
            console.error('Finance queues fetch failed:', err);
        });
}

function renderFinanceData(d) {
    if (!d) return;

    var regPending = d.pendingRegistrations || [];
    var topupPending = d.pendingPayments || [];
    var settlePending = d.pendingSettlements || [];

    // 1. Metric Counts & Amounts
    var regCountEl = document.getElementById('metricPendingRegCount');
    if (regCountEl) regCountEl.textContent = regPending.length;
    var regAmtSum = 0;
    regPending.forEach(function(r) { regAmtSum += parseFloat(r.fee_amount || r.initial_wallet_amount || 300); });
    var regAmtEl = document.getElementById('metricPendingRegAmt');
    if (regAmtEl) regAmtEl.textContent = formatINR(regAmtSum) + ' pending verification';

    var topupCountEl = document.getElementById('metricPendingTopupCount');
    if (topupCountEl) topupCountEl.textContent = topupPending.length;
    var topupAmtSum = 0;
    topupPending.forEach(function(t) { topupAmtSum += parseFloat(t.amount || 0); });
    var topupAmtEl = document.getElementById('metricPendingTopupAmt');
    if (topupAmtEl) topupAmtEl.textContent = formatINR(topupAmtSum) + ' float requests';

    var settleCountEl = document.getElementById('metricPendingSettleCount');
    if (settleCountEl) settleCountEl.textContent = settlePending.length;
    var settleAmtSum = 0;
    settlePending.forEach(function(s) { settleAmtSum += parseFloat(s.amount || 0); });
    var settleAmtEl = document.getElementById('metricPendingSettleAmt');
    if (settleAmtEl) settleAmtEl.textContent = formatINR(settleAmtSum) + ' awaiting payout';

    // Badges
    var bReg = document.getElementById('badgeRegCount');
    if (bReg) bReg.textContent = regPending.length;
    var bTop = document.getElementById('badgeTopUpCount');
    if (bTop) bTop.textContent = topupPending.length;
    var bSet = document.getElementById('badgeSettleCount');
    if (bSet) bSet.textContent = settlePending.length;

    // 2. Render Registration Fee Queue
    var regTbody = document.getElementById('regQueueBody');
    if (regTbody) {
        if (regPending.length === 0) {
            regTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#94a3b8; padding:24px;">No pending registration fees awaiting verification.</td></tr>';
        } else {
            var html = '';
            regPending.forEach(function(item, idx) {
                var amt = parseFloat(item.fee_amount || item.initial_wallet_amount || 300);
                var utr = item.utr_reference || item.payment_reference || '-';
                var proofBtn = item.screenshot_data ?
                    '<button class="btn-proof" onclick="viewProofByIndex(\\'reg\\', ' + idx + ')">🖼 View Proof</button>' :
                    '<span style="color:#94a3b8; font-size:12px;">No proof</span>';

                html += '<tr>' +
                    '<td><code>' + escapeHtml(item.registration_number || (item.sys_id ? item.sys_id.substring(0, 6) : 'REG')) + '</code></td>' +
                    '<td><strong>' + escapeHtml(item.attendee_name || item.full_name || 'Attendee') + '</strong></td>' +
                    '<td><strong style="color:#0f172a;">' + formatINR(amt) + '</strong></td>' +
                    '<td><span style="font-family:monospace; background:#f1f5f9; padding:2px 6px; border-radius:4px;">' + escapeHtml(utr) + '</span></td>' +
                    '<td>' + proofBtn + '</td>' +
                    '<td><span class="badge-pill pill-pending">Fee Pending</span></td>' +
                    '<td>' +
                        '<div class="btn-action-group">' +
                            '<button class="btn-verify" onclick="verifyRegistration(\\'' + item.sys_id + '\\')">✓ Verify &amp; Activate</button>' +
                            '<button class="btn-reject" onclick="rejectPayment(\\'' + item.payment_sys_id + '\\')">Reject</button>' +
                        '</div>' +
                    '</td>' +
                '</tr>';
            });
            regTbody.innerHTML = html;
        }
    }

    // 3. Render Top-Up Queue
    var topupTbody = document.getElementById('topupQueueBody');
    if (topupTbody) {
        if (topupPending.length === 0) {
            topupTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#94a3b8; padding:24px;">No pending wallet top-up requests.</td></tr>';
        } else {
            var html = '';
            topupPending.forEach(function(item, idx) {
                var amt = parseFloat(item.amount || 0);
                var utr = item.utr_reference || '-';
                var proofBtn = item.screenshot_data ?
                    '<button class="btn-proof" onclick="viewProofByIndex(\\'topup\\', ' + idx + ')">🖼 View Proof</button>' :
                    '<span style="color:#94a3b8; font-size:12px;">No proof</span>';

                html += '<tr>' +
                    '<td><code>' + escapeHtml(item.payment_number || 'TOP') + '</code></td>' +
                    '<td><strong>' + escapeHtml(item.participant_name || 'Participant') + '</strong></td>' +
                    '<td><strong style="color:#16a34a;">' + formatINR(amt) + '</strong></td>' +
                    '<td><span style="font-family:monospace; background:#f1f5f9; padding:2px 6px; border-radius:4px;">' + escapeHtml(utr) + '</span></td>' +
                    '<td>' + proofBtn + '</td>' +
                    '<td><span class="badge-pill pill-pending">Top-Up Pending</span></td>' +
                    '<td>' +
                        '<div class="btn-action-group">' +
                            '<button class="btn-verify" onclick="verifyPayment(\\'' + item.sys_id + '\\')">✓ Credit Coupons</button>' +
                            '<button class="btn-reject" onclick="rejectPayment(\\'' + item.sys_id + '\\')">Reject</button>' +
                        '</div>' +
                    '</td>' +
                '</tr>';
            });
            topupTbody.innerHTML = html;
        }
    }

    // 4. Render Settlements Queue
    var settleTbody = document.getElementById('settleQueueBody');
    if (settleTbody) {
        if (settlePending.length === 0) {
            settleTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#94a3b8; padding:24px;">No pending vendor payout settlements.</td></tr>';
        } else {
            var html = '';
            settlePending.forEach(function(item) {
                var amt = parseFloat(item.amount || 0);
                html += '<tr>' +
                    '<td><code>' + escapeHtml(item.settlement_number || 'SETTLE') + '</code></td>' +
                    '<td><strong>' + escapeHtml(item.vendor_name || 'Vendor') + '</strong></td>' +
                    '<td>' + escapeHtml(item.stall_number || '-') + '</td>' +
                    '<td>' + (item.coupon_count || amt) + ' Coupons</td>' +
                    '<td><strong style="color:#0f172a;">' + formatINR(amt) + '</strong></td>' +
                    '<td><span class="badge-pill pill-pending">Awaiting Payout</span></td>' +
                    '<td>' +
                        '<button class="btn-verify" onclick="settleVendor(\\'' + item.sys_id + '\\')">Disburse Bank Payout →</button>' +
                    '</td>' +
                '</tr>';
            });
            settleTbody.innerHTML = html;
        }
    }
}

function viewProofByIndex(type, idx) {
    var item = null;
    if (type === 'reg' && currentFinanceQueues) {
        item = (currentFinanceQueues.pendingRegistrations || [])[idx];
    } else if (type === 'topup' && currentFinanceQueues) {
        item = (currentFinanceQueues.pendingPayments || [])[idx];
    }
    if (!item) return;
    activeProofItem = item;

    document.getElementById('mProofImg').src = item.screenshot_data || '';
    document.getElementById('mProofName').textContent = item.attendee_name || item.full_name || item.participant_name || 'Attendee';
    var amt = parseFloat(item.fee_amount || item.amount || item.initial_wallet_amount || 300);
    document.getElementById('mProofAmt').textContent = formatINR(amt);
    document.getElementById('mProofUtr').textContent = item.utr_reference || item.payment_reference || 'N/A';
    document.getElementById('mProofPurpose').textContent = type === 'reg' ? 'Event Official Admission Pass' : 'Digital Wallet Coupon Float';

    document.getElementById('modalProofViewer').style.display = 'flex';
}

function closeProofModal() {
    document.getElementById('modalProofViewer').style.display = 'none';
    activeProofItem = null;
}

function copyModalUtr() {
    var utr = document.getElementById('mProofUtr').textContent;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(utr).then(function() { showToast('UTR copied to clipboard.', 'success'); });
    } else {
        showToast('UTR: ' + utr, 'info');
    }
}

function approveFromModal() {
    if (!activeProofItem) return;
    if (activeProofItem.type === 'initial_registration') {
        verifyRegistration(activeProofItem.payment_sys_id || activeProofItem.sys_id);
    } else {
        verifyPayment(activeProofItem.payment_sys_id || activeProofItem.sys_id);
    }
    closeProofModal();
}

function rejectFromModal() {
    if (!activeProofItem) return;
    rejectPayment(activeProofItem.payment_sys_id || activeProofItem.sys_id);
    closeProofModal();
}

function verifyRegistration(paymentSysId) {
    fetch('/api/x_2327324_konnect/konnectfest/finance/verify-payment', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ payment_sys_id: paymentSysId })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Registration verified! Organizer can now create wallet.', d.success ? 'success' : 'error');
        loadFinanceQueues();
    })
    .catch(function(err) {
        showToast('Verification failed: ' + err.message, 'error');
    });
}

function verifyPayment(sysId) {
    fetch('/api/x_2327324_konnect/konnectfest/finance/verify-payment', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ payment_sys_id: sysId })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Payment verified! Coupons credited to wallet.', 'success');
        loadFinanceQueues();
    })
    .catch(function(err) {
        showToast('Verification failed: ' + err.message, 'error');
    });
}

function rejectPayment(sysId) {
    var reason = prompt('Please enter reason for rejection:', 'Invalid or unverified bank UTR reference');
    if (!reason) return;

    fetch('/api/x_2327324_konnect/konnectfest/finance/reject-payment', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ payment_sys_id: sysId, reason: reason })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast('Payment rejected.', 'info');
        loadFinanceQueues();
    })
    .catch(function(err) {
        showToast('Rejection error: ' + err.message, 'error');
    });
}

function settleVendor(sysId) {
    var ref = prompt('Enter Bank Transaction Payout Reference (UTR):', 'DISB-' + Date.now().toString().slice(-8));
    if (!ref) return;

    fetch('/api/x_2327324_konnect/konnectfest/finance/pay-settlement', {
        credentials: 'omit',
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ settlement_sys_id: sysId, bank_reference: ref })
    })
    .then(function(r) { return r.json(); })
    .then(function(res) {
        var d = res.result || res;
        showToast(d.message || 'Vendor settlement disbursed successfully!', 'success');
        loadFinanceQueues();
    })
    .catch(function(err) {
        showToast('Settlement error: ' + err.message, 'error');
    });
}

// Initial Boot & 5-Second Telemetry Loop
document.addEventListener('DOMContentLoaded', function() {
    loadFinanceQueues();
    setInterval(loadFinanceQueues, 5000);
});
`;

module.exports = { organizerScript, financeScript };
