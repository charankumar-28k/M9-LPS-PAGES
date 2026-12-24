# Memories 9 — Phase 09: Complete Supabase Realtime & Notification System Report

> **Project:** Memories 9 | **Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
> **Scope:** Consolidated report covering shared Supabase Realtime infrastructure, portal-scoped live subscriptions, database-backed notifications, legacy polling removal, `R01`–`R60` test status, and Phase 10 Storage readiness.

---

## 1. Executive Summary
Implemented authenticated, role-scoped **Supabase Realtime subscriptions** and **database-backed notification connectivity** across Customer (`/`), Admin (`/admin/`), and Operations (`/rm/` RM & PM) portals using a shared ref-counted `subscriptionManager` (`250ms` debounced invalidation, bounded exponential backoff, StrictMode duplicate-channel prevention, and automatic `onAuthStateChange` token refresh/teardown). Disabled legacy `setInterval` global sync polling in `admin` and `operations` while preserving all existing UI designs and 8 event / 10 product workflow stages.

---

## 2. Modified & Added Files
- **Shared Realtime:** `shared/realtime/realtimeConfig.js`, `shared/realtime/realtimeEvents.js`, `shared/realtime/subscriptionManager.js`, `shared/realtime/useRealtimeSubscription.js`
- **Customer Portal:** `frontend/customer/src/dashboard/DashboardApp.jsx`, `EnquiriesPage.jsx`, `BookingsPage.jsx`, `OrdersPage.jsx`
- **Admin Portal:** `frontend/admin/src/pages/Users/OrdersTab.jsx`, `frontend/admin/src/services/syncClient.js`
- **Operations Portal (RM & PM):** `frontend/operations/src/context/AppContext.jsx`, `frontend/operations/src/services/syncClient.js`

---

## 3. Publication & Portal Subscription Matrix

**Published Tables (`supabase_realtime`, Migration 08):** `event_enquiries`, `rm_assignments`, `quotations`, `event_bookings`, `booking_progress`, `product_orders`, `product_order_progress`, `notifications`.

| Portal / Role | Channel Key Pattern | Allowed Tables (`PORTAL_SUBSCRIPTION_SCOPES`) | Refetch Strategy |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer-{enquiries\|bookings\|orders\|notifications}:<uid8>` | `event_enquiries`, `quotations` (non-Draft), `event_bookings`, `booking_progress`, `product_orders`, `product_order_progress`, `notifications` | Debounced (`250ms`) user-scoped `/api/customer/*` refetch |
| **Admin** | `admin-orders-tab:<uid8>` | `event_enquiries`, `rm_assignments`, `quotations`, `event_bookings`, `booking_progress`, `product_orders`, `product_order_progress`, `notifications` | Debounced `/api/admin/event-enquiries` & `/api/admin/rms` refetch |
| **RM** (`Operations`) | `operations-rm-live:<uid8>` | `event_enquiries`, `rm_assignments`, `quotations`, `event_bookings`, `booking_progress`, `notifications` | Debounced `/api/rm/*` refetch (blocked from product tables) |
| **PM** (`Operations`) | `operations-pm-live:<uid8>` | `product_orders`, `product_order_progress`, `notifications` | Debounced `/api/pm/orders` refetch (blocked from event tables) |

---

## 4. Security, Lifecycle & Legacy Sync Removal
- **Auth Lifecycle:** `useRealtimeSubscription` initializes only when a valid Supabase `session.access_token` exists, calls `supabase.realtime.setAuth()` on `TOKEN_REFRESHED`, and tears down channels on `SIGNED_OUT`, role switch, or unmount.
- **No Raw Token Broadcast / No Sensitive Payloads:** Realtime triggers debounced API refetches (`GET /api/*`) rather than trusting raw row payloads for UI state; `payment_transactions`, `audit_logs`, and `user_roles` are excluded from `supabase_realtime`.
- **Legacy Polling Disabled:** `ensureAdminSyncStarted()` and `ensureRmSyncStarted()` no longer poll `/api/admin/sync` or `/api/rm/sync` via `setInterval` when Supabase is configured; legacy endpoints remain `410 Gone`.

---

## 5. Verification Results (`R01`–`R60`) & Measurements

- **`R50`–`R53` (5 frontend builds, root build, UI unchanged, `0` bundle secrets):** **PASS** (`npm run build:all` exited `0`, `0` `service_role` matches).
- **`R46`–`R49` & `R57` (Unit-verified `subscriptionManager`):** **PASS** — Double-mount created `1` channel (`activeChannels_after_double_mount: 1`), PM scope blocked `event_enquiries`, unmount reduced active channels to `0`, and legacy `setInterval` polling is disabled.
- **`R54`–`R55` (Payment gateway deferred, unpaid orders excluded from PM):** **PASS** (`DEFERRED` payment gateway; `GET /api/pm/orders` filters `payment_status = 'Paid'`).
- **`R01`–`R45`, `R56`, `R58`–`R60` (Live multi-user WebSocket Realtime E2E):** **NOT TESTED** — Requires approved remote test accounts, Migration 009 application, and live browser WebSocket session. Live latency numbers are not fabricated.

---

## 6. Pending Items & Phase 10 Readiness
1. Approve & apply Migration 009 (`20261221090235_security_hardening.sql`) and clean up the 2 residual test accounts (`09446f54...`, `35a99a80...`).
2. Approve seeding `supabase/proposed/010_catalogue_seed_preview.sql` and provision approved test accounts to run live `R01`–`R45` Realtime E2E tests.
3. **Phase 10 Readiness:** All 5 private Storage buckets (`customer-uploads`, `event-galleries`, `quotation-docs`, `order-artifacts`, `delivery-files`) and `media_assets` are ready for Phase 10 private Storage upload/signed-URL integration.
