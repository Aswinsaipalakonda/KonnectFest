import { Record } from '@servicenow/sdk/core'
import { financerWorkspace } from './financer_workspace.now'

// =========================================================================
// FINANCER WORKSPACE HOME — PLATFORM ANALYTICS DASHBOARD (par_dashboard)
// =========================================================================

export const financerDashboard = Record({
    $id: Now.ID['par_dash_financer_overview'],
    table: 'par_dashboard',
    data: {
        name: 'KonnectFest - Financer Overview',
        active: true,
    },
})

export const financerDashboardVisibility = Record({
    $id: Now.ID['par_dash_vis_financer'],
    table: 'par_dashboard_visibility',
    data: {
        dashboard: financerDashboard,
        experience: financerWorkspace,
    },
})

export const financerDashboardTab = Record({
    $id: Now.ID['par_dash_tab_financer_1'],
    table: 'par_dashboard_tab',
    data: {
        name: 'Overview',
        dashboard: financerDashboard,
        order: 0,
        active: true,
    },
})

export const financerDashboardCanvas = Record({
    $id: Now.ID['par_dash_canvas_financer_1'],
    table: 'par_dashboard_canvas',
    data: {
        dashboard: financerDashboard,
        dashboard_tab: financerDashboardTab,
        layout: Now.include('./financer_dashboard_layout.json'),
    },
})
