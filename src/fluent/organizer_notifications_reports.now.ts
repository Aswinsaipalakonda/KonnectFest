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

export const evtWalletActivated = Record({
    $id: Now.ID['evt_org_wallet_activated'],
    table: 'sysevent_register',
    data: {
        event_name: 'x_2327324_konnect.wallet.activated',
        table: 'x_2327324_konnect_wallet',
        fired_by: 'KonnectFestOrganizerAPI.allocateSingleParticipantWallet / resendParticipantLoginEmail',
        description: 'Triggered when Organizer allocates a participant wallet or resends participant login credentials',
    },
})

export const notifWalletActivated = Record({
    $id: Now.ID['notif_org_wallet_activated'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Wallet Activated & Portal Login',
        collection: 'x_2327324_konnect_wallet',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        generation_type: 'event',
        event_name: 'x_2327324_konnect.wallet.activated',
        active: true,
        sys_version: '2',
        content_type: 'text/html',
        recipient_fields: 'participant.email',
        send_self: true,
        subject: 'Welcome to KonnectFest! Wallet ${number} & Portal Login Ready',
        message_html:
            '<div style="font-family:\'Segoe UI\',Roboto,Arial,sans-serif;background-color:#f1f5f9;padding:28px 16px;"><div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 12px rgba(15,23,42,0.06);"><div style="background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%);padding:24px 28px;color:#ffffff;"><h1 style="margin:0;font-size:22px;font-weight:700;letter-spacing:-0.3px;">KonnectFest</h1><p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Official Event Digital Wallet &amp; Portal Access</p></div><div style="padding:28px;"><h2 style="margin:0 0 12px;font-size:18px;color:#0f172a;">Hello ${participant.name},</h2><p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">Thank you for registering for <strong>${current.event.name}</strong>!</p><p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">Your event organizer has activated your <strong>KonnectFest Digital Wallet</strong>. Click the button below to log directly into your Participant Portal, top up digital coupons via our Payment Gateway, and make cashless QR purchases across all event stalls.</p><div style="background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:16px 20px;margin-bottom:22px;"><p style="margin:0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#475569;">Your Wallet &amp; Login Credentials</p><table style="width:100%;border-collapse:collapse;font-size:14px;color:#1e293b;"><tbody><tr><td style="padding:5px 0;color:#64748b;width:42%;">Event</td><td style="padding:5px 0;font-weight:600;">${current.event.name}</td></tr><tr><td style="padding:5px 0;color:#64748b;">Wallet ID</td><td style="padding:5px 0;font-weight:600;">${number}</td></tr><tr><td style="padding:5px 0;color:#64748b;">Username / Email</td><td style="padding:5px 0;font-family:monospace;font-weight:600;">${participant.email}</td></tr><tr><td style="padding:5px 0;color:#64748b;">Temporary Password</td><td style="padding:5px 0;font-family:monospace;font-weight:700;color:#0f172a;">${event.parm2}</td></tr><tr><td style="padding:5px 0;color:#64748b;">Current Balance</td><td style="padding:5px 0;font-weight:700;color:#16a34a;">INR ${available_balance}</td></tr></tbody></table></div><div style="text-align:center;margin:26px 0 20px;"><a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_portal_login.do?u=${participant.email}&amp;p=${event.parm2}&amp;target=%2Fkonnectfest" style="background-color:#2563eb;color:#ffffff;padding:13px 28px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;">Open Participant Portal (Direct Login)</a></div><p style="margin:0;font-size:12px;color:#64748b;text-align:center;">Or open the Participant Portal directly:<br/><a href="https://sya-nov-1768-0008.lab.service-now.com/konnectfest" style="color:#2563eb;word-break:break-all;">https://sya-nov-1768-0008.lab.service-now.com/konnectfest</a></p></div><div style="background-color:#f8fafc;padding:14px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">Thank you for being part of KonnectFest! Please keep your login link private.</div></div></div>',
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
            '<h3>Welcome to KonnectFest, ${name}!</h3><p>Your vendor stall for <strong>${current.event.name}</strong> (Stall: <strong>${stall_number}</strong>) is now <strong>Active</strong>.</p><p><strong>Login Email:</strong> ${email}<br/><strong>Temporary Password:</strong> ${access_password}</p><p style="margin:16px 0;"><a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_portal_login.do?u=${email}&p=${access_password}&target=%2Fx%2F2327324%2Fkonnectfest-vendor%2Fhome" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;margin-right:10px;">Open Vendor Workspace (Direct Login)</a> <a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_vendor_pos.do" style="display:inline-block;padding:10px 18px;background:#1d4ed8;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Open Vendor POS</a></p><p>You can now manage selling items and generate 120-second dynamic purchase QR codes.</p>',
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
        sys_version: '2',
        content_type: 'text/html',
        recipient_fields: 'email',
        send_self: true,
        subject: 'KonnectFest Vendor Portal Access: ${name} (Stall ${stall_number})',
        message_html:
            '<div style="font-family:\'Segoe UI\',Roboto,Arial,sans-serif;background-color:#f1f5f9;padding:28px 16px;"><div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 12px rgba(15,23,42,0.06);"><div style="background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%);padding:24px 28px;color:#ffffff;"><h1 style="margin:0;font-size:22px;font-weight:700;letter-spacing:-0.3px;">KonnectFest</h1><p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">Official Event Vendor Portal &amp; POS Access</p></div><div style="padding:28px;"><h2 style="margin:0 0 12px;font-size:18px;color:#0f172a;">Hello ${name},</h2><p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">Welcome to <strong>${current.event.name}</strong>!</p><p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">Your event organizer has activated your <strong>KonnectFest Vendor Portal &amp; POS</strong> access. Click the button below to log directly into your Vendor Workspace, manage your stall items, and generate 120-second dynamic purchase QR codes.</p><div style="background-color:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:16px 20px;margin-bottom:22px;"><p style="margin:0 0 10px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#475569;">Your Vendor &amp; Login Credentials</p><table style="width:100%;border-collapse:collapse;font-size:14px;color:#1e293b;"><tbody><tr><td style="padding:5px 0;color:#64748b;width:42%;">Event</td><td style="padding:5px 0;font-weight:600;">${current.event.name}</td></tr><tr><td style="padding:5px 0;color:#64748b;">Vendor / Stall</td><td style="padding:5px 0;font-weight:600;">${name} (${stall_number} &middot; ${number})</td></tr><tr><td style="padding:5px 0;color:#64748b;">Username</td><td style="padding:5px 0;font-family:monospace;font-weight:600;">${assigned_user.user_name}</td></tr><tr><td style="padding:5px 0;color:#64748b;">Temporary Password</td><td style="padding:5px 0;font-family:monospace;font-weight:700;color:#0f172a;">${access_password}</td></tr></tbody></table></div><div style="text-align:center;margin:26px 0 20px;"><a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_portal_login.do?u=${assigned_user.user_name}&amp;p=${access_password}&amp;target=%2Fx%2F2327324%2Fkonnectfest-vendor%2Fhome" style="background-color:#2563eb;color:#ffffff;padding:13px 22px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;margin:4px;">Open Vendor Workspace (Direct Login)</a> <a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_portal_login.do?u=${assigned_user.user_name}&amp;p=${access_password}&amp;target=%2Fx_2327324_konnect_vendor_pos.do" style="background-color:#0f766e;color:#ffffff;padding:13px 22px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;margin:4px;">Open Vendor POS (Manage Items &amp; QR)</a></div><p style="margin:0;font-size:12px;color:#64748b;text-align:center;">Or open Vendor POS directly:<br/><a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_vendor_pos.do" style="color:#2563eb;word-break:break-all;">https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_vendor_pos.do</a></p></div><div style="background-color:#f8fafc;padding:14px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">Thank you for partnering with KonnectFest! Please keep your login link private.</div></div></div>',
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
