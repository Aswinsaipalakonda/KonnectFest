import { Workspace, UxListMenuConfig, Applicability, Acl } from '@servicenow/sdk/core'
import { roleFinancer, roleOrganizerAdmin } from './roles.now'

/**
 * Role applicability restricting Financer Workspace lists to Financer and Organizer/Admin roles.
 */
export const financerWorkspaceApplicability = Applicability({
    $id: Now.ID['app_financer_workspace'],
    name: 'KonnectFest Financer Role Applicability',
    description: 'Allows KonnectFest Financers and Organizers to view finance queues',
    active: true,
    roles: [roleFinancer, roleOrganizerAdmin],
})

/**
 * Categorized List Menu Configuration for the KonnectFest Financer Configurable Workspace.
 */
export const financerListMenuConfig = UxListMenuConfig({
    $id: Now.ID['list_cfg_financer_workspace'],
    name: 'KonnectFest Financer Lists',
    active: true,
    description: 'Live operational queues for Purchase Transactions, Vendor Ledgers, Wallets, Settlements, and Audit',
    categories: [
        {
            $id: Now.ID['cat_fin_transactions'],
            title: 'Transactions & Ledgers',
            active: true,
            order: 100,
            lists: [
                {
                    $id: Now.ID['list_fin_purchase_tx'],
                    title: 'Purchase Transactions',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 100,
                    columns: 'number,transaction_id,event,vendor,participant,item_description,amount,status,confirmed_at',
                    applicabilities: [{ $id: Now.ID['app_list_fin_tx'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_vendor_ledger'],
                    title: 'Vendor Ledger',
                    table: 'x_2327324_konnect_vendor_ledger',
                    active: true,
                    order: 200,
                    columns: 'number,vendor,event,credit_amount,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_vled'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_all_payments'],
                    title: 'Gateway Top-Up Payments',
                    table: 'x_2327324_konnect_payment',
                    active: true,
                    order: 300,
                    columns: 'number,type,participant,event,requested_amount,verified_amount,payer_upi_id,utr_reference,status,wallet_credit_status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_allpay'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_fin_wallets'],
            title: 'Wallets & Ledgers',
            active: true,
            order: 200,
            lists: [
                {
                    $id: Now.ID['list_fin_wallets'],
                    title: 'Participant Wallets',
                    table: 'x_2327324_konnect_wallet',
                    active: true,
                    order: 100,
                    columns: 'number,participant,event,available_balance,total_spent,status',
                    applicabilities: [{ $id: Now.ID['app_list_fin_wal'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_wallet_ledger'],
                    title: 'Wallet Ledger',
                    table: 'x_2327324_konnect_wallet_ledger',
                    active: true,
                    order: 200,
                    columns: 'number,wallet,participant,event,entry_type,amount,available_balance_before,available_balance_after,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_wled'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_fin_settlements'],
            title: 'Vendor Settlements',
            active: true,
            order: 400,
            lists: [
                {
                    $id: Now.ID['list_fin_set_queue'],
                    title: 'Settlement Queue',
                    table: 'x_2327324_konnect_settlement',
                    active: true,
                    order: 100,
                    condition: 'statusINdraft,reviewed,approved',
                    columns: 'number,batch_id,vendor,event,total_credit_amount,adjustments_amount,net_payable_amount,status',
                    applicabilities: [{ $id: Now.ID['app_list_fin_setq'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_set_paid'],
                    title: 'Paid Settlements',
                    table: 'x_2327324_konnect_settlement',
                    active: true,
                    order: 200,
                    condition: 'status=paid',
                    columns: 'number,batch_id,vendor,event,net_payable_amount,payout_reference,payout_date,status',
                    applicabilities: [{ $id: Now.ID['app_list_fin_setp'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_vledger_unsettled'],
                    title: 'Unsettled Vendor Credits',
                    table: 'x_2327324_konnect_vendor_ledger',
                    active: true,
                    order: 300,
                    condition: 'status=unsettled',
                    columns: 'number,vendor,event,credit_amount,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_vlun'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_vendors_settle'],
                    title: 'Vendors (Generate Settlement)',
                    table: 'x_2327324_konnect_vendor',
                    active: true,
                    order: 400,
                    condition: 'statusINactive,approved',
                    columns: 'number,name,event,category,status',
                    applicabilities: [{ $id: Now.ID['app_list_fin_vend'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_fin_audit'],
            title: 'Audit & Compliance',
            active: true,
            order: 500,
            lists: [
                {
                    $id: Now.ID['list_fin_audit_log'],
                    title: 'Financer Audit Log',
                    table: 'x_2327324_konnect_audit_log',
                    active: true,
                    order: 100,
                    columns: 'number,event,action,target_record,actor,previous_status,new_status,reason,timestamp',
                    applicabilities: [{ $id: Now.ID['app_list_fin_aud'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
    ],
})

/**
 * KonnectFest Financer Configurable Workspace (UI Builder Experience).
 */
export const financerWorkspace = Workspace({
    $id: Now.ID['ws_konnectfest_financer'],
    title: 'KonnectFest Financer Workspace',
    path: 'konnectfest-financer',
    landingPath: 'home',
    active: true,
    order: 100,
    listConfig: financerListMenuConfig,
    tables: [
        'x_2327324_konnect_payment',
        'x_2327324_konnect_wallet',
        'x_2327324_konnect_wallet_ledger',
        'x_2327324_konnect_purchase_tx',
        'x_2327324_konnect_vendor',
        'x_2327324_konnect_settlement',
        'x_2327324_konnect_vendor_ledger',
        'x_2327324_konnect_audit_log',
        'x_2327324_konnect_registration',
    ],
})

/**
 * UX Route ACL: Allows Financer and Organizer/Admin roles to open /x/2327324/konnectfest-financer/*
 */
export const aclFinancerWorkspaceRoute = Acl({
    $id: Now.ID['acl_ux_route_financer_ws'],
    type: 'ux_route',
    name: 'x.2327324.konnectfest-financer.*',
    operation: 'read',
    roles: [roleFinancer, roleOrganizerAdmin],
    description: 'Allow Financer and Organizer roles to access KonnectFest Financer Workspace routes',
})
