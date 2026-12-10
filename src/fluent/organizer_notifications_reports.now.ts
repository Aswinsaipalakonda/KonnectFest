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
        fired_by: 'KonnectFestOrganizerAPI.allocateSingleParticipantWallet',
        description: 'Triggered when Organizer allocates a wallet and activates a participant account',
    },
})

export const mailScriptWalletActivated = Record({
    $id: Now.ID['mail_script_wallet_activated'],
    table: 'sys_script_email',
    data: {
        name: 'konnectfest_wallet_activated_card',
        new_lines_to_html: false,
        script: `(function runMailScript(current, template, email, email_action, event) {
    var baseUrl = 'https://sya-nov-1768-0008.lab.service-now.com';
    var partGr = current.participant ? current.participant.getRefRecord() : null;
    var eventGr = current.event ? current.event.getRefRecord() : null;
    var partName = (partGr && partGr.isValidRecord()) ? (partGr.getValue('name') || 'Participant') : 'Participant';
    var partEmail = (partGr && partGr.isValidRecord()) ? (partGr.getValue('email') || '') : '';
    var eventName = (eventGr && eventGr.isValidRecord()) ? (eventGr.getValue('name') || 'KonnectFest') : 'KonnectFest';
    var walletId = current.getValue('number') || '';
    var balance = current.getValue('available_balance') || '0';
    var tempPass = (event && event.parm2) ? String(event.parm2) : '';
    if (!tempPass && partGr && partGr.isValidRecord()) {
        tempPass = partGr.getValue('access_password') || 'Use your existing KonnectFest password';
    }
    var targetPath = '/konnectfest';
    var loginUrl = baseUrl + '/x_2327324_konnect_portal_login.do?u=' + encodeURIComponent(partEmail) + '&p=' + encodeURIComponent(tempPass) + '&target=' + encodeURIComponent(targetPath);
    var portalUrl = baseUrl + '/x/2327324/konnectfest-participant/home';

    var html = '' +
        '<div style="background:#f1f5f9;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,\\'Segoe UI\\',Roboto,Helvetica,Arial,sans-serif;">' +
        '  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(15,23,42,0.06);">' +
        '    <div style="background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%);padding:24px 28px;color:#ffffff;">' +
        '      <div style="font-size:20px;font-weight:700;letter-spacing:-0.2px;">KonnectFest</div>' +
        '      <div style="font-size:12px;color:#dbeafe;margin-top:4px;">Official Event Digital Wallet &amp; Portal Access</div>' +
        '    </div>' +
        '    <div style="padding:28px;color:#1e293b;">' +
        '      <h2 style="margin:0 0 12px;font-size:18px;font-weight:700;color:#0f172a;">Hello ' + partName + ',</h2>' +
        '      <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#475569;">Thank you for registering for <strong>' + eventName + '</strong>!</p>' +
        '      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">Your event organizer has activated your <strong>KonnectFest Digital Wallet</strong>. Click the button below to log directly into your Participant Portal, top up digital coupons via our Payment Gateway, and make cashless QR purchases across all event stalls.</p>' +
        '      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:18px 20px;margin-bottom:24px;">' +
        '        <div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:0.6px;text-transform:uppercase;margin-bottom:12px;">YOUR WALLET &amp; LOGIN CREDENTIALS</div>' +
        '        <table style="width:100%;border-collapse:collapse;font-size:13px;">' +
        '          <tr><td style="padding:6px 0;color:#64748b;width:44%;">Event</td><td style="padding:6px 0;font-weight:600;color:#0f172a;">' + eventName + '</td></tr>' +
        '          <tr><td style="padding:6px 0;color:#64748b;">Wallet ID</td><td style="padding:6px 0;font-weight:600;color:#0f172a;">' + walletId + '</td></tr>' +
        '          <tr><td style="padding:6px 0;color:#64748b;">Username / Email</td><td style="padding:6px 0;font-weight:600;color:#1d4ed8;">' + partEmail + '</td></tr>' +
        '          <tr><td style="padding:6px 0;color:#64748b;">Temporary Password</td><td style="padding:6px 0;font-weight:700;color:#0f172a;font-family:monospace;">' + tempPass + '</td></tr>' +
        '          <tr><td style="padding:6px 0;color:#64748b;">Current Balance</td><td style="padding:6px 0;font-weight:700;color:#15803d;">INR ' + balance + '</td></tr>' +
        '        </table>' +
        '      </div>' +
        '      <div style="text-align:center;margin:24px 0 18px;">' +
        '        <a href="' + loginUrl + '" style="display:inline-block;padding:12px 26px;background:#1d63eb;color:#ffffff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;">Open Participant Portal (Direct Login)</a>' +
        '      </div>' +
        '      <div style="text-align:center;font-size:11px;color:#64748b;line-height:1.5;">' +
        '        Or copy the portal link:<br/>' +
        '        <a href="' + portalUrl + '" style="color:#1d4ed8;word-break:break-all;">' + portalUrl + '</a>' +
        '      </div>' +
        '    </div>' +
        '    <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 24px;text-align:center;font-size:11px;color:#64748b;">Thank you for being part of KonnectFest! Please keep your login link private.</div>' +
        '  </div>' +
        '</div>';
    template.print(html);
})(current, template, email, email_action, event);`,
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
        recipient_fields: 'participant.email',
        send_self: true,
        type: 'email',
        subject: 'Welcome to KonnectFest! Wallet ${number} & Portal Login Ready',
        message_html: '${mail_script:konnectfest_wallet_activated_card}',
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

export const mailScriptVendorLogin = Record({
    $id: Now.ID['mail_script_vendor_login'],
    table: 'sys_script_email',
    data: {
        name: 'konnectfest_vendor_login_card',
        new_lines_to_html: false,
        script: `(function runMailScript(current, template, email, email_action, event) {
    var baseUrl = 'https://sya-nov-1768-0008.lab.service-now.com';
    var eventGr = current.event ? current.event.getRefRecord() : null;
    var vendorName = current.getValue('name') || 'Vendor';
    var vendorEmail = (event && event.parm1) ? String(event.parm1) : (current.getValue('email') || '');
    var stallNumber = current.getValue('stall_number') || 'Assigned Stall';
    var vendorNumber = current.getValue('number') || '';
    var eventName = (eventGr && eventGr.isValidRecord()) ? (eventGr.getValue('name') || 'KonnectFest') : 'KonnectFest';
    var tempPass = (event && event.parm2) ? String(event.parm2) : (current.getValue('access_password') || 'Use your existing KonnectFest password');
    var targetPath = '/x/2327324/konnectfest-vendor/home';
    var loginUrl = baseUrl + '/x_2327324_konnect_portal_login.do?u=' + encodeURIComponent(vendorEmail) + '&p=' + encodeURIComponent(tempPass) + '&target=' + encodeURIComponent(targetPath);
    var posLoginUrl = baseUrl + '/x_2327324_konnect_portal_login.do?u=' + encodeURIComponent(vendorEmail) + '&p=' + encodeURIComponent(tempPass) + '&target=' + encodeURIComponent('/x_2327324_konnect_vendor_pos.do');
    var posUrl = baseUrl + '/x_2327324_konnect_vendor_pos.do';

    var html = '' +
        '<div style="background:#f1f5f9;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,\\'Segoe UI\\',Roboto,Helvetica,Arial,sans-serif;">' +
        '  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 4px 16px rgba(15,23,42,0.06);">' +
        '    <div style="background:linear-gradient(135deg,#0f172a 0%,#1d4ed8 100%);padding:24px 28px;color:#ffffff;">' +
        '      <div style="font-size:20px;font-weight:700;letter-spacing:-0.2px;">KonnectFest</div>' +
        '      <div style="font-size:12px;color:#dbeafe;margin-top:4px;">Official Event Vendor Portal &amp; POS Access</div>' +
        '    </div>' +
        '    <div style="padding:28px;color:#1e293b;">' +
        '      <h2 style="margin:0 0 12px;font-size:18px;font-weight:700;color:#0f172a;">Hello ' + vendorName + ',</h2>' +
        '      <p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#475569;">Welcome to <strong>' + eventName + '</strong>!</p>' +
        '      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">Your event organizer has activated your <strong>KonnectFest Vendor Portal &amp; POS</strong> access. Click the button below to log directly into your Vendor Workspace, manage your stall items, and generate 120-second dynamic purchase QR codes.</p>' +
        '      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:18px 20px;margin-bottom:24px;">' +
        '        <div style="font-size:11px;font-weight:700;color:#64748b;letter-spacing:0.6px;text-transform:uppercase;margin-bottom:12px;">YOUR VENDOR &amp; LOGIN CREDENTIALS</div>' +
        '        <table style="width:100%;border-collapse:collapse;font-size:13px;">' +
        '          <tr><td style="padding:6px 0;color:#64748b;width:44%;">Event</td><td style="padding:6px 0;font-weight:600;color:#0f172a;">' + eventName + '</td></tr>' +
        '          <tr><td style="padding:6px 0;color:#64748b;">Vendor / Stall</td><td style="padding:6px 0;font-weight:600;color:#0f172a;">' + vendorName + ' (' + stallNumber + (vendorNumber ? ' · ' + vendorNumber : '') + ')</td></tr>' +
        '          <tr><td style="padding:6px 0;color:#64748b;">Username / Email</td><td style="padding:6px 0;font-weight:600;color:#1d4ed8;">' + vendorEmail + '</td></tr>' +
        '          <tr><td style="padding:6px 0;color:#64748b;">Temporary Password</td><td style="padding:6px 0;font-weight:700;color:#0f172a;font-family:monospace;">' + tempPass + '</td></tr>' +
        '        </table>' +
        '      </div>' +
        '      <div style="text-align:center;margin:24px 0 18px;">' +
        '        <a href="' + loginUrl + '" style="display:inline-block;padding:12px 22px;background:#1d63eb;color:#ffffff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;margin:4px;">Open Vendor Workspace (Direct Login)</a>' +
        '        <a href="' + posLoginUrl + '" style="display:inline-block;padding:12px 22px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:8px;font-size:14px;font-weight:600;margin:4px;">Open Vendor POS (Manage Items &amp; QR)</a>' +
        '      </div>' +
        '      <div style="text-align:center;font-size:11px;color:#64748b;line-height:1.5;">' +
        '        Or open Vendor POS directly:<br/>' +
        '        <a href="' + posUrl + '" style="color:#1d4ed8;word-break:break-all;">' + posUrl + '</a>' +
        '      </div>' +
        '    </div>' +
        '    <div style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:14px 24px;text-align:center;font-size:11px;color:#64748b;">Thank you for partnering with KonnectFest! Please keep your login link private.</div>' +
        '  </div>' +
        '</div>';
    template.print(html);
})(current, template, email, email_action, event);`,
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
        message_html: '${mail_script:konnectfest_vendor_login_card}',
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
        type: 'email',
        subject: 'KonnectFest Vendor Portal Access: ${name} (Stall ${stall_number})',
        message_html: '${mail_script:konnectfest_vendor_login_card}',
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
