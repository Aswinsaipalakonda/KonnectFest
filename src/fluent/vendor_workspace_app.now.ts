import { Workspace, UxListMenuConfig, Applicability, Acl, Record } from '@servicenow/sdk/core'
import { roleVendor } from './roles.now'

export const vendorWorkspaceApplicability = Applicability({
    $id: Now.ID['app_vendor_workspace'],
    name: 'KonnectFest Vendor Role Applicability',
    description: 'Allows KonnectFest Vendors and Organizers to view Vendor Workspace queues',
    active: true,
    roles: [roleVendor],
})

export const vendorListMenuConfig = UxListMenuConfig({
    $id: Now.ID['list_cfg_vendor_workspace'],
    name: 'KonnectFest Vendor Lists',
    active: true,
    description: 'Vendor POS transactions, stall info, digital coupons, sales ledger, and settlements',
    categories: [
        {
            $id: Now.ID['cat_ven_pos'],
            title: 'POS & Transactions',
            active: true,
            order: 100,
            lists: [
                {
                    $id: Now.ID['list_ven_pending_qr'],
                    title: 'Pending QR Transactions',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 100,
                    condition: 'status=pending',
                    columns: 'transaction_id,item_description,amount,sys_created_on,qr_expires_at,status',
                    applicabilities: [{ $id: Now.ID['app_list_ven_pend'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_success_sales'],
                    title: 'Completed Sales (Success)',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 200,
                    condition: 'statusINsuccess,completed',
                    columns: 'transaction_id,participant,item_description,amount,sys_created_on,confirmed_at,status',
                    applicabilities: [{ $id: Now.ID['app_list_ven_succ'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_failed_tx'],
                    title: 'Expired & Rejected Transactions',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 300,
                    condition: 'statusINexpired,rejected,cancelled',
                    columns: 'transaction_id,participant,item_description,amount,status,rejection_reason,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_ven_fail'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_ven_stall'],
            title: 'Stall & Coupons',
            active: true,
            order: 200,
            lists: [
                {
                    $id: Now.ID['list_ven_my_stall'],
                    title: 'My Assigned Stall',
                    table: 'x_2327324_konnect_vendor',
                    active: true,
                    order: 100,
                    condition: 'assigned_userDYNAMIC90d1921e5f510100a9ad2572f2b477fe',
                    columns: 'name,stall_number,category,status,event,email',
                    applicabilities: [{ $id: Now.ID['app_list_ven_stall'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_my_products'],
                    title: 'My Selling Items (POS Menu)',
                    table: 'x_2327324_konnect_vendor_product',
                    active: true,
                    order: 200,
                    condition: 'vendor.assigned_userDYNAMIC90d1921e5f510100a9ad2572f2b477fe',
                    columns: 'number,name,category,price,status,sort_order',
                    applicabilities: [{ $id: Now.ID['app_list_ven_prod'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_ven_ledger'],
            title: 'Sales Ledger & Settlements',
            active: true,
            order: 300,
            lists: [
                {
                    $id: Now.ID['list_ven_unsettled'],
                    title: 'Unsettled Sales Credits',
                    table: 'x_2327324_konnect_vendor_ledger',
                    active: false,
                    order: 100,
                    condition: 'status=unsettled',
                    columns: 'number,purchase_transaction,credit_amount,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_ven_uns'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_all_ledger'],
                    title: 'All Vendor Ledger Entries',
                    table: 'x_2327324_konnect_vendor_ledger',
                    active: false,
                    order: 200,
                    columns: 'number,purchase_transaction,credit_amount,status,settlement_batch,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_ven_alll'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_settlements'],
                    title: 'My Event Settlements',
                    table: 'x_2327324_konnect_settlement',
                    active: true,
                    order: 300,
                    columns: 'number,event,total_credit_amount,net_payable_amount,payout_upi_id,payout_reference,payment_proof_image,payout_date,status',
                    applicabilities: [{ $id: Now.ID['app_list_ven_set'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
    ],
})

export const vendorWorkspace = Workspace({
    $id: Now.ID['ws_konnectfest_vendor'],
    title: 'KonnectFest Vendor Workspace',
    path: 'konnectfest-vendor',
    landingPath: 'home',
    active: true,
    order: 110,
    listConfig: vendorListMenuConfig,
    tables: [
        'x_2327324_konnect_vendor',
        'x_2327324_konnect_vendor_product',
        'x_2327324_konnect_purchase_tx',
        'x_2327324_konnect_vendor_ledger',
        'x_2327324_konnect_vendor_stall',
        'x_2327324_konnect_digital_coupon',
        'x_2327324_konnect_settlement',
    ],
    defaultRecordOverrides: {
        sys_ux_page_property_8638a413cefd4ef2a98fffadcda3b63a: {
            name: 'chrome_toolbar',
            type: 'json',
            suffix: 'chrome_toolbar',
            page: '665d91fa2edf40db96019cacb8bf07b3',
            value: JSON.stringify([
                {
                    id: 'home',
                    label: { translatable: true, message: 'Home' },
                    icon: 'home-fill',
                    routeInfo: { route: 'home' },
                    group: 'top',
                    order: 100,
                    badge: {},
                    presence: {},
                    availability: {},
                    viewportInfo: {},
                },
                {
                    id: 'list',
                    label: { translatable: true, message: 'List' },
                    icon: 'list-fill',
                    routeInfo: { route: 'list' },
                    group: 'top',
                    order: 200,
                    badge: {},
                    presence: {},
                    availability: {},
                    viewportInfo: {},
                },
                {
                    id: 'vendor_pos',
                    label: { translatable: true, message: 'Vendor POS' },
                    icon: 'grid-fill',
                    routeInfo: { route: 'pos' },
                    group: 'top',
                    order: 300,
                    badge: {},
                    presence: {},
                    availability: {},
                    viewportInfo: {},
                },
            ]),
        },
    },
})

export const aclVendorWorkspaceRoute = Acl({
    $id: Now.ID['acl_ux_route_vendor_ws'],
    type: 'ux_route',
    name: 'x.2327324.konnectfest-vendor.*',
    operation: 'read',
    roles: [roleVendor],
    description: 'Allow Vendor and Organizer roles to access KonnectFest Vendor Workspace routes',
})

// =========================================================================
// VENDOR POS ROUTE (redirects toolbar click to /x_2327324_konnect_vendor_pos.do)
// =========================================================================

export const uxScreenTypeVendorPos = Record({
    $id: Now.ID['ux_st_vendor_pos'],
    table: 'sys_ux_screen_type',
    data: {
        name: 'Vendor POS',
        description: 'Redirects Vendor Workspace POS toolbar button to Vendor POS UI Page',
    },
})

export const uxMacroponentVendorPos = Record({
    $id: Now.ID['ux_mac_vendor_pos'],
    table: 'sys_ux_macroponent',
    data: {
        name: 'Vendor POS Terminal',
        category: 'page',
        extends: '19be392623033300f4b4c50947bf65ba',
        schema_version: '2.0.0',
        root_component_config: '{"bare":true}',
        required_translations: '[ ]',
        state_properties: '[]',
        composition: JSON.stringify([
            {
                definition: { id: '2eda8d95aae6d05a26d94fbf692ac6f9', type: 'MACROPONENT' },
                elementId: 'vendor_pos_iframe',
                elementLabel: 'Vendor POS Terminal',
                eventMappings: [],
                isHidden: { type: 'JSON_LITERAL', value: null },
                preset: null,
                propertyValues: {
                    title: { type: 'JSON_LITERAL', value: 'KonnectFest Vendor POS Terminal' },
                    src: { type: 'JSON_LITERAL', value: '/x_2327324_konnect_vendor_pos.do' },
                    width: { type: 'JSON_LITERAL', value: '100%' },
                    height: { type: 'JSON_LITERAL', value: '860px' },
                    disableSandbox: { type: 'JSON_LITERAL', value: true },
                    allowTopNavigation: { type: 'JSON_LITERAL', value: true },
                },
                slot: null,
                styles: {
                    default: {
                        width: '100%',
                        height: 'calc(100vh - 96px)',
                        border: 'none',
                        display: 'block',
                    },
                },
            },
        ]),
        layout: JSON.stringify({
            default: {
                children: null,
                items: [{ element_id: 'vendor_pos_iframe', styles: { width: '100%', height: 'calc(100vh - 96px)' } }],
                root: null,
                rules: null,
                styles: { display: 'flex', 'flex-direction': 'column', width: '100%', height: '100%' },
                templateId: '5832fd4d53c31010e6bcddeeff7b12db',
                type: 'flex',
            },
            version: '3.0.0',
        }),
        data: '[]',
        props: '[]',
        handled_events: '[]',
        internal_event_mappings: '{}',
    },
})

export const uxClientScriptVendorPosRedirect = Record({
    $id: Now.ID['ux_cs_vendor_pos_redirect'],
    table: 'sys_ux_client_script',
    data: {
        name: 'Redirect to Vendor POS',
        macroponent: uxMacroponentVendorPos,
        script: `function handler({api, event, helpers, imports}) {
    if (window && window.top) {
        window.top.location.href = '/x_2327324_konnect_vendor_pos.do';
    } else if (window) {
        window.location.href = '/x_2327324_konnect_vendor_pos.do';
    }
}`,
    },
})

export const uxRouteVendorPos = Record({
    $id: Now.ID['ux_route_vendor_pos'],
    table: 'sys_ux_app_route',
    data: {
        name: 'Vendor POS',
        route_type: 'pos',
        app_config: 'f3eb16c918e54095a931f711d7e50280',
        parent_macroponent: 'c276387cc331101080d6d3658940ddd2',
        screen_type: uxScreenTypeVendorPos,
        order: 300,
        interoperable: false,
    },
})

export const uxScreenVendorPos = Record({
    $id: Now.ID['ux_screen_vendor_pos'],
    table: 'sys_ux_screen',
    data: {
        name: 'Vendor POS',
        active: true,
        app_config: 'f3eb16c918e54095a931f711d7e50280',
        parent_macroponent: 'c276387cc331101080d6d3658940ddd2',
        screen_type: uxScreenTypeVendorPos,
        macroponent: uxMacroponentVendorPos,
        macroponent_config: JSON.stringify({
            bare: { type: 'JSON_LITERAL', value: true },
            headerLevel: { type: 'JSON_LITERAL', value: '1' },
            headingOnlyVisibleToScreenReaders: { type: 'JSON_LITERAL', value: false },
            interceptNotifications: { type: 'JSON_LITERAL', value: false },
            label: { type: 'TRANSLATION_LITERAL', value: { code: null, comment: '', message: '' } },
            propagateNotifications: { type: 'JSON_LITERAL', value: false },
            scrollable: { type: 'JSON_LITERAL', value: 'y' },
        }),
        order: 0,
    },
})
