import { BusinessRule, Record } from '@servicenow/sdk/core'
import { filterParticipantRecords, reserveRefundOnInsert } from '../server/participantRules'

// =========================================================================
// 1. PARTICIPANT ROW-LEVEL ISOLATION QUERY BUSINESS RULES
// =========================================================================

export const brParticipantIsolateSelf = BusinessRule({
    $id: Now.ID['br_part_isolate_self'],
    name: 'KonnectFest_Participant_IsolateProfile',
    table: 'x_2327324_konnect_participant',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own profile',
})

export const brParticipantIsolateReg = BusinessRule({
    $id: Now.ID['br_part_isolate_reg'],
    name: 'KonnectFest_Participant_IsolateRegistration',
    table: 'x_2327324_konnect_registration',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own registration',
})

export const brParticipantIsolatePay = BusinessRule({
    $id: Now.ID['br_part_isolate_pay'],
    name: 'KonnectFest_Participant_IsolatePayment',
    table: 'x_2327324_konnect_payment',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own payment/top-up requests',
})

export const brParticipantIsolateWallet = BusinessRule({
    $id: Now.ID['br_part_isolate_wallet'],
    name: 'KonnectFest_Participant_IsolateWallet',
    table: 'x_2327324_konnect_wallet',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own event wallet',
})

export const brParticipantIsolateLedger = BusinessRule({
    $id: Now.ID['br_part_isolate_ledger'],
    name: 'KonnectFest_Participant_IsolateLedger',
    table: 'x_2327324_konnect_wallet_ledger',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own wallet ledger',
})

export const brParticipantIsolateCoupon = BusinessRule({
    $id: Now.ID['br_part_isolate_coupon'],
    name: 'KonnectFest_Participant_IsolateCoupon',
    table: 'x_2327324_konnect_digital_coupon',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own digital coupons',
})

export const brParticipantIsolateRefund = BusinessRule({
    $id: Now.ID['br_part_isolate_refund'],
    name: 'KonnectFest_Participant_IsolateRefund',
    table: 'x_2327324_konnect_refund_request',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own refund requests',
})

export const brParticipantIsolatePurchaseTx = BusinessRule({
    $id: Now.ID['br_part_isolate_purchasetx'],
    name: 'KonnectFest_Participant_IsolatePurchaseTx',
    table: 'x_2327324_konnect_purchase_tx',
    when: 'before',
    action: ['query'],
    script: filterParticipantRecords,
    order: 10,
    active: true,
    description: 'Restricts participants to viewing only their own completed purchases (plus active pending QRs for Scan & Pay)',
})

export const brParticipantReserveRefund = BusinessRule({
    $id: Now.ID['br_part_reserve_refund'],
    name: 'KonnectFest_Refund_ReserveBalanceOnInsert',
    table: 'x_2327324_konnect_refund_request',
    when: 'after',
    action: ['insert'],
    script: reserveRefundOnInsert,
    order: 100,
    active: true,
    description: 'Reserves requested refund amount from wallet available_balance on insert',
})

// =========================================================================
// 2. PARTICIPANT EMAIL NOTIFICATIONS
// =========================================================================

export const notifPartTopUpSubmitted = Record({
    $id: Now.ID['notif_part_topup_submitted'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Top-Up Request Submitted',
        collection: 'x_2327324_konnect_payment',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: true,
        action_update: false,
        active: true,
        condition: 'type=event_topup',
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Top-Up Submitted (${number}) — ₹${requested_amount}',
        message_html: '<p>Hello ${participant.name},</p><p>Your wallet top-up request <strong>${number}</strong> for <strong>₹${requested_amount}</strong> (UTR: ${utr_reference}) has been received and is pending Financer verification.</p>',
    },
})

export const notifPartPurchaseSuccess = Record({
    $id: Now.ID['notif_part_purchase_success'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Purchase Confirmed & Coupon Issued',
        collection: 'x_2327324_konnect_purchase_tx',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'statusCHANGESTOsuccess',
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Purchase Confirmed (${transaction_id}) — ₹${amount}',
        message_html: '<p>Hello ${participant.name},</p><p>Your purchase at <strong>${vendor.name}</strong> for <strong>${item_description}</strong> (<strong>₹${amount}</strong>) is confirmed. View your Digital Purchase Coupon in the Participant Portal.</p>',
    },
})
