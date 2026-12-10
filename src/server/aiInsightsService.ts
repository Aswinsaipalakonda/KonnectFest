import { gs, GlideRecord, GlideDateTime } from '@servicenow/glide'
import { OneExtendUtil } from '@servicenow/glide/sn_one_extend'

const GENERIC_PROMPT_CAPABILITY_ID = '0c90ca79533121106b38ddeeff7b12d7'

function sendJson(response: any, status: number, payload: any) {
    response.setStatus(status)
    response.setContentType('application/json')
    response.getStreamWriter().writeString(JSON.stringify(payload))
}

function round2(n: number): number {
    return Math.round(n * 100) / 100
}

function formatHourBucket(hour24: number): string {
    const start = Math.floor(hour24 / 2) * 2
    const end = (start + 2) % 24
    const fmt = (h: number) => {
        const suffix = h >= 12 ? 'PM' : 'AM'
        const h12 = h % 12 === 0 ? 12 : h % 12
        return `${h12} ${suffix}`
    }
    return `${fmt(start)} – ${fmt(end)}`
}

const CATEGORY_LABELS: Record<string, string> = {
    food_beverage: 'Food & Beverage',
    merchandise: 'Merchandise & Apparel',
    games_entertainment: 'Games & Entertainment',
    services: 'Services & Experience',
    other: 'Other',
}

export function handleNowAssistBrief(request: any, response: any) {
    try {
        const qp = request.queryParams || {}
        let body: any = {}
        try {
            if (request.body && request.body.data) body = request.body.data
        } catch (_e) {}

        const scope = String((body.scope || (qp.scope && qp.scope[0]) || 'organizer')).toLowerCase()
        const eventId = String((body.event_id || (qp.event_id && qp.event_id[0]) || '')).trim()

        if (scope !== 'organizer' && scope !== 'financer') {
            return sendJson(response, 400, {
                success: false,
                message: 'Now Assist Brief is available only for organizer and financer scopes.',
            })
        }

        const metrics = scope === 'financer' ? buildFinancerInsights(eventId) : buildOrganizerInsights(eventId)
        const generatedAt = new GlideDateTime().getDisplayValue()

        const prompt =
            scope === 'financer'
                ? 'You are ServiceNow Now Assist for KonnectFest Finance. Based ONLY on the JSON metrics below, write 3 concise bullet points (each under 22 words) covering: (1) top-up verification health, (2) UTR anomaly/fraud risk, and (3) vendor settlement priority. Never invent numbers.\n\nMetrics JSON:\n' +
                  JSON.stringify(metrics)
                : 'You are ServiceNow Now Assist for KonnectFest Event Operations. Based ONLY on the JSON metrics below, write 3 concise bullet points (each under 22 words) covering: (1) revenue & AOV performance, (2) top vendor/category driver, and (3) operational action for the next peak window. Never invent numbers.\n\nMetrics JSON:\n' +
                  JSON.stringify(metrics)

        let aiText = ''
        let provider = ''
        let fallbackReason = ''

        try {
            const execReq = {
                executionRequests: [
                    {
                        payload: { prompt },
                        capabilityId: GENERIC_PROMPT_CAPABILITY_ID,
                    },
                ],
            }
            const res = OneExtendUtil.execute(execReq)
            const capOut =
                (res && res.capabilities && res.capabilities[GENERIC_PROMPT_CAPABILITY_ID]) ||
                (res && res.executionResults && res.executionResults[0]) ||
                res
            if (capOut && capOut.response) {
                aiText = String(capOut.response).trim()
                provider = String(capOut.provider || 'ServiceNow OneExtend (Now Assist)')
            } else if (capOut && (capOut.error || capOut.errorCode)) {
                fallbackReason = String(capOut.error || capOut.errorCode)
            } else if (res && res.error) {
                fallbackReason = String(res.error)
            } else {
                fallbackReason = 'OneExtend returned: ' + JSON.stringify(res || {})
            }
        } catch (oaErr: any) {
            fallbackReason = oaErr && oaErr.message ? String(oaErr.message) : 'GenerativeAIUtil execution failed'
        }

        if (aiText) {
            return sendJson(response, 200, {
                success: true,
                mode: 'now_assist',
                provider,
                scope,
                generatedAt,
                brief: aiText,
                kpis: metrics.kpis,
            })
        }

        const fallbackBullets = (metrics.insights || [])
            .slice(0, 3)
            .map((ins: any) => `• ${ins.title}: ${ins.detail}`)
            .join('\n')

        return sendJson(response, 200, {
            success: true,
            mode: 'deterministic_fallback',
            provider: 'KonnectFest Deterministic Engine',
            scope,
            generatedAt,
            brief: fallbackBullets || '• No transactions recorded yet. Run a top-up and stall purchase to generate live insights.',
            fallbackReason,
            kpis: metrics.kpis,
        })
    } catch (ex: any) {
        return sendJson(response, 500, { success: false, message: ex.message || 'Now Assist Brief error' })
    }
}

export function handleAiInsights(request: any, response: any) {
    try {
        const qp = request.queryParams || {}
        const scope = ((qp.scope && qp.scope[0]) || 'organizer').toLowerCase()
        const eventId = ((qp.event_id && qp.event_id[0]) || '').trim()

        if (scope === 'vendor') {
            return sendJson(response, 200, buildVendorInsights(eventId))
        }
        if (scope === 'participant') {
            return sendJson(response, 200, buildParticipantInsights(eventId))
        }
        if (scope === 'financer') {
            return sendJson(response, 200, buildFinancerInsights(eventId))
        }
        return sendJson(response, 200, buildOrganizerInsights(eventId))
    } catch (ex: any) {
        return sendJson(response, 500, { success: false, message: ex.message || 'AI Insights error' })
    }
}

function buildOrganizerInsights(eventId: string) {
    const vendorMap: Record<string, { name: string; category: string; revenue: number; count: number }> = {}
    const vGr = new GlideRecord('x_2327324_konnect_vendor')
    if (eventId) vGr.addQuery('event', eventId)
    vGr.query()
    let activeVendors = 0
    while (vGr.next()) {
        if (vGr.getValue('status') === 'active') activeVendors++
        vendorMap[vGr.getUniqueValue()] = {
            name: vGr.getValue('name') || 'Vendor',
            category: CATEGORY_LABELS[vGr.getValue('category') || 'other'] || 'Other',
            revenue: 0,
            count: 0,
        }
    }

    const txGr = new GlideRecord('x_2327324_konnect_purchase_tx')
    txGr.addQuery('status', 'IN', 'success,completed')
    if (eventId) txGr.addQuery('event', eventId)
    txGr.query()

    let totalRevenue = 0
    let totalTx = 0
    const hourBuckets: Record<string, number> = {}
    const catTotals: Record<string, number> = {}

    while (txGr.next()) {
        const amt = parseFloat(txGr.getValue('amount') || '0')
        const vId = txGr.getValue('vendor')
        totalRevenue += amt
        totalTx++

        if (vendorMap[vId]) {
            vendorMap[vId].revenue += amt
            vendorMap[vId].count++
            const cat = vendorMap[vId].category
            catTotals[cat] = (catTotals[cat] || 0) + amt
        } else {
            catTotals['Other'] = (catTotals['Other'] || 0) + amt
        }

        const ts = txGr.getValue('confirmed_at') || txGr.getValue('sys_created_on') || ''
        const hm = ts.match(/\s(\d{2}):/)
        if (hm) {
            const bucket = formatHourBucket(parseInt(hm[1], 10))
            hourBuckets[bucket] = (hourBuckets[bucket] || 0) + 1
        }
    }

    const leaderboard = Object.keys(vendorMap)
        .map((id) => vendorMap[id])
        .filter((v) => v.count > 0)
        .sort((a, b) => b.revenue - a.revenue)

    const categoryBreakdown = Object.keys(catTotals)
        .map((name) => ({
            category: name,
            amount: round2(catTotals[name]),
            sharePct: totalRevenue > 0 ? Math.round((catTotals[name] / totalRevenue) * 100) : 0,
        }))
        .sort((a, b) => b.amount - a.amount)

    let peakWindow = 'N/A'
    let peakCount = 0
    for (const b in hourBuckets) {
        if (hourBuckets[b] > peakCount) {
            peakCount = hourBuckets[b]
            peakWindow = b
        }
    }

    const insights: Array<{ tag: string; tone: string; title: string; detail: string }> = []

    if (totalTx === 0) {
        insights.push({
            tag: 'Ready',
            tone: 'info',
            title: 'Waiting for Live Event Transactions',
            detail: 'AI Commerce Insights will automatically synthesize vendor leaders, peak traffic hours, and category demand as soon as stall purchases are confirmed.',
        })
    } else {
        const topV = leaderboard[0]
        if (topV) {
            const share = Math.round((topV.revenue / totalRevenue) * 100)
            insights.push({
                tag: 'Top Demand',
                tone: 'green',
                title: `${topV.name} leads stall revenue (${share}% share)`,
                detail: `Generated ₹${round2(topV.revenue)} across ${topV.count} confirmed order(s), outperforming all other active stalls.`,
            })
        }
        if (peakCount > 0) {
            const peakPct = Math.round((peakCount / totalTx) * 100)
            insights.push({
                tag: 'Peak Window',
                tone: 'navy',
                title: `Peak activity between ${peakWindow}`,
                detail: `${peakPct}% of all transactions (${peakCount} of ${totalTx}) occurred in this window. Ensure fast-moving stalls keep stock ready.`,
            })
        }
        const topCat = categoryBreakdown[0]
        if (topCat) {
            insights.push({
                tag: 'Category Trend',
                tone: 'green',
                title: `${topCat.category} drives ${topCat.sharePct}% of redeemed value`,
                detail: `Participants spent ₹${topCat.amount} in ${topCat.category}. Average order value across the festival is ₹${round2(totalRevenue / totalTx)}.`,
            })
        }
        if (topV && Math.round((topV.revenue / totalRevenue) * 100) >= 35) {
            insights.push({
                tag: 'Capacity Tip',
                tone: 'amber',
                title: `High concentration at ${topV.name}`,
                detail: `Because ${topV.name} captures over a third of event volume, consider adding a secondary QR counter or helper staff during ${peakWindow}.`,
            })
        }
    }

    return {
        success: true,
        scope: 'organizer',
        generatedAt: new GlideDateTime().getDisplayValue(),
        kpis: {
            totalRevenue: round2(totalRevenue),
            totalTransactions: totalTx,
            avgOrderValue: totalTx > 0 ? round2(totalRevenue / totalTx) : 0,
            activeVendors,
        },
        insights,
        leaderboard: leaderboard.slice(0, 6),
        categoryBreakdown,
    }
}

function buildFinancerInsights(eventId: string) {
    const payGr = new GlideRecord('x_2327324_konnect_payment')
    if (eventId) payGr.addQuery('event', eventId)
    payGr.query()

    let totalPayments = 0
    let capturedCount = 0
    let failedCount = 0
    let pendingCount = 0
    let totalCapturedAmt = 0
    let highValueCount = 0
    const utrSeen: Record<string, number> = {}

    while (payGr.next()) {
        totalPayments++
        const st = (payGr.getValue('gateway_status') || payGr.getValue('status') || '').toLowerCase()
        const amt = parseFloat(payGr.getValue('verified_amount') || payGr.getValue('requested_amount') || '0')
        const utr = (payGr.getValue('utr_reference') || '').trim()
        if (utr) utrSeen[utr] = (utrSeen[utr] || 0) + 1
        if (amt >= 2000) highValueCount++

        if (st === 'captured' || st === 'verified') {
            capturedCount++
            totalCapturedAmt += amt
        } else if (st === 'failed' || st === 'rejected') {
            failedCount++
        } else {
            pendingCount++
        }
    }

    const duplicateUtrs = Object.keys(utrSeen).filter((u) => utrSeen[u] > 1)

    const vlGr = new GlideRecord('x_2327324_konnect_vendor_ledger')
    if (eventId) vlGr.addQuery('event', eventId)
    vlGr.addQuery('status', '!=', 'settled')
    vlGr.query()
    let unsettledAmt = 0
    let unsettledCount = 0
    while (vlGr.next()) {
        unsettledAmt += parseFloat(vlGr.getValue('credit_amount') || '0')
        unsettledCount++
    }

    const insights: Array<{ tag: string; tone: string; title: string; detail: string }> = []
    const convRate = totalPayments > 0 ? Math.round((capturedCount / totalPayments) * 100) : 0

    insights.push({
        tag: 'Conversion',
        tone: 'green',
        title: `${convRate}% Top-Up Verification Rate (${capturedCount}/${totalPayments})`,
        detail: `₹${round2(totalCapturedAmt)} credited to participant wallets. ${pendingCount} pending and ${failedCount} failed/rejected attempts.`,
    })

    if (duplicateUtrs.length > 0) {
        insights.push({
            tag: 'Anomaly Alert',
            tone: 'amber',
            title: `${duplicateUtrs.length} Duplicate UTR Submission(s) Flagged`,
            detail: `Repeated UTR reference(s): ${duplicateUtrs.slice(0, 3).join(', ')}. Verify bank statement before manual approval.`,
        })
    } else {
        insights.push({
            tag: 'UTR Integrity',
            tone: 'green',
            title: 'Zero Duplicate UTR Anomalies Detected',
            detail: 'All submitted top-up UTR references are unique across the ledger.',
        })
    }

    insights.push({
        tag: 'Settlement Queue',
        tone: 'navy',
        title: `₹${round2(unsettledAmt)} Pending Vendor Settlement`,
        detail: `${unsettledCount} vendor ledger credit(s) are ready for batch payout processing.`,
    })

    if (highValueCount > 0) {
        insights.push({
            tag: 'High Value',
            tone: 'navy',
            title: `${highValueCount} High-Value Top-Up(s) ≥ ₹2,000`,
            detail: 'Review high-value UPI top-ups in Gateway Top-Up Payments for audit compliance.',
        })
    }

    return {
        success: true,
        scope: 'financer',
        generatedAt: new GlideDateTime().getDisplayValue(),
        kpis: {
            totalTopUpVolume: round2(totalCapturedAmt),
            conversionRatePct: convRate,
            unsettledPayables: round2(unsettledAmt),
            anomalyCount: duplicateUtrs.length,
        },
        insights,
    }
}

function buildVendorInsights(eventId: string) {
    const userId = gs.getUserID()
    const vGr = new GlideRecord('x_2327324_konnect_vendor')
    vGr.addQuery('assigned_user', userId)
    if (eventId) vGr.addQuery('event', eventId)
    vGr.setLimit(1)
    vGr.query()

    if (!vGr.next()) {
        return { success: true, scope: 'vendor', insights: [], kpis: { totalRevenue: 0, orderCount: 0, avgOrderValue: 0 } }
    }

    const vendorId = vGr.getUniqueValue()
    const txGr = new GlideRecord('x_2327324_konnect_purchase_tx')
    txGr.addQuery('vendor', vendorId)
    txGr.addQuery('status', 'IN', 'success,completed')
    txGr.query()

    let totalRev = 0
    let orderCount = 0
    const itemCounts: Record<string, number> = {}
    const hourBuckets: Record<string, number> = {}

    while (txGr.next()) {
        totalRev += parseFloat(txGr.getValue('amount') || '0')
        orderCount++
        const desc = (txGr.getValue('item_description') || 'Item').split(',')[0].replace(/\(\d+x?\)/i, '').trim()
        if (desc) itemCounts[desc] = (itemCounts[desc] || 0) + 1

        const ts = txGr.getValue('confirmed_at') || txGr.getValue('sys_created_on') || ''
        const hm = ts.match(/\s(\d{2}):/)
        if (hm) {
            const b = formatHourBucket(parseInt(hm[1], 10))
            hourBuckets[b] = (hourBuckets[b] || 0) + 1
        }
    }

    let topItem = 'N/A'
    let topItemCnt = 0
    for (const k in itemCounts) {
        if (itemCounts[k] > topItemCnt) {
            topItemCnt = itemCounts[k]
            topItem = k
        }
    }

    let peakHour = 'N/A'
    let peakCnt = 0
    for (const h in hourBuckets) {
        if (hourBuckets[h] > peakCnt) {
            peakCnt = hourBuckets[h]
            peakHour = h
        }
    }

    const aov = orderCount > 0 ? round2(totalRev / orderCount) : 0
    const summary =
        orderCount === 0
            ? 'Generate your first 120s QR order to unlock live AI Stall Insights.'
            : `Top item: ${topItem} (${topItemCnt} order${topItemCnt > 1 ? 's' : ''}) • Avg Order: ₹${aov} • Peak Window: ${peakHour}`

    return {
        success: true,
        scope: 'vendor',
        vendorName: vGr.getValue('name'),
        kpis: { totalRevenue: round2(totalRev), orderCount, avgOrderValue: aov, topItem, peakHour },
        summary,
    }
}

function buildParticipantInsights(eventId: string) {
    const pGr = new GlideRecord('x_2327324_konnect_participant')
    pGr.addQuery('sys_user', gs.getUserID())
    if (eventId) pGr.addQuery('event', eventId)
    pGr.orderByDesc('sys_created_on')
    pGr.setLimit(1)
    pGr.query()

    if (!pGr.next()) {
        return { success: true, scope: 'participant', totalSpent: 0, totalToppedUp: 0, favoriteVendor: 'None yet' }
    }

    const partId = pGr.getUniqueValue()
    let totalSpent = 0
    let txCount = 0
    const vendorCounts: Record<string, number> = {}

    const txGr = new GlideRecord('x_2327324_konnect_purchase_tx')
    txGr.addQuery('participant', partId)
    txGr.addQuery('status', 'IN', 'success,completed')
    txGr.query()
    while (txGr.next()) {
        totalSpent += parseFloat(txGr.getValue('amount') || '0')
        txCount++
        const vName = txGr.getDisplayValue('vendor') || 'Vendor'
        vendorCounts[vName] = (vendorCounts[vName] || 0) + 1
    }

    let favVendor = 'None yet'
    let favCnt = 0
    for (const vn in vendorCounts) {
        if (vendorCounts[vn] > favCnt) {
            favCnt = vendorCounts[vn]
            favVendor = vn
        }
    }

    let totalToppedUp = 0
    const ledGr = new GlideRecord('x_2327324_konnect_wallet_ledger')
    ledGr.addQuery('participant', partId)
    ledGr.addQuery('entry_type', 'IN', 'top_up,initial_credit')
    ledGr.query()
    while (ledGr.next()) {
        totalToppedUp += parseFloat(ledGr.getValue('amount') || '0')
    }

    return {
        success: true,
        scope: 'participant',
        totalSpent: round2(totalSpent),
        totalToppedUp: round2(totalToppedUp),
        txCount,
        favoriteVendor: favVendor,
    }
}
