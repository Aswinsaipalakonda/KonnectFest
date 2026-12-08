import { Workspace, UxListMenuConfig, Applicability, Acl } from '@servicenow/sdk/core'
import { roleParticipant, roleOrganizerAdmin } from './roles.now'

export const participantWorkspaceApplicability = Applicability({
    $id: Now.ID['app_participant_workspace'],
    name: 'KonnectFest Participant Role Applicability',
    description: 'Allows KonnectFest Participants and Organizers to view Participant Portal queues',
    active: true,
    roles: [roleParticipant, roleOrganizerAdmin],
})

export const participantListMenuConfig = UxListMenuConfig({
    $id: Now.ID['list_cfg_participant_workspace'],
    name: 'KonnectFest Participant Lists',
    active: true,
    description: 'Participant wallet, top-ups, purchase transactions, digital coupons, and post-event refunds',
    categories: [
        {
            $id: Now.ID['cat_part_wallet'],
            title: 'My Wallet & Funding',
            active: true,
            order: 100,
            lists: [
                {
                    $id: Now.ID['list_part_my_wallet'],
                    title: 'My Event Wallet',
                    table: 'x_2327324_konnect_wallet',
                    active: true,
                    order: 100,
                    roles: 'x_2327324_konnect.participant',
                    condition: 'participant.sys_user=javascript:gs.getUserID()',
                    columns: 'number,event,available_balance,reserved_balance,total_spent,status',
                    applicabilities: [{ $id: Now.ID['app_list_part_wal'], applicability: participantWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_part_topups'],
                    title: 'My Top-Up Requests',
                    table: 'x_2327324_konnect_payment',
                    active: true,
                    order: 200,
                    roles: 'x_2327324_konnect.participant',
                    condition: 'participant.sys_user=javascript:gs.getUserID()',
                    columns: 'number,type,event,requested_amount,gateway_order_id,gateway_payment_id,gateway_status,wallet_credit_status',
                    applicabilities: [{ $id: Now.ID['app_list_part_top'], applicability: participantWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_part_ledger'],
                    title: 'Wallet Ledger History',
                    table: 'x_2327324_konnect_wallet_ledger',
                    active: true,
                    order: 300,
                    roles: 'x_2327324_konnect.participant',
                    condition: 'participant.sys_user=javascript:gs.getUserID()',
                    columns: 'number,entry_type,amount,available_balance_after,status,notes,sys_created_on',
                    applicabilities: [{ $id: Now.ID['app_list_part_led'], applicability: participantWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_part_tx'],
            title: 'Transactions & Scan',
            active: true,
            order: 200,
            lists: [
                {
                    $id: Now.ID['list_part_pending_qr'],
                    title: 'Pending QR Purchases',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 100,
                    roles: 'x_2327324_konnect.participant',
                    condition: 'status=pending',
                    columns: 'transaction_id,vendor,item_description,amount,qr_expires_at,status',
                    applicabilities: [{ $id: Now.ID['app_list_part_pend'], applicability: participantWorkspaceApplicability, active: true, order: 100 }],
                },
                {
                    $id: Now.ID['list_part_history'],
                    title: 'My Purchase History',
                    table: 'x_2327324_konnect_purchase_tx',
                    active: true,
                    order: 200,
                    roles: 'x_2327324_konnect.participant',
                    condition: 'participant.sys_user=javascript:gs.getUserID()',
                    columns: 'transaction_id,vendor,item_description,amount,status,confirmed_at',
                    applicabilities: [{ $id: Now.ID['app_list_part_hist'], applicability: participantWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
        {
            $id: Now.ID['cat_part_coupons'],
            title: 'Coupons & Receipts',
            active: true,
            order: 300,
            lists: [
                {
                    $id: Now.ID['list_part_my_coupons'],
                    title: 'My Digital Coupons',
                    table: 'x_2327324_konnect_digital_coupon',
                    active: true,
                    order: 100,
                    roles: 'x_2327324_konnect.participant',
                    condition: 'participant.sys_user=javascript:gs.getUserID()',
                    columns: 'coupon_id,vendor,item_description,value,status,issued_at',
                    applicabilities: [{ $id: Now.ID['app_list_part_coup'], applicability: participantWorkspaceApplicability, active: true, order: 100 }],
                },
            ],
        },
    ],
})

export const participantWorkspace = Workspace({
    $id: Now.ID['ws_konnectfest_participant'],
    title: 'KonnectFest Participant Portal',
    path: 'konnectfest-participant',
    landingPath: 'home',
    active: true,
    order: 120,
    listConfig: participantListMenuConfig,
    tables: [
        'x_2327324_konnect_wallet',
        'x_2327324_konnect_payment',
        'x_2327324_konnect_wallet_ledger',
        'x_2327324_konnect_purchase_tx',
        'x_2327324_konnect_digital_coupon',
    ],
})

export const aclParticipantWorkspaceRoute = Acl({
    $id: Now.ID['acl_ux_route_participant_ws'],
    type: 'ux_route',
    name: 'x.2327324.konnectfest-participant.*',
    operation: 'read',
    roles: [roleParticipant, roleOrganizerAdmin],
    description: 'Allow Participant and Organizer roles to access KonnectFest Participant Portal routes',
})
