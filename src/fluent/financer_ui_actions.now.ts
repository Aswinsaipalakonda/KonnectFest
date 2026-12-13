import { Form, UiAction, default_view } from '@servicenow/sdk/core'
import { roleFinancer, roleOrganizerAdmin } from './roles.now'

// =========================================================================
// 1. FINANCER FORM LAYOUTS (Payment, Refund Request, Vendor Settlement)
// =========================================================================

export const formPaymentFinancer = Form({
    table: 'x_2327324_konnect_payment',
    view: default_view,
    sections: [
        {
            caption: 'Payment Information & Proof',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'type' },
                        { type: 'table_field', field: 'participant' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'requested_amount' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'utr_reference' },
                        { type: 'table_field', field: 'verified_amount' },
                        { type: 'table_field', field: 'wallet_credit_status' },
                        { type: 'table_field', field: 'proof_attachment_sys_id' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'rejection_reason' },
                        { type: 'table_field', field: 'verified_by' },
                        { type: 'table_field', field: 'verified_at' },
                        { type: 'table_field', field: 'wallet_credit_timestamp' },
                    ],
                },
            ],
        },
    ],
})

export const formRefundFinancer = Form({
    table: 'x_2327324_konnect_refund_request',
    view: default_view,
    sections: [
        {
            caption: 'Post-Event Refund Request & Payout Details',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'participant' },
                        { type: 'table_field', field: 'wallet' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'requested_amount' },
                        { type: 'table_field', field: 'reserved_amount' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'upi_id' },
                        { type: 'table_field', field: 'bank_account_holder' },
                        { type: 'table_field', field: 'bank_account_number' },
                        { type: 'table_field', field: 'bank_ifsc' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'payout_reference' },
                        { type: 'table_field', field: 'payout_date' },
                        { type: 'table_field', field: 'financer_decision_by' },
                        { type: 'table_field', field: 'notes' },
                    ],
                },
            ],
        },
    ],
})

export const formSettlementFinancer = Form({
    table: 'x_2327324_konnect_settlement',
    view: default_view,
    sections: [
        {
            caption: 'Vendor Settlement Batch',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'batch_id' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'vendor' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'total_credit_amount' },
                        { type: 'table_field', field: 'adjustments_amount' },
                        { type: 'table_field', field: 'net_payable_amount' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'payout_reference' },
                        { type: 'table_field', field: 'payout_date' },
                        { type: 'table_field', field: 'reviewed_by' },
                        { type: 'table_field', field: 'notes' },
                    ],
                },
            ],
        },
    ],
})

// =========================================================================
// 2. FINANCER CONFIGURABLE WORKSPACE UI ACTIONS
// =========================================================================

export const uaFinancerVerifyPayment = UiAction({
    $id: Now.ID['ua_fin_verify_payment'],
    table: 'x_2327324_konnect_payment',
    actionName: 'verify_payment',
    name: 'Verify Payment',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Verify UTR against bank receipt and trigger registration/wallet activation',
    condition: "current.status != 'verified' && current.status != 'rejected'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var utr = (current.getValue('utr_reference') || '').trim();
        if (!utr) {
            gs.addErrorMessage('UTR / Bank Transaction Reference is required before verifying payment.');
            action.setRedirectURL(current);
            return;
        }
        var dupGr = new GlideRecord('x_2327324_konnect_payment');
        dupGr.addQuery('utr_reference', utr);
        dupGr.addQuery('status', 'verified');
        dupGr.addQuery('sys_id', '!=', current.getUniqueValue());
        dupGr.query();
        if (dupGr.next()) {
            gs.addErrorMessage('Duplicate UTR detected: ' + utr + ' was already verified on ' + dupGr.getValue('number') + '.');
            action.setRedirectURL(current);
            return;
        }
        var verAmt = parseFloat(current.getValue('verified_amount') || '0');
        if (isNaN(verAmt) || verAmt <= 0) {
            verAmt = parseFloat(current.getValue('requested_amount') || '0');
        }
        current.setValue('verified_amount', verAmt);
        current.setValue('status', 'verified');
        current.setValue('verified_by', gs.getUserID());
        current.setValue('verified_at', new GlideDateTime().getValue());
        if (current.getValue('type') === 'initial_registration') {
            current.setValue('wallet_credit_status', 'not_applicable');
        }
        current.update();

        if (current.getValue('type') === 'initial_registration') {
            var regGr = new GlideRecord('x_2327324_konnect_registration');
            regGr.addQuery('participant', current.getValue('participant'));
            regGr.addQuery('event', current.getValue('event'));
            regGr.query();
            if (regGr.next()) {
                regGr.setValue('status', 'verified');
                regGr.setValue('payment_reference', utr);
                regGr.update();
            }
        }
        gs.addInfoMessage('Payment ' + current.getValue('number') + ' verified for ₹' + verAmt.toFixed(2) + '.');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerRejectPayment = UiAction({
    $id: Now.ID['ua_fin_reject_payment'],
    table: 'x_2327324_konnect_payment',
    actionName: 'reject_payment',
    name: 'Reject Payment',
    active: true,
    showUpdate: true,
    order: 200,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Reject invalid or mismatched payment (requires Rejection Reason)',
    condition: "current.status != 'verified' && current.status != 'rejected'",
    form: { showButton: true, style: 'destructive' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var reason = (current.getValue('rejection_reason') || '').trim();
        if (!reason) {
            gs.addErrorMessage('Please enter a Rejection Reason before rejecting this payment.');
            action.setRedirectURL(current);
            return;
        }
        current.setValue('status', 'rejected');
        current.setValue('verified_by', gs.getUserID());
        current.setValue('verified_at', new GlideDateTime().getValue());
        current.update();
        gs.addInfoMessage('Payment ' + current.getValue('number') + ' rejected.');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerCreditWallet = UiAction({
    $id: Now.ID['ua_fin_credit_wallet'],
    table: 'x_2327324_konnect_payment',
    actionName: 'credit_wallet',
    name: 'Credit Wallet',
    active: true,
    showUpdate: true,
    order: 300,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Idempotently credit participant wallet for verified top-up payment',
    condition: "current.status == 'verified' && current.type == 'event_topup' && current.wallet_credit_status != 'credited'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var dupLed = new GlideRecord('x_2327324_konnect_wallet_ledger');
        dupLed.addQuery('source_payment', current.getUniqueValue());
        dupLed.addQuery('entry_type', 'top_up');
        dupLed.query();
        if (dupLed.hasNext()) {
            current.setValue('wallet_credit_status', 'credited');
            current.update();
            gs.addInfoMessage('Wallet was already credited for ' + current.getValue('number') + '.');
            action.setRedirectURL(current);
            return;
        }
        var partId = current.getValue('participant');
        var eventId = current.getValue('event');
        var amount = parseFloat(current.getValue('verified_amount') || current.getValue('requested_amount') || '0');
        var wGr = new GlideRecord('x_2327324_konnect_wallet');
        wGr.addQuery('participant', partId);
        wGr.addQuery('event', eventId);
        wGr.query();
        var walletId = '';
        var availBefore = 0;
        var resBefore = 0;
        if (wGr.next()) {
            walletId = wGr.getUniqueValue();
            availBefore = parseFloat(wGr.getValue('available_balance') || '0');
            resBefore = parseFloat(wGr.getValue('reserved_balance') || '0');
        } else {
            wGr.initialize();
            wGr.setValue('participant', partId);
            wGr.setValue('event', eventId);
            wGr.setValue('initial_amount', 0);
            wGr.setValue('available_balance', 0);
            wGr.setValue('reserved_balance', 0);
            wGr.setValue('total_spent', 0);
            wGr.setValue('total_refunded', 0);
            wGr.setValue('status', 'active');
            walletId = wGr.insert();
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
        ledGr.setValue('source_payment', current.getUniqueValue());
        ledGr.setValue('idempotency_key', 'UA_CREDIT_' + current.getUniqueValue());
        ledGr.setValue('status', 'posted');
        ledGr.setValue('notes', 'Financer wallet credit for ' + current.getValue('number'));
        ledGr.insert();

        var wUpd = new GlideRecord('x_2327324_konnect_wallet');
        if (wUpd.get(walletId)) {
            wUpd.setValue('available_balance', availAfter);
            wUpd.setValue('last_transaction_date', new GlideDateTime().getValue());
            wUpd.update();
        }
        current.setValue('wallet_credit_status', 'credited');
        current.setValue('wallet_credit_timestamp', new GlideDateTime().getValue());
        current.update();
        gs.addInfoMessage('Credited ₹' + amount.toFixed(2) + ' to participant wallet.');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerApproveRefund = UiAction({
    $id: Now.ID['ua_fin_approve_refund'],
    table: 'x_2327324_konnect_refund_request',
    actionName: 'approve_for_payout',
    name: 'Approve for Payout',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Approve post-event refund request for external bank/UPI payout',
    condition: "current.status == 'submitted' || current.status == 'under_review'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        current.setValue('status', 'approved_for_payout');
        current.setValue('financer_decision_by', gs.getUserID());
        current.update();
        gs.addInfoMessage('Refund ' + current.getValue('number') + ' approved for payout. Record Bank Payout Reference after transferring funds.');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerRecordRefundPayout = UiAction({
    $id: Now.ID['ua_fin_record_refund_payout'],
    table: 'x_2327324_konnect_refund_request',
    actionName: 'record_refund_payout',
    name: 'Record Payout',
    active: true,
    showUpdate: true,
    order: 200,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Finalize refund after external bank/UPI transfer (requires Payout Reference)',
    condition: "current.status == 'approved_for_payout'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var payoutRef = (current.getValue('payout_reference') || '').trim();
        if (!payoutRef) {
            gs.addErrorMessage('Please enter the Bank Payout Reference / UTR before recording payout.');
            action.setRedirectURL(current);
            return;
        }
        var walletId = current.getValue('wallet');
        var amt = parseFloat(current.getValue('reserved_amount') || current.getValue('requested_amount') || '0');
        var wGr = new GlideRecord('x_2327324_konnect_wallet');
        if (wGr.get(walletId)) {
            var availNow = parseFloat(wGr.getValue('available_balance') || '0');
            var resNow = parseFloat(wGr.getValue('reserved_balance') || '0');
            var refundedNow = parseFloat(wGr.getValue('total_refunded') || '0');
            var resAfter = Math.max(0, resNow - amt);

            var ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
            ledGr.initialize();
            ledGr.setValue('wallet', walletId);
            ledGr.setValue('participant', current.getValue('participant'));
            ledGr.setValue('event', current.getValue('event'));
            ledGr.setValue('entry_type', 'refund');
            ledGr.setValue('amount', amt);
            ledGr.setValue('available_balance_before', availNow);
            ledGr.setValue('available_balance_after', availNow);
            ledGr.setValue('reserved_balance_before', resNow);
            ledGr.setValue('reserved_balance_after', resAfter);
            ledGr.setValue('idempotency_key', 'UA_REFUND_' + current.getUniqueValue());
            ledGr.setValue('status', 'posted');
            ledGr.setValue('notes', 'Refund payout UTR: ' + payoutRef);
            ledGr.insert();

            wGr.setValue('reserved_balance', resAfter);
            wGr.setValue('total_refunded', refundedNow + amt);
            wGr.setValue('last_transaction_date', new GlideDateTime().getValue());
            wGr.update();
        }
        current.setValue('status', 'paid');
        current.setValue('payout_date', new GlideDateTime().getValue());
        current.setValue('financer_decision_by', gs.getUserID());
        current.update();
        gs.addInfoMessage('Refund payout recorded (' + payoutRef + ').');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerRejectRefund = UiAction({
    $id: Now.ID['ua_fin_reject_refund'],
    table: 'x_2327324_konnect_refund_request',
    actionName: 'reject_refund',
    name: 'Reject Refund',
    active: true,
    showUpdate: true,
    order: 300,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Reject refund request and release reserved wallet hold (requires Notes)',
    condition: "current.status != 'paid' && current.status != 'rejected'",
    form: { showButton: true, style: 'destructive' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var reason = (current.getValue('notes') || '').trim();
        if (!reason) {
            gs.addErrorMessage('Please enter a rejection reason in Notes before rejecting.');
            action.setRedirectURL(current);
            return;
        }
        var walletId = current.getValue('wallet');
        var resAmt = parseFloat(current.getValue('reserved_amount') || current.getValue('requested_amount') || '0');
        var wGr = new GlideRecord('x_2327324_konnect_wallet');
        if (wGr.get(walletId)) {
            var avail = parseFloat(wGr.getValue('available_balance') || '0');
            var res = parseFloat(wGr.getValue('reserved_balance') || '0');
            var release = Math.min(resAmt, res);
            wGr.setValue('reserved_balance', Math.max(0, res - release));
            wGr.setValue('available_balance', avail + release);
            wGr.update();
        }
        current.setValue('status', 'rejected');
        current.setValue('reserved_amount', 0);
        current.setValue('financer_decision_by', gs.getUserID());
        current.update();
        gs.addInfoMessage('Refund rejected and wallet hold released.');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerApproveSettlement = UiAction({
    $id: Now.ID['ua_fin_approve_settlement'],
    table: 'x_2327324_konnect_settlement',
    actionName: 'approve_settlement',
    name: 'Approve Settlement',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Approve vendor settlement batch for payout',
    condition: "current.status == 'draft' || current.status == 'reviewed'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var total = parseFloat(current.getValue('total_credit_amount') || '0');
        var adj = parseFloat(current.getValue('adjustments_amount') || '0');
        current.setValue('net_payable_amount', Math.max(0, total + adj));
        current.setValue('status', 'approved');
        current.setValue('reviewed_by', gs.getUserID());
        current.update();
        gs.addInfoMessage('Settlement batch ' + current.getValue('batch_id') + ' approved.');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerPaySettlement = UiAction({
    $id: Now.ID['ua_fin_pay_settlement'],
    table: 'x_2327324_konnect_settlement',
    actionName: 'record_settlement_payout',
    name: 'Record Payout (Mark Paid)',
    active: true,
    showUpdate: true,
    order: 200,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Verify UPI payout UTR and transaction screenshot, mark settlement PAID, and settle linked vendor ledger entries',
    condition: "current.status == 'draft' || current.status == 'reviewed' || current.status == 'approved'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var payoutRef = (current.getValue('payout_reference') || '').trim();
        if (!/^\\d{12}$/.test(payoutRef)) {
            gs.addErrorMessage('Bank Payout Reference / UTR must be an exact 12-digit numeric transaction ID (not a UPI ID).');
            action.setRedirectURL(current);
            return;
        }
        var attGr = new GlideRecord('sys_attachment');
        attGr.addQuery('table_name', 'IN', 'x_2327324_konnect_settlement,ZZ_YYx_2327324_konnect_settlement');
        attGr.addQuery('table_sys_id', current.getUniqueValue());
        attGr.orderByDesc('sys_created_on');
        attGr.setLimit(1);
        attGr.query();
        var screenshotUrl = (current.getValue('payment_screenshot') || '').trim();
        var proofImg = (current.getValue('payment_proof_image') || '').trim();
        if (attGr.next()) {
            var sizeBytes = parseInt(attGr.getValue('size_bytes') || '0', 10);
            if (sizeBytes > 5242880) {
                gs.addErrorMessage('Payment proof screenshot exceeds 5 MB limit. Please upload an image under 5 MB.');
                action.setRedirectURL(current);
                return;
            }
            screenshotUrl = '/sys_attachment.do?sys_id=' + attGr.getUniqueValue();
            current.setValue('payment_screenshot', screenshotUrl);
        } else if (!proofImg && !screenshotUrl) {
            gs.addErrorMessage('Please upload the UPI payment proof screenshot (max 5 MB) before marking as Paid.');
            action.setRedirectURL(current);
            return;
        }
        current.setValue('status', 'paid');
        current.setValue('payout_date', new GlideDateTime().getValue());
        current.setValue('reviewed_by', gs.getUserID());
        current.update();

        var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
        vlGr.addQuery('settlement_batch', current.getUniqueValue());
        vlGr.query();
        while (vlGr.next()) {
            vlGr.setValue('status', 'settled');
            vlGr.update();
        }
        gs.addInfoMessage('Settlement ' + current.getValue('batch_id') + ' marked PAID (' + payoutRef + ').');
        action.setRedirectURL(current);
    `,
})

export const uaFinancerGenerateSettlementBatch = UiAction({
    $id: Now.ID['ua_fin_gen_settlement_batch'],
    table: 'x_2327324_konnect_vendor',
    actionName: 'generate_settlement_batch',
    name: 'Generate Settlement Batch',
    active: true,
    showUpdate: true,
    order: 300,
    roles: [roleFinancer, roleOrganizerAdmin],
    hint: 'Aggregate all unsettled vendor ledger credits for this vendor into a new Settlement Batch',
    condition: "current.status == 'active' || current.status == 'approved'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var vendorId = current.getUniqueValue();
        var eventId = current.getValue('event');
        var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
        vlGr.addQuery('vendor', vendorId);
        vlGr.addQuery('event', eventId);
        vlGr.addQuery('status', 'unsettled');
        vlGr.query();

        var totalCredits = 0;
        var ledgerIds = [];
        while (vlGr.next()) {
            totalCredits += parseFloat(vlGr.getValue('credit_amount') || '0');
            ledgerIds.push(vlGr.getUniqueValue());
        }

        if (ledgerIds.length === 0 || totalCredits <= 0) {
            gs.addErrorMessage('No unsettled vendor ledger credits found for ' + current.getValue('name') + '.');
            action.setRedirectURL(current);
            return;
        }

        var batchId = 'SET-' + new GlideDateTime().getNumericValue();
        var setGr = new GlideRecord('x_2327324_konnect_settlement');
        setGr.initialize();
        setGr.setValue('batch_id', batchId);
        setGr.setValue('event', eventId);
        setGr.setValue('vendor', vendorId);
        setGr.setValue('total_credit_amount', totalCredits);
        setGr.setValue('adjustments_amount', 0);
        setGr.setValue('net_payable_amount', totalCredits);
        setGr.setValue('status', 'reviewed');
        setGr.setValue('reviewed_by', gs.getUserID());
        setGr.setValue('notes', 'Generated from vendor ' + current.getValue('name') + ' (' + ledgerIds.length + ' transactions).');
        var setSysId = setGr.insert();

        for (var i = 0; i < ledgerIds.length; i++) {
            var updVl = new GlideRecord('x_2327324_konnect_vendor_ledger');
            if (updVl.get(ledgerIds[i])) {
                updVl.setValue('status', 'in_settlement_batch');
                updVl.setValue('settlement_batch', setSysId);
                updVl.update();
            }
        }

        gs.addInfoMessage('Created Settlement Batch ' + batchId + ' for ₹' + totalCredits.toFixed(2) + '.');
        action.setRedirectURL(setGr);
    `,
})
