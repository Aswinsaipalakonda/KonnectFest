/**
 * KonnectFest — Fast Instance Test Data Reset (REST API)
 *
 * Deletes all test participants, vendors, stalls, products, wallets, ledgers,
 * payments, purchases, coupons, refunds, settlements, audit logs, and extra events,
 * while strictly preserving EVT0100009 (KonnectFest 2026), admin, organizer.demo, and financer.demo.
 *
 * Usage (PowerShell):
 *   $env:SN_PASS="<admin-password>"; node scripts/reset_demo_data.js
 */
const https = require('https');

const INSTANCE = (process.env.SN_INSTANCE || 'https://sya-nov-1768-0008.lab.service-now.com').replace(/\/$/, '');
const USERNAME = process.env.SN_USER || 'admin';
const PASSWORD = process.env.SN_PASS || '';

if (!PASSWORD) {
    console.error('Missing SN_PASS environment variable. Run: $env:SN_PASS="<password>"; node scripts/reset_demo_data.js');
    process.exit(1);
}

const AUTH = 'Basic ' + Buffer.from(`${USERNAME}:${PASSWORD}`).toString('base64');
const KEEP_EVENT_NUMBER = process.env.KEEP_EVENT_NUMBER || 'EVT0100009';
const PROTECTED_USERNAMES = new Set(['admin', 'organizer.demo', 'financer.demo']);

function req(method, path) {
    return new Promise((resolve, reject) => {
        const r = https.request(INSTANCE + path, {
            method,
            headers: { Authorization: AUTH, Accept: 'application/json' },
        }, res => {
            let d = '';
            res.on('data', c => (d += c));
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: d ? JSON.parse(d) : {} });
                } catch {
                    resolve({ status: res.statusCode, raw: d });
                }
            });
        });
        r.on('error', reject);
        r.end();
    });
}

async function clearTable(table) {
    let deleted = 0;
    while (true) {
        const res = await req('GET', `/api/now/table/${table}?sysparm_limit=100&sysparm_fields=sys_id`);
        const rows = (res.body && res.body.result) || [];
        if (rows.length === 0) break;
        await Promise.all(rows.map(row => req('DELETE', `/api/now/table/${table}/${row.sys_id}`)));
        deleted += rows.length;
    }
    console.log(`Cleared ${table}: ${deleted} record(s)`);
}

async function main() {
    console.log(`Resetting KonnectFest test data on ${INSTANCE} (keeping ${KEEP_EVENT_NUMBER})...`);

    const userIdsToCheck = new Set();
    for (const [tbl, field] of [
        ['x_2327324_konnect_participant', 'sys_user'],
        ['x_2327324_konnect_vendor', 'assigned_user'],
    ]) {
        const r = await req('GET', `/api/now/table/${tbl}?sysparm_limit=500&sysparm_fields=${field}`);
        for (const row of (r.body && r.body.result) || []) {
            const val = row[field] && (row[field].value || row[field]);
            if (val) userIdsToCheck.add(val);
        }
    }

    const tablesToClear = [
        'x_2327324_konnect_digital_coupon',
        'x_2327324_konnect_purchase_tx',
        'x_2327324_konnect_wallet_ledger',
        'x_2327324_konnect_vendor_ledger',
        'x_2327324_konnect_settlement',
        'x_2327324_konnect_refund_request',
        'x_2327324_konnect_payment',
        'x_2327324_konnect_registration',
        'x_2327324_konnect_wallet',
        'x_2327324_konnect_audit_log',
        'x_2327324_konnect_vendor_product',
        'x_2327324_konnect_vendor_stall',
        'x_2327324_konnect_vendor',
        'x_2327324_konnect_participant',
        'x_2327324_konnect_participant_imp',
    ];

    for (const tbl of tablesToClear) {
        await clearTable(tbl);
    }

    // Remove extra events other than KEEP_EVENT_NUMBER
    const evRes = await req('GET', '/api/now/table/x_2327324_konnect_event?sysparm_fields=sys_id,number,name');
    for (const ev of (evRes.body && evRes.body.result) || []) {
        if (ev.number !== KEEP_EVENT_NUMBER) {
            await req('DELETE', `/api/now/table/x_2327324_konnect_event/${ev.sys_id}`);
            console.log(`Deleted extra event: ${ev.number} (${ev.name})`);
        }
    }

    // Clean up participant/vendor test sys_user accounts safely
    for (const uid of userIdsToCheck) {
        const uRes = await req('GET', `/api/now/table/sys_user/${uid}?sysparm_fields=sys_id,user_name`);
        const usr = uRes.body && uRes.body.result;
        if (usr && usr.user_name && !PROTECTED_USERNAMES.has(usr.user_name)) {
            await req('DELETE', `/api/now/table/sys_user/${uid}`);
            console.log(`Deleted test sys_user: ${usr.user_name}`);
        }
    }

    console.log('Reset complete!');
}

main().catch(err => {
    console.error('Reset failed:', err);
    process.exit(1);
});
