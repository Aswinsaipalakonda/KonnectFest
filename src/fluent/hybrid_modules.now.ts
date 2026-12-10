import { Record } from '@servicenow/sdk/core'

// =========================================================================
// 1. NATIVE EMAIL NOTIFICATIONS (sysevent_email_action)
// =========================================================================

export const notifRegistrationApproved = Record({
    $id: Now.ID['notif_reg_approved'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Registration Approved & Access PIN',
        collection: 'x_2327324_konnect_participant',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        active: false,
        action_insert: false,
        action_update: true,
        condition: 'statusCHANGESTOactive^ORstatusCHANGESTOverified',
        recipient_fields: 'email',
        subject: 'Welcome to KonnectFest! Your Account & Digital Wallet Are Active',
        message_html:
            '<h3>Welcome to KonnectFest, ${name}!</h3><p>Your event registration payment has been verified by Finance. Your participant portal and digital wallet (initialized at ₹0.00) are now active.</p><p><strong>Login Email:</strong> ${email}<br/><strong>Access PIN:</strong> ${access_password}</p><p style="margin:18px 0;"><a href="https://sya-nov-1768-0008.lab.service-now.com/x_2327324_konnect_portal_login.do?u=${email}&p=${access_password}&target=%2Fkonnectfest" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Login to Participant Portal</a></p><p style="font-size:12px;color:#475569;">Direct Portal Link: <a href="https://sya-nov-1768-0008.lab.service-now.com/konnectfest">https://sya-nov-1768-0008.lab.service-now.com/konnectfest</a></p><p>You can now log in to top up digital coupons and make cashless QR purchases at any festival stall.</p>',
        type: 'email',
        send_self: true,
    },
})

export const notifWalletTopUpCredited = Record({
    $id: Now.ID['notif_wallet_topup'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Digital Coupons Credited to Wallet',
        collection: 'x_2327324_konnect_wallet_ledger',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        active: true,
        action_insert: true,
        action_update: false,
        condition: 'entry_type=top_up^ORentry_type=initial_credit',
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Wallet Update: ₹${amount} Digital Coupons Credited',
        message_html:
            '<h3>Digital Coupons Credited</h3><p>₹${amount} in digital coupons have been credited to your KonnectFest Wallet.</p><p><strong>New Available Balance:</strong> ₹${available_balance_after}<br/><strong>Notes:</strong> ${notes}</p>',
        type: 'email',
        send_self: true,
    },
})

export const notifSettlementPaid = Record({
    $id: Now.ID['notif_settlement_paid'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Vendor Settlement Disbursed',
        collection: 'x_2327324_konnect_settlement',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        active: true,
        action_insert: false,
        action_update: true,
        condition: 'statusCHANGESTOsettled',
        recipient_fields: 'vendor.assigned_user.email',
        subject: 'KonnectFest Settlement Paid: ₹${gross_amount} (${settlement_id})',
        message_html:
            '<h3>Vendor Payout Disbursed</h3><p>Your festival coupon settlement <strong>${settlement_id}</strong> for <strong>₹${gross_amount}</strong> has been marked as settled.</p><p><strong>Bank Reference / UTR:</strong> ${bank_reference}</p>',
        type: 'email',
        send_self: true,
    },
})

// =========================================================================
// 2. SERVICE CATALOG RECORD PRODUCERS (sc_cat_item_producer)
// =========================================================================

export const catVendorOnboarding = Record({
    $id: Now.ID['cat_vendor_onboarding'],
    table: 'sc_cat_item_producer',
    data: {
        name: 'KonnectFest: Vendor Stall Onboarding Request',
        short_description: 'Register a new food, merchandise, or gaming stall for KonnectFest digital coupon commerce.',
        table_name: 'x_2327324_konnect_vendor',
        sc_catalogs: 'e0d08b13c3330100c8b837659bba8fb4',
        active: true,
        script: "current.status = 'active';",
    },
})

export const catCouponTopUpRequest = Record({
    $id: Now.ID['cat_coupon_topup'],
    table: 'sc_cat_item_producer',
    data: {
        name: 'KonnectFest: Digital Coupon Top-Up Request',
        short_description: 'Submit a digital coupon wallet top-up request with bank UTR reference for Finance verification.',
        table_name: 'x_2327324_konnect_payment',
        sc_catalogs: 'e0d08b13c3330100c8b837659bba8fb4',
        active: true,
        script: "current.type = 'top_up'; current.status = 'pending_verification';",
    },
})

// =========================================================================
// 3. NATIVE SERVICENOW REPORTS (sys_report)
// =========================================================================

export const repVendorRedemptions = Record({
    $id: Now.ID['rep_vendor_redemptions'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Coupon Redemptions by Vendor',
        table: 'x_2327324_konnect_purchase_tx',
        type: 'bar',
        field: 'vendor',
        aggregate: 'SUM',
        sumfield: 'coupon_amount',
        filter: 'status=completed',
        is_scheduled: false,
    },
})

export const repWalletFloat = Record({
    $id: Now.ID['rep_wallet_float'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Participant Wallet Float',
        table: 'x_2327324_konnect_wallet',
        type: 'list',
        field_list: 'wallet_id,participant,event,available_balance,reserved_balance,status',
        filter: 'status=active',
        is_scheduled: false,
    },
})

export const repSettlementStatus = Record({
    $id: Now.ID['rep_settlement_status'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Vendor Settlement Status',
        table: 'x_2327324_konnect_settlement',
        type: 'donut',
        field: 'status',
        aggregate: 'COUNT',
        is_scheduled: false,
    },
})

// =========================================================================
// 4. AUTOMATED TEST FRAMEWORK (ATF) SUITE & 5 BOUNDARY TESTS
// =========================================================================

export const atfSuiteKonnectFest = Record({
    $id: Now.ID['atf_suite_konnectfest'],
    table: 'sys_atf_test_suite',
    data: {
        name: 'KonnectFest E2E Validation Suite',
        active: true,
        description: 'Validates atomic QR purchase, negative balance guard, 120s QR expiry, duplicate scan idempotency, and ledger immutability.',
    },
})

export const atfTest1 = Record({
    $id: Now.ID['atf_test_purchase_success'],
    table: 'sys_atf_test',
    data: {
        name: 'KonnectFest 01 - Valid 120s QR Purchase (Atomic Debit & Credit)',
        active: true,
        description: 'Verifies wallet debit, vendor credit, and ledger recording on a valid non-expired QR transaction.',
    },
})
export const atfSuiteLink1 = Record({
    $id: Now.ID['atf_suite_link_1'],
    table: 'sys_atf_test_suite_test',
    data: { test_suite: atfSuiteKonnectFest, test: atfTest1, order: 10 },
})

export const atfTest2 = Record({
    $id: Now.ID['atf_test_negative_balance'],
    table: 'sys_atf_test',
    data: {
        name: 'KonnectFest 02 - Insufficient / Negative Wallet Balance Guard',
        active: true,
        description: 'Verifies Business Rule aborts any attempt to set a negative wallet balance.',
    },
})
export const atfSuiteLink2 = Record({
    $id: Now.ID['atf_suite_link_2'],
    table: 'sys_atf_test_suite_test',
    data: { test_suite: atfSuiteKonnectFest, test: atfTest2, order: 20 },
})

export const atfTest3 = Record({
    $id: Now.ID['atf_test_expired_qr'],
    table: 'sys_atf_test',
    data: {
        name: 'KonnectFest 03 - Expired 120s QR Token Rejection',
        active: true,
        description: 'Verifies Business Rule blocks completion of an expired QR transaction.',
    },
})
export const atfSuiteLink3 = Record({
    $id: Now.ID['atf_suite_link_3'],
    table: 'sys_atf_test_suite_test',
    data: { test_suite: atfSuiteKonnectFest, test: atfTest3, order: 30 },
})

export const atfTest4 = Record({
    $id: Now.ID['atf_test_duplicate_scan'],
    table: 'sys_atf_test',
    data: {
        name: 'KonnectFest 04 - Duplicate QR Scan Prevention (Idempotency)',
        active: true,
        description: 'Verifies an already completed QR transaction cannot be redeemed a second time.',
    },
})
export const atfSuiteLink4 = Record({
    $id: Now.ID['atf_suite_link_4'],
    table: 'sys_atf_test_suite_test',
    data: { test_suite: atfSuiteKonnectFest, test: atfTest4, order: 40 },
})

export const atfTest5 = Record({
    $id: Now.ID['atf_test_ledger_immutable'],
    table: 'sys_atf_test',
    data: {
        name: 'KonnectFest 05 - Wallet Ledger Immutability Guard',
        active: true,
        description: 'Verifies posted wallet ledger entries cannot be modified or deleted.',
    },
})
export const atfSuiteLink5 = Record({
    $id: Now.ID['atf_suite_link_5'],
    table: 'sys_atf_test_suite_test',
    data: { test_suite: atfSuiteKonnectFest, test: atfTest5, order: 50 },
})
