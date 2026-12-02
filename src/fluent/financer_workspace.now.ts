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
    description: 'Live operational queues for Payment Verification, Wallet Credits, Refunds, Settlements, and Audit',
    categories: [
        {
            $id: Now.ID['cat_fin_payments'],
            title: 'Payment Verification',
            active: true,
            order: 100,
            lists: [
                {
                    $id: Now.ID['list_fin_reg_pending'],
                    title: 'Pending Registration Payments',
                    table: 'x_2327324_konnect_payment',
                    active: true,
                    order: 100,
                    condition: 'type=initial_registration^statusINsubmitted,payment_proof_received,under_review',
                    columns: 'number,participant,event,requested_amount,utr_reference,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_reg'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_topup_pending'],
                    title: 'Pending Top-up Payments',
                    table: 'x_2327324_konnect_payment',
                    active: true,
                    order: 200,
                    condition: 'type=event_topup^statusINsubmitted,payment_proof_received,under_review',
                    columns: 'number,participant,event,requested_amount,utr_reference,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_topup'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_all_payments'],
                    title: 'All Payments',
                    table: 'x_2327324_konnect_payment',
                    active: true,
                    order: 300,
                    columns: 'number,type,participant,event,requested_amount,verified_amount,utr_reference,status,wallet_credit_status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_allpay'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_fin_wallets'],
            title: 'Wallet Credits & Ledgers',
            active: true,
            order: 200,
            lists: [
                {
                    $id: Now.ID['list_fin_pending_credit'],
                    title: 'Pending Wallet Credits',
                    table: 'x_2327324_konnect_payment',
                    active: true,
                    order: 100,
                    condition: 'status=verified^type=event_topup^wallet_credit_statusINpending,failed',
                    columns: 'number,participant,event,verified_amount,wallet_credit_status,verified_at',
                    applicabilities: [{ $id: Now.ID['app_list_fin_pendcred'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_credited'],
                    title: 'Credited Top-ups',
                    table: 'x_2327324_konnect_payment',
                    active: true,
                    order: 200,
                    condition: 'status=verified^type=event_topup^wallet_credit_status=credited',
                    columns: 'number,participant,event,verified_amount,wallet_credit_status,wallet_credit_timestamp',
                    applicabilities: [{ $id: Now.ID['app_list_fin_cred'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_wallets'],
                    title: 'Participant Wallets',
                    table: 'x_2327324_konnect_wallet',
                    active: true,
                    order: 300,
                    columns: 'number,participant,event,available_balance,reserved_balance,total_spent,total_refunded,status',
                    applicabilities: [{ $id: Now.ID['app_list_fin_wal'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_wallet_ledger'],
                    title: 'Wallet Ledger',
                    table: 'x_2327324_konnect_wallet_ledger',
                    active: true,
                    order: 400,
                    columns: 'number,wallet,participant,event,entry_type,amount,available_balance_before,available_balance_after,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_wled'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_fin_refunds'],
            title: 'Refund Requests',
            active: true,
            order: 300,
            lists: [
                {
                    $id: Now.ID['list_fin_refund_queue'],
                    title: 'Pending Refund Requests',
                    table: 'x_2327324_konnect_refund_request',
                    active: true,
                    order: 100,
                    condition: 'statusINsubmitted,under_review,approved_for_payout',
                    columns: 'number,participant,event,requested_amount,reserved_amount,upi_id,status,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_fin_refq'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_fin_refund_done'],
                    title: 'Completed & Rejected Refunds',
                    table: 'x_2327324_konnect_refund_request',
                    active: true,
                    order: 200,
                    condition: 'statusINpaid,rejected',
                    columns: 'number,participant,event,requested_amount,payout_reference,payout_date,status',
                    applicabilities: [{ $id: Now.ID['app_list_fin_refd'], applicability: financerWorkspaceApplicability, active: true, order: 100 }],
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
        'x_2327324_konnect_refund_request',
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
