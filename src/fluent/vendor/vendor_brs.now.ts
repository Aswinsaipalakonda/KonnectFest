import { BusinessRule } from '@servicenow/sdk/core'
import { guardVendorPurchaseTx, provisionVendorOnActivation } from '../../server/vendor/vendorBusinessRules'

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

export const brVendorAutoProvision = BusinessRule({
    $id: Now.ID['br_vendor_auto_provision'],
    name: 'KonnectFest_Vendor_AutoProvision',
    table: 'x_2327324_konnect_vendor',
    when: 'before',
    action: ['insert', 'update'],
    script: provisionVendorOnActivation,
    order: 20,
    active: true,
    description: 'Auto-creates sys_user with vendor + snc_internal roles and access_password when an active vendor has an email',
})
