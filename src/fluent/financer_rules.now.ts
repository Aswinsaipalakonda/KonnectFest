import { BusinessRule } from '@servicenow/sdk/core'
import { guardRefundRequest, logFinancerAudit } from '../server/financerRules'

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
