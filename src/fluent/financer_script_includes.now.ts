import { ScriptInclude } from '@servicenow/sdk/core'

/**
 * Financer Role Client-Callable Script Include & UI Builder Server API
 * Provides server-authoritative KPI metrics, payment verification, idempotent wallet credit,
 * post-event refund approval/payout, and vendor settlement batch management.
 */
export const siFinancerAPI = ScriptInclude({
    $id: Now.ID['si_financer_api'],
    name: 'KonnectFestFinancerAPI',
    apiName: 'x_2327324_konnect.KonnectFestFinancerAPI',
    active: true,
    clientCallable: true,
    description: 'Server-authoritative API for KonnectFest Financer Workspace (UI Builder & GlideAjax)',
    script: `var KonnectFestFinancerAPI = Class.create();
KonnectFestFinancerAPI.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    _hasFinancerAccess: function() {
        return gs.hasRole('x_2327324_konnect.financer') ||
            gs.hasRole('x_2327324_konnect.organizer_admin') ||
            gs.hasRole('admin');
    },

    _jsonError: function(msg) {
        return JSON.stringify({ success: false, message: msg });
    },

    /**
     * Returns live KPI counts and reconciliation totals for the Financer Dashboard.
     * Optional param: sysparm_event_id
     */
    getDashboardMetrics: function() {
        if (!this._hasFinancerAccess()) {
            return this._jsonError('Unauthorized: Financer role required.');
        }

        var eventId = (this.getParameter('sysparm_event_id') || '').trim();

        var pendingVerifications = 0;
        var pendingRegPayments = 0;
        var pendingTopupPayments = 0;
        var verifiedPayments = 0;
        var pendingWalletCredits = 0;

        var payGr = new GlideRecord('x_2327324_konnect_payment');
        if (eventId) payGr.addQuery('event', eventId);
        payGr.query();
        while (payGr.next()) {
            var st = payGr.getValue('status');
            var pType = payGr.getValue('type');
            var wcStatus = payGr.getValue('wallet_credit_status');

            if (st === 'submitted' || st === 'payment_proof_received' || st === 'under_review') {
                pendingVerifications++;
                if (pType === 'initial_registration') pendingRegPayments++;
                else if (pType === 'event_topup') pendingTopupPayments++;
            } else if (st === 'verified') {
                verifiedPayments++;
                if (pType === 'event_topup' && (wcStatus === 'pending' || wcStatus === 'failed')) {
                    pendingWalletCredits++;
                }
            }
        }

        var totalTopUps = 0;
        var totalDebits = 0;
        var totalRefundsPaid = 0;
        var ledgerGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
        if (eventId) ledgerGr.addQuery('event', eventId);
        ledgerGr.addQuery('status', 'posted');
        ledgerGr.query();
        while (ledgerGr.next()) {
            var eType = ledgerGr.getValue('entry_type');
            var amt = parseFloat(ledgerGr.getValue('amount') || '0');
            if (eType === 'top_up') totalTopUps += amt;
            else if (eType === 'debit') totalDebits += amt;
            else if (eType === 'refund') totalRefundsPaid += amt;
        }

        var totalAvailable = 0;
        var totalReserved = 0;
        var walletGr = new GlideRecord('x_2327324_konnect_wallet');
        if (eventId) walletGr.addQuery('event', eventId);
        walletGr.query();
        while (walletGr.next()) {
            totalAvailable += parseFloat(walletGr.getValue('available_balance') || '0');
            totalReserved += parseFloat(walletGr.getValue('reserved_balance') || '0');
        }

        var pendingRefunds = 0;
        var refGr = new GlideRecord('x_2327324_konnect_refund_request');
        if (eventId) refGr.addQuery('event', eventId);
        refGr.addQuery('status', 'IN', 'submitted,under_review,approved_for_payout');
        refGr.query();
        while (refGr.next()) pendingRefunds++;

        var pendingSettlements = 0;
        var setGr = new GlideRecord('x_2327324_konnect_settlement');
        if (eventId) setGr.addQuery('event', eventId);
        setGr.addQuery('status', 'IN', 'draft,reviewed,approved');
        setGr.query();
        while (setGr.next()) pendingSettlements++;

        var expectedRemaining = Math.round((totalTopUps - totalDebits - totalRefundsPaid) * 100) / 100;
        var actualRemaining = Math.round((totalAvailable + totalReserved) * 100) / 100;

        return JSON.stringify({
            success: true,
            metrics: {
                pendingVerifications: pendingVerifications,
                pendingRegistrationPayments: pendingRegPayments,
                pendingTopupPayments: pendingTopupPayments,
                verifiedPayments: verifiedPayments,
                walletCreditsTotal: Math.round(totalTopUps * 100) / 100,
                pendingWalletCredits: pendingWalletCredits,
                refundRequestsPending: pendingRefunds,
                settlementRequestsPending: pendingSettlements
            },
            reconciliation: {
                totalTopUps: Math.round(totalTopUps * 100) / 100,
                totalDebits: Math.round(totalDebits * 100) / 100,
                totalRefundsPaid: Math.round(totalRefundsPaid * 100) / 100,
                totalAvailable: Math.round(totalAvailable * 100) / 100,
                totalReserved: Math.round(totalReserved * 100) / 100,
                isBalanced: Math.abs(expectedRemaining - actualRemaining) < 0.01
            }
        });
    },

    /**
     * Verifies or rejects a submitted payment record.
     * Params: sysparm_payment_id, sysparm_decision ('approve'|'reject'), sysparm_verified_amount, sysparm_reason
     */
    verifyOrRejectPayment: function() {
        if (!this._hasFinancerAccess()) {
            return this._jsonError('Unauthorized: Financer role required.');
        }

        var paymentId = (this.getParameter('sysparm_payment_id') || '').trim();
        var decision = (this.getParameter('sysparm_decision') || '').trim().toLowerCase();
        var verifiedAmount = parseFloat(this.getParameter('sysparm_verified_amount') || '0');
        var reason = (this.getParameter('sysparm_reason') || '').trim();

        if (!paymentId || (decision !== 'approve' && decision !== 'reject')) {
            return this._jsonError('Invalid parameters: payment_id and decision (approve/reject) are required.');
        }

        var payGr = new GlideRecord('x_2327324_konnect_payment');
        if (!payGr.get(paymentId)) {
            return this._jsonError('Payment record not found.');
        }

        var currentStatus = payGr.getValue('status');
        if (currentStatus === 'verified') {
            return this._jsonError('Payment is already verified and locked.');
        }

        if (decision === 'reject') {
            if (!reason) {
                return this._jsonError('Rejection reason is mandatory.');
            }
            payGr.setValue('status', 'rejected');
            payGr.setValue('rejection_reason', reason);
            payGr.setValue('verified_by', gs.getUserID());
            payGr.setValue('verified_at', new GlideDateTime().getValue());
            payGr.update();

            return JSON.stringify({
                success: true,
                newStatus: 'rejected',
                message: 'Payment ' + payGr.getValue('number') + ' rejected.'
            });
        }

        // Approve flow
        var utr = (payGr.getValue('utr_reference') || '').trim();
        if (!utr) {
            return this._jsonError('Cannot verify payment without a UTR / bank transaction reference.');
        }

        var dupGr = new GlideRecord('x_2327324_konnect_payment');
        dupGr.addQuery('utr_reference', utr);
        dupGr.addQuery('status', 'verified');
        dupGr.addQuery('sys_id', '!=', paymentId);
        dupGr.query();
        if (dupGr.next()) {
            return this._jsonError('Duplicate UTR detected: ' + utr + ' already verified on ' + dupGr.getValue('number') + '.');
        }

        if (isNaN(verifiedAmount) || verifiedAmount <= 0) {
            verifiedAmount = parseFloat(payGr.getValue('requested_amount') || '0');
        }
        if (verifiedAmount <= 0) {
            return this._jsonError('Verified amount must be greater than zero.');
        }

        payGr.setValue('status', 'verified');
        payGr.setValue('verified_amount', verifiedAmount);
        payGr.setValue('verified_by', gs.getUserID());
        payGr.setValue('verified_at', new GlideDateTime().getValue());
        if (payGr.getValue('type') === 'initial_registration') {
            payGr.setValue('wallet_credit_status', 'not_applicable');
        }
        payGr.update();

        // If initial registration, mark registration record verified
        if (payGr.getValue('type') === 'initial_registration') {
            var regGr = new GlideRecord('x_2327324_konnect_registration');
            regGr.addQuery('participant', payGr.getValue('participant'));
            regGr.addQuery('event', payGr.getValue('event'));
            regGr.query();
            if (regGr.next()) {
                regGr.setValue('status', 'verified');
                regGr.setValue('payment_reference', utr);
                regGr.update();
            }
        }

        return JSON.stringify({
            success: true,
            newStatus: 'verified',
            message: 'Payment ' + payGr.getValue('number') + ' verified for ₹' + verifiedAmount.toFixed(2) + '.'
        });
    },

    /**
     * Idempotently credits a participant wallet for a verified event_topup payment.
     * Param: sysparm_payment_id
     */
    creditVerifiedTopUp: function() {
        if (!this._hasFinancerAccess()) {
            return this._jsonError('Unauthorized: Financer role required.');
        }

        var paymentId = (this.getParameter('sysparm_payment_id') || '').trim();
        var payGr = new GlideRecord('x_2327324_konnect_payment');
        if (!payGr.get(paymentId)) {
            return this._jsonError('Payment record not found.');
        }

        if (payGr.getValue('status') !== 'verified') {
            return this._jsonError('Payment must be verified before crediting wallet.');
        }
        if (payGr.getValue('type') !== 'event_topup') {
            return this._jsonError('Only event_topup payments trigger wallet credit.');
        }
        if (payGr.getValue('wallet_credit_status') === 'credited') {
            return JSON.stringify({ success: true, message: 'Wallet already credited for this payment.' });
        }

        var dupLedger = new GlideRecord('x_2327324_konnect_wallet_ledger');
        dupLedger.addQuery('source_payment', paymentId);
        dupLedger.addQuery('entry_type', 'top_up');
        dupLedger.query();
        if (dupLedger.hasNext()) {
            payGr.setValue('wallet_credit_status', 'credited');
            payGr.update();
            return JSON.stringify({ success: true, message: 'Ledger entry already existed; payment marked credited.' });
        }

        var partId = payGr.getValue('participant');
        var eventId = payGr.getValue('event');
        var amount = parseFloat(payGr.getValue('verified_amount') || payGr.getValue('requested_amount') || '0');
        if (amount <= 0) {
            return this._jsonError('Credit amount must be positive.');
        }

        var walletGr = new GlideRecord('x_2327324_konnect_wallet');
        walletGr.addQuery('participant', partId);
        walletGr.addQuery('event', eventId);
        walletGr.query();

        var walletId = '';
        var availBefore = 0;
        var resBefore = 0;
        if (walletGr.next()) {
            walletId = walletGr.getUniqueValue();
            availBefore = parseFloat(walletGr.getValue('available_balance') || '0');
            resBefore = parseFloat(walletGr.getValue('reserved_balance') || '0');
        } else {
            walletGr.initialize();
            walletGr.setValue('participant', partId);
            walletGr.setValue('event', eventId);
            walletGr.setValue('initial_amount', 0);
            walletGr.setValue('available_balance', 0);
            walletGr.setValue('reserved_balance', 0);
            walletGr.setValue('total_spent', 0);
            walletGr.setValue('total_refunded', 0);
            walletGr.setValue('status', 'active');
            walletId = walletGr.insert();
        }

        var availAfter = availBefore + amount;

        var ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
        ledGr.initialize();
        ledGr.setValue('wallet', walletId);
        ledGr.setValue('participant', partId);
        ledGr.setValue('event', eventId);
        ledGr.setValue('entry_type', 'top_up');
        ledGr.setValue('amount', amount);
        ledGr.setValue('available_balance_before', availBefore);
        ledGr.setValue('available_balance_after', availAfter);
        ledGr.setValue('reserved_balance_before', resBefore);
        ledGr.setValue('reserved_balance_after', resBefore);
        ledGr.setValue('source_payment', paymentId);
        ledGr.setValue('idempotency_key', 'FIN_CREDIT_' + paymentId);
        ledGr.setValue('status', 'posted');
        ledGr.setValue('notes', 'Financer wallet credit for ' + payGr.getValue('number'));
        ledGr.insert();

        var wUpd = new GlideRecord('x_2327324_konnect_wallet');
        if (wUpd.get(walletId)) {
            wUpd.setValue('available_balance', availAfter);
            wUpd.setValue('last_transaction_date', new GlideDateTime().getValue());
            wUpd.update();
        }

        payGr.setValue('wallet_credit_status', 'credited');
        payGr.setValue('wallet_credit_timestamp', new GlideDateTime().getValue());
        payGr.update();

        return JSON.stringify({
            success: true,
            walletSysId: walletId,
            newAvailableBalance: availAfter,
            message: 'Wallet credited ₹' + amount.toFixed(2) + ' for ' + payGr.getValue('number') + '.'
        });
    },

    /**
     * Two-step Financer Refund workflow: approve_for_payout, reject, or record_payout.
     * Params: sysparm_refund_id, sysparm_action, sysparm_payout_ref, sysparm_reason
     */
    processRefundDecision: function() {
        if (!this._hasFinancerAccess()) {
            return this._jsonError('Unauthorized: Financer role required.');
        }

        var refundId = (this.getParameter('sysparm_refund_id') || '').trim();
        var action = (this.getParameter('sysparm_action') || '').trim().toLowerCase();
        var payoutRef = (this.getParameter('sysparm_payout_ref') || '').trim();
        var reason = (this.getParameter('sysparm_reason') || '').trim();

        var refGr = new GlideRecord('x_2327324_konnect_refund_request');
        if (!refGr.get(refundId)) {
            return this._jsonError('Refund request not found.');
        }

        var status = refGr.getValue('status');
        var walletId = refGr.getValue('wallet');
        var reservedAmt = parseFloat(refGr.getValue('reserved_amount') || refGr.getValue('requested_amount') || '0');

        if (action === 'approve_for_payout') {
            if (status !== 'submitted' && status !== 'under_review') {
                return this._jsonError('Only submitted or under_review requests can be approved for payout.');
            }
            refGr.setValue('status', 'approved_for_payout');
            refGr.setValue('financer_decision_by', gs.getUserID());
            if (reason) refGr.setValue('notes', reason);
            refGr.update();
            return JSON.stringify({ success: true, newStatus: 'approved_for_payout', message: 'Refund approved for external payout.' });
        }

        if (action === 'reject') {
            if (status === 'paid' || status === 'rejected') {
                return this._jsonError('Cannot reject a refund in terminal state (' + status + ').');
            }
            if (!reason) {
                return this._jsonError('Rejection reason is required.');
            }

            // Release reserved balance back to available
            var wGr = new GlideRecord('x_2327324_konnect_wallet');
            if (wGr.get(walletId)) {
                var avail = parseFloat(wGr.getValue('available_balance') || '0');
                var res = parseFloat(wGr.getValue('reserved_balance') || '0');
                var release = Math.min(reservedAmt, res);
                wGr.setValue('reserved_balance', Math.max(0, res - release));
                wGr.setValue('available_balance', avail + release);
                wGr.update();
            }

            refGr.setValue('status', 'rejected');
            refGr.setValue('reserved_amount', 0);
            refGr.setValue('financer_decision_by', gs.getUserID());
            refGr.setValue('notes', reason);
            refGr.update();
            return JSON.stringify({ success: true, newStatus: 'rejected', message: 'Refund rejected and hold released.' });
        }

        if (action === 'record_payout') {
            if (status !== 'approved_for_payout') {
                return this._jsonError('Refund must be in approved_for_payout state before recording bank payout.');
            }
            if (!payoutRef) {
                return this._jsonError('Bank Payout Reference / UTR is required.');
            }

            var wPayGr = new GlideRecord('x_2327324_konnect_wallet');
            if (!wPayGr.get(walletId)) {
                return this._jsonError('Associated wallet not found.');
            }

            var availNow = parseFloat(wPayGr.getValue('available_balance') || '0');
            var resNow = parseFloat(wPayGr.getValue('reserved_balance') || '0');
            var refundedNow = parseFloat(wPayGr.getValue('total_refunded') || '0');
            var resAfter = Math.max(0, resNow - reservedAmt);

            var ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
            ledGr.initialize();
            ledGr.setValue('wallet', walletId);
            ledGr.setValue('participant', refGr.getValue('participant'));
            ledGr.setValue('event', refGr.getValue('event'));
            ledGr.setValue('entry_type', 'refund');
            ledGr.setValue('amount', reservedAmt);
            ledGr.setValue('available_balance_before', availNow);
            ledGr.setValue('available_balance_after', availNow);
            ledGr.setValue('reserved_balance_before', resNow);
            ledGr.setValue('reserved_balance_after', resAfter);
            ledGr.setValue('idempotency_key', 'REFUND_PAYOUT_' + refundId);
            ledGr.setValue('status', 'posted');
            ledGr.setValue('notes', 'Post-event refund payout UTR: ' + payoutRef);
            ledGr.insert();

            wPayGr.setValue('reserved_balance', resAfter);
            wPayGr.setValue('total_refunded', refundedNow + reservedAmt);
            wPayGr.setValue('last_transaction_date', new GlideDateTime().getValue());
            wPayGr.update();

            refGr.setValue('status', 'paid');
            refGr.setValue('payout_reference', payoutRef);
            refGr.setValue('payout_date', new GlideDateTime().getValue());
            refGr.setValue('financer_decision_by', gs.getUserID());
            refGr.update();

            return JSON.stringify({ success: true, newStatus: 'paid', message: 'Refund payout recorded (' + payoutRef + ').' });
        }

        return this._jsonError('Unsupported action: ' + action);
    },

    /**
     * Manages Vendor Settlement Batches: generate_batch, approve_batch, or record_payout.
     * Params: sysparm_action, sysparm_event_id, sysparm_vendor_id, sysparm_settlement_id, sysparm_adjustments, sysparm_payout_ref, sysparm_notes
     */
    manageSettlementBatch: function() {
        if (!this._hasFinancerAccess()) {
            return this._jsonError('Unauthorized: Financer role required.');
        }

        var action = (this.getParameter('sysparm_action') || '').trim().toLowerCase();
        var eventId = (this.getParameter('sysparm_event_id') || '').trim();
        var vendorId = (this.getParameter('sysparm_vendor_id') || '').trim();
        var settlementId = (this.getParameter('sysparm_settlement_id') || '').trim();
        var adjustments = parseFloat(this.getParameter('sysparm_adjustments') || '0');
        var payoutRef = (this.getParameter('sysparm_payout_ref') || '').trim();
        var notes = (this.getParameter('sysparm_notes') || '').trim();

        if (isNaN(adjustments)) adjustments = 0;

        if (action === 'generate_batch') {
            if (!eventId || !vendorId) {
                return this._jsonError('Event and Vendor are required to generate a settlement batch.');
            }
            var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
            vlGr.addQuery('event', eventId);
            vlGr.addQuery('vendor', vendorId);
            vlGr.addQuery('status', 'unsettled');
            vlGr.query();

            var totalCredits = 0;
            var ledgerIds = [];
            while (vlGr.next()) {
                totalCredits += parseFloat(vlGr.getValue('credit_amount') || '0');
                ledgerIds.push(vlGr.getUniqueValue());
            }

            if (ledgerIds.length === 0 || totalCredits <= 0) {
                return this._jsonError('No unsettled vendor ledger credits found.');
            }

            var batchId = 'SET-' + new GlideDateTime().getNumericValue();
            var netPayable = Math.max(0, totalCredits + adjustments);

            var setGr = new GlideRecord('x_2327324_konnect_settlement');
            setGr.initialize();
            setGr.setValue('batch_id', batchId);
            setGr.setValue('event', eventId);
            setGr.setValue('vendor', vendorId);
            setGr.setValue('total_credit_amount', totalCredits);
            setGr.setValue('adjustments_amount', adjustments);
            setGr.setValue('net_payable_amount', netPayable);
            setGr.setValue('status', 'reviewed');
            setGr.setValue('reviewed_by', gs.getUserID());
            setGr.setValue('notes', notes || ('Batch for ' + ledgerIds.length + ' vendor transactions.'));
            var newSetId = setGr.insert();

            for (var i = 0; i < ledgerIds.length; i++) {
                var updVl = new GlideRecord('x_2327324_konnect_vendor_ledger');
                if (updVl.get(ledgerIds[i])) {
                    updVl.setValue('status', 'in_settlement_batch');
                    updVl.setValue('settlement_batch', newSetId);
                    updVl.update();
                }
            }

            return JSON.stringify({
                success: true,
                settlementSysId: newSetId,
                batchId: batchId,
                netPayable: netPayable,
                message: 'Settlement batch ' + batchId + ' created (₹' + netPayable.toFixed(2) + ').'
            });
        }

        if (action === 'approve_batch') {
            var sApp = new GlideRecord('x_2327324_konnect_settlement');
            if (!sApp.get(settlementId)) return this._jsonError('Settlement record not found.');
            if (sApp.getValue('status') === 'paid') return this._jsonError('Settlement is already paid.');

            var totalCred = parseFloat(sApp.getValue('total_credit_amount') || '0');
            sApp.setValue('adjustments_amount', adjustments);
            sApp.setValue('net_payable_amount', Math.max(0, totalCred + adjustments));
            sApp.setValue('status', 'approved');
            sApp.setValue('reviewed_by', gs.getUserID());
            if (notes) sApp.setValue('notes', notes);
            sApp.update();

            return JSON.stringify({ success: true, newStatus: 'approved', message: 'Settlement batch approved.' });
        }

        if (action === 'record_payout') {
            if (!payoutRef) return this._jsonError('Bank Payout Reference / UTR is required.');
            var sPay = new GlideRecord('x_2327324_konnect_settlement');
            if (!sPay.get(settlementId)) return this._jsonError('Settlement record not found.');
            if (sPay.getValue('status') === 'paid') return this._jsonError('Settlement is already paid.');

            sPay.setValue('status', 'paid');
            sPay.setValue('payout_reference', payoutRef);
            sPay.setValue('payout_date', new GlideDateTime().getValue());
            sPay.setValue('reviewed_by', gs.getUserID());
            if (notes) sPay.setValue('notes', notes);
            sPay.update();

            var vlPaid = new GlideRecord('x_2327324_konnect_vendor_ledger');
            vlPaid.addQuery('settlement_batch', settlementId);
            vlPaid.query();
            while (vlPaid.next()) {
                vlPaid.setValue('status', 'settled');
                vlPaid.update();
            }

            return JSON.stringify({ success: true, newStatus: 'paid', message: 'Settlement marked PAID (' + payoutRef + ').' });
        }

        return this._jsonError('Unsupported settlement action: ' + action);
    },

    type: 'KonnectFestFinancerAPI'
});`,
})
