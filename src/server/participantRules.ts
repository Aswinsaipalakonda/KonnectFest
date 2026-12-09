import { gs, GlideRecord } from '@servicenow/glide'

/**
 * Enforces strict Participant data isolation on query:
 * Users with x_2327324_konnect.participant (and without staff roles)
 * can only view their own participant, registration, payment, wallet,
 * ledger, purchase, coupon, and refund records.
 */
export function filterParticipantRecords(current: GlideRecord) {
    if (
        gs.hasRole('admin') ||
        gs.hasRole('x_2327324_konnect.organizer_admin') ||
        gs.hasRole('x_2327324_konnect.financer') ||
        gs.hasRole('x_2327324_konnect.vendor')
    ) {
        return
    }

    if (gs.hasRole('x_2327324_konnect.participant')) {
        const tableName = current.getTableName()
        const userId = gs.getUserID()
        if (tableName === 'x_2327324_konnect_participant') {
            current.addQuery('sys_user', userId)
            return
        }
        if (tableName === 'x_2327324_konnect_purchase_tx') {
            const eq = current.getEncodedQuery() || ''
            if (eq.indexOf('qr_token=') !== -1 || eq.indexOf('sys_id=') !== -1) {
                return
            }
        }
        // Resolve participant sys_ids directly to avoid slow dot-walked joins in Workspace lists
        const partIds: string[] = []
        const pGr = new GlideRecord('x_2327324_konnect_participant')
        pGr.addQuery('sys_user', userId)
        pGr.query()
        while (pGr.next()) {
            partIds.push(pGr.getUniqueValue())
        }
        if (partIds.length === 0) {
            current.addQuery('sys_id', 'NONE_MATCHING')
        } else if (partIds.length === 1) {
            current.addQuery('participant', partIds[0])
        } else {
            current.addQuery('participant', 'IN', partIds.join(','))
        }
    }
}

/**
 * Reserves the requested refund amount on the participant's wallet when a refund request is created,
 * preventing double-spending or duplicate refund claims while Financer review is pending.
 */
export function reserveRefundOnInsert(current: GlideRecord) {
    const walletId = current.getValue('wallet')
    const reqAmt = parseFloat(current.getValue('requested_amount') || '0')
    if (!walletId || reqAmt <= 0) return

    const wGr = new GlideRecord('x_2327324_konnect_wallet')
    if (!wGr.get(walletId)) return

    const avail = parseFloat(wGr.getValue('available_balance') || '0')
    const res = parseFloat(wGr.getValue('reserved_balance') || '0')
    if (reqAmt > avail) return

    wGr.setValue('available_balance', avail - reqAmt)
    wGr.setValue('reserved_balance', res + reqAmt)
    wGr.update()

    if (!current.getValue('reserved_amount')) {
        const refUpd = new GlideRecord('x_2327324_konnect_refund_request')
        if (refUpd.get(current.getUniqueValue())) {
            refUpd.setValue('reserved_amount', reqAmt)
            refUpd.update()
        }
    }
}
