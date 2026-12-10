import { gs, GlideRecord, GlideDateTime } from '@servicenow/glide'

/**
 * Enforces post-event refund rules on x_2327324_konnect_refund_request:
 * 1. Event must be in 'completed' state before any refund request can be submitted or approved.
 * 2. Requested amount must be > 0 and <= wallet.available_balance on insert.
 * 3. Transitioning to 'paid' requires a non-empty payout_reference.
 * 4. Terminal states ('paid', 'rejected') cannot be reopened.
 */
export function guardRefundRequest(current: GlideRecord, previous: GlideRecord) {
    const isInsert = !previous || !previous.getUniqueValue()
    const prevStatus = isInsert ? '' : previous.getValue('status')
    const nextStatus = current.getValue('status')

    if (!isInsert && (prevStatus === 'paid' || prevStatus === 'rejected') && nextStatus !== prevStatus) {
        gs.addErrorMessage(`Refund request ${current.getValue('number')} is already in terminal state (${prevStatus}) and cannot be modified.`)
        current.setAbortAction(true)
        return
    }

    const eventSysId = current.getValue('event')
    if (eventSysId) {
        const eventGr = new GlideRecord('x_2327324_konnect_event')
        if (eventGr.get(eventSysId)) {
            const eventState = eventGr.getValue('state')
            if (eventState !== 'completed' && eventState !== 'closed') {
                gs.addErrorMessage('Post-event wallet redemption is only allowed after the event is marked Completed.')
                current.setAbortAction(true)
                return
            }
        }
    }

    if (isInsert) {
        const reqAmount = parseFloat(current.getValue('requested_amount') || '0')
        if (reqAmount <= 0) {
            gs.addErrorMessage('Refund requested amount must be greater than zero.')
            current.setAbortAction(true)
            return
        }

        const walletSysId = current.getValue('wallet')
        if (walletSysId) {
            const walletGr = new GlideRecord('x_2327324_konnect_wallet')
            if (walletGr.get(walletSysId)) {
                const available = parseFloat(walletGr.getValue('available_balance') || '0')
                if (reqAmount > available) {
                    gs.addErrorMessage(`Requested refund (₹${reqAmount.toFixed(2)}) exceeds available wallet balance (₹${available.toFixed(2)}).`)
                    current.setAbortAction(true)
                    return
                }
            }
        }
    }

    if (nextStatus === 'paid' && prevStatus !== 'paid') {
        const payoutRef = (current.getValue('payout_reference') || '').trim()
        if (!payoutRef) {
            gs.addErrorMessage('Bank Payout Reference / UTR is required before marking a refund as Paid.')
            current.setAbortAction(true)
            return
        }
        if (!current.getValue('payout_date')) {
            current.setValue('payout_date', new GlideDateTime().getValue())
        }
    }
}

/**
 * Records an immutable audit trail entry whenever Payment, Refund Request, or Settlement status changes.
 */
export function logFinancerAudit(current: GlideRecord, previous: GlideRecord) {
    const isInsert = !previous || !previous.getUniqueValue()
    const prevStatus = isInsert ? '' : (previous.getValue('status') || '')
    const nextStatus = current.getValue('status') || ''

    if (!isInsert && prevStatus === nextStatus) {
        return
    }

    const tableName = current.getTableName()
    const recordNumber = current.getValue('number') || current.getUniqueValue()
    const actionLabel = isInsert ? `${tableName}:created` : `${tableName}:status_change`
    const reason =
        current.getValue('rejection_reason') ||
        current.getValue('notes') ||
        (current.getValue('payout_reference') ? `Payout Ref: ${current.getValue('payout_reference')}` : '')

    const auditGr = new GlideRecord('x_2327324_konnect_audit_log')
    auditGr.initialize()
    if (current.getValue('event')) {
        auditGr.setValue('event', current.getValue('event'))
    }
    auditGr.setValue('action', actionLabel)
    auditGr.setValue('target_record', `${tableName}:${recordNumber}`)
    auditGr.setValue('actor', gs.getUserID())
    auditGr.setValue('previous_status', prevStatus || 'none')
    auditGr.setValue('new_status', nextStatus)
    auditGr.setValue('reason', reason)
    auditGr.setValue('timestamp', new GlideDateTime().getValue())
    auditGr.insert()
}

/**
 * Blocks Organizer/Financer from manually editing participant personal details,
 * participant-entered payment/registration amounts, or wallet balances on forms.
 */
export function guardImmutableParticipantAndAmounts(current: GlideRecord, previous: GlideRecord) {
    if (!previous || !previous.getUniqueValue()) return
    if (gs.hasRole('admin') && !gs.isInteractive()) return

    const tableName = current.getTableName()
    if (tableName === 'x_2327324_konnect_participant' && gs.isInteractive()) {
        const protectedFields = ['name', 'email', 'phone', 'college_organization', 'participant_id_code', 'event']
        for (let i = 0; i < protectedFields.length; i++) {
            const f = protectedFields[i]
            if (current.getValue(f) !== previous.getValue(f)) {
                gs.addErrorMessage(`Participant personal details (${f}) cannot be edited by Organizer or Financer.`)
                current.setAbortAction(true)
                return
            }
        }
    } else if (tableName === 'x_2327324_konnect_payment' && gs.isInteractive()) {
        if (current.getValue('requested_amount') !== previous.getValue('requested_amount')) {
            gs.addErrorMessage('Participant-entered Requested Amount cannot be modified.')
            current.setAbortAction(true)
            return
        }
    } else if (tableName === 'x_2327324_konnect_registration' && gs.isInteractive()) {
        if (current.getValue('requested_initial_amount') !== previous.getValue('requested_initial_amount')) {
            gs.addErrorMessage('Participant-entered Requested Initial Amount cannot be modified.')
            current.setAbortAction(true)
            return
        }
    } else if (tableName === 'x_2327324_konnect_wallet' && gs.isInteractive()) {
        try {
            const sess = gs.getSession()
            if (sess && sess.getClientData && sess.getClientData('kf_allow_wallet_update') === '1') {
                return
            }
        } catch (_e) {}
        const balFields = ['initial_amount', 'available_balance', 'reserved_balance', 'total_spent', 'total_refunded']
        for (let i = 0; i < balFields.length; i++) {
            const f = balFields[i]
            if (current.getValue(f) !== previous.getValue(f)) {
                gs.addErrorMessage('Wallet balances cannot be manually edited. Use the Credit Wallet / Top-Up workflow.')
                current.setAbortAction(true)
                return
            }
        }
    }
}
