# Memories 9 — Security Hardening Report (Migration 009 & API Controls)

## 1. Migration 009 (`supabase/migrations/20261221090235_security_hardening.sql`)
- **Dry-Run Result (`npx supabase db push --dry-run --remote`):** **PASS** — Only `20261221090235_security_hardening.sql` is pending.
- **Changes Included (Pending Developer Approval to Apply):**
  1. `ALTER TABLE public.m9_portal_sync ENABLE ROW LEVEL SECURITY` + `REVOKE ALL` from `PUBLIC, anon, authenticated`.
  2. Non-exposed `private` schema + `private.check_user_role(_user_id, _role)` (`REVOKE ALL` from `PUBLIC, anon, authenticated`).
  3. Hardened `public.has_role`, `is_admin`, `is_rm`, `is_pm`, `is_staff`, `is_assigned_rm` (`SET search_path = public, private`, `REVOKE ALL` from `PUBLIC, anon`, anti-enumeration guard in `has_role`).
  4. Revoked `PUBLIC, anon, authenticated` execute on all trigger functions.

## 2. Residual Privileged Test Accounts (Untouched, Pending Approval)
- `09446f54-4531-400c-a064-fdaa59c27be9` (`test_rm_1797842808542@example.com`, roles: `customer`, `rm`, 0 FK business rows)
- `35a99a80-eaa6-40e7-8753-23c53a8e0814` (`test_adm_1797842808542@example.com`, roles: `customer`, `admin`, 0 FK business rows)
- **Cleanup Plan:** On approval, revoke roles in `user_roles`, call `auth.admin.signOut(id)`, and delete via `auth.admin.deleteUser(id)`.
