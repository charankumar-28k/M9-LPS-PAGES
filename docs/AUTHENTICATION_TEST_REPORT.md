# Memories 9 — Phase 05: Authentication & Security Test Report

> Tests requiring new remote account creation, remote write operations, or interactive browser flows are marked **NOT TESTED** (pending developer approval for remote writes/test-account provisioning). Automated backend, build, and static security checks were executed and observed directly.

| Test ID | Description | Status | Observed Evidence |
| :--- | :--- | :---: | :--- |
| `T01`–`T10` | Customer registration, login, email verification, password reset, refresh, cross-app session sharing, logout | **NOT TESTED** (live E2E) | Wired to `supabase.auth.*` (`m9-customer-auth`); requires approved remote test user / browser run |
| `T11`–`T19` | Staff Admin/RM/PM login, cross-role isolation, role switching, revoked access | **NOT TESTED** (live E2E) | Wired to `supabase.auth.*` + `public.user_roles`; requires approved staff accounts |
| `T20` | Missing JWT returns 401 | **PASS** | `GET /api/admin/staff` & `GET /api/rm/ops/check` → `401` |
| `T21` | Invalid JWT returns 401 | **PASS** | `Bearer bad.jwt.token` on `/api/admin/staff` & `/api/rm/ops/check` → `401` |
| `T22` | Expired JWT returns 401 | **NOT TESTED** | Handled by `supabase.auth.getUser(token)` |
| `T23` | Unauthorized role returns 403 | **PASS** | `requireRole` unit test: `customer`/`pm` on `admin` → `403`, `customer` on `rm/pm` → `403` |
| `T24` | Fabricated localStorage authentication rejected | **PASS** (code verified) | `readStoredSession()` & `dashboardUrl.js` require Supabase `m9-customer-auth` token; backend verifies JWT via `auth.getUser()` |
| `T25`–`T29` | Customer isolation, RM unassigned isolation, PM event restriction, role escalation, payment manipulation | **PASS** (Phase 04) | Verified in Phase 04 Step 12 (`12/12` isolated tests); re-run after Migration 009 approval |
| `T30` | Unsafe legacy global sync blocked | **PASS** | `/api/admin/sync`, `/api/rm/sync`, `/api/admin/bookings` → `410 Gone` when connected to remote Supabase |
| `T31` | Direct protected route access rejected | **PASS** (code verified) | `RequireAuth` (`admin`), `ProtectedRoute` (`operations`) |
| `T32` | Legacy `m9_portal_sync` denied | **PASS** | `anon` → `401`, `service_role` → `403` |
| `T33`–`T34` | All 5 frontends & root build succeed | **PASS** | `npm run build:all` exited `0` (`events`, `products`, `admin`, `operations`, `customer`, root `dist/`) |
| `T35` | No privileged credentials in frontend bundles | **PASS** | `0` matches for `service_role` or `SUPABASE_SERVICE_ROLE_KEY` in `dist/` and `frontend/*/dist/` |
| `T36`–`T37` | 8 event / 10 product workflow stages & UI unchanged | **PASS** | Zero UI/stage modifications |
| `T38` | Phase 04 database security tests remain valid | **PASS** | 8 applied migrations unchanged; Migration 009 dry-run clean |
