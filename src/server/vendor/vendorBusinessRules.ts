import { gs, GlideRecord } from '@servicenow/glide'

/**
 * Enforces vendor ownership and status integrity on Purchase Transaction records.
 * - Vendors can only create pending transactions for their own active stall in an active event.
 * - Vendors cannot manually set status to 'success' or alter amount/participant after creation.
 */
export function guardVendorPurchaseTx(current: GlideRecord, previous?: GlideRecord) {
    const isAdmin = gs.hasRole('x_2327324_konnect.organizer_admin') || gs.hasRole('admin')
    const isVendorOnly = gs.hasRole('x_2327324_konnect.vendor') && !isAdmin

    const amount = parseFloat(current.getValue('amount') || '0')
    if (amount <= 0) {
        gs.addErrorMessage('Purchase transaction amount must be greater than zero.')
        current.setAbortAction(true)
        return
    }

    const vendorId = current.getValue('vendor')
    const eventId = current.getValue('event')

    const venGr = new GlideRecord('x_2327324_konnect_vendor')
    if (!vendorId || !venGr.get(vendorId)) {
        gs.addErrorMessage('Valid vendor record is required for purchase transaction.')
        current.setAbortAction(true)
        return
    }

    if (venGr.getValue('status') !== 'active') {
        gs.addErrorMessage('Vendor stall is not active and cannot initiate transactions.')
        current.setAbortAction(true)
        return
    }

    const evGr = new GlideRecord('x_2327324_konnect_event')
    if (!eventId || !evGr.get(eventId)) {
        gs.addErrorMessage('Valid event record is required for purchase transaction.')
        current.setAbortAction(true)
        return
    }

    if (current.isNewRecord()) {
        if (evGr.getValue('state') !== 'active') {
            gs.addErrorMessage('Purchases are only permitted when the event state is Active.')
            current.setAbortAction(true)
            return
        }

        if (isVendorOnly) {
            if (venGr.getValue('assigned_user') !== gs.getUserID()) {
                gs.addErrorMessage('Access denied: You can only create transactions for your own assigned stall.')
                current.setAbortAction(true)
                return
            }
            // Force initial state to pending
            current.setValue('status', 'pending')
        }
        return
    }

    // Update guards for vendor-role callers
    if (isVendorOnly && previous) {
        if (venGr.getValue('assigned_user') !== gs.getUserID()) {
            gs.addErrorMessage('Access denied: Cannot modify another vendor transaction.')
            current.setAbortAction(true)
            return
        }

        const prevStatus = previous.getValue('status')
        const nextStatus = current.getValue('status')

        if (nextStatus === 'success' && prevStatus !== 'success') {
            gs.addErrorMessage('Vendors cannot directly mark transactions as Success. Participant confirmation is required.')
            current.setAbortAction(true)
            return
        }

        if (
            current.getValue('amount') !== previous.getValue('amount') ||
            current.getValue('vendor') !== previous.getValue('vendor') ||
            current.getValue('event') !== previous.getValue('event')
        ) {
            gs.addErrorMessage('Transaction amount, vendor, and event cannot be modified after QR creation.')
            current.setAbortAction(true)
            return
        }
    }
}

/**
 * Automatically creates/links a sys_user with x_2327324_konnect.vendor + snc_internal roles
 * and generates an access_password when a Vendor is inserted or activated with an email.
 */
export function provisionVendorOnActivation(current: GlideRecord) {
    if (current.getValue('status') !== 'active') return
    const email = (current.getValue('email') || '').trim().toLowerCase()
    if (!email || current.getValue('assigned_user')) return

    let userSysId = ''
    let tempPassword = (current.getValue('access_password') || '').trim()
    if (!tempPassword) {
        tempPassword = 'Kf@' + Math.floor(100000 + Math.random() * 900000)
    }

    const uGr = new GlideRecord('sys_user')
    uGr.addQuery('user_name', email)
    uGr.query()
    if (uGr.next()) {
        userSysId = uGr.getUniqueValue()
        tempPassword = 'Use your existing KonnectFest password'
    } else {
        const uByEmail = new GlideRecord('sys_user')
        uByEmail.addQuery('email', email)
        uByEmail.query()
        if (uByEmail.next()) {
            userSysId = uByEmail.getUniqueValue()
            tempPassword = 'Use your existing KonnectFest password'
        } else {
            const newU = new GlideRecord('sys_user')
            newU.initialize()
            newU.setValue('user_name', email)
            newU.setValue('email', email)
            newU.setValue('first_name', current.getValue('name') || 'Vendor')
            newU.user_password.setDisplayValue(tempPassword)
            newU.setValue('password_needs_reset', false)
            newU.setValue('time_zone', 'Asia/Calcutta')
            newU.setValue('active', true)
            userSysId = newU.insert()
        }
    }

    if (userSysId) {
        const roleNames = ['x_2327324_konnect.vendor', 'snc_internal']
        for (let i = 0; i < roleNames.length; i++) {
            const rGr = new GlideRecord('sys_user_role')
            rGr.addQuery('name', roleNames[i])
            rGr.query()
            if (rGr.next()) {
                const hrGr = new GlideRecord('sys_user_has_role')
                hrGr.addQuery('user', userSysId)
                hrGr.addQuery('role', rGr.getUniqueValue())
                hrGr.query()
                if (!hrGr.next()) {
                    hrGr.initialize()
                    hrGr.setValue('user', userSysId)
                    hrGr.setValue('role', rGr.getUniqueValue())
                    hrGr.insert()
                }
            }
        }
        const vendorPrefs = ['my_home_navigation_page', 'glide.ui.polaris.landing_page']
        for (let pi = 0; pi < vendorPrefs.length; pi++) {
            const prefGr = new GlideRecord('sys_user_preference')
            prefGr.addQuery('user', userSysId)
            prefGr.addQuery('name', vendorPrefs[pi])
            prefGr.query()
            if (!prefGr.next()) {
                prefGr.initialize()
                prefGr.setValue('user', userSysId)
                prefGr.setValue('name', vendorPrefs[pi])
                prefGr.setValue('type', 'string')
            }
            prefGr.setValue('value', '/x/2327324/konnectfest-vendor/home')
            if (prefGr.isNewRecord()) prefGr.insert()
            else prefGr.update()
        }

        current.setValue('assigned_user', userSysId)
        if (!current.getValue('access_password')) {
            current.setValue('access_password', tempPassword)
        }
    }
}
