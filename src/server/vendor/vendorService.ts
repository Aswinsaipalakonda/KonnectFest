import { gs, GlideRecord, GlideDateTime } from '@servicenow/glide'

export interface VendorLineItemInput {
    product_sys_id?: string
    name?: string
    qty: number
    price?: number
}

/**
 * Server-side Vendor Workspace Service.
 * All queries and mutations are strictly scoped to the logged-in vendor's assigned_user
 * (unless the caller holds x_2327324_konnect.organizer_admin).
 */
export class KonnectFestVendorService {
    static isOrganizerOrAdmin(): boolean {
        return gs.hasRole('x_2327324_konnect.organizer_admin') || gs.hasRole('admin')
    }

    static resolveVendorRecord(requestedVendorSysId?: string): GlideRecord | null {
        const userId = gs.getUserID()
        const venGr = new GlideRecord('x_2327324_konnect_vendor')

        if (requestedVendorSysId && this.isOrganizerOrAdmin()) {
            if (venGr.get(requestedVendorSysId)) return venGr
            return null
        }

        venGr.addQuery('assigned_user', userId)
        venGr.addQuery('status', 'active')
        venGr.orderByDesc('sys_created_on')
        venGr.query()
        if (venGr.next()) return venGr

        if (this.isOrganizerOrAdmin()) {
            const fallback = new GlideRecord('x_2327324_konnect_vendor')
            fallback.addQuery('status', 'active')
            fallback.orderByDesc('sys_created_on')
            fallback.query()
            if (fallback.next()) return fallback
        }

        return null
    }

    static getVendorContext(requestedVendorSysId?: string) {
        const venGr = this.resolveVendorRecord(requestedVendorSysId)
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your user account.' }
        }

        const vendorSysId = venGr.getUniqueValue()
        const assignedEventId = venGr.getValue('event') || ''

        const events: any[] = []
        const evGr = new GlideRecord('x_2327324_konnect_event')
        if (assignedEventId) {
            evGr.addQuery('sys_id', assignedEventId)
        }
        evGr.orderByDesc('sys_created_on')
        evGr.query()
        while (evGr.next()) {
            events.push({
                sys_id: evGr.getUniqueValue(),
                number: evGr.getValue('number') || '',
                name: evGr.getValue('name') || '',
                state: evGr.getValue('state') || '',
            })
        }

        return {
            success: true,
            vendor: {
                sys_id: vendorSysId,
                number: venGr.getValue('number') || '',
                name: venGr.getValue('name') || '',
                stall_number: venGr.getValue('stall_number') || '',
                category: venGr.getDisplayValue('category') || '',
                status: venGr.getValue('status') || '',
                event_sys_id: assignedEventId,
                upi_id: venGr.getValue('upi_id') || '',
            },
            events,
            qrExpirySeconds: parseInt(gs.getProperty('x_2327324_konnect.qr_expiry_seconds', '60') || '60', 10),
        }
    }

    static getDashboardMetrics(eventSysId?: string, requestedVendorSysId?: string) {
        const venGr = this.resolveVendorRecord(requestedVendorSysId)
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your account.' }
        }

        const vendorSysId = venGr.getUniqueValue()
        const targetEventId = eventSysId || venGr.getValue('event') || ''

        let totalSales = 0
        let txCount = 0
        let itemsSold = 0
        const hourlyBuckets: Record<string, number> = {
            '10 AM': 0,
            '11 AM': 0,
            '12 PM': 0,
            '1 PM': 0,
            '2 PM': 0,
            '3 PM': 0,
            '4 PM': 0,
            '5 PM': 0,
            '6 PM': 0,
            '7 PM': 0,
            '8 PM': 0,
        }

        const todayDate = new GlideDateTime().getLocalDate().getDisplayValue()
        const recentTransactions: any[] = []

        const txGr = new GlideRecord('x_2327324_konnect_purchase_tx')
        txGr.addQuery('vendor', vendorSysId)
        if (targetEventId) txGr.addQuery('event', targetEventId)
        txGr.orderByDesc('sys_created_on')
        txGr.query()

        while (txGr.next()) {
            const st = txGr.getValue('status') || ''
            const amt = parseFloat(txGr.getValue('amount') || '0')
            const createdOn = txGr.getValue('sys_created_on') || ''
            const itemsJson = txGr.getValue('order_items_json') || ''

            if (st === 'success') {
                totalSales += amt
                txCount++

                if (itemsJson) {
                    try {
                        const parsed = JSON.parse(itemsJson)
                        if (Array.isArray(parsed)) {
                            parsed.forEach((it: any) => {
                                itemsSold += parseInt(it.qty || '1', 10) || 1
                            })
                        }
                    } catch (e) {}
                } else {
                    itemsSold += 1
                }

                // Group today's sales by hour
                const gdt = new GlideDateTime(createdOn)
                if (gdt.getLocalDate().getDisplayValue() === todayDate) {
                    const timeStr = gdt.getLocalTime().getValue() // HH:mm:ss
                    const hr = parseInt(timeStr.substring(0, 2), 10)
                    const label = this.formatHourLabel(hr)
                    if (hourlyBuckets[label] !== undefined) {
                        hourlyBuckets[label] += amt
                    }
                }
            }

            if (recentTransactions.length < 25) {
                recentTransactions.push({
                    sys_id: txGr.getUniqueValue(),
                    number: txGr.getValue('number') || '',
                    transaction_id: txGr.getValue('transaction_id') || '',
                    participant_name: txGr.getDisplayValue('participant') || '-',
                    item_description: txGr.getValue('item_description') || '',
                    amount: amt,
                    status: st,
                    created_on: createdOn,
                    confirmed_at: txGr.getValue('confirmed_at') || '',
                })
            }
        }

        const avgOrderValue = txCount > 0 ? Math.round((totalSales / txCount) * 100) / 100 : 0

        // Settlement status from settlement table or unsettled ledger
        let settlementStatus = 'No Sales Yet'
        const setGr = new GlideRecord('x_2327324_konnect_settlement')
        setGr.addQuery('vendor', vendorSysId)
        if (targetEventId) setGr.addQuery('event', targetEventId)
        setGr.orderByDesc('sys_created_on')
        setGr.query()
        if (setGr.next()) {
            settlementStatus = setGr.getDisplayValue('status') || setGr.getValue('status') || 'Pending'
        } else if (txCount > 0) {
            settlementStatus = 'Pending'
        }

        return {
            success: true,
            kpis: {
                totalSales,
                txCount,
                itemsSold,
                avgOrderValue,
                settlementStatus,
            },
            hourlySales: Object.keys(hourlyBuckets).map((label) => ({
                hour: label,
                amount: hourlyBuckets[label],
            })),
            recentTransactions,
        }
    }

    static formatHourLabel(hour24: number): string {
        if (hour24 === 12) return '12 PM'
        if (hour24 > 12) return `${hour24 - 12} PM`
        return `${hour24} AM`
    }

    static createPosOrderAndQR(
        eventSysId: string,
        lineItems: VendorLineItemInput[],
        customDescription?: string,
        customAmount?: number,
        requestedVendorSysId?: string
    ) {
        const venGr = this.resolveVendorRecord(requestedVendorSysId)
        if (!venGr) {
            return { success: false, message: 'No active vendor stall assigned to your user.' }
        }
        const vendorSysId = venGr.getUniqueValue()
        const targetEventId = eventSysId || venGr.getValue('event') || ''

        const evGr = new GlideRecord('x_2327324_konnect_event')
        if (!targetEventId || !evGr.get(targetEventId)) {
            return { success: false, message: 'Selected event not found.' }
        }
        if (evGr.getValue('state') !== 'active') {
            return { success: false, message: `Event is currently '${evGr.getValue('state')}'. Purchases require an Active event.` }
        }

        let computedTotal = 0
        const resolvedItems: any[] = []
        const descParts: string[] = []

        if (Array.isArray(lineItems) && lineItems.length > 0) {
            for (const item of lineItems) {
                const qty = parseInt(String(item.qty || 1), 10)
                if (qty <= 0) continue

                if (item.product_sys_id) {
                    const prdGr = new GlideRecord('x_2327324_konnect_vendor_product')
                    if (!prdGr.get(item.product_sys_id)) {
                        return { success: false, message: `Product not found: ${item.product_sys_id}` }
                    }
                    if (prdGr.getValue('vendor') !== vendorSysId) {
                        return { success: false, message: 'Product does not belong to your stall.' }
                    }
                    if (prdGr.getValue('status') !== 'active') {
                        return { success: false, message: `Product '${prdGr.getValue('name')}' is inactive.` }
                    }
                    const unitPrice = parseFloat(prdGr.getValue('price') || '0')
                    const pName = prdGr.getValue('name') || 'Item'
                    computedTotal += unitPrice * qty
                    resolvedItems.push({
                        product_sys_id: prdGr.getUniqueValue(),
                        name: pName,
                        qty,
                        price: unitPrice,
                        line_total: unitPrice * qty,
                    })
                    descParts.push(`${pName} (${qty})`)
                }
            }
        } else if (customAmount && customAmount > 0) {
            computedTotal = customAmount
            const label = (customDescription || 'Festival Purchase').trim()
            resolvedItems.push({ name: label, qty: 1, price: customAmount, line_total: customAmount })
            descParts.push(label)
        }

        if (computedTotal <= 0) {
            return { success: false, message: 'Order total must be greater than zero.' }
        }

        const ttlSeconds = parseInt(gs.getProperty('x_2327324_konnect.qr_expiry_seconds', '60') || '60', 10)
        const nowMs = new GlideDateTime().getNumericValue()
        const qrToken = `KF_QR_${Math.random().toString(36).substring(2, 12)}_${nowMs}`
        const txnId = `TXN-${nowMs}`

        const expGdt = new GlideDateTime()
        expGdt.addSeconds(ttlSeconds > 0 ? ttlSeconds : 60)

        const txGr = new GlideRecord('x_2327324_konnect_purchase_tx')
        txGr.initialize()
        txGr.setValue('transaction_id', txnId)
        txGr.setValue('event', targetEventId)
        txGr.setValue('vendor', vendorSysId)
        txGr.setValue('item_description', descParts.join(', ').substring(0, 200))
        txGr.setValue('order_items_json', JSON.stringify(resolvedItems))
        txGr.setValue('amount', computedTotal)
        txGr.setValue('qr_token', qrToken)
        txGr.setValue('qr_expires_at', expGdt.getValue())
        txGr.setValue('status', 'pending')
        const txSysId = txGr.insert()

        const baseUrl = gs.getProperty('glide.servlet.uri') || ''
        const normalizedBase = baseUrl && !baseUrl.endsWith('/') ? `${baseUrl}/` : baseUrl
        const confirmUrl = `${normalizedBase}x_2327324_konnect_participant_portal.do?qr_token=${encodeURIComponent(qrToken)}`

        return {
            success: true,
            transactionSysId: txSysId,
            transactionId: txnId,
            qrToken,
            confirmUrl,
            amount: computedTotal,
            itemDescription: descParts.join(', '),
            expiresAt: expGdt.getValue(),
            expirySeconds: ttlSeconds,
        }
    }
}
