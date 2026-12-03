import { Form, UiAction, default_view } from '@servicenow/sdk/core'
import { roleOrganizerAdmin } from './roles.now'

// =========================================================================
// 1. ORGANIZER FORM LAYOUTS (Vendor, Vendor Stall, Participant, Wallet)
// =========================================================================

export const formVendorOrganizer = Form({
    table: 'x_2327324_konnect_vendor',
    view: default_view,
    sections: [
        {
            caption: 'Vendor & Stall Authorization',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'name' },
                        { type: 'table_field', field: 'category' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'stall_number' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'assigned_user' },
                        { type: 'table_field', field: 'email' },
                        { type: 'table_field', field: 'phone' },
                    ],
                },
            ],
        },
    ],
})

export const formVendorStallOrganizer = Form({
    table: 'x_2327324_konnect_vendor_stall',
    view: default_view,
    sections: [
        {
            caption: 'Vendor Stall Details',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'stall_code' },
                        { type: 'table_field', field: 'stall_name' },
                        { type: 'table_field', field: 'vendor' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'location_notes' },
                    ],
                },
            ],
        },
    ],
})

export const formParticipantOrganizer = Form({
    table: 'x_2327324_konnect_participant',
    view: default_view,
    sections: [
        {
            caption: 'Participant Profile & Verification',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'name' },
                        { type: 'table_field', field: 'email' },
                        { type: 'table_field', field: 'phone' },
                        { type: 'table_field', field: 'college_organization' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'sys_user' },
                        { type: 'table_field', field: 'verification_date' },
                    ],
                },
            ],
        },
    ],
})

export const formWalletOrganizer = Form({
    table: 'x_2327324_konnect_wallet',
    view: default_view,
    sections: [
        {
            caption: 'Participant Event Wallet',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'participant' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'status' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'initial_amount' },
                        { type: 'table_field', field: 'available_balance' },
                        { type: 'table_field', field: 'reserved_balance' },
                        { type: 'table_field', field: 'total_spent' },
                        { type: 'table_field', field: 'total_refunded' },
                    ],
                },
            ],
        },
    ],
})

// =========================================================================
// 2. ORGANIZER CONFIGURABLE WORKSPACE UI ACTIONS
// =========================================================================

export const uaOrganizerApproveVendor = UiAction({
    $id: Now.ID['ua_org_approve_vendor'],
    table: 'x_2327324_konnect_vendor',
    actionName: 'approve_vendor',
    name: 'Approve & Activate Vendor',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleOrganizerAdmin],
    hint: 'Authorize vendor and activate assigned stalls for event commerce',
    condition: "current.status != 'active'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        current.setValue('status', 'active');
        current.update();
        var stallGr = new GlideRecord('x_2327324_konnect_vendor_stall');
        stallGr.addQuery('vendor', current.getUniqueValue());
        stallGr.query();
        while (stallGr.next()) {
            stallGr.setValue('active', true);
            stallGr.update();
        }
        gs.addInfoMessage('Vendor ' + current.getValue('name') + ' approved and activated.');
        action.setRedirectURL(current);
    `,
})

export const uaOrganizerSuspendVendor = UiAction({
    $id: Now.ID['ua_org_suspend_vendor'],
    table: 'x_2327324_konnect_vendor',
    actionName: 'suspend_vendor',
    name: 'Suspend Vendor',
    active: true,
    showUpdate: true,
    order: 200,
    roles: [roleOrganizerAdmin],
    hint: 'Suspend vendor and deactivate assigned stalls',
    condition: "current.status == 'active' || current.status == 'approved'",
    form: { showButton: true, style: 'destructive' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        current.setValue('status', 'suspended');
        current.update();
        var stallGr = new GlideRecord('x_2327324_konnect_vendor_stall');
        stallGr.addQuery('vendor', current.getUniqueValue());
        stallGr.query();
        while (stallGr.next()) {
            stallGr.setValue('active', false);
            stallGr.update();
        }
        gs.addInfoMessage('Vendor ' + current.getValue('name') + ' suspended.');
        action.setRedirectURL(current);
    `,
})

export const uaOrganizerInitWallet = UiAction({
    $id: Now.ID['ua_org_init_wallet'],
    table: 'x_2327324_konnect_participant',
    actionName: 'initialize_wallet',
    name: 'Initialize Wallet & Activate',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleOrganizerAdmin],
    hint: 'Create event wallet and activate verified participant',
    condition: "current.status == 'verified'",
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var partId = current.getUniqueValue();
        var eventId = current.getValue('event');
        var walGr = new GlideRecord('x_2327324_konnect_wallet');
        walGr.addQuery('participant', partId);
        walGr.addQuery('event', eventId);
        walGr.query();
        if (!walGr.next()) {
            walGr.initialize();
            walGr.setValue('participant', partId);
            walGr.setValue('event', eventId);
            walGr.setValue('initial_amount', 0);
            walGr.setValue('available_balance', 0);
            walGr.setValue('reserved_balance', 0);
            walGr.setValue('total_spent', 0);
            walGr.setValue('total_refunded', 0);
            walGr.setValue('status', 'active');
            walGr.insert();
        }
        current.setValue('status', 'active');
        current.update();
        gs.addInfoMessage('Wallet initialized and participant ' + current.getValue('name') + ' activated.');
        action.setRedirectURL(current);
    `,
})

export const uaOrganizerCloseEvent = UiAction({
    $id: Now.ID['ua_org_close_event'],
    table: 'x_2327324_konnect_event',
    actionName: 'close_event',
    name: 'Close Event',
    active: true,
    showUpdate: true,
    order: 400,
    roles: [roleOrganizerAdmin],
    hint: 'Close completed event and close post-event redemption window',
    condition: "current.state == 'completed'",
    form: { showButton: true, style: 'destructive' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        current.setValue('state', 'closed');
        current.setValue('redemption_window_open', false);
        current.update();
        gs.addInfoMessage('Event ' + current.getValue('name') + ' closed.');
        action.setRedirectURL(current);
    `,
})
