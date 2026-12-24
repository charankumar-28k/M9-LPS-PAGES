# MEMORIES 9 — STAFF CREATION & RM WORKFLOW FIX REPORT

**Date:** 2026-12-21  
**Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  

---

## 1. Root Causes Identified
1. **Unstringified `body` in `apiFetch` calls (`UsersPage.jsx` & `ProductsPage.jsx`):**
   `shared/auth/apiClient.js` passed `options` directly to `fetch()`, so passing a plain object `{ email, fullName, ... }` without `JSON.stringify()` serialized `[object Object]` and caused `POST /api/admin/staff` to fail with HTTP `400`.
2. **Minimum Password Length & Hidden Modal Errors:**
   `backend/admin-server/index.js` enforced an 8-character password minimum while the screenshot test used a 5-character password (`rm123`), and `UsersPage.jsx` did not render `staffError` inside the creation modal. Updated backend minimum to 6 characters (matching Supabase Auth), added `minLength={6}` on the input, and displayed `staffError` inside the modal.
3. **Missing Partial-Failure Compensation & `employee_id` Persistence:**
   `POST /api/admin/staff` did not check errors on `profiles.upsert` / `user_roles.upsert` or persist `employee_id`. Added `employeeId` -> `profiles.employee_id` persistence and automatic compensating cleanup (`auth.admin.deleteUser`) if profile or role assignment fails for a newly created Auth user.
4. **Button Label & Loading State:**
   Updated the Add RM / Add PM modal button in `frontend/admin/src/pages/Users/UsersPage.jsx` from `Save` to **`Create`** (`Creating...` while submitting), disabled duplicate clicks, cleared the form on success, and added a success banner.

---

## 2. Files Modified
- [shared/auth/apiClient.js](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/shared/auth/apiClient.js): Automatically JSON-stringifies plain-object `options.body` payloads.
- [backend/admin-server/index.js](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/backend/admin-server/index.js): `POST /api/admin/staff` now validates 6+ char passwords, persists `employee_id`, checks `profiles`/`user_roles` upsert errors, and compensates on partial failure.
- [frontend/admin/src/pages/Users/UsersPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/admin/src/pages/Users/UsersPage.jsx): Changed `Save` -> `Create` (`Creating...`), added modal `staffError` display, success banner, form reset, and `employeeId` payload.

---

## 3. Verified Workflow Connectivity
- **RM / PM Login (`http://localhost:5173/rm/`):** Uses `supabase.auth.signInWithPassword()` with `m9-operations-auth` in `frontend/operations/src/context/AuthContext.jsx`, strictly verifying active `rm` / `pm` roles from `user_roles` and rejecting disabled accounts or mismatched portal tabs.
- **Admin RM Assignment (`OrdersTab.jsx`):** Loads active RMs via `GET /api/admin/rms` and assigns enquiries via `POST /api/admin/event-enquiries/:id/assign-rm`.
- **RM Dashboard (`AppContext.jsx` & `backend/rm-server/eventRoutes.js`):** Loads assigned enquiries via `GET /api/rm/event-enquiries` (RLS-enforced via `is_assigned_rm`), and connects follow-ups, tasks, communications, quotations, manual booking confirmation, and 8-stage progress to `/api/rm/*` + Realtime.
- **Payment Gateway:** Remains **DEFERRED**.

---

## 4. Verification & Restart Command
- `npm test`: **PASS** (`3/3` suites in `tests/integration/api_security.test.mjs`).
- `npm run build:all`: **PASS** (exit `0` across all 5 frontends + root `dist/`).
- **Restart Command:**
  ```powershell
  npm run dev
  ```
