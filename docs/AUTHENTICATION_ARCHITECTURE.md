# Memories 9 — Authentication Architecture (Phase 05)

## 1. Overview
Authentication across all five frontend applications and both Node.js/Express backends uses **Supabase Auth (`auth.users`)** as the single identity source and **`public.user_roles`** as the authoritative RBAC source.

## 2. Shared Modules
- `shared/auth/supabaseAuth.js`: `fetchUserProfileAndRoles(supabase, userId)` and `mapAuthErrorMessage()`.
- `shared/auth/apiClient.js`: `createAuthenticatedApiClient(getAccessToken)` — attaches `Authorization: Bearer <token>` to relative `/api/*` requests without logging tokens or retrying infinitely.
- `backend/shared/authMiddleware.js`: `requireAuth` (verifies JWT via `supabase.auth.getUser(token)`, loads active roles from `public.user_roles`, checks `profiles.availability_status !== 'Inactive'`), `requireRole`, `requireAnyRole`, `disableLegacyInProduction`.

## 3. Session Storage Keys (Same-Origin Isolation)
| Application(s) | Storage Key | Roles Allowed |
| :--- | :--- | :--- |
| Customer (`/`), Events (`/m9/`), Products (`/products/`) | `m9-customer-auth` | `customer` (and any user authenticated on customer storefront) |
| Admin Portal (`/admin/`) | `m9-admin-auth` | `admin` only |
| Operations Portal (`/rm/`) | `m9-operations-auth` | `rm`, `pm`, `admin` (verified against `public.user_roles`; never inherits `admin` unless assigned) |
