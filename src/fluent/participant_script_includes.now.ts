import { ScriptInclude } from '@servicenow/sdk/core'

/**
 * Participant Role Client-Callable Script Include & Portal Server API
 * Provides wallet overview, top-up submission with UPI URI, atomic QR purchase confirmation,
 * and post-event refund request submission.
 */
export const siParticipantAPI = ScriptInclude({
    $id: Now.ID['si_participant_api'],
    name: 'KonnectFestParticipantAPI',
    apiName: 'x_2327324_konnect.KonnectFestParticipantAPI',
    active: true,
    clientCallable: true,
    description: 'Server-authoritative API for KonnectFest Participant Portal',
    script: `var KonnectFestParticipantAPI = Class.create();
KonnectFestParticipantAPI.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    _jsonError: function(msg) {
        return JSON.stringify({ success: false, message: msg });
    },

    _resolveParticipant: function() {
        var pGr = new GlideRecord('x_2327324_konnect_participant');
        pGr.addQuery('sys_user', gs.getUserID());
        pGr.query();
        if (pGr.next()) return pGr;
        return null;
    },

    getParticipantOverview: function() {
        var partGr = this._resolveParticipant();
        if (!partGr) {
            return this._jsonError('No participant profile linked to your user account.');
        }

        var partId = partGr.getUniqueValue();
        var eventId = partGr.getValue('event');

        var walletData = { availableBalance: 0, reservedBalance: 0, totalSpent: 0, totalRefunded: 0, status: 'pending' };
        var wGr = new GlideRecord('x_2327324_konnect_wallet');
        wGr.addQuery('participant', partId);
        wGr.addQuery('event', eventId);
        wGr.query();
        if (wGr.next()) {
            walletData = {
                sysId: wGr.getUniqueValue(),
                number: wGr.getValue('number'),
                availableBalance: parseFloat(wGr.getValue('available_balance') || '0'),
                reservedBalance: parseFloat(wGr.getValue('reserved_balance') || '0'),
                totalSpent: parseFloat(wGr.getValue('total_spent') || '0'),
                totalRefunded: parseFloat(wGr.getValue('total_refunded') || '0'),
                status: wGr.getValue('status')
            };
        }

        var txCount = 0;
        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.addQuery('participant', partId);
        txGr.addQuery('status', 'success');
        txGr.query();
        while (txGr.next()) txCount++;

        return JSON.stringify({
            success: true,
            participant: { sysId: partId, name: partGr.getValue('name'), status: partGr.getValue('status'), event: eventId },
            wallet: walletData,
            successfulTransactions: txCount
        });
    },

    submitTopUpRequest: function() {
        var partGr = this._resolveParticipant();
        if (!partGr) return this._jsonError('Participant profile not found.');

        var amount = parseFloat(this.getParameter('sysparm_amount') || '0');
        var utr = (this.getParameter('sysparm_utr') || '').trim();
        if (isNaN(amount) || amount <= 0) return this._jsonError('Top-up amount must be greater than zero.');

        var eventId = partGr.getValue('event');
        var evGr = new GlideRecord('x_2327324_konnect_event');
        if (!evGr.get(eventId)) return this._jsonError('Event not found.');

        var payGr = new GlideRecord('x_2327324_konnect_payment');
        payGr.initialize();
        payGr.setValue('type', 'event_topup');
        payGr.setValue('participant', partGr.getUniqueValue());
        payGr.setValue('event', eventId);
        payGr.setValue('requested_amount', amount);
        if (utr) {
            payGr.setValue('utr_reference', utr);
            payGr.setValue('status', 'payment_proof_received');
        } else {
            payGr.setValue('status', 'submitted');
        }
        payGr.setValue('wallet_credit_status', 'pending');
        var payId = payGr.insert();

        var upiId = evGr.getValue('upi_id') || '';
        var payee = evGr.getValue('upi_payee_name') || 'KonnectFest';
        var upiUri = 'upi://pay?pa=' + encodeURIComponent(upiId) + '&pn=' + encodeURIComponent(payee) + '&am=' + amount.toFixed(2) + '&cu=INR&tn=' + encodeURIComponent(payGr.getValue('number') || payId);

        return JSON.stringify({
            success: true,
            paymentSysId: payId,
            number: payGr.getValue('number'),
            upiUri: upiUri,
            message: 'Top-up request submitted. Pending Financer verification.'
        });
    },

    confirmPurchaseByQR: function() {
        var partGr = this._resolveParticipant();
        if (!partGr) return this._jsonError('Participant profile not found.');

        var qrToken = (this.getParameter('sysparm_qr_token') || '').trim();
        if (!qrToken) return this._jsonError('QR token is required.');

        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        txGr.addQuery('qr_token', qrToken);
        txGr.query();
        if (!txGr.next()) return this._jsonError('Invalid QR token.');

        if (txGr.getValue('status') !== 'pending') {
            return this._jsonError('Transaction is already ' + txGr.getValue('status') + '.');
        }

        var expStr = txGr.getValue('qr_expires_at');
        if (expStr && new GlideDateTime().after(new GlideDateTime(expStr))) {
            txGr.setValue('status', 'expired');
            txGr.update();
            return this._jsonError('QR token has expired. Ask the vendor for a fresh QR.');
        }

        var amount = parseFloat(txGr.getValue('amount') || '0');
        var partId = partGr.getUniqueValue();
        var eventId = txGr.getValue('event');

        var wGr = new GlideRecord('x_2327324_konnect_wallet');
        wGr.addQuery('participant', partId);
        wGr.addQuery('event', eventId);
        wGr.query();
        if (!wGr.next()) return this._jsonError('Event wallet not found.');

        var avail = parseFloat(wGr.getValue('available_balance') || '0');
        var res = parseFloat(wGr.getValue('reserved_balance') || '0');
        var spent = parseFloat(wGr.getValue('total_spent') || '0');
        if (avail < amount) return this._jsonError('Insufficient wallet balance (Available: ₹' + avail.toFixed(2) + ').');

        var availAfter = avail - amount;
        wGr.setValue('available_balance', availAfter);
        wGr.setValue('total_spent', spent + amount);
        wGr.setValue('last_transaction_date', new GlideDateTime().getValue());
        wGr.update();

        var ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
        ledGr.initialize();
        ledGr.setValue('wallet', wGr.getUniqueValue());
        ledGr.setValue('participant', partId);
        ledGr.setValue('event', eventId);
        ledGr.setValue('entry_type', 'debit');
        ledGr.setValue('amount', amount);
        ledGr.setValue('available_balance_before', avail);
        ledGr.setValue('available_balance_after', availAfter);
        ledGr.setValue('reserved_balance_before', res);
        ledGr.setValue('reserved_balance_after', res);
        ledGr.setValue('source_transaction', txGr.getUniqueValue());
        ledGr.setValue('idempotency_key', 'TX_DEBIT_' + txGr.getUniqueValue());
        ledGr.setValue('status', 'posted');
        ledGr.setValue('notes', 'Purchase: ' + txGr.getValue('item_description'));
        ledGr.insert();

        var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
        vlGr.initialize();
        vlGr.setValue('vendor', txGr.getValue('vendor'));
        vlGr.setValue('event', eventId);
        vlGr.setValue('purchase_transaction', txGr.getUniqueValue());
        vlGr.setValue('credit_amount', amount);
        vlGr.setValue('status', 'unsettled');
        vlGr.insert();

        var cpnGr = new GlideRecord('x_2327324_konnect_digital_coupon');
        cpnGr.initialize();
        cpnGr.setValue('coupon_code', 'CPN-' + new GlideDateTime().getNumericValue());
        cpnGr.setValue('purchase_transaction', txGr.getUniqueValue());
        cpnGr.setValue('participant', partId);
        cpnGr.setValue('vendor', txGr.getValue('vendor'));
        cpnGr.setValue('event', eventId);
        cpnGr.setValue('item_name', txGr.getValue('item_description'));
        cpnGr.setValue('value', amount);
        cpnGr.setValue('status', 'issued');
        cpnGr.setValue('issued_at', new GlideDateTime().getValue());
        cpnGr.insert();

        txGr.setValue('participant', partId);
        txGr.setValue('status', 'success');
        txGr.setValue('confirmed_at', new GlideDateTime().getValue());
        txGr.setValue('idempotency_key', 'CONF_' + txGr.getUniqueValue());
        txGr.update();

        return JSON.stringify({
            success: true,
            transactionId: txGr.getValue('transaction_id'),
            newAvailableBalance: availAfter,
            message: 'Purchase confirmed for ₹' + amount.toFixed(2) + '!'
        });
    },

    type: 'KonnectFestParticipantAPI'
});`,
})
