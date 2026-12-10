import { Acl, ScriptInclude } from '@servicenow/sdk/core'
import { roleOrganizerAdmin, roleFinancer, roleVendor } from './roles.now'

// =========================================================================
// 1. ORGANIZER RECORD ACLS (Vendor Create, Vendor Stall Read/Create/Write)
// =========================================================================

export const aclOrganizerVendorCreate = Acl({
    $id: Now.ID['acl_org_vendor_create'],
    type: 'record',
    table: 'x_2327324_konnect_vendor',
    operation: 'create',
    roles: [roleOrganizerAdmin],
    description: 'Allow Organizer/Admin to onboard new vendors',
})

export const aclOrganizerVendorStallRead = Acl({
    $id: Now.ID['acl_org_stall_read'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_stall',
    operation: 'read',
    roles: [roleOrganizerAdmin, roleFinancer, roleVendor],
    description: 'Allow Organizer, Financer, and Vendor to view vendor stalls',
})

export const aclOrganizerVendorStallCreate = Acl({
    $id: Now.ID['acl_org_stall_create'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_stall',
    operation: 'create',
    roles: [roleOrganizerAdmin],
    description: 'Allow Organizer/Admin to create vendor stalls',
})

export const aclOrganizerVendorStallWrite = Acl({
    $id: Now.ID['acl_org_stall_write'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_stall',
    operation: 'write',
    roles: [roleOrganizerAdmin],
    description: 'Allow Organizer/Admin to update vendor stalls',
})

// =========================================================================
// 2. ORGANIZER SERVER API (KonnectFestOrganizerAPI)
// =========================================================================

export const siOrganizerAPI = ScriptInclude({
    $id: Now.ID['si_organizer_api'],
    name: 'KonnectFestOrganizerAPI',
    apiName: 'x_2327324_konnect.KonnectFestOrganizerAPI',
    active: true,
    clientCallable: true,
    description: 'Server-authoritative API for KonnectFest Organizer Workspace (metrics, vendor authorization, wallet initialization)',
    script: `var KonnectFestOrganizerAPI = Class.create();
KonnectFestOrganizerAPI.prototype = Object.extendsObject(global.AbstractAjaxProcessor, {

    _hasOrganizerAccess: function() {
        return gs.hasRole('x_2327324_konnect.organizer_admin') || gs.hasRole('admin');
    },

    _jsonError: function(msg) {
        return JSON.stringify({ success: false, message: msg });
    },

    /**
     * Returns live KPI metrics for the Organizer Overview Dashboard.
     * Optional param: sysparm_event_id
     */
    getOrganizerMetrics: function() {
        if (!this._hasOrganizerAccess()) {
            return this._jsonError('Unauthorized: Organizer/Admin role required.');
        }

        var eventId = (this.getParameter('sysparm_event_id') || '').trim();

        var totalParticipants = 0;
        var pendingWalletAllocation = 0;
        var partGr = new GlideRecord('x_2327324_konnect_participant');
        if (eventId) partGr.addQuery('event', eventId);
        partGr.query();
        while (partGr.next()) {
            totalParticipants++;
            if (partGr.getValue('status') === 'verified') {
                pendingWalletAllocation++;
            }
        }

        var activeVendors = 0;
        var pendingVendors = 0;
        var venGr = new GlideRecord('x_2327324_konnect_vendor');
        if (eventId) venGr.addQuery('event', eventId);
        venGr.query();
        while (venGr.next()) {
            var vSt = venGr.getValue('status');
            if (vSt === 'active' || vSt === 'approved') activeVendors++;
            else if (vSt === 'pending' || vSt === 'pending_approval') pendingVendors++;
        }

        var verifiedPaymentsTotal = 0;
        var payGr = new GlideRecord('x_2327324_konnect_payment');
        if (eventId) payGr.addQuery('event', eventId);
        payGr.addQuery('status', 'verified');
        payGr.query();
        while (payGr.next()) {
            verifiedPaymentsTotal += parseFloat(payGr.getValue('verified_amount') || payGr.getValue('requested_amount') || '0');
        }

        var totalWalletIssued = 0;
        var ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger');
        if (eventId) ledGr.addQuery('event', eventId);
        ledGr.addQuery('entry_type', 'top_up');
        ledGr.addQuery('status', 'posted');
        ledGr.query();
        while (ledGr.next()) {
            totalWalletIssued += parseFloat(ledGr.getValue('amount') || '0');
        }

        var totalPurchases = 0;
        var txCount = 0;
        var txGr = new GlideRecord('x_2327324_konnect_purchase_tx');
        if (eventId) txGr.addQuery('event', eventId);
        txGr.addQuery('status', 'completed');
        txGr.query();
        while (txGr.next()) {
            txCount++;
            totalPurchases += parseFloat(txGr.getValue('amount') || '0');
        }

        return JSON.stringify({
            success: true,
            metrics: {
                totalParticipants: totalParticipants,
                pendingWalletAllocation: pendingWalletAllocation,
                activeVendors: activeVendors,
                pendingVendors: pendingVendors,
                verifiedPaymentsTotal: Math.round(verifiedPaymentsTotal * 100) / 100,
                totalWalletIssued: Math.round(totalWalletIssued * 100) / 100,
                totalPurchases: Math.round(totalPurchases * 100) / 100,
                successfulTxCount: txCount
            }
        });
    },

    /**
     * Server helper used by Allocate Wallet UI Action (form + multi-select list) and GlideAjax.
     * Provisions sys_user + temporary password, creates active wallet, activates participant,
     * and queues credential email notification.
     */
    allocateSingleParticipantWallet: function(partGr) {
        if (!partGr || !partGr.isValidRecord()) {
            return { success: false, message: 'Participant record not found.' };
        }

        var st = partGr.getValue('status');
        if (st !== 'pending_wallet' && st !== 'verified' && st !== 'active') {
            return { success: false, message: 'Participant cannot be allocated in status: ' + st };
        }

        var partId = partGr.getUniqueValue();
        var eventId = partGr.getValue('event');
        var email = (partGr.getValue('email') || '').trim().toLowerCase();
        var userSysId = partGr.getValue('sys_user');
        var existingPwd = (partGr.getValue('access_password') || '').trim();
        var tempPassword = (existingPwd && existingPwd !== 'Use your existing KonnectFest password')
            ? existingPwd
            : ('Kf@' + Math.floor(100000 + Math.random() * 900000));

        if (email) {
            var uGr = new GlideRecord('sys_user');
            if (userSysId && uGr.get(userSysId)) {
                if (st !== 'active' || !existingPwd || existingPwd === 'Use your existing KonnectFest password') {
                    uGr.user_password.setDisplayValue(tempPassword);
                    uGr.setValue('password_needs_reset', false);
                    uGr.update();
                }
            } else {
                uGr.addQuery('email', email);
                uGr.query();
                if (uGr.next()) {
                    userSysId = uGr.getUniqueValue();
                    if (st !== 'active' || !existingPwd || existingPwd === 'Use your existing KonnectFest password') {
                        uGr.user_password.setDisplayValue(tempPassword);
                        uGr.setValue('password_needs_reset', false);
                        uGr.update();
                    }
                } else {
                    uGr.initialize();
                    uGr.setValue('user_name', email);
                    uGr.setValue('email', email);
                    uGr.setValue('first_name', partGr.getValue('name') || 'Participant');
                    uGr.user_password.setDisplayValue(tempPassword);
                    uGr.setValue('password_needs_reset', false);
                    uGr.setValue('time_zone', 'Asia/Calcutta');
                    uGr.setValue('active', true);
                    userSysId = uGr.insert();
                }
            }
            if (userSysId) {
                var roleNames = ['x_2327324_konnect.participant', 'snc_internal'];
                for (var ri = 0; ri < roleNames.length; ri++) {
                    var roleGr = new GlideRecord('sys_user_role');
                    roleGr.addQuery('name', roleNames[ri]);
                    roleGr.query();
                    if (roleGr.next()) {
                        var hrGr = new GlideRecord('sys_user_has_role');
                        hrGr.addQuery('user', userSysId);
                        hrGr.addQuery('role', roleGr.getUniqueValue());
                        hrGr.query();
                        if (!hrGr.next()) {
                            hrGr.initialize();
                            hrGr.setValue('user', userSysId);
                            hrGr.setValue('role', roleGr.getUniqueValue());
                            hrGr.insert();
                        }
                    }
                }
                var prefGr = new GlideRecord('sys_user_preference');
                prefGr.addQuery('user', userSysId);
                prefGr.addQuery('name', 'my_home_navigation_page');
                prefGr.query();
                if (!prefGr.next()) {
                    prefGr.initialize();
                    prefGr.setValue('user', userSysId);
                    prefGr.setValue('name', 'my_home_navigation_page');
                    prefGr.setValue('type', 'string');
                }
                prefGr.setValue('value', '/konnectfest');
                if (prefGr.isNewRecord()) prefGr.insert();
                else prefGr.update();
            }
        }

        var walGr = new GlideRecord('x_2327324_konnect_wallet');
        walGr.addQuery('participant', partId);
        walGr.addQuery('event', eventId);
        walGr.query();

        var walletId = '';
        var walletNumber = '';
        if (walGr.next()) {
            walletId = walGr.getUniqueValue();
            walletNumber = walGr.getValue('number');
        } else {
            walGr.initialize();
            walGr.setValue('participant', partId);
            walGr.setValue('event', eventId);
            walGr.setValue('initial_amount', 0);
            walGr.setValue('available_balance', 0);
            walGr.setValue('reserved_balance', 0);
            walGr.setValue('total_spent', 0);
            walGr.setValue('total_refunded', 0);
            walGr.setValue('status', 'active');
            walletId = walGr.insert();
            if (walGr.get(walletId)) {
                walletNumber = walGr.getValue('number');
            }
        }

        // Re-fetch a clean GlideRecord to ensure status='active' persists reliably
        var updPartGr = new GlideRecord('x_2327324_konnect_participant');
        if (!updPartGr.get(partId)) {
            return { success: false, message: 'Participant record could not be reloaded for activation.' };
        }
        if (userSysId) {
            updPartGr.setValue('sys_user', userSysId);
        }
        if (tempPassword && tempPassword !== 'Use your existing KonnectFest password') {
            updPartGr.setValue('access_password', tempPassword);
        }
        updPartGr.setValue('status', 'active');
        var updated = updPartGr.update();
        if (!updated) {
            return { success: false, message: 'Failed to update participant status to active.' };
        }
        partGr.setValue('status', 'active');

        gs.eventQueue('x_2327324_konnect.wallet.activated', walGr, partId, tempPassword || 'Use existing password');

        return {
            success: true,
            walletSysId: walletId,
            walletNumber: walletNumber,
            userSysId: userSysId,
            message: 'Wallet allocated and participant activated.'
        };
    },

    initializeParticipantWallet: function() {
        if (!this._hasOrganizerAccess()) {
            return this._jsonError('Unauthorized: Organizer/Admin role required.');
        }

        var partId = (this.getParameter('sysparm_participant_id') || '').trim();
        var partGr = new GlideRecord('x_2327324_konnect_participant');
        if (!partGr.get(partId)) {
            return this._jsonError('Participant record not found.');
        }

        return JSON.stringify(this.allocateSingleParticipantWallet(partGr));
    },

    /**
     * Batch-allocates wallets, provisions sys_user accounts, and queues activation emails
     * for all participants in pending_wallet or verified status.
     */
    allocateAllPendingWallets: function() {
        var allocated = 0;
        var skipped = 0;
        var partGr = new GlideRecord('x_2327324_konnect_participant');
        partGr.addQuery('status', 'IN', 'pending_wallet,verified');
        partGr.query();
        while (partGr.next()) {
            var res = this.allocateSingleParticipantWallet(partGr);
            if (res && res.success) allocated++;
            else skipped++;
        }
        return {
            success: true,
            allocated: allocated,
            skipped: skipped,
            message: 'Allocated wallets and queued login emails for ' + allocated + ' participant(s)' + (skipped > 0 ? ' (' + skipped + ' skipped).' : '.')
        };
    },

    /**
     * Resends the KonnectFest Participant Portal login & wallet credentials email
     * for an already-active participant (or allocates wallet first if still pending).
     */
    resendParticipantLoginEmail: function(partGr) {
        if (!partGr || !partGr.isValidRecord()) {
            return { success: false, message: 'Participant record not found.' };
        }
        var email = (partGr.getValue('email') || '').trim().toLowerCase();
        if (!email || email.indexOf('@') === -1) {
            return { success: false, message: 'Participant ' + (partGr.getValue('name') || '') + ' does not have a valid email address.' };
        }

        var st = partGr.getValue('status');
        if (st !== 'active') {
            return this.allocateSingleParticipantWallet(partGr);
        }

        var partId = partGr.getUniqueValue();
        var eventId = partGr.getValue('event');
        var walGr = new GlideRecord('x_2327324_konnect_wallet');
        walGr.addQuery('participant', partId);
        walGr.addQuery('event', eventId);
        walGr.query();
        if (!walGr.next()) {
            return this.allocateSingleParticipantWallet(partGr);
        }

        var tempPassword = (partGr.getValue('access_password') || '').trim();
        var needsSavePart = false;
        if (!tempPassword || tempPassword === 'Use your existing KonnectFest password') {
            tempPassword = 'Kf@' + Math.floor(100000 + Math.random() * 900000);
            needsSavePart = true;
        }
        var userSysId = partGr.getValue('sys_user');
        var uGr = new GlideRecord('sys_user');
        if ((userSysId && uGr.get(userSysId)) || (uGr.addQuery('email', email) && uGr.query() && uGr.next())) {
            uGr.user_password.setDisplayValue(tempPassword);
            uGr.setValue('password_needs_reset', false);
            uGr.setValue('locked_out', false);
            uGr.setValue('active', true);
            uGr.update();
            userSysId = uGr.getUniqueValue();
        }
        if (needsSavePart || !partGr.getValue('sys_user')) {
            var updPart = new GlideRecord('x_2327324_konnect_participant');
            if (updPart.get(partId)) {
                if (userSysId) updPart.setValue('sys_user', userSysId);
                updPart.setValue('access_password', tempPassword);
                updPart.update();
            }
        }

        gs.eventQueue('x_2327324_konnect.wallet.activated', walGr, partId, tempPassword);

        return {
            success: true,
            email: email,
            message: 'Login & wallet credential email re-queued for ' + (partGr.getValue('name') || email) + ' (' + email + ').'
        };
    },

    /**
     * Authorizes (active) or suspends (suspended) a vendor and its stalls.
     * Params: sysparm_vendor_id, sysparm_decision ('approve'|'suspend')
     */
    authorizeVendor: function() {
        if (!this._hasOrganizerAccess()) {
            return this._jsonError('Unauthorized: Organizer/Admin role required.');
        }

        var vendorId = (this.getParameter('sysparm_vendor_id') || '').trim();
        var decision = (this.getParameter('sysparm_decision') || '').trim().toLowerCase();
        if (!vendorId || (decision !== 'approve' && decision !== 'suspend')) {
            return this._jsonError('Invalid parameters: vendor_id and decision (approve/suspend) are required.');
        }

        var venGr = new GlideRecord('x_2327324_konnect_vendor');
        if (!venGr.get(vendorId)) {
            return this._jsonError('Vendor record not found.');
        }

        var nextStatus = decision === 'approve' ? 'active' : 'suspended';
        venGr.setValue('status', nextStatus);
        venGr.update();

        var stallGr = new GlideRecord('x_2327324_konnect_vendor_stall');
        stallGr.addQuery('vendor', vendorId);
        stallGr.query();
        while (stallGr.next()) {
            stallGr.setValue('active', decision === 'approve');
            stallGr.update();
        }

        return JSON.stringify({
            success: true,
            newStatus: nextStatus,
            message: 'Vendor ' + venGr.getValue('name') + ' updated to ' + nextStatus + '.'
        });
    },

    /**
     * Provisions vendor sys_user/roles/access_password if needed and queues their login email.
     */
    sendVendorLoginEmail: function(venGr) {
        if (!venGr || !venGr.isValidRecord()) {
            return { success: false, message: 'Invalid vendor record.' };
        }
        var email = (venGr.getValue('email') || '').trim().toLowerCase();
        if (!email || email.indexOf('@') === -1) {
            return { success: false, message: 'Vendor ' + (venGr.getValue('name') || '') + ' does not have a valid email address.' };
        }

        var tempPassword = (venGr.getValue('access_password') || '').trim();
        if (!tempPassword || tempPassword === 'Use your existing KonnectFest password') {
            tempPassword = 'Kf@' + Math.floor(100000 + Math.random() * 900000);
        }

        var userSysId = venGr.getValue('assigned_user') || '';
        var loginUsername = email;
        if (userSysId) {
            var uExist = new GlideRecord('sys_user');
            if (uExist.get(userSysId)) {
                uExist.setValue('active', true);
                uExist.setValue('locked_out', false);
                uExist.setValue('web_service_access_only', false);
                uExist.user_password.setDisplayValue(tempPassword);
                uExist.setValue('password_needs_reset', false);
                uExist.update();
                loginUsername = (uExist.getValue('user_name') || email).trim();
            } else {
                userSysId = '';
            }
        }
        if (!userSysId) {
            var uGr = new GlideRecord('sys_user');
            uGr.addQuery('user_name', email);
            uGr.query();
            if (uGr.next()) {
                userSysId = uGr.getUniqueValue();
                uGr.setValue('active', true);
                uGr.setValue('locked_out', false);
                uGr.setValue('web_service_access_only', false);
                uGr.user_password.setDisplayValue(tempPassword);
                uGr.setValue('password_needs_reset', false);
                uGr.update();
                loginUsername = (uGr.getValue('user_name') || email).trim();
            } else {
                var uByEmail = new GlideRecord('sys_user');
                uByEmail.addQuery('email', email);
                uByEmail.query();
                if (uByEmail.next()) {
                    userSysId = uByEmail.getUniqueValue();
                    uByEmail.setValue('active', true);
                    uByEmail.setValue('locked_out', false);
                    uByEmail.setValue('web_service_access_only', false);
                    uByEmail.user_password.setDisplayValue(tempPassword);
                    uByEmail.setValue('password_needs_reset', false);
                    uByEmail.update();
                    loginUsername = (uByEmail.getValue('user_name') || email).trim();
                } else {
                    uGr.initialize();
                    uGr.setValue('user_name', email);
                    uGr.setValue('email', email);
                    uGr.setValue('first_name', venGr.getValue('name') || 'Vendor');
                    uGr.user_password.setDisplayValue(tempPassword);
                    uGr.setValue('password_needs_reset', false);
                    uGr.setValue('locked_out', false);
                    uGr.setValue('web_service_access_only', false);
                    uGr.setValue('time_zone', 'Asia/Calcutta');
                    uGr.setValue('active', true);
                    userSysId = uGr.insert();
                    loginUsername = email;
                }
            }
        }

        if (userSysId) {
            var roleNames = ['x_2327324_konnect.vendor', 'snc_internal', 'canvas_user'];
            for (var ri = 0; ri < roleNames.length; ri++) {
                var roleGr = new GlideRecord('sys_user_role');
                roleGr.addQuery('name', roleNames[ri]);
                roleGr.query();
                if (roleGr.next()) {
                    var hrGr = new GlideRecord('sys_user_has_role');
                    hrGr.addQuery('user', userSysId);
                    hrGr.addQuery('role', roleGr.getUniqueValue());
                    hrGr.query();
                    if (!hrGr.next()) {
                        hrGr.initialize();
                        hrGr.setValue('user', userSysId);
                        hrGr.setValue('role', roleGr.getUniqueValue());
                        hrGr.insert();
                    }
                }
            }
            var vendorPrefs = ['my_home_navigation_page', 'glide.ui.polaris.landing_page'];
            for (var pi = 0; pi < vendorPrefs.length; pi++) {
                var prefGr = new GlideRecord('sys_user_preference');
                prefGr.addQuery('user', userSysId);
                prefGr.addQuery('name', vendorPrefs[pi]);
                prefGr.query();
                if (!prefGr.next()) {
                    prefGr.initialize();
                    prefGr.setValue('user', userSysId);
                    prefGr.setValue('name', vendorPrefs[pi]);
                    prefGr.setValue('type', 'string');
                }
                prefGr.setValue('value', '/x/2327324/konnectfest-vendor/home');
                if (prefGr.isNewRecord()) prefGr.insert();
                else prefGr.update();
            }
        }

        venGr.setValue('status', 'active');
        if (userSysId) venGr.setValue('assigned_user', userSysId);
        venGr.setValue('access_password', tempPassword);
        venGr.setValue('email_status', 'sent');
        venGr.update();

        gs.eventQueue('x_2327324_konnect.vendor.login_email', venGr, loginUsername, tempPassword);

        return {
            success: true,
            email: email,
            message: 'Login email queued for ' + (venGr.getValue('name') || email) + ' (' + email + ').'
        };
    },

    /**
     * Provisions and queues login emails for all active vendors that have an email address.
     */
    sendAllVendorLoginEmails: function() {
        var sent = 0;
        var skipped = 0;
        var venGr = new GlideRecord('x_2327324_konnect_vendor');
        venGr.addNotNullQuery('email');
        venGr.query();
        while (venGr.next()) {
            var res = this.sendVendorLoginEmail(venGr);
            if (res && res.success) sent++;
            else skipped++;
        }
        return {
            success: true,
            sent: sent,
            skipped: skipped,
            message: 'Queued login emails for ' + sent + ' vendor(s)' + (skipped > 0 ? ' (' + skipped + ' skipped).' : '.')
        };
    },

    type: 'KonnectFestOrganizerAPI'
});`,
})
