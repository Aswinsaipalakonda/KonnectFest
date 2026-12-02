import { gs, GlideRecord } from '@servicenow/glide'

/**
 * Enforces strict Vendor data isolation on query:
 * Users with x_2327324_konnect.vendor (and without organizer_admin / financer / admin)
 * can only query records belonging to their own assigned vendor(s).
 */
export function filterVendorRecords(current: GlideRecord) {
    if (
        gs.hasRole('admin') ||
        gs.hasRole('x_2327324_konnect.organizer_admin') ||
        gs.hasRole('x_2327324_konnect.financer')
    ) {
        return
    }

    if (gs.hasRole('x_2327324_konnect.vendor')) {
        current.addQuery('vendor.assigned_user', gs.getUserID())
    }
}
