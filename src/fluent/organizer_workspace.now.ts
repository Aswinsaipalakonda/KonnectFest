import { List, Form, UiAction, Record, default_view } from '@servicenow/sdk/core'

// =========================================================================
// 1. NATIVE LIST LAYOUTS (Matching Organizer Workspace Tables)
// =========================================================================

// "My Events" list layout: Number, Event Name, Start Date, End Date, Status
export const listEventsDefault = List({
    table: 'x_2327324_konnect_event',
    view: default_view,
    columns: ['number', 'name', 'start_date', 'end_date', 'state', 'registration_fee'],
})

// "Participants" & "Wallet Allocation Queue" list layout
export const listParticipantsDefault = List({
    table: 'x_2327324_konnect_participant',
    view: default_view,
    columns: ['number', 'name', 'email', 'event', 'status', 'verification_date'],
})

// "Vendors" list layout
export const listVendorsDefault = List({
    table: 'x_2327324_konnect_vendor',
    view: default_view,
    columns: ['number', 'name', 'stall_number', 'category', 'event', 'status'],
})

// "Participant Wallets" list layout
export const listWalletsDefault = List({
    table: 'x_2327324_konnect_wallet',
    view: default_view,
    columns: ['number', 'participant', 'event', 'available_balance', 'reserved_balance', 'status'],
})

// "Recent Transactions" list layout: Number, Participant, Vendor, Type/Item, Amount, Date/Time
export const listTransactionsDefault = List({
    table: 'x_2327324_konnect_purchase_tx',
    view: default_view,
    columns: ['transaction_id', 'participant', 'vendor', 'item_description', 'amount', 'status', 'confirmed_at'],
})

// =========================================================================
// 2. NATIVE FORM LAYOUT (Event Form for Create Event / Edit Event)
// =========================================================================

export const formEventDefault = Form({
    table: 'x_2327324_konnect_event',
    view: default_view,
    sections: [
        {
            caption: 'Event Details & UPI Configuration',
            content: [
                {
                    layout: 'two-column',
                    leftElements: [
                        { type: 'table_field', field: 'number' },
                        { type: 'table_field', field: 'name' },
                        { type: 'table_field', field: 'state' },
                        { type: 'table_field', field: 'registration_fee' },
                    ],
                    rightElements: [
                        { type: 'table_field', field: 'start_date' },
                        { type: 'table_field', field: 'end_date' },
                        { type: 'table_field', field: 'upi_id' },
                        { type: 'table_field', field: 'upi_payee_name' },
                    ],
                },
                {
                    layout: 'one-column',
                    elements: [
                        { type: 'table_field', field: 'redemption_window_open' },
                        { type: 'table_field', field: 'redemption_deadline' },
                        { type: 'table_field', field: 'description' },
                    ],
                },
            ],
        },
    ],
})

// =========================================================================
// 3. CONFIGURABLE WORKSPACE UI ACTIONS
// =========================================================================

export const uaOpenEventRegistration = UiAction({
    $id: Now.ID['ua_open_event_reg'],
    table: 'x_2327324_konnect_event',
    actionName: 'open_registration',
    name: 'Open Registration',
    active: true,
    showUpdate: true,
    condition: "current.state == 'draft'",
    roles: ['x_2327324_konnect.organizer_admin'],
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `current.state = 'registration_open'; current.update(); action.setRedirectURL(current);`,
})

export const uaActivateEvent = UiAction({
    $id: Now.ID['ua_activate_event'],
    table: 'x_2327324_konnect_event',
    actionName: 'activate_event',
    name: 'Activate Event',
    active: true,
    showUpdate: true,
    condition: "current.state == 'registration_open' || current.state == 'draft'",
    roles: ['x_2327324_konnect.organizer_admin'],
    form: { showButton: true, style: 'primary' },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `current.state = 'active'; current.update(); action.setRedirectURL(current);`,
})

export const uaCompleteEvent = UiAction({
    $id: Now.ID['ua_complete_event'],
    table: 'x_2327324_konnect_event',
    actionName: 'complete_event',
    name: 'Complete Event & Open Refunds',
    active: true,
    showUpdate: true,
    condition: "current.state == 'active'",
    roles: ['x_2327324_konnect.organizer_admin'],
    form: { showButton: true },
    workspace: { isConfigurableWorkspace: true, showFormButtonV2: true },
    script: `current.state = 'completed'; current.redemption_window_open = true; current.update(); action.setRedirectURL(current);`,
})

// =========================================================================
// 4. NATIVE REPORT FOR EVENT SUMMARY BAR CHART
// =========================================================================

export const repEventSummaryStatus = Record({
    $id: Now.ID['rep_event_summary_bar'],
    table: 'sys_report',
    data: {
        title: 'KonnectFest - Event Summary by Participant Status',
        table: 'x_2327324_konnect_participant',
        type: 'bar',
        field: 'status',
        aggregate: 'COUNT',
        is_scheduled: false,
    },
})
