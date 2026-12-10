import { Form, UiAction, default_view } from '@servicenow/sdk/core'
import { roleVendor, roleOrganizerAdmin } from './roles.now'

// =========================================================================
// 1. VENDOR FORM LAYOUTS (Purchase Tx, Vendor Ledger, Digital Coupon)
// =========================================================================

export const formPurchaseTxVendor = Form({
    table: 'x_2327324_konnect_purchase_tx',
    view: default_view,
    sections: [
        {
            caption: 'POS Purchase & 120s QR Details',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'transaction_id' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'vendor' },
                        { type: 'table_field', field: 'item_description' },
                        { type: 'table_field', field: 'amount' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'qr_token' },
                        { type: 'table_field', field: 'qr_expires_at' },
                        { type: 'table_field', field: 'participant' },
                        { type: 'table_field', field: 'confirmed_at' },
                        { type: 'table_field', field: 'rejection_reason' },
                    ],
                },
            ],
        },
    ],
})

export const formVendorLedgerVendor = Form({
    table: 'x_2327324_konnect_vendor_ledger',
    view: default_view,
    sections: [
        {
            caption: 'Vendor Sales Credit & Settlement Status',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'vendor' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'purchase_transaction' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'credit_amount' },
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'settlement_batch' },
                    ],
                },
            ],
        },
    ],
})

export const formDigitalCouponVendor = Form({
    table: 'x_2327324_konnect_digital_coupon',
    view: default_view,
    sections: [
        {
            caption: 'Digital Purchase Coupon / Redemption Receipt',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'coupon_code' },
                        { type: 'table_field', field: 'purchase_transaction' },
                        { type: 'table_field', field: 'vendor' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'participant' },
                        { type: 'table_field', field: 'item_name' },
                        { type: 'table_field', field: 'value' },
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'issued_at' },
                    ],
                },
            ],
        },
    ],
})

// =========================================================================
// 2. VENDOR CONFIGURABLE WORKSPACE UI ACTIONS
// =========================================================================

export const uaVendorGenerateQR = UiAction({
    $id: Now.ID['ua_ven_generate_qr'],
    table: 'x_2327324_konnect_purchase_tx',
    actionName: 'generate_purchase_qr',
    name: 'Generate 120s Purchase QR',
    active: true,
    showInsert: true,
    showUpdate: true,
    order: 100,
    roles: [roleVendor, roleOrganizerAdmin],
    hint: 'Create a short-lived 120-second opaque QR token for participant scan & confirmation',
    condition: "current.isNewRecord() || !current.qr_token",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var amt = parseFloat(current.getValue('amount') || '0');
        if (isNaN(amt) || amt <= 0) {
            gs.addErrorMessage('Amount must be greater than zero.');
            action.setRedirectURL(current);
            return;
        }
        var nowMs = new GlideDateTime().getNumericValue();
        if (!current.getValue('transaction_id')) {
            current.setValue('transaction_id', 'TXN-' + nowMs);
        }
        current.setValue('qr_token', 'KF_QR_' + Math.random().toString(36).substring(2, 10).toUpperCase() + '_' + nowMs);
        var expGdt = new GlideDateTime();
        expGdt.addSeconds(120);
        current.setValue('qr_expires_at', expGdt.getValue());
        current.setValue('status', 'pending');
        if (current.isNewRecord()) {
            current.insert();
        } else {
            current.update();
        }
        gs.addInfoMessage('120-second QR generated: ' + current.getValue('qr_token'));
        action.setRedirectURL(current);
    `,
})

export const uaVendorRegenerateQR = UiAction({
    $id: Now.ID['ua_ven_regenerate_qr'],
    table: 'x_2327324_konnect_purchase_tx',
    actionName: 'regenerate_purchase_qr',
    name: 'Regenerate 120s QR',
    active: true,
    showUpdate: true,
    order: 200,
    roles: [roleVendor, roleOrganizerAdmin],
    hint: 'Generate a fresh 120-second QR token if the previous one expired',
    condition: "current.status == 'expired' || current.status == 'pending'",
    form: { showButton: true },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var nowMs = new GlideDateTime().getNumericValue();
        current.setValue('qr_token', 'KF_QR_' + Math.random().toString(36).substring(2, 10).toUpperCase() + '_' + nowMs);
        var expGdt = new GlideDateTime();
        expGdt.addSeconds(120);
        current.setValue('qr_expires_at', expGdt.getValue());
        current.setValue('status', 'pending');
        current.update();
        gs.addInfoMessage('Fresh 120s QR generated: ' + current.getValue('qr_token'));
        action.setRedirectURL(current);
    `,
})

export const uaVendorCancelTx = UiAction({
    $id: Now.ID['ua_ven_cancel_tx'],
    table: 'x_2327324_konnect_purchase_tx',
    actionName: 'cancel_purchase_tx',
    name: 'Cancel Transaction',
    active: true,
    showUpdate: true,
    order: 300,
    roles: [roleVendor, roleOrganizerAdmin],
    hint: 'Cancel a pending unredeemed purchase transaction',
    condition: "current.status == 'pending'",
    form: { showButton: true, style: 'destructive' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        current.setValue('status', 'cancelled');
        current.update();
        gs.addInfoMessage('Transaction ' + current.getValue('transaction_id') + ' cancelled.');
        action.setRedirectURL(current);
    `,
})

export const formVendorProduct = Form({
    table: 'x_2327324_konnect_vendor_product',
    view: default_view,
    sections: [
        {
            caption: 'POS Selling Item Details',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'name' },
                        { type: 'table_field', field: 'category' },
                        { type: 'table_field', field: 'price' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'vendor' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'sort_order' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'description' },
                        { type: 'table_field', field: 'image_url' },
                    ],
                },
            ],
        },
    ],
})

export const uaVendorOpenPosFromProduct = UiAction({
    $id: Now.ID['ua_ven_open_pos_product'],
    table: 'x_2327324_konnect_vendor_product',
    actionName: 'open_vendor_pos_terminal',
    name: 'Open Vendor POS (Manage Items & QR)',
    active: true,
    showQuery: false,
    showUpdate: true,
    showInsert: true,
    order: 100,
    roles: [roleVendor, roleOrganizerAdmin],
    hint: 'Open Vendor POS Terminal to manage selling items and generate 120s payment QR codes',
    client: {
        isClient: true,
        onClick: `openVendorPosTerminal();`,
    },
    form: { showButton: true, style: 'primary' },
    list: { showButton: true, showListChoice: true },
    workspace: {
        isConfigurableWorkspace: true,
        showFormButtonV2: true,
        clientScriptV2: `function onClick(g_form) { window.open('/x_2327324_konnect_vendor_pos.do', '_blank'); }`,
    },
    script: `function openVendorPosTerminal() { window.open('/x_2327324_konnect_vendor_pos.do', '_blank'); }`,
})

export const uaVendorOpenPosFromStall = UiAction({
    $id: Now.ID['ua_ven_open_pos_stall'],
    table: 'x_2327324_konnect_vendor_stall',
    actionName: 'open_vendor_pos_from_stall',
    name: 'Open Vendor POS (Manage Items & QR)',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleVendor, roleOrganizerAdmin],
    hint: 'Open Vendor POS Terminal to add/manage menu items and generate 120s QR codes',
    client: {
        isClient: true,
        onClick: `openVendorPosFromStall();`,
    },
    form: { showButton: true, style: 'primary' },
    list: { showButton: true },
    workspace: {
        isConfigurableWorkspace: true,
        showFormButtonV2: true,
        clientScriptV2: `function onClick(g_form) { window.open('/x_2327324_konnect_vendor_pos.do', '_blank'); }`,
    },
    script: `function openVendorPosFromStall() { window.open('/x_2327324_konnect_vendor_pos.do', '_blank'); }`,
})

export const uaVendorOpenPosFromTx = UiAction({
    $id: Now.ID['ua_ven_open_pos_tx'],
    table: 'x_2327324_konnect_purchase_tx',
    actionName: 'open_vendor_pos_from_tx',
    name: 'Open Vendor POS (Manage Items & QR)',
    active: true,
    showUpdate: true,
    order: 50,
    roles: [roleVendor, roleOrganizerAdmin],
    hint: 'Open Vendor POS Terminal to add/manage menu items and generate 120s QR codes',
    client: {
        isClient: true,
        onClick: `openVendorPosFromTx();`,
    },
    form: { showButton: true, style: 'primary' },
    list: { showButton: true },
    workspace: {
        isConfigurableWorkspace: true,
        showFormButtonV2: true,
        clientScriptV2: `function onClick(g_form) { window.open('/x_2327324_konnect_vendor_pos.do', '_blank'); }`,
    },
    script: `function openVendorPosFromTx() { window.open('/x_2327324_konnect_vendor_pos.do', '_blank'); }`,
})
