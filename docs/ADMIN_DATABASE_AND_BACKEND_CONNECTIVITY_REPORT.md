# MEMORIES 9 — ADMIN DATABASE & BACKEND CONNECTIVITY REPORT

**Project:** Memories 9  
**Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
**Date:** 2026-12-22  

---

## 1. Remote Database Table Inventory (37 Public Tables: 36 Normalized + 1 Secured Legacy)

| Domain | Tables | Status |
|---|---|---|
| Identity & Roles | `profiles`, `user_roles`, `customer_addresses` | **Existing & Connected** |
| Event Management | `event_categories`, `event_enquiries`, `event_venues`, `rm_assignments`, `rm_followups`, `rm_tasks`, `rm_communications`, `quotations`, `quotation_items`, `event_bookings`, `booking_progress` | **Existing & Connected** |
| Product Management | `product_categories`, `products`, `product_variants`, `carts`, `cart_items`, `product_orders`, `product_order_items`, `pm_assignments`, `product_order_progress` | **Existing & Connected** |
| Payments & Fulfilment | `payment_transactions`, `payment_webhook_events`, `production_jobs`, `quality_checks`, `deliveries` | **Existing** (Payment gateway **DEFERRED**; PM fulfilment gated on `payment_status = 'Paid'`) |
| Shared Operations | `media_assets`, `galleries`, `notifications`, `workflow_stages`, `status_history`, `audit_logs`, `support_tickets`, `loyalty_ledger` | **Existing & Connected** |
| Legacy | `m9_portal_sync` | **Secured** (RLS enabled, all `PUBLIC`/`anon`/`authenticated` grants revoked by Migration 009) |
| Proposed New Table | `system_settings` (`supabase/proposed/011_system_settings.sql`) | **MISSING (Proposed — Awaiting Developer Approval)** |

---

## 2. Admin Page-to-Database Mapping

| # | Admin Section | Frontend File | Backend Endpoint(s) | Database Table(s) | Status |
|---|---|---|---|---|---|
| 1 | Dashboard | `DashboardOverview.jsx` | `/api/admin/event-metrics`, `/api/admin/product-metrics`, `/api/admin/staff` | `event_enquiries`, `event_bookings`, `product_orders`, `user_roles` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 2 | Orders | `OrdersPage.jsx`, `OrdersTab.jsx` | `GET /api/admin/event-enquiries`, `GET /api/admin/product-orders`, `POST /api/admin/event-enquiries/:id/assign-rm` | `event_enquiries`, `product_orders`, `rm_assignments` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 3 | Team & Roles | `UsersPage.jsx` | `GET/POST /api/admin/staff`, `PATCH /api/admin/staff/:userId/roles` | `auth.users`, `profiles`, `user_roles`, `audit_logs` | **VERIFIED WORKING** (RM creation & DB persistence observed) |
| 4 | Assigned RM Task | `RmDashboardPage.jsx` | `GET /api/admin/rm-assignments`, `GET /api/admin/rm-tasks`, `GET /api/admin/rms` | `rm_assignments`, `rm_tasks`, `event_enquiries`, `profiles` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 5 | Bookings Management | `BookingsPage.jsx` | `GET /api/admin/event-bookings`, `GET /api/admin/rms` | `event_bookings`, `booking_progress`, `profiles` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 6 | Add Services & Product | `ProductsPage.jsx` | `GET/POST/PATCH /api/admin/products`, `GET /api/events/categories` | `products`, `product_categories`, `event_categories` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 7 | Payments & Transactions | `PaymentsPage.jsx` | `GET /api/admin/product-orders`, `GET /api/admin/event-bookings` | `product_orders`, `event_bookings` (`payment_transactions` **DEFERRED**) | **DEFERRED (Gateway) / IMPLEMENTED (Monitoring)** |
| 8 | Analytics & Reports | `AnalyticsPage.jsx` | `GET /api/admin/analytics` | `event_enquiries`, `event_bookings`, `product_orders`, `rm_tasks` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 9 | Support & Complaints | `SupportPage.jsx` | `GET/PATCH /api/admin/support-tickets` | `support_tickets`, `profiles` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 10 | Notifications | `NotificationsPage.jsx` | `GET /api/admin/notifications`, `PATCH /api/admin/notifications/:id/read` | `notifications` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 11 | Activity Logs | `ActivityLogsPage.jsx` | `GET /api/admin/activity-logs` | `audit_logs`, `profiles` | **IMPLEMENTED — MANUAL VERIFICATION PENDING** |
| 12 | System Settings | `SettingsPage.jsx` | `GET/PATCH /api/admin/settings` | `profiles` (live), `system_settings` (**Proposed Migration 011**) | **IMPLEMENTED (Profiles) / BLOCKED ON APPROVAL (`system_settings`)** |
| 13 | Admin Auth & Profile | `AuthContext.jsx`, `LoginPage.jsx` | Supabase Auth (`m9-admin-auth`), `/api/admin/auth/me` | `auth.users`, `profiles`, `user_roles` | **VERIFIED WORKING** |

---

## 3. Applied Migration History & Verification Results
- **Remote Migrations:** 10/10 applied (`20261221084501` through `20261221102000`).
- **Pending Proposed Migration:** [supabase/proposed/011_system_settings.sql](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/supabase/proposed/011_system_settings.sql) — creates `public.system_settings` with Admin-only RLS; awaiting explicit developer approval before remote push.
- **`npm test`:** **PASS** (`3/3` suites in `tests/integration/api_security.test.mjs`).
- **`npm run build:all`:** **PASS** (exit `0` across all 5 frontends + root `dist/`).

## 4. Remaining Genuine Blockers
1. Explicit developer approval to apply `supabase/proposed/011_system_settings.sql` remotely for persistent platform-wide settings toggles.
2. Payment gateway integration remains **DEFERRED**.
3. Full manual verification by the developer using `npm run dev`.
