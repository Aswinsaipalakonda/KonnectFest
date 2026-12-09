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

export const evtVendorLoginEmail = Record({
    $id: Now.ID['evt_org_vendor_login_email'],
    table: 'sysevent_register',
    data: {
        event_name: 'x_2327324_konnect.vendor.login_email',
        table: 'x_2327324_konnect_vendor',
        fired_by: 'KonnectFestOrganizerAPI.sendVendorLoginEmail',
        description: 'Triggered when Organizer clicks Send Login Emails on All Vendors list or form',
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
        action_update: false,
        active: false,
        condition: 'statusCHANGESTOactive',
        recipient_fields: 'email',
        subject: 'KonnectFest Vendor Authorized: ${name} (Stall ${stall_number})',
        message_html:
            '<h3>Welcome to KonnectFest, ${name}!</h3><p>Your vendor stall for <strong>${event.name}</strong> (Stall: <strong>${stall_number}</strong>) is now <strong>Active</strong>.</p><p><strong>Login Email:</strong> ${email}<br/><strong>Temporary Password:</strong> ${access_password}</p><p style="margin:16px 0;"><a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_portal_login.do?u=${email}&p=${access_password}&target=%2Fx%2F2327324%2Fkonnectfest-vendor%2Fhome" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;margin-right:10px;">Open Vendor Workspace (Direct Login)</a> <a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_vendor_pos.do" style="display:inline-block;padding:10px 18px;background:#1d4ed8;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Open Vendor POS</a></p><p>You can now manage selling items and generate 120-second dynamic purchase QR codes.</p>',
    },
})

export const notifVendorLoginManual = Record({
    $id: Now.ID['notif_org_vendor_login_manual'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Send Vendor Login Email',
        collection: 'x_2327324_konnect_vendor',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        generation_type: 'event',
        event_name: 'x_2327324_konnect.vendor.login_email',
        active: true,
        recipient_fields: 'email',
        send_self: true,
        subject: 'KonnectFest Vendor Portal Access: ${name} (Stall ${stall_number})',
        message_html:
            '<h3>Welcome to KonnectFest, ${name}!</h3><p>Your vendor stall for <strong>${event.name}</strong> (Stall: <strong>${stall_number}</strong>) is ready.</p><p><strong>Login Email:</strong> ${email}<br/><strong>Temporary Password:</strong> ${access_password}</p><p style="margin:16px 0;"><a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_portal_login.do?u=${email}&p=${access_password}&target=%2Fx%2F2327324%2Fkonnectfest-vendor%2Fhome" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;margin-right:10px;">Open Vendor Workspace (Direct Login)</a> <a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_vendor_pos.do" style="display:inline-block;padding:10px 18px;background:#1d4ed8;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Open Vendor POS</a></p><p>You can now manage selling items and generate 120-second dynamic purchase QR codes.</p>',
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
