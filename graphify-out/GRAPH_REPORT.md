# Graph Report - KonnectFest  (2026-12-08)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1074 nodes · 1407 edges · 92 communities (70 shown, 22 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 56 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5971719d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- restEndpoints.ts
- konnectfest_dashboard_widgets.now.ts
- extract_and_apply_scripts.js
- acls.now.ts
- @servicenow/sdk
- verify_polaris_upgrade.js
- navigation.now.ts
- organizer_clean.js
- fixLogoAndAutoRefresh.js
- temp_organizer.js
- deployUpdates.js
- hybrid_modules.now.ts
- ci.yml
- ref_fs
- temp_participant.js
- test_participant.js
- deployFullFix.js
- test_finance.js
- MockGlideRecord
- check-scope-prefix.py
- buildServiceNowNativeOrganizer.js
- roles.now.ts
- buildModernSuite.js
- compilerOptions
- package.json
- participant_rules_notifications.now.ts
- buildCompleteSystem.js
- rebuildAllScriptsSafely.js
- temp_finance.js
- business_rules.now.ts
- financer_rules.now.ts
- financer_ui_actions.now.ts
- tables.now.ts
- now.config.template.json
- financer_notifications_reports.now.ts
- KonnectFestWalletService
- compilerOptions
- fixXmlAndEmbedLogo.js
- generateUiAssets.js
- financer_workspace.now.ts
- organizer_workspace.now.ts
- vendor_workspace_app.now.ts
- compilerOptions
- patchAllFetchCalls.js
- organizer_workspace_app.now.ts
- organizer_ui_actions.now.ts
- vendor_rules_notifications.now.ts
- ref_child_process
- buildSingleServer.js
- temp_reg_script.js
- test_register.js
- ref_path
- load_logo.js
- @servicenow/glide
- addCredentialsOmit.js
- applyPrecisionFixes.js
- patchRestEndpoints.js
- systemBuilderShared.js
- participant_import.now.ts
- vendor_ui_actions.now.ts
- scripts
- applyServiceNowNativeUpgrade.js
- injectLogoRoute.js
- organizer_notifications_reports.now.ts
- organizer_script_includes.now.ts
- ui_helpers.ts
- install.sh
- injectPublicScriptRoute.js
- updateRestEndpointsWithEvenTum.js
- qrService.ts
- settlementService.ts
- deployClientScriptsPart4.js
- fix_logo_url.js
- validate-script.sh
- fix_rest_root.js
- insert_route.js
- make_test_cases.js
- src/tsconfig.json
- validate-build.sh
- validate-project.sh
- check-environment.sh

## God Nodes (most connected - your core abstractions)
1. `@servicenow/sdk` - 45 edges
2. `@servicenow/glide` - 13 edges
3. `MockGlideRecord` - 12 edges
4. `roleOrganizerAdmin` - 12 edges
5. `compilerOptions` - 12 edges
6. `compilerOptions` - 10 edges
7. `KonnectFestWalletService` - 9 edges
8. `loadOverview()` - 9 edges
9. `compilerOptions` - 9 edges
10. `KonnectFestWalletService` - 8 edges

## Surprising Connections (you probably didn't know these)
- `@servicenow/glide@27.0.5` --declares--> `@servicenow/glide`  [EXTRACTED]
  package.json → package.json  _Bridges community 24 → community 53_
- `@servicenow/sdk@4.14.3` --declares--> `@servicenow/sdk`  [EXTRACTED]
  package.json → package.json  _Bridges community 24 → community 4_

## Import Cycles
- None detected.

## Communities (92 total, 22 thin omitted)

### Community 0 - "restEndpoints.ts"
Cohesion: 0.06
Nodes (51): konnectfestApi, creditWalletFromPayment(), handleGatewayCreateOrder(), handleGatewayVerifyCheckout(), handleGatewayWebhook(), sendJson(), verifyHmacSha256(), buildUpiUri() (+43 more)

### Community 1 - "konnectfest_dashboard_widgets.now.ts"
Cohesion: 0.05
Nodes (41): perm_fin_1, perm_fin_2, perm_org_1, perm_part_1, perm_part_2, perm_ven_1, perm_ven_2, w_fin_1 (+33 more)

### Community 2 - "extract_and_apply_scripts.js"
Cohesion: 0.07
Nodes (25): allScripts, fs, nextSection, p1, p4, participantScript, registerScript, restContent (+17 more)

### Community 3 - "acls.now.ts"
Cohesion: 0.06
Nodes (33): aclAuditLogCreate, aclAuditLogRead, aclDigitalCouponRead, aclEventCreate, aclEventRead, aclEventWrite, aclParticipantRead, aclParticipantWrite (+25 more)

### Community 4 - "@servicenow/sdk"
Cohesion: 0.06
Nodes (14): x_SCOPE_admin, mainMenu, myTheme, myWidget, x_SCOPE_incident, @servicenow/sdk, siFinancerAPI, Now (+6 more)

### Community 5 - "verify_polaris_upgrade.js"
Cohesion: 0.08
Nodes (24): get(), https, post(), runComprehensiveAudit(), check(), https, req(), auth (+16 more)

### Community 6 - "navigation.now.ts"
Cohesion: 0.06
Nodes (30): konnectfestMenu, modAllocationHistory, modAuditLog, modBulkWalletAllocation, modDigitalCoupons, modEventDashboardReport, modEvents, modFinanceWorkspace (+22 more)

### Community 7 - "organizer_clean.js"
Cohesion: 0.17
Nodes (26): changePartPage(), changeStallPage(), changeTxPage(), closeModal(), escapeHtml(), formatINR(), getAuthHeaders(), loadOverview() (+18 more)

### Community 8 - "fixLogoAndAutoRefresh.js"
Cohesion: 0.09
Nodes (22): bcsContent, bcsPath, clientScripts, { execSync }, fEnd, financeScript, fs, fStart (+14 more)

### Community 9 - "temp_organizer.js"
Cohesion: 0.19
Nodes (18): bulkAllocateWallets(), closeModal(), escapeHtml(), filterCategory(), filterStallsTable(), formatCategory(), formatINR(), loadOverview() (+10 more)

### Community 10 - "deployUpdates.js"
Cohesion: 0.09
Nodes (21): apiCode, apiPath, bcsContent, bcsPath, { execSync }, fEnd, financeScript, fs (+13 more)

### Community 11 - "hybrid_modules.now.ts"
Cohesion: 0.10
Nodes (19): atfSuiteKonnectFest, atfSuiteLink1, atfSuiteLink2, atfSuiteLink3, atfSuiteLink4, atfSuiteLink5, atfTest1, atfTest2 (+11 more)

### Community 12 - "ci.yml"
Cohesion: 0.11
Nodes (15): jobs, validate-skills, name, on, pull_request, push, branches, name (+7 more)

### Community 13 - "ref_fs"
Cohesion: 0.11
Nodes (10): code, fs, fs, fs, fs, fs, content, fs (+2 more)

### Community 14 - "temp_participant.js"
Cohesion: 0.24
Nodes (14): cancelPurchaseLookup(), confirmPurchasePayment(), copyText(), formatINR(), loadParticipantDash(), lookupVendorQR(), renderLedgerTable(), renderParticipantUI() (+6 more)

### Community 15 - "test_participant.js"
Cohesion: 0.24
Nodes (14): cancelPurchaseLookup(), confirmPurchasePayment(), copyText(), formatINR(), loadParticipantDash(), lookupVendorQR(), renderLedgerTable(), renderParticipantUI() (+6 more)

### Community 16 - "deployFullFix.js"
Cohesion: 0.11
Nodes (15): clientScripts, financeBody, financeScript, fs, organizerBody, organizerScript, pagesDir, participantBody (+7 more)

### Community 17 - "test_finance.js"
Cohesion: 0.26
Nodes (15): approveRefund(), approveRefundFromBtn(), formatINR(), loadFinanceQueues(), rejectPayment(), rejectPaymentFromBtn(), rejectRefund(), rejectRefundFromBtn() (+7 more)

### Community 18 - "MockGlideRecord"
Cohesion: 0.12
Nodes (3): assert, { describe, it }, MockGlideRecord

### Community 19 - "check-scope-prefix.py"
Cohesion: 0.16
Nodes (3): main(), fix_comment(), fix_style()

### Community 20 - "buildServiceNowNativeOrganizer.js"
Cohesion: 0.12
Nodes (13): clientScripts, financeBody, financeScript, fs, logoBase64, logoPath, pagesDir, participantBody (+5 more)

### Community 21 - "roles.now.ts"
Cohesion: 0.17
Nodes (12): participantDashboard, participantDashboardCanvas, participantDashboardTab, participantDashboardVisibility, uaParticipantConfirmPurchase, uaParticipantSubmitTopUp, aclParticipantWorkspaceRoute, participantListMenuConfig (+4 more)

### Community 22 - "buildModernSuite.js"
Cohesion: 0.13
Nodes (12): clientScripts, financeBody, financeScript, fs, pagesDir, participantBody, participantScript, path (+4 more)

### Community 23 - "compilerOptions"
Cohesion: 0.13
Nodes (14): compilerOptions, allowImportingTsExtensions, allowJs, declaration, module, moduleResolution, noEmit, outDir (+6 more)

### Community 24 - "package.json"
Cohesion: 0.16
Nodes (13): description, devDependencies, qrcode-generator@^2.0.4, @servicenow/glide@27.0.5, @servicenow/sdk@4.14.3, typescript@5.5.4, imports, #now:* (+5 more)

### Community 25 - "participant_rules_notifications.now.ts"
Cohesion: 0.16
Nodes (12): brParticipantIsolateCoupon, brParticipantIsolateLedger, brParticipantIsolatePay, brParticipantIsolateRefund, brParticipantIsolateReg, brParticipantIsolateSelf, brParticipantIsolateWallet, brParticipantReserveRefund (+4 more)

### Community 26 - "buildCompleteSystem.js"
Cohesion: 0.15
Nodes (12): apiCode, clientScripts, { execSync }, fs, idx, nextFunc, orgHtml, pagesDir (+4 more)

### Community 27 - "rebuildAllScriptsSafely.js"
Cohesion: 0.15
Nodes (10): clientScripts, { execSync }, fs, idx, nextFunc, path, rawJson, regHtml (+2 more)

### Community 28 - "temp_finance.js"
Cohesion: 0.38
Nodes (10): approveRefund(), formatINR(), loadFinanceQueues(), rejectPayment(), rejectRefund(), renderFinanceData(), safeFetch(), settleVendorBatch() (+2 more)

### Community 29 - "business_rules.now.ts"
Cohesion: 0.22
Nodes (11): brPaymentDuplicateUtr, brPaymentVerifiedTrigger, brPurchaseTxGuard, brVendorLedgerImmutable, brWalletBalanceGuard, brWalletLedgerImmutable, guardDuplicateUtr(), guardPurchaseTxState() (+3 more)

### Community 30 - "financer_rules.now.ts"
Cohesion: 0.19
Nodes (11): brAuditPaymentStatus, brAuditRefundStatus, brAuditSettlementStatus, brGuardParticipantEdits, brGuardPaymentAmountEdits, brGuardRegAmountEdits, brGuardWalletManualEdits, brRefundRequestGuard (+3 more)

### Community 31 - "financer_ui_actions.now.ts"
Cohesion: 0.15
Nodes (12): formPaymentFinancer, formRefundFinancer, formSettlementFinancer, uaFinancerApproveRefund, uaFinancerApproveSettlement, uaFinancerCreditWallet, uaFinancerGenerateSettlementBatch, uaFinancerPaySettlement (+4 more)

### Community 32 - "tables.now.ts"
Cohesion: 0.15
Nodes (12): x_2327324_konnect_audit_log, x_2327324_konnect_digital_coupon, x_2327324_konnect_event, x_2327324_konnect_participant, x_2327324_konnect_payment, x_2327324_konnect_purchase_tx, x_2327324_konnect_settlement, x_2327324_konnect_vendor (+4 more)

### Community 33 - "now.config.template.json"
Cohesion: 0.17
Nodes (11): _comment, _comment_dependencies, _comment_name, _comment_scope, _comment_scopeId, _comment_tsconfigPath, dependencies, name (+3 more)

### Community 34 - "financer_notifications_reports.now.ts"
Cohesion: 0.17
Nodes (11): notifPaymentRejected, notifPaymentVerified, notifRefundDecision, notifRefundSubmitted, notifSettlementPaid, repFinPaymentStatus, repFinRefunds, repFinSettlements (+3 more)

### Community 36 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, allowJs, checkJs, esModuleInterop, lib, module, noEmit, noEmitHelpers (+3 more)

### Community 37 - "fixXmlAndEmbedLogo.js"
Cohesion: 0.18
Nodes (10): { execSync }, fs, htmlFiles, idx, logoBase64, logoPath, pagesDir, path (+2 more)

### Community 38 - "generateUiAssets.js"
Cohesion: 0.20
Nodes (9): buildJellyHtml(), fs, outDir, path, qrCodeJsPath, qrCodeLibSource, fs, outDir (+1 more)

### Community 39 - "financer_workspace.now.ts"
Cohesion: 0.20
Nodes (9): financerDashboard, financerDashboardCanvas, financerDashboardTab, financerDashboardVisibility, aclFinancerWorkspaceRoute, financerListMenuConfig, financerWorkspace, financerWorkspaceApplicability (+1 more)

### Community 40 - "organizer_workspace.now.ts"
Cohesion: 0.18
Nodes (10): formEventDefault, listEventsDefault, listParticipantsDefault, listTransactionsDefault, listVendorsDefault, listWalletsDefault, repEventSummaryStatus, uaActivateEvent (+2 more)

### Community 41 - "vendor_workspace_app.now.ts"
Cohesion: 0.20
Nodes (9): roleVendor, vendorDashboard, vendorDashboardCanvas, vendorDashboardTab, vendorDashboardVisibility, aclVendorWorkspaceRoute, vendorListMenuConfig, vendorWorkspace (+1 more)

### Community 42 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, allowJs, checkJs, esModuleInterop, lib, module, noEmit, noEmitHelpers (+2 more)

### Community 43 - "patchAllFetchCalls.js"
Cohesion: 0.20
Nodes (9): code, { execSync }, fs, idx, nextFunc, path, rawJson, restPath (+1 more)

### Community 44 - "organizer_workspace_app.now.ts"
Cohesion: 0.22
Nodes (8): organizerDashboard, organizerDashboardCanvas, organizerDashboardTab, organizerDashboardVisibility, aclOrganizerWorkspaceRoute, organizerListMenuConfig, organizerWorkspace, organizerWorkspaceApplicability

### Community 45 - "organizer_ui_actions.now.ts"
Cohesion: 0.20
Nodes (9): formParticipantOrganizer, formVendorOrganizer, formVendorStallOrganizer, formWalletOrganizer, uaOrganizerApproveVendor, uaOrganizerCloseEvent, uaOrganizerImportParticipants, uaOrganizerInitWallet (+1 more)

### Community 46 - "vendor_rules_notifications.now.ts"
Cohesion: 0.22
Nodes (8): brVendorIsolateLedger, brVendorIsolateSettlement, brVendorIsolateStall, brVendorIsolateTx, notifVendorPurchaseSuccess, repVendorLedgerSummary, repVendorTxByStatus, filterVendorRecords()

### Community 47 - "ref_child_process"
Cohesion: 0.22
Nodes (6): { execSync }, fs, path, restCode, { execSync }, fs

### Community 48 - "buildSingleServer.js"
Cohesion: 0.22
Nodes (7): fs, path, ps, qs, re, ss, ws

### Community 49 - "temp_reg_script.js"
Cohesion: 0.42
Nodes (7): copyText(), formatINR(), loadPublicEvents(), safeFetch(), showBanner(), submitPublicReg(), submitPublicUtr()

### Community 50 - "test_register.js"
Cohesion: 0.42
Nodes (7): copyText(), formatINR(), loadPublicEvents(), safeFetch(), showBanner(), submitPublicReg(), submitPublicUtr()

### Community 51 - "ref_path"
Cohesion: 0.25
Nodes (5): fs, path, fs, path, writeAllHtmlContent

### Community 52 - "load_logo.js"
Cohesion: 0.29
Nodes (4): fs, fs, fs, path

### Community 53 - "@servicenow/glide"
Cohesion: 0.33
Nodes (3): @servicenow/glide, PaymentVerificationResult, WalletOperationResult

### Community 54 - "addCredentialsOmit.js"
Cohesion: 0.29
Nodes (6): code, fs, idx, nextFunc, rawJson, scripts

### Community 55 - "applyPrecisionFixes.js"
Cohesion: 0.29
Nodes (6): { execSync }, fs, idx, path, restCode, restPath

### Community 56 - "patchRestEndpoints.js"
Cohesion: 0.29
Nodes (6): cIdx, fs, idx, nextSection, orgCleanScript, s

### Community 57 - "systemBuilderShared.js"
Cohesion: 0.29
Nodes (6): createValidJellyPage(), { execSync }, fs, logoBase64, logoPath, path

### Community 58 - "participant_import.now.ts"
Cohesion: 0.29
Nodes (6): aclOrganizerParticipantImpCreate, aclOrganizerParticipantImpRead, teParticipantEmailCoalesce, teParticipantEventCoalesce, tmParticipantImport, x_2327324_konnect_participant_imp

### Community 59 - "vendor_ui_actions.now.ts"
Cohesion: 0.29
Nodes (6): formDigitalCouponVendor, formPurchaseTxVendor, formVendorLedgerVendor, uaVendorCancelTx, uaVendorGenerateQR, uaVendorRegenerateQR

### Community 60 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, deploy, test, transform, types

### Community 61 - "applyServiceNowNativeUpgrade.js"
Cohesion: 0.33
Nodes (5): clientScripts, code, { execSync }, fs, start

### Community 62 - "injectLogoRoute.js"
Cohesion: 0.33
Nodes (5): apiCode, fs, logoB64, path, restCode

### Community 63 - "organizer_notifications_reports.now.ts"
Cohesion: 0.33
Nodes (5): notifEventCompleted, notifVendorAuthorized, repOrgParticipants, repOrgVendorSales, repOrgWallets

### Community 64 - "organizer_script_includes.now.ts"
Cohesion: 0.33
Nodes (5): aclOrganizerVendorCreate, aclOrganizerVendorStallCreate, aclOrganizerVendorStallRead, aclOrganizerVendorStallWrite, siOrganizerAPI

### Community 65 - "ui_helpers.ts"
Cohesion: 0.33
Nodes (4): qrCodeJsPath, qrCodeLibSource, SHARED_CLIENT_JS, SHARED_CSS

### Community 66 - "install.sh"
Cohesion: 0.70
Nodes (4): install_from_github(), install_from_local(), main(), install.sh script

### Community 67 - "injectPublicScriptRoute.js"
Cohesion: 0.40
Nodes (4): clientScripts, fs, restApis, restEndpoints

### Community 68 - "updateRestEndpointsWithEvenTum.js"
Cohesion: 0.40
Nodes (4): clientScripts, code, fs, start

### Community 71 - "deployClientScriptsPart4.js"
Cohesion: 0.50
Nodes (3): cIdx, fs, restCode

### Community 72 - "fix_logo_url.js"
Cohesion: 0.50
Nodes (3): fs, orgHtml, regHtml

## Knowledge Gaps
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@servicenow/sdk` connect `@servicenow/sdk` to `restEndpoints.ts`, `konnectfest_dashboard_widgets.now.ts`, `acls.now.ts`, `navigation.now.ts`, `hybrid_modules.now.ts`, `roles.now.ts`, `package.json`, `participant_rules_notifications.now.ts`, `business_rules.now.ts`, `financer_rules.now.ts`, `financer_ui_actions.now.ts`, `tables.now.ts`, `financer_notifications_reports.now.ts`, `financer_workspace.now.ts`, `organizer_workspace.now.ts`, `vendor_workspace_app.now.ts`, `organizer_workspace_app.now.ts`, `organizer_ui_actions.now.ts`, `vendor_rules_notifications.now.ts`, `participant_import.now.ts`, `vendor_ui_actions.now.ts`, `organizer_notifications_reports.now.ts`, `organizer_script_includes.now.ts`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Should `restEndpoints.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._
- **Why does `@servicenow/glide` connect `@servicenow/glide` to `restEndpoints.ts`, `qrService.ts`, `settlementService.ts`, `vendor_rules_notifications.now.ts`, `package.json`, `participant_rules_notifications.now.ts`, `business_rules.now.ts`, `financer_rules.now.ts`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `konnectfest_dashboard_widgets.now.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.047619047619047616 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Should `extract_and_apply_scripts.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0659536541889483 - nodes in this community are weakly interconnected._
- **Should `acls.now.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._
---

## Latest Session Updates (2026-12-10)
- **AI Commerce Insights & Now Assist**:
  - Added `src/server/aiInsightsService.ts` (`handleAiInsights` for `organizer|financer|vendor|participant`; `handleNowAssistBrief` via `@servicenow/glide/sn_one_extend` `OneExtendUtil.execute` -> Azure OpenAI for `organizer|financer` only, with deterministic fallback).
  - Added `src/fluent/ai_insights.now.ts` (`x_2327324_konnect_ai_insights.do`) + `POST /ai/now_assist_brief` and `GET /ai/insights` in `src/fluent/rest_apis.now.ts`.
  - Added `#aiStallBanner` in `src/fluent/vendor_pos.now.ts` and Smart Spend Summary in `scripts/setup_service_portal.js` (History page only; Participant Home kept clean).
- **Event Schema & Form**:
  - Added `upi_id` (Event UPI ID) and `upi_payee_name` (UPI Payee Name) to `x_2327324_konnect_event` in `src/fluent/tables.now.ts`.
  - Removed `registration_fee` (Initial Wallet Amount) from `formEventDefault` in `src/fluent/organizer_workspace.now.ts`.
- **Workspace Role Isolation, /list Fix & Legacy Participant Workspace Retirement**:
  - Pulled `25aa6c5` (`roles.now.ts` inherits `snc_internal` and `canvas_user` on workspace roles; `organizer_workspace_app.now.ts` registers payment table).
  - Removed deprecated `sys_ux_list.roles` strings from `organizer_workspace_app.now.ts` and `vendor_workspace_app.now.ts`; verified `GlideUxListMenuLayout_Query` returns all 6 categories for `organizer.demo`.
  - Removed `roleOrganizerAdmin` from `financer_workspace.now.ts`, `vendor_workspace_app.now.ts`, and `participant_workspace_app.now.ts` so Organizer cannot open other roles' workspaces from the header Workspaces menu.
  - Deactivated legacy `konnectfest-participant` workspace (`active: false`) in `participant_workspace_app.now.ts` (Participants use `/konnectfest` Service Portal).
  - Added direct `/konnectfest` fallback link below the login button in `src/fluent/hybrid_modules.now.ts`.
  - Locked `par_dashboard_permission/8638664aa95f43c6bb6e4ccd45c778ac` (`can_write: false`) to hide the **Edit** button on `KonnectFest - Organizer Overview`.
