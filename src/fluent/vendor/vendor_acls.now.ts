import { Acl } from '@servicenow/sdk/core'
import { roleOrganizerAdmin, roleFinancer, roleVendor, roleParticipant } from '../roles.now'

const VENDOR_OWNERSHIP_SCRIPT =
    "answer = gs.hasRole('x_2327324_konnect.organizer_admin') || current.vendor.assigned_user == gs.getUserID();"

const VENDOR_SELF_SCRIPT =
    "answer = gs.hasRole('x_2327324_konnect.organizer_admin') || current.assigned_user == gs.getUserID();"

// 1. VENDOR PRODUCT ACLS (Vendor owns CRUD on own products; Participants/Financers can read active catalog)
export const aclVendorProductRead = Acl({
    $id: Now.ID['acl_vendor_product_read'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_product',
    operation: 'read',
    roles: [roleOrganizerAdmin, roleFinancer, roleVendor, roleParticipant],
    script:
        "answer = gs.hasRole('x_2327324_konnect.organizer_admin') || gs.hasRole('x_2327324_konnect.financer') || (gs.hasRole('x_2327324_konnect.vendor') && current.vendor.assigned_user == gs.getUserID()) || current.status == 'active';",
    description: 'Vendors read own products; Organizer/Financer read all; Participants read active products',
})

export const aclVendorProductCreate = Acl({
    $id: Now.ID['acl_vendor_product_create'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_product',
    operation: 'create',
    roles: [roleOrganizerAdmin, roleVendor],
    script: VENDOR_OWNERSHIP_SCRIPT,
    description: 'Vendors can create products for their own assigned stall',
})

export const aclVendorProductWrite = Acl({
    $id: Now.ID['acl_vendor_product_write'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_product',
    operation: 'write',
    roles: [roleOrganizerAdmin, roleVendor],
    script: VENDOR_OWNERSHIP_SCRIPT,
    description: 'Vendors can update products for their own assigned stall',
})

export const aclVendorProductDelete = Acl({
    $id: Now.ID['acl_vendor_product_delete'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_product',
    operation: 'delete',
    roles: [roleOrganizerAdmin, roleVendor],
    script: VENDOR_OWNERSHIP_SCRIPT,
    description: 'Vendors can delete products for their own assigned stall',
})

// 2. ROW-LEVEL VENDOR ISOLATION ACLS (Prevent cross-vendor reads)
export const aclVendorScopedRead = Acl({
    $id: Now.ID['acl_vendor_scoped_read'],
    type: 'record',
    table: 'x_2327324_konnect_vendor',
    operation: 'read',
    roles: [roleVendor],
    script: VENDOR_SELF_SCRIPT,
    description: 'Restrict vendor role to reading only their own assigned vendor record',
})

export const aclVendorStallScopedRead = Acl({
    $id: Now.ID['acl_vendor_stall_scoped_read'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_stall',
    operation: 'read',
    roles: [roleOrganizerAdmin, roleFinancer, roleVendor],
    script:
        "answer = gs.hasRole('x_2327324_konnect.organizer_admin') || gs.hasRole('x_2327324_konnect.financer') || current.vendor.assigned_user == gs.getUserID();",
    description: 'Restrict vendor role to reading only their own assigned stall',
})

export const aclVendorPurchaseTxScopedRead = Acl({
    $id: Now.ID['acl_vendor_purchase_tx_scoped_read'],
    type: 'record',
    table: 'x_2327324_konnect_purchase_tx',
    operation: 'read',
    roles: [roleVendor],
    script: VENDOR_OWNERSHIP_SCRIPT,
    description: 'Restrict vendor role to reading only their own stall purchase transactions',
})

export const aclVendorLedgerScopedRead = Acl({
    $id: Now.ID['acl_vendor_ledger_scoped_read'],
    type: 'record',
    table: 'x_2327324_konnect_vendor_ledger',
    operation: 'read',
    roles: [roleVendor],
    script: VENDOR_OWNERSHIP_SCRIPT,
    description: 'Restrict vendor role to reading only their own vendor ledger credits',
})

export const aclVendorSettlementScopedRead = Acl({
    $id: Now.ID['acl_vendor_settlement_scoped_read'],
    type: 'record',
    table: 'x_2327324_konnect_settlement',
    operation: 'read',
    roles: [roleVendor],
    script: VENDOR_OWNERSHIP_SCRIPT,
    description: 'Restrict vendor role to reading only their own settlement batches',
})

export const aclVendorCouponScopedRead = Acl({
    $id: Now.ID['acl_vendor_coupon_scoped_read'],
    type: 'record',
    table: 'x_2327324_konnect_digital_coupon',
    operation: 'read',
    roles: [roleVendor],
    script: VENDOR_OWNERSHIP_SCRIPT,
    description: 'Restrict vendor role to reading only digital receipts for their own stall',
})
