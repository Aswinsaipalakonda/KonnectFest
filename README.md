<div align="center">

<img src="KonnectFest%20Wallet%20Network%20Logo.jpg" alt="KonnectFest Wallet Network Logo" width="180" />

# KonnectFest — Event Commerce & Digital Wallet Network

**Native ServiceNow Scoped Application (`x_2327324_konnect`) for Cashless Event Commerce**

[![ServiceNow Fluent SDK](https://img.shields.io/badge/ServiceNow%20Fluent%20SDK-4.14.3-00B388?style=for-the-badge&logo=servicenow&logoColor=white)](#%EF%B8%8F-architecture--technical-stack)
[![Scope](https://img.shields.io/badge/Scope-x__2327324__konnect-1F2937?style=for-the-badge)](#%EF%B8%8F-architecture--technical-stack)
[![Currency](https://img.shields.io/badge/Currency-INR%20(%E2%82%B9)-2563EB?style=for-the-badge)](#%EF%B8%8F-architecture--technical-stack)
[![Timezone](https://img.shields.io/badge/Timezone-Asia%2FKolkata%20(IST)-7C3AED?style=for-the-badge)](#%EF%B8%8F-architecture--technical-stack)

</div>

---

KonnectFest replaces physical coupons, paper tokens, and fragmented vendor tally sheets with an event-scoped digital wallet on ServiceNow. Built for college festivals, corporate events, and conferences, it combines native UPI payment gateway & webhook integration, 120-second dynamic QR vendor POS checkout, strict double-entry ledger tracking, and role-isolated Next Experience Workspaces.

---

## 🎯 Key Capabilities

- 💳 **Event-Scoped Digital Wallets**: Participant wallets isolated per event with prefilled UPI funding (`upi://pay`), bulk CSV / Import Set onboarding, and single-email credential provisioning (`x_2327324_konnect.wallet.activated`).
- 🏦 **Native UPI Payment Gateway & Webhook**:
  - Self-hosted ServiceNow checkout UI Page (`/x_2327324_konnect_gateway_pay.do`) with UPI branding, rounded responsive layout, and Scripted REST APIs (`/api/x_2327324_konnect/konnectfest/gateway/*`).
  - Enforces Indian PSP UPI ID format validation, 12-digit numeric UTR validation, and duplicate UTR protection against captured payments.
  - Idempotent webhook endpoint (`POST /api/x_2327324_konnect/konnectfest/gateway/webhook`) for `payment.captured` / `payment.failed` processing.
- 🧾 **Vendor POS & 120-Second Dynamic QR (`/x_2327324_konnect_vendor_pos.do`)**:
  - Vendors manage dynamic selling items (Add, Edit, Remove) and generate single-use, 120-second dynamic QR codes for cart totals.
  - Dynamically renders the active event's uploaded logo from the Organizer's Event record.
- 📱 **Participant Scan & Consent**: Participants scan the vendor QR, verify item and amount on mobile, and confirm with atomic server-side validation (`qr_token` + logged-in participant resolution).
- 📥 **Bulk Vendor & Participant Onboarding**: Supports System Import Sets / Load Data via CSV datasets (including `docs/vendors_import.csv` and `docs/sample_participants.csv`).
- 🛡️ **Strict Role & Row-Level Isolation**:
  - Enforced per-participant row filtering (`participant.sys_user=javascript:gs.getUserID()`) across Participant Portal lists (*My Event Wallet*, *My Top-Up Requests*, *Wallet Ledger History*, *My Purchase History*, *My Digital Coupons*).
  - Workspace applicability & ACLs prevent cross-role dashboard access.
- ⚖️ **Reconciliation Invariant**:
  $$\text{Participant Wallet Debit} = \text{Vendor Ledger Credit} = \text{Transaction Amount} = \text{Coupon Receipt Value}$$
- 💸 **Post-Event Refunds & Vendor Settlements**: Controlled refund requests, vendor ledger tracking (`unsettled` → `in_settlement_batch` → `settled`), and UTR-backed payout settlement workflows (`reviewed` → `approved` → `paid`).

---

## 👥 Application Roles & Workspaces

| Role | Identifier | Workspace / Portal | Key Responsibilities |
| :--- | :--- | :--- | :--- |
| 🧑‍💼 **Organizer / Admin** | `x_2327324_konnect.organizer_admin` | *KonnectFest Organizer Workspace* | Manage events (UPI ID & logo), stalls, vendors, participant wallet allocation, and event closure |
| 💰 **Financer** | `x_2327324_konnect.financer` | *KonnectFest Financer Workspace* | Verify top-up payments, review post-event refunds, and process vendor settlement payouts |
| 🏪 **Vendor** | `x_2327324_konnect.vendor` | *KonnectFest Vendor Workspace* | Operate assigned stall, manage POS catalog, generate 120s checkout QRs, and track settlements |
| 🎟️ **Participant** | `x_2327324_konnect.participant` | *KonnectFest Participant Portal* | View wallet balance, top up via UPI gateway, confirm QR purchases, and view ledger/coupons |

---

## 🏗️ Architecture & Technical Stack

- 🌐 **Target Instance**: `https://sya-nov-1768-0008.lab.service-now.com`
- 📦 **Application Scope**: `x_2327324_konnect`
- 🛠️ **SDK**: ServiceNow Fluent SDK v4.14.3 (`@servicenow/sdk`, `@servicenow/glide`)
- ⚙️ **Runtime**: Native ServiceNow Platform (Next Experience Workspaces, Script Includes, Scripted REST APIs, UI Pages, Business Rules, and Row-Level ACLs)
- 💱 **Currency & Timezone**: INR (`₹`) · `Asia/Kolkata` (`IST`)

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- ServiceNow Fluent SDK (`@servicenow/sdk` 4.14.3)
- Access to ServiceNow instance `sya-nov-1768-0008.lab.service-now.com`

### Build & Deploy Commands

```bash
# 1. Install dependencies
npm install

# 2. Build application metadata and TypeScript sources
npm run build

# 3. Configure instance credentials (first-time setup)
npx now-sdk auth --add https://sya-nov-1768-0008.lab.service-now.com --type basic --alias konnectfest-lab

# 4. Deploy to target instance
npm run deploy
```

---

## 🔒 Security & Integrity Principles

- 🔑 **No Secrets in Code**: Credentials managed via encrypted ServiceNow SDK keystore.
- 🔐 **Least Privilege & Workspace Isolation**: Participant and Vendor data strictly isolated via table-level and row-level ACLs (`javascript:gs.getUserID()`).
- 🔁 **Idempotency**: All ledger credits and debits enforce unique idempotency keys to eliminate double-crediting or duplicate redemptions.
- 🖥️ **Server Authoritative**: Form inputs never directly alter balances; all financial mutations occur within server-side Script Includes with concurrency guards.

---

## 📚 Documentation

- 🏛️ [Architecture Overview](docs/architecture.md)
- 🗂️ [Data Model](docs/data_model.md)
- 🔄 [Workflows](docs/workflows.md)
- 🛡️ [Security & ACLs](docs/security_and_acls.md)
