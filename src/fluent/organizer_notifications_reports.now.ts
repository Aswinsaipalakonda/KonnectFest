import { Record } from '@servicenow/sdk/core'

// =========================================================================
// 1. ORGANIZER EMAIL NOTIFICATIONS (sysevent_email_action)
// =========================================================================

export const notifEventCompleted = Record({
    $id: Now.ID['notif_org_event_completed'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Event Completed & Redemption Window Open',
        collection: 'x_2327324_konnect_event',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'stateCHANGESTOcompleted',
        subject: 'KonnectFest Event Completed: ${name} — Post-Event Wallet Redemption Open',
        message_html: '<p>The event <strong>${name}</strong> has been marked <strong>Completed</strong>.</p><p>Participants with remaining event-wallet balance can now submit a post-event redemption request before <strong>${redemption_deadline}</strong>.</p>',
    },
})

export const notifVendorAuthorized = Record({
    $id: Now.ID['notif_org_vendor_active'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Vendor Authorized & Stall Active',
        collection: 'x_2327324_konnect_vendor',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: false,
        action_update: true,
        active: true,
        condition: 'statusCHANGESTOactive',
        recipient_fields: 'email',
        subject: 'KonnectFest Vendor Authorized: ${name} (Stall ${stall_number})',
        message_html: '<p>Hello ${name},</p><p>Your vendor account for <strong>${event.name}</strong> (Stall: <strong>${stall_number}</strong>) is now <strong>Active</strong>. You may now generate 60-second purchase QR codes in the Vendor Terminal.</p>',
    },
})

// =========================================================================
// 2. LIVE ORGANIZER REPORTS (sys_report)
// =========================================================================

export const repOrgParticipants = Record({
    $id: Now.ID['rep_org_participants'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Organizer Participant Status Report',
        table: 'x_2327324_konnect_participant',
        type: 'bar',
        field: 'status',
        aggregate: 'COUNT',
        active: true,
        is_published: true,
    },
})

export const repOrgVendorSales = Record({
    $id: Now.ID['rep_org_vendor_sales'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Organizer Vendor Sales Report',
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

export const repOrgWallets = Record({
    $id: Now.ID['rep_org_wallets'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Organizer Wallet Liability Report',
        table: 'x_2327324_konnect_wallet',
        type: 'list',
        field: 'event',
        field_list: 'number,participant,event,available_balance,reserved_balance,total_spent,total_refunded,status',
        active: true,
        is_published: true,
    },
})
