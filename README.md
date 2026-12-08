# KonnectFest — Event Commerce & Digital Wallet Management

KonnectFest is a native ServiceNow scoped application (`x_2327324_konnect`) built with the ServiceNow Fluent SDK for college festivals, corporate events, and conferences. It replaces physical coupons, paper tokens, and fragmented vendor tally sheets with an event-scoped digital wallet, native UPI payment gateway & webhook integration, 120-second dynamic QR vendor POS checkout, strict double-entry ledger tracking, and role-isolated Next Experience Workspaces.

---

## 🎯 Key Capabilities

- **Event-Scoped Digital Wallets**: Participant wallets isolated per event with prefilled UPI funding (`upi://pay`), bulk CSV/Import Set allocation, and automated credential onboarding.
- **Native UPI Gateway & Webhook**: Self-hosted ServiceNow checkout (`/x_2327324_konnect_gateway_pay.do`) and Scripted REST APIs (`/api/x_2327324_konnect/konnectfest/gateway/*`) with UTR validation and webhook support.
- **Vendor POS & 120-Second Dynamic QR**: Vendors manage selling items and generate single-use, 120-second dynamic QR codes at `/x_2327324_konnect_vendor_pos.do`.
- **Participant Scan & Consent**: Participants scan the vendor QR, verify item and amount on their mobile device, and confirm with atomic server-side validation.
- **Reconciliation Invariant**:
  $$\text{Participant Wallet Debit} = \text{Vendor Ledger Credit} = \text{Transaction Amount} = \text{Coupon Receipt Value}$$
- **Post-Event Unused Balance Refund & Vendor Settlement**: Controlled refund requests, vendor ledger tracking, and payout settlement workflows.

---

## 🏗️ Architecture & Technical Stack

- **Target Instance**: `https://sya-nov-1768-0008.lab.service-now.com`
- **Application Scope**: `x_2327324_konnect`
- **SDK**: ServiceNow Fluent SDK v4.14.3 (`@servicenow/sdk`, `@servicenow/glide`)
- **Runtime**: Native ServiceNow Platform (Next Experience Workspaces, Script Includes, Scripted REST APIs, UI Pages, Business Rules, and Row-Level ACLs)
- **Currency**: INR (₹)
- **Timezone**: Asia/Kolkata (`IST`)

---

## 👥 Application Roles & Workspaces

1. **Organizer / Admin (`x_2327324_konnect.organizer_admin`)** — *KonnectFest Organizer Workspace*: Manages events (including event UPI ID & logo), stalls, vendors, bulk participant wallet allocation, and event closure.
2. **Financer (`x_2327324_konnect.financer`)** — *KonnectFest Financer Workspace*: Oversees event financial overview, top-up payments, refunds, and vendor settlements.
3. **Vendor (`x_2327324_konnect.vendor`)** — *KonnectFest Vendor Workspace*: Operates assigned stall, manages selling items, generates 120-second dynamic checkout QRs, and tracks stall sales.
4. **Participant (`x_2327324_konnect.participant`)** — *KonnectFest Participant Portal*: Views wallet balance, tops up via UPI gateway, confirms vendor QR purchases, and views personal ledger/coupon history.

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
npx now-sdk build

# 3. Configure instance credentials
npx now-sdk auth --add https://sya-nov-1768-0008.lab.service-now.com --type basic --alias konnectfest-lab

# 4. Deploy to target instance
npx now-sdk install --auth konnectfest-lab
```

---

## 🔒 Security & Integrity Principles

- **No Secrets in Code**: Credentials managed via encrypted ServiceNow SDK keystore.
- **Least Privilege & Workspace Isolation**: Participant and Vendor data strictly isolated via table-level and row-level ACLs (`javascript:gs.getUserID()`).
- **Idempotency**: All ledger credits and debits enforce unique idempotency keys to eliminate double-crediting or duplicate redemptions.
- **Server Authoritative**: Form inputs never directly alter balances; all financial mutations occur within server-side Script Includes with concurrency guards.
