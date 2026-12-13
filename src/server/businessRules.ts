import { gs, GlideRecord, GlideDateTime } from '@servicenow/glide'

/**
 * Enforces financial immutability: Ledger entries can NEVER be modified or deleted.
 */
export function preventLedgerModification(current: GlideRecord) {
    gs.addErrorMessage('Financial Ledger entries are strictly immutable. Updates and deletions are prohibited.')
    current.setAbortAction(true)
}

/**
 * Validates wallet balance bounds: available and reserved balances must never be negative.
 */
export function guardWalletBalance(current: GlideRecord) {
    const available = parseFloat(current.getValue('available_balance') || '0')
    const reserved = parseFloat(current.getValue('reserved_balance') || '0')

    if (available < 0) {
        gs.addErrorMessage(`Invalid wallet state: Available balance cannot be negative (attempted: ₹${available}). Transaction aborted.`)
        current.setAbortAction(true)
        return
    }

    if (reserved < 0) {
        gs.addErrorMessage(`Invalid wallet state: Reserved balance cannot be negative (attempted: ₹${reserved}). Transaction aborted.`)
        current.setAbortAction(true)
        return
    }
}

/**
 * Triggers automatic wallet credit and participant provisioning when a payment is verified.
 */
export function onPaymentStatusVerified(current: GlideRecord, previous: GlideRecord) {
    const currentStatus = current.getValue('status')
    const previousStatus = previous ? previous.getValue('status') : ''
    const creditStatus = current.getValue('wallet_credit_status')

    if (currentStatus === 'verified' && previousStatus !== 'verified' && creditStatus === 'pending') {
        const paymentSysId = current.getUniqueValue()
        const participantSysId = current.getValue('participant')
        const eventSysId = current.getValue('event')
        const amount = parseFloat(current.getValue('verified_amount') || current.getValue('requested_amount') || '0')

        if (amount <= 0) return

        gs.info(`[KonnectFest] Payment ${current.getValue('number')} verified. Executing auto-credit...`)

        const payType = current.getValue('type')

        // For initial_registration: Finance verification marks participant 'verified' (Organizer creates wallet next)
        if (payType === 'initial_registration') {
            const partGr = new GlideRecord('x_2327324_konnect_participant')
            if (partGr.get(participantSysId)) {
                partGr.setValue('status', 'verified')
                partGr.setValue('verification_date', new GlideDateTime().getValue())
                partGr.update()
            }
            current.setValue('wallet_credit_status', 'not_applicable')
            current.update()
            return
        }

        // 1. Activate participant for top-up if needed
        const partGr = new GlideRecord('x_2327324_konnect_participant')
        if (partGr.get(participantSysId)) {
            partGr.setValue('status', 'active')
            partGr.setValue('verification_date', new GlideDateTime().getValue())
            partGr.update()
        }

        // 2. Find or create wallet
        const walletGr = new GlideRecord('x_2327324_konnect_wallet')
        walletGr.addQuery('participant', participantSysId)
        walletGr.addQuery('event', eventSysId)
        walletGr.query()

        let walletSysId = ''
        let currentAvailable = 0
        let currentReserved = 0

        if (walletGr.next()) {
            walletSysId = walletGr.getUniqueValue()
            currentAvailable = parseFloat(walletGr.getValue('available_balance') || '0')
            currentReserved = parseFloat(walletGr.getValue('reserved_balance') || '0')
        } else {
            walletGr.initialize()
            walletGr.setValue('participant', participantSysId)
            walletGr.setValue('event', eventSysId)
            walletGr.setValue('initial_amount', 0)
            walletGr.setValue('available_balance', 0)
            walletGr.setValue('reserved_balance', 0)
            walletGr.setValue('total_spent', 0)
            walletGr.setValue('total_refunded', 0)
            walletGr.setValue('status', 'active')
            walletSysId = walletGr.insert()
        }

        const newAvailable = currentAvailable + amount
        const entryType = 'top_up'
        const idempotencyKey = `AUTO_${paymentSysId}_${participantSysId}`

        // 3. Create Ledger entry for wallet top-up
        const ledgerGr = new GlideRecord('x_2327324_konnect_wallet_ledger')
        ledgerGr.initialize()
        ledgerGr.setValue('wallet', walletSysId)
        ledgerGr.setValue('participant', participantSysId)
        ledgerGr.setValue('event', eventSysId)
        ledgerGr.setValue('entry_type', entryType)
        ledgerGr.setValue('amount', amount)
        ledgerGr.setValue('available_balance_before', currentAvailable)
        ledgerGr.setValue('available_balance_after', newAvailable)
        ledgerGr.setValue('reserved_balance_before', currentReserved)
        ledgerGr.setValue('reserved_balance_after', currentReserved)
        ledgerGr.setValue('source_payment', paymentSysId)
        ledgerGr.setValue('idempotency_key', idempotencyKey)
        ledgerGr.setValue('status', 'posted')
        ledgerGr.setValue('notes', `Automatic verified credit from payment ${current.getValue('number')}`)
        ledgerGr.insert()

        // 4. Update Wallet Balance
        walletGr.setValue('available_balance', newAvailable)
        walletGr.setValue('last_transaction_date', new GlideDateTime().getValue())
        walletGr.update()

        // 5. Update payment credit status
        current.setValue('wallet_credit_status', 'credited')
        current.setValue('wallet_credit_timestamp', new GlideDateTime().getValue())
        current.update()

        gs.info(`[KonnectFest] Payment ${current.getValue('number')} (${payType}) processed. Wallet ${walletSysId} available: ₹${newAvailable}`)
    }
}

/**
 * Guards purchase transactions against duplicate redemption or expired QR execution.
 */
export function guardPurchaseTxState(current: GlideRecord, previous: GlideRecord) {
    const prevStatus = previous ? previous.getValue('status') : ''
    const nextStatus = current.getValue('status')

    // Block re-completing an already succeeded transaction (idempotency)
    if (prevStatus === 'success' && nextStatus === 'success') {
        gs.addErrorMessage('Duplicate redemption blocked: This QR transaction has already been redeemed.')
        current.setAbortAction(true)
        return
    }

    // Check QR expiry when transitioning to success
    if (prevStatus !== 'success' && nextStatus === 'success') {
        const expStr = current.getValue('qr_expires_at')
        if (expStr) {
            const expTime = new GlideDateTime(expStr).getNumericValue()
            const nowTime = new GlideDateTime().getNumericValue()
            if (nowTime > expTime) {
                gs.addErrorMessage('QR token has expired. Please ask the vendor to generate a fresh QR.')
                current.setAbortAction(true)
                return
            }
        }
    }
}

/**
 * Prevents reusing an already-verified 12-digit UTR reference across payments.
 */
export function guardDuplicateUtr(current: GlideRecord) {
    const utr = (current.getValue('utr_reference') || '').trim()
    if (!utr) return

    const dupGr = new GlideRecord('x_2327324_konnect_payment')
    dupGr.addQuery('utr_reference', utr)
    dupGr.addQuery('status', 'verified')
    dupGr.addQuery('sys_id', '!=', current.getUniqueValue())
    dupGr.query()
    if (dupGr.hasNext()) {
        gs.addErrorMessage(`Duplicate UTR detected (${utr}). This bank reference has already been verified.`)
        current.setAbortAction(true)
    }
}

/**
 * Auto-populates payout_upi_id on x_2327324_konnect_settlement from vendor.upi_id.
 */
export function syncSettlementVendorUpi(current: GlideRecord) {
    const vendorId = current.getValue('vendor')
    if (!vendorId) return
    const currentUpi = (current.getValue('payout_upi_id') || '').trim()
    if (!currentUpi || current.vendor.changes()) {
        const vGr = new GlideRecord('x_2327324_konnect_vendor')
        if (vGr.get(vendorId)) {
            const upi = (vGr.getValue('upi_id') || '').trim()
            if (upi) current.setValue('payout_upi_id', upi)
        }
    }
}

/**
 * Propagates vendor.upi_id updates to unsettled settlement records.
 */
export function propagateVendorUpiToSettlements(current: GlideRecord) {
    const upi = (current.getValue('upi_id') || '').trim()
    if (!upi) return
    const setGr = new GlideRecord('x_2327324_konnect_settlement')
    setGr.addQuery('vendor', current.getUniqueValue())
    setGr.addQuery('status', 'IN', 'draft,reviewed,approved')
    setGr.query()
    while (setGr.next()) {
        if ((setGr.getValue('payout_upi_id') || '').trim() !== upi) {
            setGr.setValue('payout_upi_id', upi)
            setGr.update()
        }
    }
}

/**
 * Validates UTR and screenshot attachment when settlement transitions to Paid,
 * and populates payment_screenshot, payout_date, and reviewed_by.
 */
export function guardSettlementMarkPaid(current: GlideRecord, previous: GlideRecord) {
    const nextStatus = current.getValue('status')
    const prevStatus = previous ? previous.getValue('status') : ''
    if (nextStatus !== 'paid' || prevStatus === 'paid') return

    const payoutRef = (current.getValue('payout_reference') || '').trim()
    if (!/^\d{12}$/.test(payoutRef)) {
        gs.addErrorMessage('Bank Payout Reference / UTR must be an exact 12-digit numeric transaction ID (e.g. 412345678901), not a UPI ID.')
        current.setAbortAction(true)
        return
    }

    const attGr = new GlideRecord('sys_attachment')
    attGr.addQuery('table_name', 'IN', 'x_2327324_konnect_settlement,ZZ_YYx_2327324_konnect_settlement')
    attGr.addQuery('table_sys_id', current.getUniqueValue())
    attGr.orderByDesc('sys_created_on')
    attGr.setLimit(1)
    attGr.query()

    let screenshotUrl = (current.getValue('payment_screenshot') || '').trim()
    const proofImg = (current.getValue('payment_proof_image') || '').trim()
    if (attGr.next()) {
        const sizeBytes = parseInt(attGr.getValue('size_bytes') || '0', 10)
        if (sizeBytes > 5242880) {
            gs.addErrorMessage('Payment proof screenshot exceeds the 5 MB file size limit. Please upload an image under 5 MB.')
            current.setAbortAction(true)
            return
        }
        screenshotUrl = '/sys_attachment.do?sys_id=' + attGr.getUniqueValue()
        current.setValue('payment_screenshot', screenshotUrl)
    } else if (!proofImg && !screenshotUrl) {
        gs.addErrorMessage('Please upload the UPI payment proof screenshot (max 5 MB) before marking as Paid.')
        current.setAbortAction(true)
        return
    }

    if (!current.getValue('payout_date')) {
        current.setValue('payout_date', new GlideDateTime().getValue())
    }
    if (!current.getValue('reviewed_by')) {
        current.setValue('reviewed_by', gs.getUserID())
    }
}

/**
 * Marks linked vendor_ledger entries as settled once settlement is Paid.
 */
export function settleVendorLedgerOnPaid(current: GlideRecord, previous: GlideRecord) {
    const nextStatus = current.getValue('status')
    const prevStatus = previous ? previous.getValue('status') : ''
    if (nextStatus !== 'paid' || prevStatus === 'paid') return

    const vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger')
    vlGr.addQuery('settlement_batch', current.getUniqueValue())
    vlGr.addQuery('status', '!=', 'settled')
    vlGr.query()
    while (vlGr.next()) {
        vlGr.setValue('status', 'settled')
        vlGr.update()
    }
}
