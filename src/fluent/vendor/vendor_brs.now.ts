import { BusinessRule } from '@servicenow/sdk/core'
import { guardVendorPurchaseTx } from '../../server/vendor/vendorBusinessRules'

export const brPurchaseTxVendorGuard = BusinessRule({
    $id: Now.ID['br_purchase_tx_vendor_guard'],
    name: 'KonnectFest_PurchaseTx_VendorGuard',
    table: 'x_2327324_konnect_purchase_tx',
    when: 'before',
    action: ['insert', 'update'],
    script: guardVendorPurchaseTx,
    order: 30,
    active: true,
    description: 'Enforces vendor ownership, active event/vendor checks, and prevents vendor-side status/amount tampering',
})
