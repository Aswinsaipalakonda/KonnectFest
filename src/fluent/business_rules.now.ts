import { BusinessRule } from '@servicenow/sdk/core'
import {
    preventLedgerModification,
    guardWalletBalance,
    onPaymentStatusVerified,
    guardPurchaseTxState,
    guardDuplicateUtr,
} from '../server/businessRules'

/**
 * 1. Immutability Guard on Wallet Ledger
 */
export const brWalletLedgerImmutable = BusinessRule({
    $id: Now.ID['br_wallet_ledger_immutable'],
    name: 'KonnectFest_WalletLedger_Immutable',
    table: 'x_2327324_konnect_wallet_ledger',
    when: 'before',
    action: ['update', 'delete'],
    script: preventLedgerModification,
    order: 10,
    active: true,
    description: 'Enforces immutability on double-entry wallet ledger records',
})

/**
 * 2. Immutability Guard on Vendor Ledger
 */
export const brVendorLedgerImmutable = BusinessRule({
    $id: Now.ID['br_vendor_ledger_immutable'],
    name: 'KonnectFest_VendorLedger_Immutable',
    table: 'x_2327324_konnect_vendor_ledger',
    when: 'before',
    action: ['delete'],
    script: preventLedgerModification,
    order: 10,
    active: true,
    description: 'Enforces immutability on vendor ledger records',
})

/**
 * 3. Wallet Balance Integrity Guard
 */
export const brWalletBalanceGuard = BusinessRule({
    $id: Now.ID['br_wallet_balance_guard'],
    name: 'KonnectFest_Wallet_BalanceIntegrity',
    table: 'x_2327324_konnect_wallet',
    when: 'before',
    action: ['insert', 'update'],
    script: guardWalletBalance,
    order: 100,
    active: true,
    description: 'Prevents negative available or reserved balances on participant wallets',
})

/**
 * 4. Automatic Wallet Credit Trigger on Payment Verification
 */
export const brPaymentVerifiedTrigger = BusinessRule({
    $id: Now.ID['br_payment_verified_trigger'],
    name: 'KonnectFest_Payment_AutoCreditOnVerify',
    table: 'x_2327324_konnect_payment',
    when: 'after',
    action: ['update'],
    script: onPaymentStatusVerified,
    order: 100,
    active: true,
    description: 'Automatically activates participant and credits wallet on top-up verification',
})

/**
 * 5. Purchase Transaction Idempotency & QR Expiry Guard
 */
export const brPurchaseTxGuard = BusinessRule({
    $id: Now.ID['br_purchase_tx_guard'],
    name: 'KonnectFest_PurchaseTx_ExpiryAndIdempotency',
    table: 'x_2327324_konnect_purchase_tx',
    when: 'before',
    action: ['update'],
    script: guardPurchaseTxState,
    order: 50,
    active: true,
    description: 'Prevents duplicate redemption or expired 120s QR execution at the database layer',
})

/**
 * 6. Duplicate Bank UTR Guard
 */
export const brPaymentDuplicateUtr = BusinessRule({
    $id: Now.ID['br_payment_duplicate_utr'],
    name: 'KonnectFest_Payment_DuplicateUtrGuard',
    table: 'x_2327324_konnect_payment',
    when: 'before',
    action: ['insert', 'update'],
    script: guardDuplicateUtr,
    order: 50,
    active: true,
    description: 'Prevents reusing an already-verified 12-digit UTR reference',
})
