import { Record } from '@servicenow/sdk/core'

/**
 * Configurable QR expiry duration (in seconds) for Vendor POS transactions.
 * MVP default per Knowledge Document: 60 seconds.
 */
export const propVendorQrExpirySeconds = Record({
    $id: Now.ID['prop_vendor_qr_expiry_seconds'],
    table: 'sys_properties',
    data: {
        name: 'x_2327324_konnect.qr_expiry_seconds',
        type: 'integer',
        value: '60',
        description: 'Validity window in seconds for ephemeral vendor purchase QR tokens (MVP default: 60).',
    },
})
