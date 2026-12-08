import { ScriptInclude } from '@servicenow/sdk/core'

/**
 * Client-callable & UI Builder Script Include for Vendor Workspace operations.
 */
export const siVendorService = ScriptInclude({
    $id: Now.ID['si_vendor_service'],
    name: 'KonnectFestVendorService',
    active: true,
    clientCallable: true,
    description: 'Scoped server service for Vendor Workspace: context, KPIs, product CRUD, server-priced POS QR, transactions, sales summary, and settlements',
    script: Now.include('./KonnectFestVendorService.server.js'),
})
