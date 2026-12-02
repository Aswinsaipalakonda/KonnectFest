import { Record } from '@servicenow/sdk/core'

// =========================================================================
// 1. FINANCER EMAIL NOTIFICATIONS (sysevent_email_action)
// =========================================================================

export const notifPaymentVerified = Record({
    $id: Now.ID['notif_fin_payment_verified'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Payment Verified & Wallet Credited',
        collection: 'x_2327324_konnect_payment',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'statusCHANGESTOverified',
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Payment Verified (${number}) — ₹${verified_amount}',
        message_html: '<p>Hello ${participant.name},</p><p>Your payment <strong>${number}</strong> (UTR: ${utr_reference}) for <strong>${event.name}</strong> has been verified for <strong>₹${verified_amount}</strong>.</p><p>Payment Type: ${type}<br/>Wallet Credit Status: ${wallet_credit_status}</p><p>Thank you,<br/>KonnectFest Finance Team</p>',
    },
})

export const notifPaymentRejected = Record({
    $id: Now.ID['notif_fin_payment_rejected'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Payment Rejected',
        collection: 'x_2327324_konnect_payment',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'statusCHANGESTOrejected',
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Payment Rejected (${number})',
        message_html: '<p>Hello ${participant.name},</p><p>Your payment <strong>${number}</strong> (UTR: ${utr_reference}) for <strong>${event.name}</strong> could not be verified.</p><p><strong>Reason:</strong> ${rejection_reason}</p><p>Please submit a valid payment proof and UTR or contact the event finance desk.</p>',
    },
})

export const notifRefundSubmitted = Record({
    $id: Now.ID['notif_fin_refund_submitted'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Post-Event Refund Request Submitted',
        collection: 'x_2327324_konnect_refund_request',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: true,
        action_update: false,
        active: true,
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Refund Request Received (${number}) — ₹${requested_amount}',
        message_html: '<p>Hello ${participant.name},</p><p>We have received your post-event wallet redemption request <strong>${number}</strong> for <strong>₹${requested_amount}</strong>.</p><p>The requested amount is reserved while our Finance team reviews it (operational target: 24–48 hours).</p>',
    },
})

export const notifRefundDecision = Record({
    $id: Now.ID['notif_fin_refund_decision'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Refund Decision / Payout Update',
        collection: 'x_2327324_konnect_refund_request',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'statusCHANGESTOapproved_for_payout^ORstatusCHANGESTOpaid^ORstatusCHANGESTOrejected',
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Refund ${number} Update: ${status}',
        message_html: '<p>Hello ${participant.name},</p><p>Your refund request <strong>${number}</strong> (₹${requested_amount}) is now <strong>${status}</strong>.</p><p><strong>Payout Reference / UTR:</strong> ${payout_reference}<br/><strong>Notes:</strong> ${notes}</p>',
    },
})

export const notifSettlementPaid = Record({
    $id: Now.ID['notif_fin_settlement_paid'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Vendor Settlement Paid',
        collection: 'x_2327324_konnect_settlement',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'statusCHANGESTOpaid',
        recipient_fields: 'vendor.email',
        subject: 'KonnectFest Vendor Settlement Paid (${batch_id}) — ₹${net_payable_amount}',
        message_html: '<p>Hello ${vendor.name},</p><p>Settlement batch <strong>${batch_id}</strong> for <strong>${event.name}</strong> has been marked <strong>PAID</strong>.</p><p><strong>Net Payable:</strong> ₹${net_payable_amount}<br/><strong>Payout Reference / UTR:</strong> ${payout_reference}</p>',
    },
})

// =========================================================================
// 2. LIVE FINANCER REPORTS (sys_report)
// =========================================================================

export const repFinPaymentStatus = Record({
    $id: Now.ID['rep_fin_payment_status'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Payment Verification Report',
        table: 'x_2327324_konnect_payment',
        type: 'bar',
        field: 'status',
        aggregate: 'SUM',
        sumfield: 'requested_amount',
        active: true,
        is_published: true,
    },
})

export const repFinWalletCredits = Record({
    $id: Now.ID['rep_fin_wallet_credits'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Wallet Credit & Ledger Report',
        table: 'x_2327324_konnect_wallet_ledger',
        type: 'bar',
        field: 'entry_type',
        aggregate: 'SUM',
        sumfield: 'amount',
        filter: 'status=posted',
        active: true,
        is_published: true,
    },
})

export const repFinTransactions = Record({
    $id: Now.ID['rep_fin_transactions'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Vendor Purchase Transaction Report',
        table: 'x_2327324_konnect_purchase_tx',
        type: 'bar',
        field: 'vendor',
        aggregate: 'SUM',
        sumfield: 'amount',
        filter: 'status=completed',
        active: true,
        is_published: true,
    },
})

export const repFinRefunds = Record({
    $id: Now.ID['rep_fin_refunds'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Post-Event Refund Report',
        table: 'x_2327324_konnect_refund_request',
        type: 'pie',
        field: 'status',
        aggregate: 'SUM',
        sumfield: 'requested_amount',
        active: true,
        is_published: true,
    },
})

export const repFinSettlements = Record({
    $id: Now.ID['rep_fin_settlements'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Vendor Settlement Report',
        table: 'x_2327324_konnect_settlement',
        type: 'bar',
        field: 'status',
        aggregate: 'SUM',
        sumfield: 'net_payable_amount',
        active: true,
        is_published: true,
    },
})

export const repFinWalletLiability = Record({
    $id: Now.ID['rep_fin_wallet_liability'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Event Wallet Liability Summary',
        table: 'x_2327324_konnect_wallet',
        type: 'list',
        field: 'event',
        field_list: 'number,participant,event,available_balance,reserved_balance,total_spent,total_refunded,status',
        active: true,
        is_published: true,
    },
})
