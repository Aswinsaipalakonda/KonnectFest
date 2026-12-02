import { Record } from '@servicenow/sdk/core'
import { vendorWorkspace } from './vendor_workspace_app.now'

// =========================================================================
// VENDOR WORKSPACE HOME — PLATFORM ANALYTICS DASHBOARD (par_dashboard)
// =========================================================================

export const vendorDashboard = Record({
    $id: Now.ID['par_dash_vendor_overview'],
    table: 'par_dashboard',
    data: {
        name: 'KonnectFest - Vendor Overview',
        active: true,
    },
})

export const vendorDashboardVisibility = Record({
    $id: Now.ID['par_dash_vis_vendor'],
    table: 'par_dashboard_visibility',
    data: {
        dashboard: vendorDashboard,
        experience: vendorWorkspace,
    },
})

export const vendorDashboardTab = Record({
    $id: Now.ID['par_dash_tab_vendor_1'],
    table: 'par_dashboard_tab',
    data: {
        name: 'Overview',
        dashboard: vendorDashboard,
        order: 0,
        active: true,
    },
})

export const vendorDashboardCanvas = Record({
    $id: Now.ID['par_dash_canvas_vendor_1'],
    table: 'par_dashboard_canvas',
    data: {
        dashboard: vendorDashboard,
        dashboard_tab: vendorDashboardTab,
        layout: Now.include('./vendor_dashboard_layout.json'),
    },
})
