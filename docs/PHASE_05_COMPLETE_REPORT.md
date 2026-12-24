# Memories 9 — Phase 05: Complete Authentication, RBAC & Security Report

> **Project:** Memories 9 | **Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
> **Scope:** Consolidated report covering Supabase Auth integration across all 5 frontends & both backends, RBAC, Migration 009 preparation, residual test accounts, legacy API cutover, and `T01`–`T38` verification.

---

## 1. Executive Summary
Replaced all simulated `setTimeout` logins, hardcoded passwords (`admin123`, `DEMO_USERS`), and `localStorage`-only auth flags with **real Supabase Authentication (`auth.users`)** and **authoritative database RBAC (`public.user_roles`)** across Customer (`/`), Events (`/m9/`), Products (`/products/`), Admin (`/admin/`), Operations (`/rm/`), and both Express backends (`admin-server`, `rm-server`). All existing UI layouts, CSS, animations, and 8 event / 10 product workflow stages remain unchanged.

---

## 2. Modified & Added Files
- **Shared:** `shared/auth/supabaseAuth.js`, `shared/auth/apiClient.js`
- **Backend:** `backend/shared/authMiddleware.js`, `backend/shared/supabase.js`, `backend/admin-server/index.js`, `backend/rm-server/index.js`
- **Frontend Customer:** `frontend/customer/src/App.jsx`, `LoginPage.jsx`, `SignupPage.jsx`, `ForgotPasswordPage.jsx`, `OtpVerificationPage.jsx`, `CreateNewPasswordPage.jsx`
- **Frontend Events & Products:** `frontend/events/src/utils/dashboardUrl.js`, `frontend/products/src/utils/dashboardUrl.js`
- **Frontend Admin & Operations:** `frontend/admin/src/context/AuthContext.jsx`, `Login/LoginPage.jsx`, `syncClient.js`; `frontend/operations/src/context/AuthContext.jsx`, `components/auth/Login.jsx`, `syncClient.js`
- **Migration 009 (Pending Approval):** `supabase/migrations/20261221090235_security_hardening.sql`

---

## 3. Authentication Architecture & Role Matrix

| App(s) | Storage Key | Auth Flow & Enforcement |
| :--- | :--- | :--- |
| Customer (`/`), Events (`/m9/`), Products (`/products/`) | `m9-customer-auth` | Same-origin shared Supabase session (`signUp`, `signInWithPassword`, `resetPasswordForEmail`, `verifyOtp`, `updateUser`, `onAuthStateChange`). DB trigger `handle_new_auth_user()` assigns `'customer'` only. |
| Admin (`/admin/`) | `m9-admin-auth` | `signInWithPassword` + `user_roles` check requiring `'admin'` and `availability_status !== 'Inactive'`. No public signup. |
| Operations (`/rm/`) | `m9-operations-auth` | `signInWithPassword` + `user_roles` check requiring `'pm'` (PM portal) or `'rm'`/`'admin'` (RM portal). `switchRole()` restricted to verified roles. |

| Capability | `customer` | `rm` | `pm` | `admin` |
| :--- | :---: | :---: | :---: | :---: |
| Public catalogue | Read | Read | Read | Full |
| Own profile & addresses | Read/Write | Own | Own | Full |
| Event enquiries & 8-stage booking progress | Insert/Read own | Assigned only | — | Full |
| Manual `rm_assignments` & staff provisioning | — | Read own | — | Full |
| Product orders & 10-stage PM progress | Insert Pending / Read own | — | Read/Update fulfilment | Full |

---

## 4. Staff Provisioning & Initial Admin Setup
- **Backend Endpoints (`backend/admin-server/index.js`):** `GET /api/admin/staff`, `POST /api/admin/staff`, and `PATCH /api/admin/staff/:userId/roles` protected by `requireAuth` + `requireRole('admin')`, logging `STAFF_PROVISIONED` / `STAFF_ROLE_UPDATED` / `STAFF_DISABLED` to `audit_logs` and revoking sessions via `auth.admin.signOut()`.
- **Bootstrap:** Create initial Admin in Supabase Auth, insert `'admin'` into `public.user_roles`, then provision RM/PM accounts via `/api/admin/staff`.

---

## 5. Security Migration 009, Residual Accounts & Legacy API Cutover
- **Migration 009 (`20261221090235_security_hardening.sql`):** Dry-run (`npx supabase db push --dry-run --remote`) **PASS**. Enables RLS on `public.m9_portal_sync`, moves role check to `private.check_user_role()`, revokes `PUBLIC`/`anon` execute on RBAC & trigger functions, and blocks UUID enumeration in `has_role()`. **Awaiting approval to apply.**
- **Residual Test Accounts (Untouched, Pending Approval):**
  - `09446f54-4531-400c-a064-fdaa59c27be9` (`test_rm_1797842808542@example.com`, roles: `customer`, `rm`, 0 FK rows)
  - `35a99a80-eaa6-40e7-8753-23c53a8e0814` (`test_adm_1797842808542@example.com`, roles: `customer`, `admin`, 0 FK rows)
- **Legacy API Cutover:** `/api/admin/sync`, `/api/rm/sync`, `/api/admin/internal/sync`, `/api/rm/internal/sync`, and `POST /api/admin/bookings` return **410 Gone** when connected to remote Supabase or in production.

---

## 6. Verification Results (`T01`–`T38`, Builds & Advisors)

- **`npm run build:all`:** **PASS** (`events` `1.34s`, `products` `1.46s`, `admin` `7.39s`, `operations` `6.76s`, `customer` `2.06s`, root `2.34s`).
- **Bundle Secret Scan:** **PASS** (`0` matches for `service_role` or `SUPABASE_SERVICE_ROLE_KEY`).
- **Backend Guard Tests:** **PASS** (`401` on missing/invalid JWT for `/api/admin/staff` and `/api/rm/ops/check`; `403` on unauthorized roles; `410` on legacy sync/bookings).
- **Database Security Tests (`T25`–`T29`, `T32`, `T38`):** **PASS** (verified in Phase 04; re-verify after Migration 009).
- **Live E2E Auth Flows (`T01`–`T19`, `T22`):** **NOT TESTED** (requires approved remote test/staff accounts & interactive browser/email verification).
- **Dashboard Security & Performance Advisors:** **NOT TESTED** (CLI `3.7.0` lacks `advisors` command; no MCP configured).

---

## 7. Remaining Blockers & Phase 06 Readiness
1. Approve and apply Migration 009 (`npx supabase db push --remote`).
2. Approve cleanup of the 2 residual test accounts (`09446f54...`, `35a99a80...`).
3. Provision initial Admin/test staff accounts for live E2E `T01`–`T19` verification.
4. Review Supabase Dashboard Security & Performance Advisors before production deployment.
