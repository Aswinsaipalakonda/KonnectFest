import { Form, Record, UiAction, default_view } from '@servicenow/sdk/core'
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
            caption: 'Participant Profile',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'name' },
                        { type: 'table_field', field: 'email' },
                        { type: 'table_field', field: 'phone' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'college_organization' },
                        { type: 'table_field', field: 'participant_id_code' },
                        { type: 'table_field', field: 'event' },
                        { type: 'table_field', field: 'status' },
                        { type: 'table_field', field: 'sys_user' },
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
                        { type: 'table_field', field: 'total_spent' },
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

export const uaOrganizerSendVendorEmails = UiAction({
    $id: Now.ID['ua_org_send_vendor_emails'],
    table: 'x_2327324_konnect_vendor',
    actionName: 'send_vendor_login_emails',
    name: 'Send Login Emails',
    active: true,
    showUpdate: true,
    order: 150,
    roles: [roleOrganizerAdmin],
    hint: 'Provision Vendor login credentials and send Workspace/POS login link to vendor email',
    condition: "gs.hasRole('x_2327324_konnect.organizer_admin')",
    form: { showButton: true, style: 'primary' },
    list: { showButton: true, showListChoice: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var api = new KonnectFestOrganizerAPI();
        var res = api.sendVendorLoginEmail(current);
        if (res.success) {
            gs.addInfoMessage(res.message);
        } else {
            gs.addErrorMessage(res.message);
        }
        action.setRedirectURL(current);
    `,
})

export const daVendorSendLoginEmails = Record({
    $id: Now.ID['da_org_vendor_send_emails'],
    table: 'sys_declarative_action_assignment',
    data: {
        action_name: 'send_vendor_login_emails_ws',
        label: 'Send Login Emails',
        table: 'x_2327324_konnect_vendor',
        model: 'c3547169534723003eddddeeff7b126c',
        declarative_action_type: 'server_script',
        action_attributes: '{}',
        specificity: 11,
        client_action: '',
        button_type: 'primary',
        button_position: 'right',
        record_selection_required: true,
        required_user_role_names: ['x_2327324_konnect.organizer_admin'],
        read_access: true,
        active: true,
        enabled: true,
        order: 100,
        client_script: 'function onClick() { }',
        server_script: `
            var api = new x_2327324_konnect.KonnectFestOrganizerAPI();
            var res = api.sendVendorLoginEmail(current);
            if (res && res.success) {
                gs.addInfoMessage(res.message);
            } else if (res && res.message) {
                gs.addErrorMessage(res.message);
            }
        `,
    },
})

export const daVendorSendAllLoginEmails = Record({
    $id: Now.ID['da_org_vendor_send_all_emails'],
    table: 'sys_declarative_action_assignment',
    data: {
        action_name: 'send_all_vendor_login_emails_ws',
        label: 'Send All Vendor Emails',
        table: 'x_2327324_konnect_vendor',
        model: 'c3547169534723003eddddeeff7b126c',
        declarative_action_type: 'server_script',
        action_attributes: '{}',
        specificity: 11,
        client_action: '',
        button_type: 'secondary',
        button_position: 'right',
        record_selection_required: false,
        required_user_role_names: ['x_2327324_konnect.organizer_admin'],
        read_access: true,
        active: true,
        enabled: true,
        order: 200,
        client_script: 'function onClick() { }',
        server_script: `
            var api = new x_2327324_konnect.KonnectFestOrganizerAPI();
            var res = api.sendAllVendorLoginEmails();
            gs.addInfoMessage(res.message);
        `,
    },
})

export const daVendorResendLoginEmail = Record({
    $id: Now.ID['da_org_vendor_resend_email'],
    table: 'sys_declarative_action_assignment',
    data: {
        action_name: 'resend_vendor_login_email_ws',
        label: 'Resend Login Email',
        table: 'x_2327324_konnect_vendor',
        model: 'c3547169534723003eddddeeff7b126c',
        declarative_action_type: 'server_script',
        action_attributes: '{}',
        specificity: 11,
        client_action: '',
        button_type: 'secondary',
        button_position: 'right',
        record_selection_required: true,
        required_user_role_names: ['x_2327324_konnect.organizer_admin'],
        read_access: true,
        active: true,
        enabled: true,
        order: 150,
        client_script: 'function onClick() { }',
        server_script: `
            var api = new x_2327324_konnect.KonnectFestOrganizerAPI();
            var res = api.sendVendorLoginEmail(current);
            if (res && res.success) {
                gs.addInfoMessage('Resent: ' + res.message);
            } else if (res && res.message) {
                gs.addErrorMessage(res.message);
            }
        `,
    },
})

export const uaOrganizerImportParticipants = UiAction({
    $id: Now.ID['ua_org_import_participants'],
    table: 'x_2327324_konnect_participant',
    actionName: 'import_participants_csv',
    name: 'Import CSV',
    active: true,
    order: 50,
    roles: [roleOrganizerAdmin],
    hint: 'Upload a CSV file of participants via ServiceNow Import Sets',
    form: { showButton: false },
    list: { showButton: true, style: 'primary' },
    workspace: {
        isConfigurableWorkspace: true,
        showFormMenuButtonV2: true,
        clientScriptV2: "function onClick() { top.window.open('/sys_import.do?sysparm_table=x_2327324_konnect_participant_imp', '_blank'); }",
    },
    script: `action.setRedirectURL('/sys_import.do?sysparm_table=x_2327324_konnect_participant_imp');`,
})

export const uaOrganizerInitWallet = UiAction({
    $id: Now.ID['ua_org_init_wallet'],
    table: 'x_2327324_konnect_participant',
    actionName: 'initialize_wallet',
    name: 'Allocate Wallet',
    active: true,
    showUpdate: true,
    order: 100,
    roles: [roleOrganizerAdmin],
    hint: 'Allocate event wallet, provision ServiceNow login, and send credential email',
    condition: "current.status == 'pending_wallet' || current.status == 'verified'",
    form: { showButton: true, style: 'primary' },
    list: { showButton: true, showListChoice: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var api = new KonnectFestOrganizerAPI();
        var res = api.allocateSingleParticipantWallet(current);
        if (res.success) {
            gs.addInfoMessage('Wallet ' + res.walletNumber + ' allocated and credential email queued for ' + current.getValue('name') + '.');
        } else {
            gs.addErrorMessage(res.message);
        }
        action.setRedirectURL(current);
    `,
})

export const uaOrganizerResendParticipantEmail = UiAction({
    $id: Now.ID['ua_org_resend_part_email'],
    table: 'x_2327324_konnect_participant',
    actionName: 'resend_participant_login_email',
    name: 'Resend Login Email',
    active: true,
    showUpdate: true,
    order: 150,
    roles: [roleOrganizerAdmin],
    hint: 'Resend Participant Portal login credentials and wallet details to participant email',
    condition: "current.status == 'active'",
    form: { showButton: true, style: 'unstyled' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        var api = new KonnectFestOrganizerAPI();
        var res = api.resendParticipantLoginEmail(current);
        if (res && res.success) {
            gs.addInfoMessage(res.message);
        } else if (res && res.message) {
            gs.addErrorMessage(res.message);
        }
        action.setRedirectURL(current);
    `,
})

export const daParticipantAllocateWallet = Record({
    $id: Now.ID['da_org_part_allocate_wallet'],
    table: 'sys_declarative_action_assignment',
    data: {
        action_name: 'allocate_participant_wallet_ws',
        label: 'Allocate Wallet',
        table: 'x_2327324_konnect_participant',
        model: 'c3547169534723003eddddeeff7b126c',
        declarative_action_type: 'server_script',
        action_attributes: '{}',
        specificity: 11,
        client_action: '',
        button_type: 'primary',
        button_position: 'right',
        record_selection_required: true,
        required_user_role_names: ['x_2327324_konnect.organizer_admin'],
        read_access: true,
        active: true,
        enabled: true,
        order: 100,
        client_script: 'function onClick() { }',
        server_script: `
            var api = new x_2327324_konnect.KonnectFestOrganizerAPI();
            var res = api.allocateSingleParticipantWallet(current);
            if (res && res.success) {
                gs.addInfoMessage('Wallet ' + res.walletNumber + ' allocated and credential email queued for ' + current.getValue('name') + '.');
            } else if (res && res.message) {
                gs.addErrorMessage(res.message);
            }
        `,
    },
})

export const daParticipantResendLoginEmail = Record({
    $id: Now.ID['da_org_part_resend_email'],
    table: 'sys_declarative_action_assignment',
    data: {
        action_name: 'resend_participant_login_email_ws',
        label: 'Resend Login Email',
        table: 'x_2327324_konnect_participant',
        model: 'c3547169534723003eddddeeff7b126c',
        declarative_action_type: 'server_script',
        action_attributes: '{}',
        specificity: 11,
        client_action: '',
        button_type: 'secondary',
        button_position: 'right',
        record_selection_required: true,
        required_user_role_names: ['x_2327324_konnect.organizer_admin'],
        read_access: true,
        active: true,
        enabled: true,
        order: 150,
        client_script: 'function onClick() { }',
        server_script: `
            var api = new x_2327324_konnect.KonnectFestOrganizerAPI();
            var res = api.resendParticipantLoginEmail(current);
            if (res && res.success) {
                gs.addInfoMessage('Resent: ' + res.message);
            } else if (res && res.message) {
                gs.addErrorMessage(res.message);
            }
        `,
    },
})

export const daParticipantAllocateAllWallets = Record({
    $id: Now.ID['da_org_part_allocate_all'],
    table: 'sys_declarative_action_assignment',
    data: {
        action_name: 'allocate_all_participant_wallets_ws',
        label: 'Allocate All Pending Wallets',
        table: 'x_2327324_konnect_participant',
        model: 'c3547169534723003eddddeeff7b126c',
        declarative_action_type: 'server_script',
        action_attributes: '{}',
        specificity: 11,
        client_action: '',
        button_type: 'secondary',
        button_position: 'right',
        record_selection_required: false,
        required_user_role_names: ['x_2327324_konnect.organizer_admin'],
        read_access: true,
        active: true,
        enabled: true,
        order: 200,
        client_script: 'function onClick() { }',
        server_script: `
            var api = new x_2327324_konnect.KonnectFestOrganizerAPI();
            var res = api.allocateAllPendingWallets();
            gs.addInfoMessage(res.message);
        `,
    },
})

export const daOpenAiInsights = Record({
    $id: Now.ID['da_org_open_ai_insights'],
    table: 'sys_declarative_action_assignment',
    data: {
        action_name: 'open_ai_commerce_insights_ws',
        label: 'AI Commerce Insights',
        table: 'x_2327324_konnect_event',
        model: 'c3547169534723003eddddeeff7b126c',
        declarative_action_type: 'client_script',
        action_attributes: '{}',
        specificity: 12,
        client_action: '',
        button_type: 'secondary',
        button_position: 'right',
        record_selection_required: false,
        required_user_role_names: ['x_2327324_konnect.organizer_admin'],
        read_access: true,
        active: true,
        enabled: true,
        order: 300,
        client_script: "function onClick() { window.open('/x_2327324_konnect_ai_insights.do', '_blank'); }",
        server_script: '',
    },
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
    hint: 'Close completed event',
    condition: "current.state == 'completed'",
    form: { showButton: true, style: 'destructive' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `
        current.setValue('state', 'closed');
        current.update();
        gs.addInfoMessage('Event ' + current.getValue('name') + ' closed.');
        action.setRedirectURL(current);
    `,
})
