# SUPABASE SECURITY & PERFORMANCE ADVISOR REPORT

**Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
**Source:** Live `npx supabase db advisors --linked` output (63 total `WARN` findings, 0 `ERROR` findings)  
**Date:** 2026-12-21  

---

## 1. Security Advisor Findings (21 WARN)

| Finding Identifier | Severity | Count | Affected Objects | Impact & Correction Status |
|---|---|---|---|---|
| `anon_security_definer_function_executable` | `WARN` | 10 | `enforce_and_log_status_transition`, `guard_customer_protected_columns`, `handle_new_auth_user`, `has_role`, `is_admin`, `is_assigned_rm`, `is_pm`, `is_rm`, `is_staff`, `rls_auto_enable` | Unauthenticated `anon` role can invoke `SECURITY DEFINER` RPCs. **Fixed in pending Migration 009** (`20261221090235_security_hardening.sql`, including `rls_auto_enable` revoke). **Awaiting approval to apply remotely.** |
| `authenticated_security_definer_function_executable` | `WARN` | 10 | Same 10 functions | Trigger functions (`enforce_and_log_status_transition`, `guard_customer_protected_columns`, `handle_new_auth_user`, `rls_auto_enable`) are revoked from `authenticated` in Migration 009. The 6 RBAC helpers (`has_role`, `is_admin`, `is_assigned_rm`, `is_pm`, `is_rm`, `is_staff`) are legitimately required by `authenticated` RLS policies and hardened via `private.check_user_role`. |
| `auth_leaked_password_protection` | `WARN` | 1 | Supabase Auth | Leaked password protection (HaveIBeenPwned check) is disabled in Dashboard Auth settings. **Action:** Enable in Supabase Dashboard -> Authentication -> Attack Protection. |

---

## 2. Performance Advisor Findings (42 WARN)

| Finding Identifier | Severity | Count | Affected Objects | Impact & Recommendation |
|---|---|---|---|---|
| `auth_rls_initplan` | `WARN` | 35 | `profiles`, `user_roles`, `customer_addresses`, `event_enquiries`, `rm_assignments`, `rm_followups`, `rm_tasks`, `rm_communications`, `quotations`, `quotation_items`, `event_bookings`, etc. | RLS policies call `auth.uid()` directly per-row instead of `(select auth.uid())`. Non-blocking; recommended as a post-launch optimization migration. |
| `multiple_permissive_policies` | `WARN` | 7 | `booking_progress`, `deliveries`, `event_bookings`, `event_venues`, `galleries`, `product_order_progress`, `rm_assignments` | Multiple permissive `SELECT` policies exist for `authenticated`. Non-blocking; can be consolidated later if query latency warrants. |
