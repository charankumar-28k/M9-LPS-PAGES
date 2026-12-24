# MEMORIES 9 — PERMANENT PERSISTENCE & SESSION RESTORATION FIX

**Date:** 2026-12-21  
**Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  

---

## 1. Root Causes Identified

### 1.1 Disappearing Product Orders After Refresh
1. **`frontend/products/src/pages/PaymentPage.jsx`:**
   - Wrote fake order records to `localStorage.setItem('m9_synced_orders', ...)` before calling `POST /api/products/orders`, did not pass database `productId` UUIDs, and had no `catch` block to display errors or abort navigation on failure.
2. **`frontend/admin/src/pages/Users/OrdersTab.jsx`:**
   - Only fetched `/api/admin/event-enquiries` and `/api/admin/rms`, omitting `/api/admin/product-orders` — so persisted `product_orders` did not appear on the Admin Orders page.

### 1.2 Logout & Page Reset on Browser Refresh
1. **`frontend/admin/src/routes/AppRoutes.jsx` (`RequireAuth`):**
   - Checked `if (!isAuthenticated)` without waiting for `loading` from `AuthContext`, immediately redirecting to `/login` on browser refresh while `supabase.auth.getSession()` was still restoring.
2. **`frontend/operations/src/routes/ProtectedRoute.jsx` (`ProtectedRoute`):**
   - Checked `if (!isAuthenticated)` without waiting for `loading` from `AuthContext`, immediately redirecting RM/PM users to `/login` on browser refresh.
3. **`frontend/customer/src/dashboard/DashboardApp.jsx`:**
   - Stored `activeTab` only in React state without syncing `?dashboard=<tab>` to the URL, causing browser refresh to reset the Customer Dashboard back to `select-experience` or `overview`.

### 1.3 Staff Provisioning & Database State
- Verified `backend/admin-server/.env` has `SUPABASE_SERVICE_ROLE_KEY` loaded (`hasSvc: true`), `event_enquiries` has `1` persisted row, `user_roles` has `admin` (`75e7ed1c...`) and newly created `rm` (`a4f66a1e...`), and `product_orders` has `0` rows (previous product checkout failed/did not persist before the `PaymentPage.jsx` fix).

---

## 2. Files Modified
- [frontend/admin/src/routes/AppRoutes.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/admin/src/routes/AppRoutes.jsx): Added `if (loading)` session-restoration guard in `RequireAuth`.
- [frontend/operations/src/routes/ProtectedRoute.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/operations/src/routes/ProtectedRoute.jsx): Added `if (loading)` session-restoration guard in `ProtectedRoute`.
- [frontend/customer/src/dashboard/DashboardApp.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/customer/src/dashboard/DashboardApp.jsx): Synced `activeTab` to `?dashboard=<tab>` via `window.history.replaceState` so browser refresh preserves the active Customer Dashboard tab.
- [frontend/products/src/pages/PaymentPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/products/src/pages/PaymentPage.jsx): Removed `m9_synced_orders` `localStorage` persistence and hardcoded customer fallbacks; wired `productId` UUIDs, required persisted `createdOrder.id` from `POST /api/products/orders` before navigating, and rendered `orderError` on failure.
- [frontend/admin/src/pages/Users/OrdersTab.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/admin/src/pages/Users/OrdersTab.jsx): Added `GET /api/admin/product-orders` alongside `/api/admin/event-enquiries` so both event enquiries and product orders appear in Admin Orders and survive refresh.

---

## 3. Verification & Restart Command
- `npm test`: **PASS** (`3/3` suites in `tests/integration/api_security.test.mjs`).
- `npm run build:all`: **PASS** (exit `0` across all 5 frontends + root `dist/`).
- **Payment Gateway:** Remains **DEFERRED** (`Pending` orders appear in Customer & Admin dashboards and stay excluded from PM).
- **Restart Command:**
  ```powershell
  npm run dev
  ```
