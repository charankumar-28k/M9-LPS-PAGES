# Memories 9 — Phase 04.2: Final Security Remediation Report

> **Project:** Memories 9 | **Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
> **Scope:** Legacy API security remediation, JWT & RBAC middleware foundation, database/function security review, RM/PM authorization verification, environment separation strategy, and verification without UI or workflow changes.

---

## 1. Modified & Added Files

- **Added:** `backend/shared/authMiddleware.js` — Reusable `requireAuth`, `requireRole`, `disableLegacyInProduction`, and `isProductionRuntime`.
- **Modified:** `backend/shared/supabase.js` — Updated `checkSupabaseHealth()` to report `userScopedOpsReady: authHealthy && env.hasAnonKey` and `serviceRoleConfigured` separately so missing `service_role` on `rm-server` is not misclassified as a failure of ordinary RM/PM operations.
- **Modified:** `backend/admin-server/index.js` — Added `Authorization` CORS header, `GET /api/admin/auth/me`, `disableLegacyInProduction + requireAuth + requireRole('admin')` on `/api/admin/sync` and `/api/admin/internal/sync`, and `disableLegacyInProduction` on `POST /api/admin/bookings`.
- **Modified:** `backend/rm-server/index.js` — Added `Authorization` CORS header, `GET /api/rm/auth/me`, `GET /api/rm/ops/check`, `disableLegacyInProduction + requireAuth + requireRole('admin', 'rm', 'pm')` on `/api/rm/sync`, and `disableLegacyInProduction + requireAuth + requireRole('admin')` on `/api/rm/internal/sync`.
- **Proposed (Not Applied):** `supabase/proposed/009_security_hardening.sql` — Forward-only SQL hardening awaiting developer approval.

---

## 2. Legacy API Cutover Plan

### Inspected Frontend Callers & Mechanisms
- **Admin Sync (`GET/POST /api/admin/sync`):** Called by `frontend/admin/src/services/syncClient.js`, `frontend/customer/src/dashboard/syncedStore.js`, and `frontend/products/src/utils/adminCatalogSync.js`.
- **RM/PM Sync (`GET/POST /api/rm/sync`):** Called by `frontend/operations/src/services/syncClient.js`.
- **Intake (`POST /api/admin/bookings`):** Called by `frontend/events/src/pages/RequirementsPage.jsx` and `frontend/products/src/pages/PaymentPage.jsx`.
- **BroadcastChannel (`m9_portal_sync_v1`, `m9_auth_sync_v1`):** Used locally in `syncClient.js`, `syncedStore.js`, `RequirementsPage.jsx`, `StoreContext.jsx`, `App.jsx`, and `dashboardUrl.js`.

### Security Remediation & Cutover Phases
1. **Immediate Containment (Applied Now):**
   - `/api/admin/sync` and `/api/rm/sync` now reject unauthenticated/invalid tokens with **HTTP 401** and unauthorized roles with **HTTP 403** (no unauthenticated fallback).
   - When `NODE_ENV=production`, `VERCEL=1`, or `DISABLE_LEGACY_SYNC=true`, all legacy global-sync endpoints return **HTTP 410 Gone**.
   - **Temporary Dev Impact:** Local browser polling from `syncClient.js` / `syncedStore.js` without a Supabase Bearer token will receive `401` and fall back to local `localStorage` / `BroadcastChannel` until Phase 05 wires Supabase Auth tokens.
2. **Phase 05+ Replacement:** Replace `/api/admin/sync`, `/api/rm/sync`, and `POST /api/admin/bookings` with normalized, RLS-enforced Supabase queries (`event_enquiries`, `quotations`, `event_bookings`, `product_orders`, `products`, `event_categories`) and Realtime subscriptions.

---

## 3. Database Security Review & Findings

### Table Access & `SECURITY DEFINER` Audit
- **`public.m9_portal_sync`:** `0` rows; `anon` receives `401`, `service_role` receives `403`. RLS is not yet enabled on this legacy table (`supabase/proposed/009_security_hardening.sql` enables RLS and revokes all grants).
- **All 36 Phase 04 Tables:** RLS enabled, `REVOKE ALL` from `PUBLIC/anon/authenticated`, least-privilege `GRANT`s, column-guard triggers on `event_enquiries`, `quotations`, and `product_orders`, append-only triggers on `status_history` and `audit_logs`.
- **`SECURITY DEFINER` Functions (`has_role`, `is_admin`, `is_rm`, `is_pm`, `is_staff`, `is_assigned_rm`):** All lock `SET search_path = public` and use schema-qualified `public.*` references. However, PostgreSQL grants `EXECUTE` on `public` functions to `PUBLIC` by default, and `has_role(_user_id, _role)` accepts any UUID. **Proposed Fix (`supabase/proposed/009_security_hardening.sql`):** `REVOKE ALL` from `PUBLIC, anon`, `GRANT EXECUTE` to `authenticated, service_role`, and restrict `has_role()` so non-admin callers can only query `auth.uid()`.
- **Existing `2` `profiles` & `4` `user_roles` Inspection (Sanitized Metadata):**
  - `09446f54` (`M9-CUST-09446F`, `@example.com`, `2026-12-21T08:46:49Z`): roles `customer`, `rm` (residual Phase 04 Step 12 test account).
  - `35a99a80` (`M9-CUST-35A99A`, `@example.com`, `2026-12-21T08:46:52Z`): roles `customer`, `admin` (residual Phase 04 Step 12 test account).
  - Preserved untouched per strict instruction (no deletion without developer approval).

---

## 4. RM/PM Authorization & Advisor Status

- **RM/PM Service-Role:** `rm-server` health check now reports `userScopedOpsReady: true` (`authHealthy: true`, `200`) alongside `serviceRoleConfigured: false` (`restStatus: 401` on OpenAPI root schema). Ordinary RM/PM operations use user-scoped JWTs + RLS and do **not** require `SUPABASE_SERVICE_ROLE_KEY`.
- **Dashboard Security & Performance Advisors:** **NOT TESTED** — Supabase CLI `3.7.0` has no `advisors` command and no Supabase MCP server is configured (`inspect db` metrics are not substituted for Advisors). Developer should review Supabase Dashboard → Advisors before production cutover.

---

## 5. Environment Separation Plan

1. **Development:** Local Vite (`npm run dev`) + dedicated dev/staging Supabase project (or Supabase Branching) for Phase 05 integration tests; never run destructive commands against production.
2. **Staging:** Vercel Preview deployments wired to Staging Supabase project (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `DISABLE_LEGACY_SYNC=true`).
3. **Production:** Vercel Production wired to `memories9.Project` (`dqncqkkunidwemfaoiym`) with `NODE_ENV=production` / `VERCEL=1` (legacy sync disabled with `410`), service-role keys restricted to server-only Vercel Env Vars.

---

## 6. Verification Results

| Check | Status | Actual Observed Output |
| :--- | :--- | :--- |
| `admin_health` / `rm_health` | **PASS** | Both `200 OK`; `rm-server` reports `userScopedOpsReady: true` |
| Missing Bearer token (`/api/admin/sync`, `/api/rm/sync`, `/api/admin/auth/me`, `/api/rm/ops/check`) | **PASS** | All returned `401 {"error":"Authentication required: missing Bearer token."}` |
| Invalid JWT (`Bearer invalid.jwt.token`) | **PASS** | Both `/api/admin/sync` and `/api/rm/sync` returned `401 {"error":"Invalid or expired authentication token."}` |
| Role enforcement (`requireRole`) | **PASS** | `customer`/`pm` on `admin` → `403`; `customer` on `rm/pm` → `403`; `rm` on `rm/pm` → `200` |
| Production mode (`DISABLE_LEGACY_SYNC=true`) | **PASS** | Both `/api/admin/sync` and `/api/rm/sync` returned `410 Gone` |
| All 5 frontend builds (`npm run build:all`) | **PASS** | `events` (`803ms`), `products` (`1.27s`), `admin` (`4.28s`), `operations` (`3.40s`), `customer` (`890ms`), root (`1.07s`) |
| 8 applied migrations & 8/10 workflow stages | **PASS** | Unchanged and intact |
| Dashboard Security & Performance Advisors | **NOT TESTED** | CLI `3.7.0` lacks `advisors` command; no MCP configured |

---

## 7. Phase 05 Readiness Decision

**READY FOR PHASE 05**

*(High-risk unauthenticated global sync exposure is contained with `401`/`403` guards and `410 Gone` in production; JWT + RBAC middleware is in place; all 5 frontend builds pass. Apply `supabase/proposed/009_security_hardening.sql` upon approval and review Supabase Dashboard Advisors before production deployment.)*
