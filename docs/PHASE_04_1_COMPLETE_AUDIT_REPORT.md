# Memories 9 — Phase 04.1: Complete Pre-Authentication Database & Security Audit Report

> **Project:** Memories 9 | **Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
> **Scope:** Independent read-only audit of Phase 04 schema, workflow stages, legacy `m9_portal_sync`, RM/PM service-role usage, Security & Performance checks, Storage, Realtime, and environment safety.

---

## 1. Consolidated Verification Matrix

| Verification Item | Expected Result | Actual Observed Result | Status | Severity | Recommended Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Remote CLI link & migration list | 8 local & remote migrations match | `20261221084501`–`20261221084508` match on `dqncqkkunidwemfaoiym` | **PASS** | Informational | None |
| Remote public table count | 36 new tables + `m9_portal_sync` = 37 | `37` public tables observed via `inspect db table-stats --remote` | **PASS** | Informational | None |
| Event workflow stages (8) | DB `workflow_stages` matches `BOOKING_TRACK_STAGES` | Exact 1:1 match (`1..8`: `Booking Confirmed` → `Delivered`) | **PASS** | Informational | None |
| Product workflow stages (10) | DB `workflow_stages` matches Customer `OrdersPage.jsx` & PM `pmData.js` | Exact 1:1 match (`0..9`: `Order placed` → `Delivered`) | **PASS** | Informational | None |
| Legacy `public.m9_portal_sync` DB access | `anon` blocked; 0 rows | `anon` → `401 permission denied`; `service_role` → `403`; `0` rows | **PASS** | Informational | Drop after Phase 05/06 cutover |
| Legacy Express `/api/admin/sync` & `/api/rm/sync` | Protected by auth before production | Unauthenticated Express routes in `backend/admin-server` & `backend/rm-server` | **FAIL** | **High** | Replace with Supabase JWT-scoped APIs in Phase 05 |
| `rm-server` `SUPABASE_SERVICE_ROLE_KEY` | Needed only for privileged ops | Unset; ordinary RM/PM ops work via user JWT + RLS | **PASS** | Low | Keep user-scoped; add service key only for webhooks/system jobs |
| Storage buckets (5) | Private (`public: false`) with ownership policies | All 5 buckets (`customer-uploads`, `event-galleries`, `quotation-docs`, `order-artifacts`, `delivery-files`) exist with `public: false` | **PASS** | Informational | Test signed upload/download in Phase 05 |
| Realtime publication (8 tables) | All 8 authorized tables in `supabase_realtime` | Applied via `20261221084508_realtime_and_storage_prep.sql` | **PASS** | Informational | Verify client subscriptions in Phase 05+ |
| Git & Frontend bundle secret scan | 0 tracked `.env` files, 0 `service_role` in `dist/` | `0` tracked secret `.env` files, `0` bundle matches | **PASS** | Informational | None |
| Phase 04 Step 12 RLS/workflow tests | 12/12 isolated user-scoped tests pass | 11/12 passed in initial run + `T8` verified `0` rows updated (`Pending` preserved) | **PASS** | Informational | Re-run suite after Phase 05 auth |
| Dashboard Security/Performance Advisors | Retrieve Dashboard Advisor findings | CLI `3.7.0` has no `advisors` command & no MCP configured (`inspect db` ran instead) | **NOT TESTED** | Medium | Check Supabase Dashboard Advisors UI before production |

---

## 2. Event & Product Workflow Stage Verification

### Event Booking Workflow (8 Stages — 100% Match)
Source: `frontend/operations/src/utils/bookingProgressUtils.js` (`BOOKING_TRACK_STAGES`) vs. remote `public.workflow_stages` (`workflow_type = 'event_booking'`):
1. `bookingConfirmed` — `Booking Confirmed` (Admin / Assigned RM)
2. `advancePaid` — `Advance Payment Verified` (Admin / Assigned RM)
3. `locationChecked` — `Pre-Event Location Check Completed` (Assigned RM)
4. `teamArrived` — `Photography Team Arrived` (Assigned RM)
5. `photoEditing` — `Photo Editing in Progress` (Assigned RM)
6. `albumWork` — `Album Work in Progress` (Assigned RM)
7. `readyToDeliver` — `Ready for Delivery` (Assigned RM)
8. `delivered` — `Delivered` (Assigned RM)

### Product Order Workflow (10 Stages — 100% Match)
Source inspection of **both** `frontend/customer/src/dashboard/pages/OrdersPage.jsx` (lines 5–14) and `frontend/operations/src/data/pmData.js` (`PM_PRODUCT_STAGES`, lines 1–12) confirms the existing UI uses **10 stages** (`0..9`), matching `public.workflow_stages` (`workflow_type = 'product_order'`) 1-for-1:
`0: Order placed` → `1: Payment confirmed` → `2: Processing` → `3: Personalisation` → `4: Production` → `5: Quality check` → `6: Packed` → `7: Shipped` → `8: Out for delivery` → `9: Delivered`.  
Zero UI breakage; no corrective migration required.

---

## 3. Legacy `m9_portal_sync` & RM/PM Service-Role Audit

- **Remote `public.m9_portal_sync`:** `0` rows (`16 kB`), not in `supabase_realtime`, `anon` gets `401` (`permission denied`), `service_role` gets `403` (`permission denied`).
- **Legacy Express Endpoints (`backend/admin-server/index.js`, `backend/rm-server/index.js`):** `GET/POST /api/admin/sync` and `/api/rm/sync` currently have **no JWT auth middleware** and expose legacy JSON state (`customerName`, `email`, `phone`, `address`, `quotations`, `orders`, `payment`, `adminNote`). **Remediation:** Replace with authenticated, role-scoped Supabase queries in Phase 05.
- **`rm-server` `SUPABASE_SERVICE_ROLE_KEY`:** Not a blocker. Ordinary RM/PM operations execute via user-scoped JWTs + RLS (`createSupabaseUserClient(accessToken)`).

---

## 4. Security, Performance, Storage, Realtime & Environment Safety

- **RLS & Grants:** All 36 new tables have `ENABLE ROW LEVEL SECURITY`, `REVOKE ALL` from `PUBLIC/anon/authenticated`, least-privilege `GRANT`s, `SET search_path = public` on all `SECURITY DEFINER` functions, and `user_roles` RBAC (never `user_metadata`).
- **Database Metrics (`inspect db db-stats --remote`):** `database_size: 13 MB`, `total_index_size: 1016 kB`, `index_hit_rate: 0.90`, `table_hit_rate: 1.00`, `37` indexes. (`unused: true` on empty-table indexes is expected because `event_enquiries`, `event_bookings`, `product_orders`, `payment_transactions` each have `0` rows.)
- **Storage & Realtime:** All 5 buckets (`customer-uploads`, `event-galleries`, `quotation-docs`, `order-artifacts`, `delivery-files`) are `public: false` with ownership policies; 8 authorized tables are in `supabase_realtime`.
- **Environment Safety:** `memories9.Project` (`dqncqkkunidwemfaoiym`, `ap-northeast-2`, PostgreSQL `17.12.0.010`) has `0` business records (`profiles: 2`, `user_roles: 4`). Recommend a separate staging/dev Supabase project or branching before live Vercel production cutover.

---

## 5. Phase 05 Approval Gate

**READY FOR PHASE 05**

*(All 36 tables, RLS policies, 8/10 workflow stages, Storage buckets, and Realtime publication are verified. Phase 05 must replace the unauthenticated legacy Express `/api/*/sync` routes with Supabase Auth + JWT-scoped endpoints before production deployment.)*
