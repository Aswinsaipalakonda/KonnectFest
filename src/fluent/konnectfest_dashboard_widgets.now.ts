import { Record } from '@servicenow/sdk/core'

export const w_fin_1 = Record({
    $id: Now.ID['par_w_fin_1'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"entry_type=top_up^status=posted^EQ\",\"id\":\"ds_Gateway_Top_Ups_Count\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Gateway Top-Ups (Count)\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Gateway_Top_Ups_Count\",\"id\":\"m_Gateway_Top_Ups_Count\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 0,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_fin_2 = Record({
    $id: Now.ID['par_w_fin_2'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"entry_type=top_up^status=posted^EQ\",\"id\":\"ds_Gateway_Top_Ups_INR\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Gateway Top-Ups (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Gateway_Top_Ups_INR\",\"id\":\"m_Gateway_Top_Ups_INR\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 12,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_fin_3 = Record({
    $id: Now.ID['par_w_fin_3'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"statusINunsettled,in_settlement_batch^EQ\",\"id\":\"ds_Unsettled_Vendor_Credits\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_vendor_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Unsettled Vendor Credits (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"credit_amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Unsettled_Vendor_Credits\",\"id\":\"m_Unsettled_Vendor_Credits\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 24,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_fin_4 = Record({
    $id: Now.ID['par_w_fin_4'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"statusINdraft,reviewed,approved^EQ\",\"id\":\"ds_Pending_Settlement_Batches\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_settlement\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Pending Settlement Batches\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Pending_Settlement_Batches\",\"id\":\"m_Pending_Settlement_Batches\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 36,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_fin_5 = Record({
    $id: Now.ID['par_w_fin_5'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: 'a2b0596cec6b9d49dd1ff9bf76b5084b',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataLabelsType\":\"value\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"group\",\"simple\",\"trend\"],\"filterQuery\":\"\",\"id\":\"ds_Settlements_by_Status\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"a2b0596cec6b9d49dd1ff9bf76b5084b\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_settlement\"}],\"enableDrilldown\":true,\"followFilters\":true,\"groupBy\":[{\"groupBy\":[{\"dataSource\":\"ds_Settlements_by_Status\",\"groupByField\":\"status\",\"isChoice\":true,\"isPaBucket\":false,\"isRange\":false}],\"maxNumberOfGroups\":12,\"numberOfGroupsBasedOn\":\"NO_OF_GROUP_BASED_ON_PER_METRIC\",\"showOthers\":true}],\"headerTitle\":\"Settlements by Status\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Settlements_by_Status\",\"id\":\"m_Settlements_by_Status\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showDataLabels\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showRegister\":true,\"showRegisterValue\":true,\"sortBy\":\"value\",\"sortByOrder\":\"desc\"}",
        x: 0,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_fin_6 = Record({
    $id: Now.ID['par_w_fin_6'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_wallet_ledger\",\"listTitle\":\"Gateway Top-Up Feed\",\"columns\":\"number,wallet,participant,event,amount,status,sys_created_on\",\"fixedQuery\":\"entry_type=top_up\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_fin_7 = Record({
    $id: Now.ID['par_w_fin_7'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_settlement\",\"listTitle\":\"Pending Settlements\",\"columns\":\"number,vendor,event,payout_upi_id,net_payable_amount,status\",\"fixedQuery\":\"statusINdraft,reviewed,approved\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 0,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const w_fin_8 = Record({
    $id: Now.ID['par_w_fin_8'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'b2b1dfeacd4641798f0e30588ce6ae8c',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_vendor_ledger\",\"listTitle\":\"Unsettled Vendor Credits\",\"columns\":\"number,vendor,event,credit_amount,status,sys_created_on\",\"fixedQuery\":\"status=unsettled\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const perm_fin_1 = Record({
    $id: Now.ID['par_perm_fin_1'],
    table: 'par_dashboard_permission',
    data: {
        dashboard: '155225d700a146af81444ee081623374',
        role: '754a6cdbfd7e4ce9b4882601c4b20bd8',
        can_read: true,
        can_write: false,
        can_share: false,
    },
})

export const perm_fin_2 = Record({
    $id: Now.ID['par_perm_fin_2'],
    table: 'par_dashboard_permission',
    data: {
        dashboard: '155225d700a146af81444ee081623374',
        role: 'd79e2a65d31043c0859847c2b6b91c93',
        can_read: true,
        can_write: false,
        can_share: false,
    },
})

export const w_org_1 = Record({
    $id: Now.ID['par_w_org_1'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"\",\"id\":\"ds_Total_Participants\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_participant\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Total Participants\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Total_Participants\",\"id\":\"m_Total_Participants\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 0,
        y: 0,
        w: 9,
        h: 12,
    },
})

export const w_org_2 = Record({
    $id: Now.ID['par_w_org_2'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"statusINactive,approved^EQ\",\"id\":\"ds_Active_Vendors\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_vendor\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Active Vendors\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Active_Vendors\",\"id\":\"m_Active_Vendors\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 9,
        y: 0,
        w: 9,
        h: 12,
    },
})

export const w_org_3 = Record({
    $id: Now.ID['par_w_org_3'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"entry_type=top_up^status=posted^EQ\",\"id\":\"ds_Gateway_Top_Ups__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Gateway Top-Ups (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Gateway_Top_Ups__INR_\",\"id\":\"m_Gateway_Top_Ups__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 18,
        y: 0,
        w: 10,
        h: 12,
    },
})

export const w_org_4 = Record({
    $id: Now.ID['par_w_org_4'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"entry_typeINinitial_credit,top_up^status=posted^EQ\",\"id\":\"ds_Total_Wallet_Issued__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Total Wallet Issued (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Total_Wallet_Issued__INR_\",\"id\":\"m_Total_Wallet_Issued__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 28,
        y: 0,
        w: 10,
        h: 12,
    },
})

export const w_org_5 = Record({
    $id: Now.ID['par_w_org_5'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"statusINsuccess,completed^EQ\",\"id\":\"ds_Total_Purchases__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_purchase_tx\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Total Purchases (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Total_Purchases__INR_\",\"id\":\"m_Total_Purchases__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 38,
        y: 0,
        w: 10,
        h: 12,
    },
})

export const w_org_6 = Record({
    $id: Now.ID['par_w_org_6'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: 'a2b0596cec6b9d49dd1ff9bf76b5084b',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataLabelsType\":\"value\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"group\",\"simple\",\"trend\"],\"filterQuery\":\"\",\"id\":\"ds_Event_Summary_by_Participant_Status\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"a2b0596cec6b9d49dd1ff9bf76b5084b\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_participant\"}],\"enableDrilldown\":true,\"followFilters\":true,\"groupBy\":[{\"groupBy\":[{\"dataSource\":\"ds_Event_Summary_by_Participant_Status\",\"groupByField\":\"status\",\"isChoice\":true,\"isPaBucket\":false,\"isRange\":false}],\"maxNumberOfGroups\":12,\"numberOfGroupsBasedOn\":\"NO_OF_GROUP_BASED_ON_PER_METRIC\",\"showOthers\":true}],\"headerTitle\":\"Event Summary by Participant Status\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Event_Summary_by_Participant_Status\",\"id\":\"m_Event_Summary_by_Participant_Status\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showDataLabels\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showRegister\":true,\"showRegisterValue\":true,\"sortBy\":\"value\",\"sortByOrder\":\"desc\"}",
        x: 0,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_org_7 = Record({
    $id: Now.ID['par_w_org_7'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_event\",\"listTitle\":\"My Events\",\"columns\":\"number,name,start_date,end_date,state,registration_fee\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_org_8 = Record({
    $id: Now.ID['par_w_org_8'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_participant\",\"listTitle\":\"Wallet Allocation Queue\",\"columns\":\"number,name,email,event,status\",\"fixedQuery\":\"statusINpending_wallet,verified\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 0,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const w_org_9 = Record({
    $id: Now.ID['par_w_org_9'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '7f33a22495944c4d8de3f4f6c3a927d7',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_purchase_tx\",\"listTitle\":\"Recent Transactions\",\"columns\":\"transaction_id,participant,vendor,item_description,amount,status\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const perm_org_1 = Record({
    $id: Now.ID['par_perm_org_1'],
    table: 'par_dashboard_permission',
    data: {
        dashboard: '4fec17b4dedd4d8ca5f022ac657f52fb',
        role: 'd79e2a65d31043c0859847c2b6b91c93',
        can_read: true,
        can_write: true,
        can_share: false,
    },
})

export const w_ven_1 = Record({
    $id: Now.ID['par_w_ven_1'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"\",\"id\":\"ds_Total_Sales__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_vendor_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Total Sales (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"credit_amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Total_Sales__INR_\",\"id\":\"m_Total_Sales__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 0,
        y: 0,
        w: 10,
        h: 12,
    },
})

export const w_ven_2 = Record({
    $id: Now.ID['par_w_ven_2'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"status=success^EQ\",\"id\":\"ds_Successful_Transactions\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_purchase_tx\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Successful Transactions\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Successful_Transactions\",\"id\":\"m_Successful_Transactions\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 10,
        y: 0,
        w: 9,
        h: 12,
    },
})

export const w_ven_3 = Record({
    $id: Now.ID['par_w_ven_3'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"status=pending^EQ\",\"id\":\"ds_Pending_QR_Requests\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_purchase_tx\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Pending QR Requests\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Pending_QR_Requests\",\"id\":\"m_Pending_QR_Requests\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 19,
        y: 0,
        w: 9,
        h: 12,
    },
})

export const w_ven_4 = Record({
    $id: Now.ID['par_w_ven_4'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"status=unsettled^EQ\",\"id\":\"ds_Unsettled_Balance__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_vendor_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Unsettled Balance (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"credit_amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Unsettled_Balance__INR_\",\"id\":\"m_Unsettled_Balance__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 28,
        y: 0,
        w: 10,
        h: 12,
    },
})

export const w_ven_5 = Record({
    $id: Now.ID['par_w_ven_5'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"status=paid^EQ\",\"id\":\"ds_Settled___Paid__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_settlement\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Settled / Paid (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"net_payable_amount\",\"axisId\":\"primary\",\"dataSource\":\"ds_Settled___Paid__INR_\",\"id\":\"m_Settled___Paid__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 38,
        y: 0,
        w: 10,
        h: 12,
    },
})

export const w_ven_6 = Record({
    $id: Now.ID['par_w_ven_6'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: 'a2b0596cec6b9d49dd1ff9bf76b5084b',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataLabelsType\":\"value\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"group\",\"simple\",\"trend\"],\"filterQuery\":\"\",\"id\":\"ds_Transactions_by_Status\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"a2b0596cec6b9d49dd1ff9bf76b5084b\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_purchase_tx\"}],\"enableDrilldown\":true,\"followFilters\":true,\"groupBy\":[{\"groupBy\":[{\"dataSource\":\"ds_Transactions_by_Status\",\"groupByField\":\"status\",\"isChoice\":true,\"isPaBucket\":false,\"isRange\":false}],\"maxNumberOfGroups\":12,\"numberOfGroupsBasedOn\":\"NO_OF_GROUP_BASED_ON_PER_METRIC\",\"showOthers\":true}],\"headerTitle\":\"Transactions by Status\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Transactions_by_Status\",\"id\":\"m_Transactions_by_Status\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showDataLabels\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showRegister\":true,\"showRegisterValue\":true,\"sortBy\":\"value\",\"sortByOrder\":\"desc\"}",
        x: 0,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_ven_7 = Record({
    $id: Now.ID['par_w_ven_7'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_purchase_tx\",\"listTitle\":\"Recent Transactions\",\"columns\":\"transaction_id,participant,item_description,amount,status,sys_created_on,confirmed_at\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_ven_8 = Record({
    $id: Now.ID['par_w_ven_8'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_vendor_ledger\",\"listTitle\":\"My Vendor Ledger\",\"columns\":\"number,purchase_transaction,credit_amount,status,sys_created_on\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 0,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const w_ven_9 = Record({
    $id: Now.ID['par_w_ven_9'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_settlement\",\"listTitle\":\"My Event Settlements\",\"columns\":\"number,event,net_payable_amount,payout_upi_id,payout_reference,payment_screenshot,status\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const w_ven_10 = Record({
    $id: Now.ID['par_w_ven_10'],
    table: 'par_dashboard_widget',
    data: {
        canvas: '3b714256546a4291b452eb47accb6c9a',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_vendor_product\",\"listTitle\":\"My Selling Items (POS Menu)\",\"columns\":\"number,name,category,price,status,sort_order\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 0,
        y: 60,
        w: 48,
        h: 24,
    },
})

export const perm_ven_1 = Record({
    $id: Now.ID['par_perm_ven_1'],
    table: 'par_dashboard_permission',
    data: {
        dashboard: '96cf49dd5fe740f2afdac69503d05f64',
        role: 'fd005092a2ad4397945afc0fa039ae69',
        can_read: true,
        can_write: false,
        can_share: false,
    },
})

export const perm_ven_2 = Record({
    $id: Now.ID['par_perm_ven_2'],
    table: 'par_dashboard_permission',
    data: {
        dashboard: '96cf49dd5fe740f2afdac69503d05f64',
        role: 'd79e2a65d31043c0859847c2b6b91c93',
        can_read: true,
        can_write: true,
        can_share: false,
    },
})

export const w_part_1 = Record({
    $id: Now.ID['par_w_part_1'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"\",\"id\":\"ds_Available_Balance__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Available Balance (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"available_balance\",\"axisId\":\"primary\",\"dataSource\":\"ds_Available_Balance__INR_\",\"id\":\"m_Available_Balance__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 0,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_part_2 = Record({
    $id: Now.ID['par_w_part_2'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"\",\"id\":\"ds_Total_Spent__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Total Spent (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"total_spent\",\"axisId\":\"primary\",\"dataSource\":\"ds_Total_Spent__INR_\",\"id\":\"m_Total_Spent__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 12,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_part_3 = Record({
    $id: Now.ID['par_w_part_3'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"\",\"id\":\"ds_Reserved_Balance__INR_\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Reserved Balance (INR)\",\"metrics\":[{\"aggregateFunction\":\"SUM\",\"aggregateField\":\"reserved_balance\",\"axisId\":\"primary\",\"dataSource\":\"ds_Reserved_Balance__INR_\",\"id\":\"m_Reserved_Balance__INR_\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 24,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_part_4 = Record({
    $id: Now.ID['par_w_part_4'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: 'd24d53f60350de7a652caf3188a46ed2',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"trend\",\"group\",\"simple\"],\"filterQuery\":\"status=success^EQ\",\"id\":\"ds_Successful_Purchases\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"d24d53f60350de7a652caf3188a46ed2\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_purchase_tx\"}],\"enableDrilldown\":true,\"followFilters\":true,\"headerTitle\":\"Successful Purchases\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Successful_Purchases\",\"id\":\"m_Successful_Purchases\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showZero\":true}",
        x: 36,
        y: 0,
        w: 12,
        h: 12,
    },
})

export const w_part_5 = Record({
    $id: Now.ID['par_w_part_5'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: 'a2b0596cec6b9d49dd1ff9bf76b5084b',
        component_props: "{\"applyDateRange\":false,\"bareBorder\":false,\"colorConfig\":{\"type\":\"default\"},\"configVersion\":\"23.0.0-ci-SNAPSHOT\",\"dataLabelsType\":\"value\",\"dataSources\":[{\"allowRealTime\":true,\"dataCategories\":[\"group\",\"simple\",\"trend\"],\"filterQuery\":\"\",\"id\":\"ds_Wallet_Activity_by_Entry_Type\",\"isDatabaseView\":false,\"preferredVisualizations\":[\"a2b0596cec6b9d49dd1ff9bf76b5084b\"],\"sourceType\":\"table\",\"tableOrViewName\":\"x_2327324_konnect_wallet_ledger\"}],\"enableDrilldown\":true,\"followFilters\":true,\"groupBy\":[{\"groupBy\":[{\"dataSource\":\"ds_Wallet_Activity_by_Entry_Type\",\"groupByField\":\"entry_type\",\"isChoice\":true,\"isPaBucket\":false,\"isRange\":false}],\"maxNumberOfGroups\":12,\"numberOfGroupsBasedOn\":\"NO_OF_GROUP_BASED_ON_PER_METRIC\",\"showOthers\":true}],\"headerTitle\":\"Wallet Activity by Entry Type\",\"metrics\":[{\"aggregateFunction\":\"COUNT\",\"axisId\":\"primary\",\"dataSource\":\"ds_Wallet_Activity_by_Entry_Type\",\"id\":\"m_Wallet_Activity_by_Entry_Type\",\"numberFormat\":{\"customFormat\":false}}],\"showBorder\":true,\"showDataLabels\":true,\"showHeader\":true,\"showHeaderSeparator\":true,\"showRegister\":true,\"showRegisterValue\":true,\"sortBy\":\"value\",\"sortByOrder\":\"desc\"}",
        x: 0,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_part_6 = Record({
    $id: Now.ID['par_w_part_6'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_wallet\",\"listTitle\":\"My Event Wallet\",\"columns\":\"number,event,available_balance,reserved_balance,total_spent,status\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 12,
        w: 24,
        h: 24,
    },
})

export const w_part_7 = Record({
    $id: Now.ID['par_w_part_7'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_purchase_tx\",\"listTitle\":\"Recent Purchase Transactions\",\"columns\":\"transaction_id,vendor,item_description,amount,status,confirmed_at\",\"fixedQuery\":\"status!=pending\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 0,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const w_part_8 = Record({
    $id: Now.ID['par_w_part_8'],
    table: 'par_dashboard_widget',
    data: {
        canvas: 'd6fb86aeb4044875baf1a7c6a23fbba2',
        component: '2b1c080881e05dc63b917044290b233f',
        component_props: "{\"table\":\"x_2327324_konnect_digital_coupon\",\"listTitle\":\"My Digital Coupons / Receipts\",\"columns\":\"coupon_id,vendor,item_description,value,status,issued_at\",\"fixedQuery\":\"\",\"hideTitle\":false,\"hideHeader\":false,\"hideRefreshButton\":false,\"hideRowCount\":false,\"hideEmptyStateImage\":false}",
        x: 24,
        y: 36,
        w: 24,
        h: 24,
    },
})

export const perm_part_1 = Record({
    $id: Now.ID['par_perm_part_1'],
    table: 'par_dashboard_permission',
    data: {
        dashboard: '6777db202c7642078f691219d7cf7a15',
        role: 'fc4c27ceff30432496a08f49e7313bee',
        can_read: true,
        can_write: true,
        can_share: false,
    },
})

export const perm_part_2 = Record({
    $id: Now.ID['par_perm_part_2'],
    table: 'par_dashboard_permission',
    data: {
        dashboard: '6777db202c7642078f691219d7cf7a15',
        role: 'd79e2a65d31043c0859847c2b6b91c93',
        can_read: true,
        can_write: true,
        can_share: false,
    },
})

