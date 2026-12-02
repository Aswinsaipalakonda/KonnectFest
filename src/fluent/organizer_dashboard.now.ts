import { Record } from '@servicenow/sdk/core'
import { organizerWorkspace } from './organizer_workspace_app.now'

// =========================================================================
// ORGANIZER WORKSPACE HOME — PLATFORM ANALYTICS DASHBOARD (par_dashboard)
// =========================================================================

export const organizerDashboard = Record({
    $id: Now.ID['par_dash_organizer_overview'],
    table: 'par_dashboard',
    data: {
        name: 'KonnectFest - Organizer Overview',
        active: true,
    },
})

export const organizerDashboardVisibility = Record({
    $id: Now.ID['par_dash_vis_organizer'],
    table: 'par_dashboard_visibility',
    data: {
        dashboard: organizerDashboard,
        experience: organizerWorkspace,
    },
})

export const organizerDashboardTab = Record({
    $id: Now.ID['par_dash_tab_organizer_1'],
    table: 'par_dashboard_tab',
    data: {
        name: 'Overview',
        dashboard: organizerDashboard,
        order: 0,
        active: true,
    },
})

export const organizerDashboardCanvas = Record({
    $id: Now.ID['par_dash_canvas_organizer_1'],
    table: 'par_dashboard_canvas',
    data: {
        dashboard: organizerDashboard,
        dashboard_tab: organizerDashboardTab,
        layout: Now.include('./organizer_dashboard_layout.json'),
    },
})
