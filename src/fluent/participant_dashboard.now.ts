import { Record } from '@servicenow/sdk/core'
import { participantWorkspace } from './participant_workspace_app.now'

// =========================================================================
// PARTICIPANT PORTAL HOME — PLATFORM ANALYTICS DASHBOARD (par_dashboard)
// =========================================================================

export const participantDashboard = Record({
    $id: Now.ID['par_dash_participant_overview'],
    table: 'par_dashboard',
    data: {
        name: 'KonnectFest - Participant Overview',
        active: true,
    },
})

export const participantDashboardVisibility = Record({
    $id: Now.ID['par_dash_vis_participant'],
    table: 'par_dashboard_visibility',
    data: {
        dashboard: participantDashboard,
        experience: participantWorkspace,
    },
})

export const participantDashboardTab = Record({
    $id: Now.ID['par_dash_tab_participant_1'],
    table: 'par_dashboard_tab',
    data: {
        name: 'Overview',
        dashboard: participantDashboard,
        order: 0,
        active: true,
    },
})

export const participantDashboardCanvas = Record({
    $id: Now.ID['par_dash_canvas_participant_1'],
    table: 'par_dashboard_canvas',
    data: {
        dashboard: participantDashboard,
        dashboard_tab: participantDashboardTab,
        layout: Now.include('./participant_dashboard_layout.json'),
    },
})
