# Memories 9 — Phase 04.1: Supabase Security Advisor & Policy Audit Report

> **Note:** Supabase CLI `3.7.0` does not provide an `advisors` subcommand and no Supabase MCP server is configured. Official Dashboard Security Advisor UI checks are marked **NOT TESTED**; all other findings below are from direct SQL migration inspection, `inspect db role-stats --remote`, and live read-only checks.

---

## 1. Security Findings Summary

| ID / Source | Affected Object | Observed Evidence | Severity | Impact | Phase 05 Blocker? | Recommended Remediation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** (Legacy API) | `backend/admin-server/index.js`, `backend/rm-server/index.js` (`/api/*/sync`) | Global sync routes have no JWT auth middleware | **High** | Unauthenticated caller could read/write legacy sync JSON | **Yes (before prod)** | Replace with Supabase Auth + user-scoped RLS APIs in Phase 05 |
| **SEC-02** (Legacy Table) | `public.m9_portal_sync` | RLS not enabled on legacy table (though `anon`/`service_role` currently get `401`/`403` `permission denied`) | **Low** | Protected by `REVOKE`/missing grants, 0 rows | No | Drop after Phase 05/06 cutover |
| **SEC-03** (Dashboard Advisor) | `memories9.Project` | Dashboard Security Advisor UI not accessible via CLI `3.7.0` | **Informational** | Automated dashboard lint rules unverified | No (verify before prod) | Run Supabase Dashboard → Advisors → Security Advisor before Phase 05 prod deploy |

---

## 2. Verified Security Controls (All 36 New Tables)
- **RLS Enabled:** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` verified on all 36 tables in `20261221084507_rls_and_grants.sql`.
- **Least-Privilege Grants:** `REVOKE ALL` from `PUBLIC, anon, authenticated` on all 36 tables; only public catalogue tables grant `SELECT` to `anon`.
- **Safe `SECURITY DEFINER` Functions:** `has_role`, `is_admin`, `is_rm`, `is_pm`, `is_staff`, `is_assigned_rm`, `handle_new_auth_user`, `guard_customer_protected_columns`, `enforce_and_log_status_transition` all lock `SET search_path = public`.
- **No `user_metadata` RBAC:** Roles come strictly from `public.user_roles`.
- **Private Storage:** All 5 buckets have `public: false` and path-prefix ownership policies (`storage.foldername(name)[1] = auth.uid()::text` or `is_staff()`).
