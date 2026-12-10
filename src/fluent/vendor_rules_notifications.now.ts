import { BusinessRule, Record } from '@servicenow/sdk/core'
import { filterVendorRecords } from '../server/vendorRules'

// =========================================================================
// 1. VENDOR ROW-LEVEL ISOLATION QUERY BUSINESS RULES
// =========================================================================

export const brVendorIsolateTx = BusinessRule({
    $id: Now.ID['br_vendor_isolate_tx'],
    name: 'KonnectFest_Vendor_IsolatePurchaseTx',
    table: 'x_2327324_konnect_purchase_tx',
    when: 'before',
    action: ['query'],
    script: filterVendorRecords,
    order: 10,
    active: true,
    description: 'Restricts vendor users to viewing only their own purchase transactions',
})

export const brVendorIsolateLedger = BusinessRule({
    $id: Now.ID['br_vendor_isolate_ledger'],
    name: 'KonnectFest_Vendor_IsolateVendorLedger',
    table: 'x_2327324_konnect_vendor_ledger',
    when: 'before',
    action: ['query'],
    script: filterVendorRecords,
    order: 10,
    active: true,
    description: 'Restricts vendor users to viewing only their own vendor ledger credits',
})

export const brVendorIsolateSettlement = BusinessRule({
    $id: Now.ID['br_vendor_isolate_settlement'],
    name: 'KonnectFest_Vendor_IsolateSettlement',
    table: 'x_2327324_konnect_settlement',
    when: 'before',
    action: ['query'],
    script: filterVendorRecords,
    order: 10,
    active: true,
    description: 'Restricts vendor users to viewing only their own settlement batches',
})

export const brVendorIsolateStall = BusinessRule({
    $id: Now.ID['br_vendor_isolate_stall'],
    name: 'KonnectFest_Vendor_IsolateStall',
    table: 'x_2327324_konnect_vendor_stall',
    when: 'before',
    action: ['query'],
    script: filterVendorRecords,
    order: 10,
    active: true,
    description: 'Restricts vendor users to viewing only their own assigned stalls',
})

export const brVendorIsolateProduct = BusinessRule({
    $id: Now.ID['br_vendor_isolate_product'],
    name: 'KonnectFest_Vendor_IsolateProduct',
    table: 'x_2327324_konnect_vendor_product',
    when: 'before',
    action: ['query'],
    script: filterVendorRecords,
    order: 10,
    active: true,
    description: 'Restricts vendor users to viewing only their own POS menu selling items',
})

// =========================================================================
// 2. VENDOR EMAIL NOTIFICATION & LIVE REPORTS
// =========================================================================

export const notifVendorPurchaseSuccess = Record({
    $id: Now.ID['notif_ven_purchase_success'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Vendor Purchase Confirmed',
        collection: 'x_2327324_konnect_purchase_tx',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'statusCHANGESTOsuccess',
        recipient_fields: 'vendor.email',
        subject: 'KonnectFest Sale Confirmed (${transaction_id}) — ₹${amount}',
        message_html: '<p>Hello ${vendor.name},</p><p>Purchase transaction <strong>${transaction_id}</strong> for <strong>${item_description}</strong> (₹${amount}) has been confirmed by the participant and credited to your Vendor Ledger.</p>',
    },
})

export const repVendorTxByStatus = Record({
    $id: Now.ID['rep_ven_tx_status'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Vendor Transactions by Status',
        table: 'x_2327324_konnect_purchase_tx',
        type: 'donut',
        field: 'status',
        aggregate: 'COUNT',
        active: true,
        is_published: true,
    },
})

export const repVendorLedgerSummary = Record({
    $id: Now.ID['rep_ven_ledger_summary'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Vendor Ledger Settlement Summary',
        table: 'x_2327324_konnect_vendor_ledger',
        type: 'bar',
        field: 'status',
        aggregate: 'SUM',
        sumfield: 'credit_amount',
        active: true,
        is_published: true,
    },
})
