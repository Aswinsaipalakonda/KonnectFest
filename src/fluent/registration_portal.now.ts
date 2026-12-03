import { ServicePortal, SPPage, SPWidget, Record } from '@servicenow/sdk/core'

/**
 * 1. Native Service Portal Widget: Event Registration + UPI Funding QR + Proof Upload + Status Lookup
 */
export const spWidgetEventRegister = SPWidget({
    $id: Now.ID['sp_w_event_register'],
    id: 'x_2327324_konnect-event-register',
    name: 'KonnectFest Event Registration',
    htmlTemplate: Now.include('./sp_register.html'),
    clientScript: Now.include('./sp_register.client.js'),
    serverScript: Now.include('./sp_register.server.js'),
    customCss: Now.include('./sp_register.css'),
})

/**
 * 2. Service Portal Page: /konnectfest?id=x_2327324_konnect-register
 */
export const spPageRegister = SPPage({
    pageId: 'x_2327324_konnect-register',
    title: 'KonnectFest Event Registration',
    containers: [
        {
            $id: Now.ID['sp_cont_register'],
            width: 'container',
            rows: [
                {
                    $id: Now.ID['sp_row_register'],
                    columns: [
                        {
                            $id: Now.ID['sp_col_register'],
                            size: 12,
                            instances: [
                                {
                                    $id: Now.ID['sp_inst_register'],
                                    widget: 'x_2327324_konnect-event-register',
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
})

/**
 * 3. KonnectFest Registration Service Portal (/konnectfest)
 */
export const spPortalKonnectFest = ServicePortal({
    $id: Now.ID['sp_portal_konnectfest'],
    title: 'KonnectFest Registration Portal',
    urlSuffix: 'konnectfest',
    homePage: 'x_2327324_konnect-register',
})

/**
 * 4. Email Notification: Registration Submitted
 */
export const notifRegistrationSubmitted = Record({
    $id: Now.ID['notif_reg_submitted'],
    table: 'sysevent_email_action',
    data: {
        name: 'KonnectFest - Registration Submitted',
        collection: 'x_2327324_konnect_registration',
        category: '03cd510fc3658610c1a4be2bb00131c8',
        action_insert: true,
        action_update: false,
        active: true,
        recipient_fields: 'participant.email',
        subject: 'KonnectFest Registration Received (${number}) — ${event.name}',
        message_html: '<p>Hello ${participant.name},</p><p>Your registration <strong>${number}</strong> for <strong>${event.name}</strong> has been received (Status: <strong>Pending Verification</strong>).</p><p>Once the Finance team verifies your UPI payment, you will receive your portal activation credentials.</p>',
    },
})
