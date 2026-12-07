import { ScriptInclude } from '@servicenow/sdk/core'

/**
 * Vendor Role Client-Callable Script Include & UI Builder Server API
 * Provides vendor-scoped metrics, 60-second QR purchase transaction creation,
 * QR regeneration, and pending transaction cancellation.
 */
export const siVendorAPI = ScriptInclude({
    $id: Now.ID['si_vendor_api'],
    name: 'KonnectFestVendorAPI',
    apiName: 'x_2327324_konnect.KonnectFestVendorAPI',
    active: true,
    clientCallable: true,
    description: 'Server-authoritative API for KonnectFest Vendor Workspace (metrics, 60s QR POS generation)',
    script: `var KonnectFestVendorAPI = Class.create();
KonnectFestVendorAPI.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    _hasVendorAccess: function() {
        return gs.hasRole('x_2327324_konnect.vendor') ||
            gs.hasRole('x_2327324_konnect.organizer_admin') ||
            gs.hasRole('admin');
    },

    _jsonError: function(msg) {
        return JSON.stringify({ success: false, message: msg });
    },

    _resolveVendorRecord: function(explicitVendorId) {
        var vGr = new GlideRecord('x_2327324_konnect_vendor');
        if (explicitVendorId) {
            if (vGr.get(explicitVendorId)) return vGr;
            return null;
        }
        vGr.addQuery('assigned_user', gs.getUserID());
        vGr.addQuery('status', 'active');
        vGr.query();
        if (vGr.next()) return vGr;
        return null;
    },

    /**
     * Returns live sales, transaction counts, unsettled balance, and settlement totals for the vendor.
     * Optional param: sysparm_vendor_id
     */
    getVendorMetrics: function() {
        if (!this._hasVendorAccess()) {
            return this._jsonError('Unauthorized: Vendor role required.');
        }

        var vendorGr = this._resolveVendorRecord((this.getParameter('sysparm_vendor_id') || '').trim());
        if (!vendorGr) {
            return this._jsonError('No active vendor stall assigned to your user account.');
        }

        var vendorId = vendorGr.getUniqueValue();
        var successCount = 0;
        var pendingCount = 0;
        var totalSales = 0;

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.addQuery('vendor', vendorId);
        txGr.query();
        while (txGr.next()) {
            var st = txGr.getValue('status');
            if (st === 'success') {
                successCount++;
                totalSales += parseFloat(txGr.getValue('amount') || '0');
            } else if (st === 'pending') {
                pendingCount++;
            }
        }

        var unsettledBalance = 0;
        var settledBalance = 0;
        var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
        vlGr.addQuery('vendor', vendorId);
        vlGr.query();
        while (vlGr.next()) {
            var vlSt = vlGr.getValue('status');
            var cred = parseFloat(vlGr.getValue('credit_amount') || '0');
            if (vlSt === 'settled') settledBalance += cred;
            else unsettledBalance += cred;
        }

        var avgOrderValue = successCount > 0 ? Math.round((totalSales / successCount) * 100) / 100 : 0;

        return JSON.stringify({
            success: true,
            vendor: {
                sysId: vendorId,
                name: vendorGr.getValue('name'),
                stallNumber: vendorGr.getValue('stall_number'),
                event: vendorGr.getValue('event')
            },
            metrics: {
                totalSales: Math.round(totalSales * 100) / 100,
                successfulTransactions: successCount,
                pendingQRCount: pendingCount,
                avgOrderValue: avgOrderValue,
                unsettledBalance: Math.round(unsettledBalance * 100) / 100,
                settledBalance: Math.round(settledBalance * 100) / 100
            }
        });
    },

    /**
     * Creates a pending Purchase Transaction with a short-lived opaque QR token (default 60s).
     * Params: sysparm_item_description, sysparm_amount, sysparm_expiry_seconds, sysparm_vendor_id
     */
    createPurchaseQR: function() {
        if (!this._hasVendorAccess()) {
            return this._jsonError('Unauthorized: Vendor role required.');
        }

        var itemDesc = (this.getParameter('sysparm_item_description') || '').trim();
        var amount = parseFloat(this.getParameter('sysparm_amount') || '0');
        var expirySeconds = parseInt(this.getParameter('sysparm_expiry_seconds') || '60', 10);
        if (isNaN(expirySeconds) || expirySeconds <= 0) expirySeconds = 60;

        if (!itemDesc || isNaN(amount) || amount <= 0) {
            return this._jsonError('Item description and positive amount are required.');
        }

        var vendorGr = this._resolveVendorRecord((this.getParameter('sysparm_vendor_id') || '').trim());
        if (!vendorGr) {
            return this._jsonError('No active vendor stall assigned to your account.');
        }

        var eventId = vendorGr.getValue('event');
        var evGr = new GlideRecord('x_2327324_konnect_event');
        if (!evGr.get(eventId) || evGr.getValue('state') !== 'active') {
            return this._jsonError('Event is not active for purchases.');
        }

        var nowMs = new GlideDateTime().getNumericValue();
        var qrToken = 'KF_QR_' + Math.random().toString(36).substring(2, 10).toUpperCase() + '_' + nowMs;
        var expGdt = new GlideDateTime();
        expGdt.addSeconds(expirySeconds);

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.initialize();
        txGr.setValue('transaction_id', 'TXN-' + nowMs);
        txGr.setValue('event', eventId);
        txGr.setValue('vendor', vendorGr.getUniqueValue());
        txGr.setValue('item_description', itemDesc);
        txGr.setValue('amount', amount);
        txGr.setValue('qr_token', qrToken);
        txGr.setValue('qr_expires_at', expGdt.getValue());
        txGr.setValue('status', 'pending');
        var txSysId = txGr.insert();

        return JSON.stringify({
            success: true,
            transactionSysId: txSysId,
            transactionId: txGr.getValue('transaction_id'),
            qrToken: qrToken,
            expiresAt: expGdt.getValue(),
            amount: amount,
            itemDescription: itemDesc,
            message: '120s Purchase QR generated.'
        });
    },

    type: 'KonnectFestVendorAPI'
});`,
})
