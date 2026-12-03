import { UiAction } from '@servicenow/sdk/core'
import { roleParticipant, roleOrganizerAdmin } from './roles.now'

// =========================================================================
// PARTICIPANT CONFIGURABLE WORKSPACE UI ACTIONS
// =========================================================================

export const uaParticipantConfirmPurchase = UiAction({
    $id: Now.ID['ua_part_confirm_purchase'],
    table: 'x_2327324_konnect_purchase_tx',
    actionName: 'confirm_purchase_wallet',
    name: 'Confirm & Pay (Wallet)',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleParticipant, roleOrganizerAdmin],
    hint: 'Confirm vendor purchase and debit your event wallet',
    condition: "current.status == 'pending'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var expStr = current.getValue('qr_expires_at');
        if (expStr && new GlideDateTime().after(new GlideDateTime(expStr))) {
            current.setValue('status', 'expired');
            current.update();
            gs.addErrorMessage('QR token has expired. Please ask the vendor to regenerate.');
            action.setRedirectURL(current);
            return;
        }
        var partGr = new GlideRecord('x_2327324_konnect_participant');
        partGr.addQuery('sys_user', gs.getUserID());
        partGr.query();
        if (!partGr.next()) {
            gs.addErrorMessage('No participant profile linked to your user account.');
            action.setRedirectURL(current);
            return;
        }
        var partId = partGr.getUniqueValue();
        var eventId = current.getValue('event');
        var amount = parseFloat(current.getValue('amount') || '0');
        var wGr = new GlideRecord('x_2327324_konnect_wallet');
        wGr.addQuery('participant', partId);
        wGr.addQuery('event', eventId);
        wGr.query();
        if (!wGr.next()) {
            gs.addErrorMessage('Event wallet not found.');
            action.setRedirectURL(current);
            return;
        }
        var avail = parseFloat(wGr.getValue('available_balance') || '0');
        var res = parseFloat(wGr.getValue('reserved_balance') || '0');
        var spent = parseFloat(wGr.getValue('total_spent') || '0');
        if (avail < amount) {
            gs.addErrorMessage('Insufficient wallet balance (Available: ₹' + avail.toFixed(2) + ').');
            action.setRedirectURL(current);
            return;
        }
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
        ledGr.setValue('source_transaction', current.getUniqueValue());
        ledGr.setValue('idempotency_key', 'UA_DEBIT_' + current.getUniqueValue());
        ledGr.setValue('status', 'posted');
        ledGr.setValue('notes', 'Purchase: ' + current.getValue('item_description'));
        ledGr.insert();

        var vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger');
        vlGr.initialize();
        vlGr.setValue('vendor', current.getValue('vendor'));
        vlGr.setValue('event', eventId);
        vlGr.setValue('purchase_transaction', current.getUniqueValue());
        vlGr.setValue('credit_amount', amount);
        vlGr.setValue('status', 'unsettled');
        vlGr.insert();

        var cpnGr = new GlideRecord('x_2327324_konnect_digital_coupon');
        cpnGr.initialize();
        cpnGr.setValue('coupon_code', 'CPN-' + new GlideDateTime().getNumericValue());
        cpnGr.setValue('purchase_transaction', current.getUniqueValue());
        cpnGr.setValue('participant', partId);
        cpnGr.setValue('vendor', current.getValue('vendor'));
        cpnGr.setValue('event', eventId);
        cpnGr.setValue('item_name', current.getValue('item_description'));
        cpnGr.setValue('value', amount);
        cpnGr.setValue('status', 'issued');
        cpnGr.setValue('issued_at', new GlideDateTime().getValue());
        cpnGr.insert();

        current.setValue('participant', partId);
        current.setValue('status', 'success');
        current.setValue('confirmed_at', new GlideDateTime().getValue());
        current.update();
        gs.addInfoMessage('Purchase confirmed! ₹' + amount.toFixed(2) + ' debited from your wallet.');
        action.setRedirectURL(current);
    `,
})

export const uaParticipantSubmitTopUp = UiAction({
    $id: Now.ID['ua_part_submit_topup'],
    table: 'x_2327324_konnect_payment',
    actionName: 'submit_topup_proof',
    name: 'Submit for Verification',
    active: true,
    showInsert: true,
    showUpdate: true,
    order: 50,
    roles: [roleParticipant, roleOrganizerAdmin],
    hint: 'Submit top-up request and UTR reference for Financer verification',
    condition: "current.status == 'draft' || current.isNewRecord()",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var utr = (current.getValue('utr_reference') || '').trim();
        if (!utr) {
            gs.addErrorMessage('Please enter your Bank UTR / Transaction Reference before submitting.');
            action.setRedirectURL(current);
            return;
        }
        current.setValue('type', 'event_topup');
        current.setValue('status', 'payment_proof_received');
        current.setValue('wallet_credit_status', 'pending');
        if (current.isNewRecord()) current.insert();
        else current.update();
        gs.addInfoMessage('Top-up submitted for Financer verification.');
        action.setRedirectURL(current);
    `,
})
