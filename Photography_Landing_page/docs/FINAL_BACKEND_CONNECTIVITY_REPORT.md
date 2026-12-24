# MEMORIES 9 — FINAL BACKEND CONNECTIVITY REPORT

**Project:** Memories 9 (`memories9.Project`, ref `dqncqkkunidwemfaoiym`)  
**Date:** 2026-12-21  
**Payment Gateway Status:** EXPLICITLY DEFERRED  

---

## 1. Remote Database & Migration Status
- **Applied Migrations (10/10 local & remote matched):**
  - `20261221084501` through `20261221084508` (core schema, RLS, Realtime, Storage)
  - `20261221090235_security_hardening.sql` (Migration 009: `m9_portal_sync` RLS, `private.check_user_role`, revoked `anon`/`PUBLIC` execute on `SECURITY DEFINER` helpers & triggers)
  - `20261221102000_fix_public_catalogue_rls.sql` (Migration 010: split `anon` vs `authenticated` public catalogue `SELECT` policies so `anon` never evaluates `public.is_staff()` while keeping `is_staff()` revoked from `anon`)
- **Residual Phase 04 Test Accounts:**
  - `09446f54-4531-400c-a064-fdaa59c27be9` (`test_rm_1797842808542`) — `user_roles` & `profiles` deleted; Auth user soft-deleted.
  - `35a99a80-eaa6-40e7-8753-23c53a8e0814` (`test_adm_1797842808542`) — `user_roles` & `profiles` deleted; Auth user soft-deleted.

## 2. Catalogue Record Counts (Verified Live via Supabase & Public APIs)
- `event_categories`: **9** (verified via `GET /api/events/categories` -> 9 categories)
- `product_categories`: **6**
- `products`: **48** (verified via `GET /api/products` -> 48 products; `NULL` prices preserved e.g. `Journey Book`)
- `product_variants`: **8** (`p5` A3 Premium Album & `p6` Signature Album capacity tiers)

## 3. Initial Admin Provisioning Status
- `admin@gmail.com` does **not** yet exist on the remote `memories9.Project` (`adminExists: false`).
- Per your security requirement ("use `admin123` only in an isolated local development environment; for the internet-accessible remote project, request a strong password through secure developer input"), no weak password was provisioned on the remote project. See [MANUAL_WORKFLOW_GUIDE.md](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/docs/MANUAL_WORKFLOW_GUIDE.md) for the one-step provisioning command or Supabase Dashboard steps with your chosen strong password.

## 4. Pipeline & Portal Connectivity Summary
- **Customer Auth & Shared Session:** Supabase Auth (`m9-customer-auth` across `/`, `/m9/`, `/products/`; isolated `m9-admin-auth` for `/admin/` and `m9-operations-auth` for `/rm/`).
- **Event Pipeline:** `RequirementsPage.jsx` -> `POST /api/events/enquiries` -> Admin `OrdersTab.jsx` -> manual RM assignment (`POST /api/admin/event-enquiries/:id/assign-rm`) -> RM `AppContext.jsx` (`/api/rm/*` follow-ups, tasks, communications, quotations, manual booking confirmation, 8-stage progress) -> Customer `EnquiriesPage.jsx` / `BookingsPage.jsx`.
- **Product Pipeline:** `adminCatalogSync.js` (`GET /api/products`) -> `ShopPage.jsx` (updated to support Supabase UUIDs + `sku`/`occasionTags`) -> `StoreContext.jsx` (Storage upload via `uploadPrivateMedia`) -> `PaymentPage.jsx` (`POST /api/products/orders` creating `Pending` orders; payment gateway **DEFERRED**; `POST /api/payments/webhook` returns `503`) -> PM `AppContext.jsx` (`/api/pm/orders` strictly filtered to `payment_status = 'Paid'`, 10-stage fulfilment).
- **Fixes Applied in This Pass:**
  - Removed dead `MOCK_ORDERS` from `frontend/customer/src/dashboard/pages/OrdersPage.jsx`.
  - Replaced `useSyncedDashboardData` + hardcoded `+ 2`/`+ 3` fake counts in `OverviewPage.jsx` and `ProfilePage.jsx` with live `/api/customer/*` queries + Realtime.
  - Connected `frontend/products/src/utils/adminCatalogSync.js` from legacy `/api/admin/sync` to public `GET /api/products` and updated `ShopPage.jsx` occasion filtering for UUIDs.
  - Connected `frontend/admin/src/pages/Users/UsersPage.jsx` (RM & PM management) to `GET/POST /api/admin/staff` (removed `localStorage` mock `RELATIONSHIP_MANAGERS`/`PRODUCT_MANAGERS` arrays).
  - Connected `frontend/admin/src/pages/Dashboard/DashboardOverview.jsx` KPI cards to live `/api/admin/event-metrics`, `/api/admin/product-metrics`, and `/api/admin/staff` + Realtime.

## 5. Build, Test & Local Startup
- `npm test`: **PASS** (`3/3` suites in `tests/integration/api_security.test.mjs`).
- `npm run build:all`: **PASS** (exit `0` for `events`, `products`, `admin`, `operations`, `customer`, and root `dist/`).
- **Local Startup Command:** `npm run dev` (runs `admin-server` on `:4101`, `rm-server` on `:4102`, and Vite on `:5173`).
  - Customer Website: `http://localhost:5173/`
  - Event Booking: `http://localhost:5173/m9/`
  - Product Store: `http://localhost:5173/products/`
  - Admin Dashboard: `http://localhost:5173/admin/`
  - Operations (RM & PM) Dashboard: `http://localhost:5173/rm/`

## 6. Remaining Blockers / Manual Verification
1. Provision initial Admin (`admin@gmail.com`) with a strong password on remote `memories9.Project`.
2. Manual end-to-end verification by the developer using the local URLs above.
3. Payment gateway integration remains **DEFERRED**.
