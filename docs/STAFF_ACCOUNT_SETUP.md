# Memories 9 — Staff Account Setup & Provisioning Procedure

## 1. Security Rules
- Public signup **cannot** assign `admin`, `rm`, or `pm` roles (`handle_new_auth_user()` assigns `'customer'` only).
- Staff provisioning runs exclusively server-side via `backend/admin-server/index.js` (`POST /api/admin/staff`, `PATCH /api/admin/staff/:userId/roles`) protected by `requireAuth` + `requireRole('admin')`.
- No default staff passwords are hardcoded.

## 2. Initial Admin Bootstrap Procedure (Developer-Approved Only)
1. Create the initial Admin user in Supabase Dashboard → Authentication → Users (or via an approved one-time server script using `SUPABASE_SERVICE_ROLE_KEY`).
2. Assign `admin` role in `public.user_roles`:
   ```sql
   INSERT INTO public.user_roles (user_id, role, is_active)
   VALUES ('<ADMIN_AUTH_USER_UUID>', 'admin', TRUE)
   ON CONFLICT (user_id, role) DO UPDATE SET is_active = TRUE;
   ```
3. Log in at `/admin/login` using the provisioned Admin account, then provision RM and PM staff accounts via `POST /api/admin/staff` (email invite or approved password setup).

## 3. Role Revocation & Account Disabling
- `PATCH /api/admin/staff/:userId/roles` with `{ disableAccount: true }` sets `profiles.availability_status = 'Inactive'`, deactivates `user_roles`, calls `svc.auth.admin.signOut(userId)`, and records an `audit_logs` entry.
