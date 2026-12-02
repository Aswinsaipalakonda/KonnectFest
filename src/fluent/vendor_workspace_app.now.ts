import { Workspace, UxListMenuConfig, Applicability, Acl } from '@servicenow/sdk/core'
import { roleVendor, roleOrganizerAdmin } from './roles.now'

export const vendorWorkspaceApplicability = Applicability({
    $id: Now.ID['app_vendor_workspace'],
    name: 'KonnectFest Vendor Role Applicability',
    description: 'Allows KonnectFest Vendors and Organizers to view Vendor Workspace queues',
    active: true,
    roles: [roleVendor, roleOrganizerAdmin],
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
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    condition: 'status=pending',
                    columns: 'transaction_id,item_description,amount,qr_token,qr_expires_at,status',
                    applicabilities: [{ $id: Now.ID['app_list_ven_pend'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_success_sales'],
                    title: 'Completed Sales (Success)',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 200,
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    condition: 'status=success',
                    columns: 'transaction_id,participant,item_description,amount,confirmed_at,status',
                    applicabilities: [{ $id: Now.ID['app_list_ven_succ'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_failed_tx'],
                    title: 'Expired & Rejected Transactions',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 300,
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    condition: 'statusINexpired,rejected,cancelled',
                    columns: 'transaction_id,item_description,amount,status,rejection_reason',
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
                    table: 'x_2327324_konnect_vendor_stall',
                    active: true,
                    order: 100,
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    columns: 'number,name,vendor,event,active',
                    applicabilities: [{ $id: Now.ID['app_list_ven_stall'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_coupons'],
                    title: 'Digital Coupons / Receipts',
                    table: 'x_2327324_konnect_digital_coupon',
                    active: true,
                    order: 200,
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    columns: 'coupon_code,participant,item_name,value,status,issued_at',
                    applicabilities: [{ $id: Now.ID['app_list_ven_coup'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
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
                    active: true,
                    order: 100,
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    condition: 'status=unsettled',
                    columns: 'number,purchase_transaction,credit_amount,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_ven_uns'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_all_ledger'],
                    title: 'All Vendor Ledger Entries',
                    table: 'x_2327324_konnect_vendor_ledger',
                    active: true,
                    order: 200,
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    columns: 'number,purchase_transaction,credit_amount,status,settlement_batch,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_ven_alll'], applicability: vendorWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_ven_settlements'],
                    title: 'My Settlement Batches',
                    table: 'x_2327324_konnect_settlement',
                    active: true,
                    order: 300,
                    roles: 'x_2327324_konnect.vendor,x_2327324_konnect.organizer_admin',
                    columns: 'number,batch_id,event,total_credit_amount,net_payable_amount,payout_reference,status',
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
        'x_2327324_konnect_purchase_tx',
        'x_2327324_konnect_vendor_ledger',
        'x_2327324_konnect_vendor_stall',
        'x_2327324_konnect_digital_coupon',
        'x_2327324_konnect_settlement',
    ],
})

export const aclVendorWorkspaceRoute = Acl({
    $id: Now.ID['acl_ux_route_vendor_ws'],
    type: 'ux_route',
    name: 'x.2327324.konnectfest-vendor.*',
    operation: 'read',
    roles: [roleVendor, roleOrganizerAdmin],
    description: 'Allow Vendor and Organizer roles to access KonnectFest Vendor Workspace routes',
})
