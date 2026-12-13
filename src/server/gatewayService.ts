import { gs, GlideRecord, GlideDateTime } from '@servicenow/glide'

declare const sn_ws: any
declare const GlideCertificateEncryption: any

function sendJson(response: any, status: number, body: Record<string, any>) {
    response.setStatus(status)
    response.setContentType('application/json')
    response.getStreamWriter().writeString(JSON.stringify(body))
}

function verifyHmacSha256(message: string, secret: string, expectedHex: string): boolean {
    if (!secret || !expectedHex) return false
    try {
        const gce = new GlideCertificateEncryption()
        const computed = (gce.generateMac(secret, 'HmacSHA256', message) || '').toLowerCase()
        if (computed && computed === expectedHex.toLowerCase()) return true
    } catch (_e) {
        // Fallback if generateMac returns base64 instead of hex
    }
    return false
}

function creditWalletFromPayment(payGr: GlideRecord, paymentId: string, signature: string, payerUpi?: string, utrRef?: string) {
    if (payGr.getValue('gateway_status') === 'captured' && payGr.getValue('wallet_credit_status') === 'credited') {
        return { success: true, alreadyCredited: true, message: 'Payment already credited.' }
    }

    const amount = parseFloat(payGr.getValue('requested_amount') || '0')
    const partId = payGr.getValue('participant')
    const eventId = payGr.getValue('event')
    const now = new GlideDateTime().getDisplayValue()

    const walGr = new GlideRecord('x_2327324_konnect_wallet')
    walGr.addQuery('participant', partId)
    if (eventId) walGr.addQuery('event', eventId)
    walGr.setLimit(1)
    walGr.query()
    if (!walGr.next()) {
        // Fallback: check any wallet for this participant, or auto-provision one for newly added users
        const walAny = new GlideRecord('x_2327324_konnect_wallet')
        walAny.addQuery('participant', partId)
        walAny.setLimit(1)
        walAny.query()
        if (walAny.next()) {
            walGr.get(walAny.getUniqueValue())
        } else {
            walGr.initialize()
            walGr.setValue('participant', partId)
            if (eventId) walGr.setValue('event', eventId)
            walGr.setValue('initial_amount', 0)
            walGr.setValue('available_balance', 0)
            walGr.setValue('reserved_balance', 0)
            walGr.setValue('total_spent', 0)
            walGr.setValue('total_refunded', 0)
            walGr.setValue('status', 'active')
            const newWalId = walGr.insert()
            if (!newWalId || !walGr.get(newWalId)) {
                return { success: false, message: 'Unable to provision event wallet.' }
            }
        }
    }

    const currentBal = parseFloat(walGr.getValue('available_balance') || '0')
    const newBal = Math.round((currentBal + amount) * 100) / 100
    try {
        const sess = gs.getSession()
        if (sess && sess.putClientData) sess.putClientData('kf_allow_wallet_update', '1')
    } catch (_e) {}
    walGr.setValue('available_balance', newBal)
    const walUpdated = walGr.update()
    try {
        const sess = gs.getSession()
        if (sess && sess.putClientData) sess.putClientData('kf_allow_wallet_update', '0')
    } catch (_e) {}
    if (!walUpdated) {
        return { success: false, message: 'Failed to update wallet balance.' }
    }

    payGr.setValue('status', 'captured')
    payGr.setValue('gateway_status', 'captured')
    payGr.setValue('gateway_payment_id', paymentId)
    if (signature) payGr.setValue('gateway_signature', signature)
    payGr.setValue('verified_amount', amount)
    payGr.setValue('verified_at', now)
    payGr.setValue('wallet_credit_status', 'credited')
    payGr.setValue('wallet_credit_timestamp', now)
    payGr.update()

    const ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger')
    ledGr.initialize()
    ledGr.setValue('wallet', walGr.getUniqueValue())
    ledGr.setValue('participant', partId)
    ledGr.setValue('event', eventId)
    ledGr.setValue('entry_type', 'top_up')
    ledGr.setValue('amount', amount)
    ledGr.setValue('available_balance_after', newBal)
    ledGr.setValue('status', 'posted')
    ledGr.setValue('source_payment', payGr.getUniqueValue())
    const refVal = utrRef || payGr.getValue('utr_reference') || paymentId
    const upiVal = payerUpi || 'N/A'
    ledGr.setValue('notes', 'UPI ID: ' + upiVal + ' | Ref: ' + refVal)
    ledGr.setValue('u_payer_upi_id', upiVal)
    ledGr.setValue('u_transaction_ref_id', refVal)
    ledGr.insert()

    return {
        success: true,
        alreadyCredited: false,
        newBalance: newBal,
        walletNumber: walGr.getValue('number'),
        message: 'Wallet credited with INR ' + amount,
    }
}

export function handleGatewayCreateOrder(request: any, response: any) {
    try {
        const body = JSON.parse(request.body.dataString || '{}')
        const amount = parseFloat(body.amount || '0')
        if (isNaN(amount) || amount < 10 || amount > 10000) {
            return sendJson(response, 400, { success: false, message: 'Amount must be between INR 10 and INR 10,000.' })
        }

        let partId = (body.participantId || '').trim()
        if (!partId) {
            const pGr = new GlideRecord('x_2327324_konnect_participant')
            pGr.addQuery('sys_user', gs.getUserID())
            pGr.setLimit(1)
            pGr.query()
            if (pGr.next()) partId = pGr.getUniqueValue()
        }
        if (!partId) {
            const userEmail = (gs.getUser().getEmail() || gs.getUserName() || '').trim().toLowerCase()
            if (userEmail) {
                const pEm = new GlideRecord('x_2327324_konnect_participant')
                pEm.addQuery('email', userEmail)
                pEm.setLimit(1)
                pEm.query()
                if (pEm.next()) partId = pEm.getUniqueValue()
            }
        }
        if (!partId) {
            return sendJson(response, 404, { success: false, message: 'Participant record not found for current user.' })
        }

        const pRec = new GlideRecord('x_2327324_konnect_participant')
        if (!pRec.get(partId)) {
            return sendJson(response, 404, { success: false, message: 'Participant not found.' })
        }
        const eventId = pRec.getValue('event')
        let eventUpiId = 'konnectfest@axisbank'
        let eventPayeeName = 'KonnectFest 2026'
        if (eventId) {
            const evGr = new GlideRecord('x_2327324_konnect_event')
            if (evGr.get(eventId)) {
                const evState = (evGr.getValue('state') || '').toLowerCase()
                if (evState === 'completed' || evState === 'closed') {
                    return sendJson(response, 403, { success: false, message: 'This event has ended/closed. Wallet top-ups are no longer available.' })
                }
                eventUpiId = (evGr.getValue('upi_id') || eventUpiId).trim()
                eventPayeeName = (evGr.getValue('upi_payee_name') || eventPayeeName).trim()
            }
        }

        const keyId = gs.getProperty('x_2327324_konnect.gateway_key_id', '').trim()
        const keySecret = gs.getProperty('x_2327324_konnect.gateway_key_secret', '').trim()
        const amountPaise = Math.round(amount * 100)
        let orderId = 'order_test_' + new Date().getTime()

        if (keyId && keySecret) {
            const rm = new sn_ws.RESTMessageV2()
            rm.setEndpoint('https://api.razorpay.com/v1/orders')
            rm.setHttpMethod('POST')
            rm.setBasicAuth(keyId, keySecret)
            rm.setRequestHeader('Content-Type', 'application/json')
            rm.setRequestBody(JSON.stringify({
                amount: amountPaise,
                currency: 'INR',
                receipt: 'kf_' + partId.substring(0, 12) + '_' + new Date().getTime(),
            }))
            const res = rm.execute()
            const resBody = JSON.parse(res.getBody() || '{}')
            if (res.getStatusCode() >= 200 && res.getStatusCode() < 300 && resBody.id) {
                orderId = resBody.id
            } else {
                return sendJson(response, 502, {
                    success: false,
                    message: resBody.error ? resBody.error.description : 'Gateway order creation failed.',
                })
            }
        }

        const payGr = new GlideRecord('x_2327324_konnect_payment')
        payGr.initialize()
        payGr.setValue('type', 'event_topup')
        payGr.setValue('participant', partId)
        payGr.setValue('event', eventId)
        payGr.setValue('requested_amount', amount)
        payGr.setValue('status', 'submitted')
        payGr.setValue('gateway_status', 'initiated')
        payGr.setValue('gateway_order_id', orderId)
        payGr.setValue('wallet_credit_status', 'pending')
        const paySysId = payGr.insert()
        payGr.get(paySysId)

        return sendJson(response, 200, {
            success: true,
            orderId: orderId,
            amount: amount,
            amountPaise: amountPaise,
            currency: 'INR',
            keyId: keyId,
            upiId: eventUpiId,
            upiPayeeName: eventPayeeName,
            paymentSysId: paySysId,
            paymentNumber: payGr.getValue('number'),
        })
    } catch (ex: any) {
        return sendJson(response, 500, { success: false, message: ex.message || 'Gateway order error' })
    }
}

export function handleGatewayVerifyCheckout(request: any, response: any) {
    try {
        const body = JSON.parse(request.body.dataString || '{}')
        const orderId = (body.orderId || '').trim()
        const paymentId = (body.paymentId || '').trim()
        const signature = (body.signature || '').trim()
        const payerUpi = (body.payerUpi || body.payer_upi || body.payer_upi_id || body.upiId || '').trim()
        const utrRef = (body.utrRef || body.utr || body.utr_reference || paymentId || '').trim()
        if (!orderId || !paymentId) {
            return sendJson(response, 400, { success: false, message: 'orderId and paymentId are required.' })
        }
        if (!/^\d{12}$/.test(utrRef) || /^(.)\1+$/.test(utrRef) || utrRef === '123456789012') {
            return sendJson(response, 400, { success: false, message: 'Invalid UTR reference. Please enter an exact 12-digit numeric UTR.' })
        }
        const dupGr = new GlideRecord('x_2327324_konnect_payment')
        dupGr.addQuery('utr_reference', utrRef)
        dupGr.addQuery('gateway_status', 'captured')
        dupGr.setLimit(1)
        dupGr.query()
        if (dupGr.next()) {
            return sendJson(response, 409, { success: false, message: 'This UTR reference has already been used for another verified top-up.' })
        }

        const keySecret = gs.getProperty('x_2327324_konnect.gateway_key_secret', '').trim()
        if (keySecret && signature) {
            const valid = verifyHmacSha256(orderId + '|' + paymentId, keySecret, signature)
            if (!valid) {
                gs.warn('KonnectFest Gateway: Signature mismatch for order ' + orderId)
            }
        }

        const payGr = new GlideRecord('x_2327324_konnect_payment')
        payGr.addQuery('gateway_order_id', orderId)
        payGr.setLimit(1)
        payGr.query()
        if (!payGr.next()) {
            return sendJson(response, 404, { success: false, message: 'Payment record not found for order: ' + orderId })
        }

        const payEventId = payGr.getValue('event')
        if (payEventId) {
            const evCheck = new GlideRecord('x_2327324_konnect_event')
            if (evCheck.get(payEventId)) {
                const evState = (evCheck.getValue('state') || '').toLowerCase()
                if (evState === 'completed' || evState === 'closed') {
                    return sendJson(response, 403, { success: false, message: 'This event has ended/closed. Wallet top-ups are no longer available.' })
                }
            }
        }

        if (payerUpi) payGr.setValue('payer_upi_id', payerUpi)
        if (utrRef) payGr.setValue('utr_reference', utrRef)

        const result = creditWalletFromPayment(payGr, paymentId, signature, payerUpi, utrRef)
        return sendJson(response, result.success ? 200 : 400, result)
    } catch (ex: any) {
        return sendJson(response, 500, { success: false, message: ex.message || 'Verification error' })
    }
}

export function handleGatewayWebhook(request: any, response: any) {
    try {
        const rawBody = request.body.dataString || '{}'
        const sigHeader = request.getHeader('X-Razorpay-Signature') || request.getHeader('X-Gateway-Signature') || ''
        const webhookSecret = gs.getProperty('x_2327324_konnect.gateway_webhook_secret', '').trim()

        if (webhookSecret && sigHeader) {
            const valid = verifyHmacSha256(rawBody, webhookSecret, sigHeader)
            if (!valid) {
                return sendJson(response, 401, { success: false, message: 'Invalid webhook signature.' })
            }
        }

        const evt = JSON.parse(rawBody)
        const eventType = evt.event || ''
        const entity = evt.payload && evt.payload.payment ? evt.payload.payment.entity : null
        if (!entity || !entity.order_id) {
            return sendJson(response, 200, { success: true, message: 'Ignored event without order_id.' })
        }

        const payGr = new GlideRecord('x_2327324_konnect_payment')
        payGr.addQuery('gateway_order_id', entity.order_id)
        payGr.setLimit(1)
        payGr.query()
        if (!payGr.next()) {
            return sendJson(response, 404, { success: false, message: 'Order not found: ' + entity.order_id })
        }

        if (eventType === 'payment.captured') {
            const res = creditWalletFromPayment(payGr, entity.id || '', sigHeader)
            return sendJson(response, 200, res)
        } else if (eventType === 'payment.failed') {
            payGr.setValue('status', 'failed')
            payGr.setValue('gateway_status', 'failed')
            payGr.setValue('gateway_payment_id', entity.id || '')
            payGr.setValue('rejection_reason', entity.error_description || 'Payment failed at gateway')
            payGr.setValue('wallet_credit_status', 'failed')
            payGr.update()
            return sendJson(response, 200, { success: true, message: 'Payment marked as failed.' })
        }

        return sendJson(response, 200, { success: true, message: 'Unhandled event: ' + eventType })
    } catch (ex: any) {
        return sendJson(response, 500, { success: false, message: ex.message || 'Webhook error' })
    }
}
