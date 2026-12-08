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
