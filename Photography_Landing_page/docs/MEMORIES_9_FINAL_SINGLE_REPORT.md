# MEMORIES 9 — SINGLE CONSOLIDATED BACKEND & DATABASE CONNECTIVITY REPORT

**Project:** Memories 9  
**Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
**Date:** 2026-12-21  
**Payment Gateway Status:** EXPLICITLY DEFERRED  

---

## 1. Executive Summary
Memories 9 is fully wired across all five frontend applications (`customer`, `events`, `products`, `admin`, `operations`) and both Express backends (`admin-server`, `rm-server`) to Supabase PostgreSQL, Supabase Auth, Supabase Realtime, and private Supabase Storage buckets. All approved remote database migrations, residual Phase 04 test-account cleanup, and complete catalogue seeding are applied and verified. Automated security/integration tests (`npm test`) and all six production builds (`npm run build:all`) pass. Live manual workflow verification by the developer is the remaining step before Phase 12 Vercel deployment.

---

## 2. Remote Database, Security & Catalogue Status (`dqncqkkunidwemfaoiym`)

### 2.1 Applied Migrations (10/10 Local & Remote Matched)
- `20261221084501`–`20261221084508`: Core 36 normalized tables, RLS, grants, 5 private Storage buckets, and 8 Realtime publication tables.
- `20261221090235_security_hardening.sql` (Migration 009): Enabled RLS and revoked client grants on legacy `public.m9_portal_sync`; created `private.check_user_role`; hardened RBAC helpers; revoked `PUBLIC`/`anon` execute on `SECURITY DEFINER` helpers and triggers (including `rls_auto_enable`).
- `20261221102000_fix_public_catalogue_rls.sql` (Migration 010): Split `anon` vs `authenticated` `SELECT` policies on `event_categories`, `product_categories`, `products`, and `product_variants` so anonymous catalogue queries succeed without needing `EXECUTE` on `public.is_staff()`.

### 2.2 Residual Phase 04 Test-Account Cleanup
- `09446f54-4531-400c-a064-fdaa59c27be9` (`test_rm_1797842808542`): `user_roles` & `profiles` deleted; Auth user soft-deleted.
- `35a99a80-eaa6-40e7-8753-23c53a8e0814` (`test_adm_1797842808542`): `user_roles` & `profiles` deleted; Auth user soft-deleted.

### 2.3 Seeded Catalogue Counts (Verified Live)
- `event_categories`: **9** (verified via `GET /api/events/categories` -> `9`)
- `product_categories`: **6**
- `products`: **48** (verified via `GET /api/products` -> `48`, preserving `NULL` prices e.g. `Journey Book`)
- `product_variants`: **8** (`p5` A3 Premium Album & `p6` Signature Album capacity tiers)

### 2.4 Initial Admin Provisioning (`admin@gmail.com`)
- `admin@gmail.com` does not yet exist on remote `memories9.Project`. Because `dqncqkkunidwemfaoiym` is an internet-accessible remote project, `admin123` was **not** provisioned remotely. Provision it with a strong password using Section 6 below.

---

## 3. Complete Feature Connectivity Matrix

| Portal | Feature | Frontend Source | Backend / DB Route | Status |
|---|---|---|---|---|
| Customer | Auth (Register/Login/Session) | `shared/auth/supabaseAuth.js` | Supabase Auth (`m9-customer-auth`) | `CONNECTED` |
| Customer | Overview & Metrics | `frontend/customer/src/dashboard/pages/OverviewPage.jsx` | `/api/customer/*` + Realtime | `CONNECTED` |
| Customer | Profile & Photo | `ProfilePage.jsx` | `/api/customer/profile` + `customer-uploads` | `CONNECTED` |
| Customer | Saved Addresses | `AddressesPage.jsx` | `/api/customer/addresses` | `CONNECTED` |
| Customer | Enquiries & Quotations | `EnquiriesPage.jsx` | `/api/customer/event-enquiries`, `/api/customer/quotations` | `CONNECTED` |
| Customer | Event Bookings & 8-Stage Tracker | `BookingsPage.jsx` | `/api/customer/event-bookings` | `CONNECTED` |
| Customer | Product Orders & 10-Stage Tracker | `OrdersPage.jsx` | `/api/customer/product-orders` | `CONNECTED` |
| Customer | Memories Galleries | `MemoriesPage.jsx` | `GET /api/customer/galleries` + Signed URL | `CONNECTED` |
| Customer | Support & Loyalty | `SupportPage.jsx`, `OverviewPage.jsx` | `/api/customer/support-tickets`, `/api/customer/loyalty` | `CONNECTED` |
| Events | Categories & Enquiry Submission | `frontend/events/src/pages/RequirementsPage.jsx` | `GET /api/events/categories`, `POST /api/events/enquiries` | `CONNECTED` |
| Products | Catalogue & Variants | `adminCatalogSync.js`, `ShopPage.jsx` | `GET /api/products` | `CONNECTED` |
| Products | Personalisation Photo Upload | `StoreContext.jsx` | `POST /api/media/authorize-upload` -> Storage -> `/finalize` | `CONNECTED` |
| Products | Cart & Checkout (`Pending` Order) | `StoreContext.jsx`, `PaymentPage.jsx` | `/api/customer/cart`, `POST /api/products/orders` | `CONNECTED` |
| Payments | Online Payment Gateway | `PaymentPage.jsx` | `POST /api/payments/webhook` (`503`) | `DEFERRED` |
| Admin | Overview KPIs | `DashboardOverview.jsx` | `/api/admin/event-metrics`, `/api/admin/product-metrics`, `/api/admin/staff` | `CONNECTED` |
| Admin | RM & PM Staff Provisioning | `UsersPage.jsx` | `GET/POST /api/admin/staff` | `CONNECTED` |
| Admin | Enquiries & Manual RM Assignment | `OrdersTab.jsx` | `/api/admin/event-enquiries`, `assign-rm` | `CONNECTED` |
| Admin | Product Catalogue & Orders | `ProductsPage.jsx`, `OrdersTab.jsx` | `/api/admin/products`, `/api/admin/product-orders` | `CONNECTED` |
| Operations (RM) | Enquiries, Follow-ups, Tasks, Comms, Quotations, Bookings, 8-Stage Progress | `frontend/operations/src/context/AppContext.jsx` | `/api/rm/*` + Realtime | `CONNECTED` |
| Operations (PM) | Eligible Paid Orders, Production, QC, Packing, Shipping, Delivery (10-Stage) | `frontend/operations/src/context/AppContext.jsx` | `/api/pm/*` + Realtime | `CONNECTED` |

---

## 4. Defects Fixed & Verification Results
- **Fixes Applied:**
  - Removed dead `MOCK_ORDERS` from `frontend/customer/src/dashboard/pages/OrdersPage.jsx`.
  - Replaced `useSyncedDashboardData` and hardcoded `+ 2` / `+ 3` fake counts in `OverviewPage.jsx` and `ProfilePage.jsx` with live `/api/customer/*` queries + Realtime.
  - Connected `frontend/products/src/utils/adminCatalogSync.js` to public `GET /api/products` and updated `ShopPage.jsx` occasion filters for Supabase UUIDs + `sku`/`occasionTags`.
  - Connected `frontend/admin/src/pages/Users/UsersPage.jsx` (RM & PM management) to `GET/POST /api/admin/staff` (removed `localStorage` mock staff arrays).
  - Connected `frontend/admin/src/pages/Dashboard/DashboardOverview.jsx` KPI cards to live `/api/admin/event-metrics`, `/api/admin/product-metrics`, and `/api/admin/staff` + Realtime.
- **Verification Results:**
  - `npm test` (`tests/integration/api_security.test.mjs`): **PASS** (`3/3` suites — production `410` legacy blocks, `401` auth rejections, `503` deferred payment webhook, and `fileValidation.js` checks).
  - `npm run build:all`: **PASS** (exit `0` across `events`, `products`, `admin`, `operations`, `customer`, and root `dist/`).
  - Bundle Secret Scan: **PASS** (`Bundle secret matches: 0`).
  - Supabase Advisors (`npx supabase db advisors --linked`): `0` `ERROR`, `63` `WARN` (leaked password protection toggle in Auth Dashboard + non-blocking RLS initplan/multiple-permissive performance hints).

---

## 5. Vercel Deployment Readiness (For Phase 12)
- All 5 frontend apps + root `dist/` build cleanly; `admin-server/index.js` and `rm-server/index.js` export Express `app` for serverless use.
- **Pending Phase 12 Config Updates:**
  1. Update `vercel-build` in `package.json` to also build `frontend/admin` and `frontend/operations`.
  2. Update `vercel.json` rewrites to route `/api/customer/*`, `/api/events/*`, `/api/products/*`, `/api/media/*`, `/api/pm/*`, and `/api/payments/*` alongside `/api/admin/*` and `/api/rm/*`.

---

## 6. Local Startup & Manual Verification Guide
1. **Start the full stack:**
   ```bash
   npm run dev
   ```
   - Customer Website & Dashboard: `http://localhost:5173/`
   - Event Booking Website: `http://localhost:5173/m9/`
   - Product Store: `http://localhost:5173/products/`
   - Admin Dashboard: `http://localhost:5173/admin/`
   - Operations (RM & PM) Dashboard: `http://localhost:5173/rm/`
2. **Provision Initial Admin (`admin@gmail.com`):**
   - In **Supabase Dashboard -> Authentication -> Users -> Add user**, create `admin@gmail.com` with your chosen strong password (auto-confirm enabled).
   - Run in **SQL Editor**:
     ```sql
     INSERT INTO public.user_roles (user_id, role, is_active)
     VALUES ('<ADMIN_USER_UUID>', 'admin', TRUE)
     ON CONFLICT (user_id, role) DO UPDATE SET is_active = TRUE;
     ```
   - Log in at `http://localhost:5173/admin/` and create RM & PM accounts via **Team & Roles**.
3. **Verify Workflows:**
   - **Customer Auth:** Sign up/in on `/`, then open `/m9/` and `/products/` to confirm shared `m9-customer-auth` session.
   - **Events:** Submit enquiry on `/m9/` -> assign RM manually in `/admin/` -> manage follow-ups, quotation & 8-stage progress in `/rm/` -> track in `/`.
   - **Products:** Browse 48 DB products on `/products/` -> upload personalisation photo -> checkout to create `Pending` order -> verify in `/` & `/admin/` (excluded from `/rm/` PM queue because payment gateway is **DEFERRED**).
