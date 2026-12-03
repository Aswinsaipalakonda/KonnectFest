import { BusinessRule } from '@servicenow/sdk/core'
import { guardRefundRequest, logFinancerAudit, guardImmutableParticipantAndAmounts } from '../server/financerRules'

/**
 * Financer Guard: Enforces post-event completion, balance bounds, and payout reference on Refund Requests.
 */
export const brRefundRequestGuard = BusinessRule({
    $id: Now.ID['br_financer_refund_guard'],
    name: 'KonnectFest_Refund_EventAndPayoutGuard',
    table: 'x_2327324_konnect_refund_request',
    when: 'before',
    action: ['insert', 'update'],
    script: guardRefundRequest,
    order: 50,
    active: true,
    description: 'Enforces event completion, balance bounds, and payout reference on refund requests',
})

/**
 * Financer Audit: Logs Payment verification/rejection transitions.
 */
export const brAuditPaymentStatus = BusinessRule({
    $id: Now.ID['br_financer_audit_payment'],
    name: 'KonnectFest_Audit_PaymentStatus',
    table: 'x_2327324_konnect_payment',
    when: 'after',
    action: ['update'],
    script: logFinancerAudit,
    order: 200,
    active: true,
    description: 'Writes audit log entries on payment status transitions',
})

/**
 * Financer Audit: Logs Refund Request lifecycle transitions.
 */
export const brAuditRefundStatus = BusinessRule({
    $id: Now.ID['br_financer_audit_refund'],
    name: 'KonnectFest_Audit_RefundStatus',
    table: 'x_2327324_konnect_refund_request',
    when: 'after',
    action: ['insert', 'update'],
    script: logFinancerAudit,
    order: 200,
    active: true,
    description: 'Writes audit log entries on refund request lifecycle transitions',
})

/**
 * Financer Audit: Logs Vendor Settlement batch lifecycle transitions.
 */
export const brAuditSettlementStatus = BusinessRule({
    $id: Now.ID['br_financer_audit_settlement'],
    name: 'KonnectFest_Audit_SettlementStatus',
    table: 'x_2327324_konnect_settlement',
    when: 'after',
    action: ['insert', 'update'],
    script: logFinancerAudit,
    order: 200,
    active: true,
    description: 'Writes audit log entries on vendor settlement lifecycle transitions',
})

export const brGuardParticipantEdits = BusinessRule({
    $id: Now.ID['br_guard_participant_immutable'],
    name: 'KonnectFest_Guard_ParticipantDetailsImmutable',
    table: 'x_2327324_konnect_participant',
    when: 'before',
    action: ['update'],
    script: guardImmutableParticipantAndAmounts,
    order: 20,
    active: true,
    description: 'Prevents Organizer/Financer from editing participant personal details',
})

export const brGuardPaymentAmountEdits = BusinessRule({
    $id: Now.ID['br_guard_payment_amount_immutable'],
    name: 'KonnectFest_Guard_PaymentRequestedAmt',
    table: 'x_2327324_konnect_payment',
    when: 'before',
    action: ['update'],
    script: guardImmutableParticipantAndAmounts,
    order: 20,
    active: true,
    description: 'Prevents editing participant-entered requested_amount on payments',
})

export const brGuardRegAmountEdits = BusinessRule({
    $id: Now.ID['br_guard_reg_amount_immutable'],
    name: 'KonnectFest_Guard_RegRequestedAmt',
    table: 'x_2327324_konnect_registration',
    when: 'before',
    action: ['update'],
    script: guardImmutableParticipantAndAmounts,
    order: 20,
    active: true,
    description: 'Prevents editing participant-entered requested_initial_amount on registrations',
})

export const brGuardWalletManualEdits = BusinessRule({
    $id: Now.ID['br_guard_wallet_manual_edits'],
    name: 'KonnectFest_Guard_WalletManualBalance',
    table: 'x_2327324_konnect_wallet',
    when: 'before',
    action: ['update'],
    script: guardImmutableParticipantAndAmounts,
    order: 20,
    active: true,
    description: 'Prevents manual form edits to wallet balances',
})
