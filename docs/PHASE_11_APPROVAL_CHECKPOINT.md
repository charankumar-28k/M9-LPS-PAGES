# MEMORIES 9 — PHASE 11 CONSOLIDATED APPROVAL CHECKPOINT

**Project:** Memories 9  
**Supabase Project:** `memories9.Project`  
**Project Reference:** `dqncqkkunidwemfaoiym`  
**Environment Label (CLI):** `production`  
**Date:** 2026-12-21  

---

## Purpose

This single consolidated checkpoint requests explicit developer approval for all remaining remote Supabase operations required to complete live Phase 11 end-to-end verification before Phase 12 Vercel deployment. **No remote writes, remote migrations, account deletions, or catalogue seeds have been executed.**

---

## 1. Migration 009 — Security Hardening SQL

**File:** `supabase/migrations/20261221090235_security_hardening.sql`  
**Dry-run status:** `npx supabase db push --dry-run --remote` confirmed **only** `20261221090235_security_hardening.sql` is pending (`20261221084501`–`20261221084508` are already applied remotely).

### Exact Security Changes
1. Enables RLS on `public.m9_portal_sync` and revokes all grants from `PUBLIC`, `anon`, and `authenticated`.
2. Creates non-exposed `private` schema (`REVOKE ALL` from `PUBLIC`, `anon`, `authenticated`; `GRANT USAGE` to `service_role`) and `private.check_user_role(UUID, TEXT)` (`SECURITY DEFINER`, `SET search_path = private, public`).
3. Hardens `public.has_role`, `public.is_admin`, `public.is_rm`, `public.is_pm`, and `public.is_staff` to delegate to `private.check_user_role` and block non-admin cross-user role enumeration in `has_role()`.
4. Revokes `PUBLIC` and `anon` execute permissions on all RBAC helpers (`has_role`, `is_admin`, `is_rm`, `is_pm`, `is_staff`, `is_assigned_rm`) and revokes `PUBLIC`, `anon`, and `authenticated` execute permissions on trigger functions (`handle_new_auth_user`, `guard_customer_protected_columns`, `enforce_and_log_status_transition`, `prevent_append_only_mutation`, `bump_version`, `set_updated_at`, and `rls_auto_enable` if present).

---

## 2. Additional Forward-Only Migrations

- None required for Phase 11 security hardening; `20261221090235_security_hardening.sql` addresses all Advisor-reported `anon_security_definer_function_executable` findings and `m9_portal_sync` RLS.
- Optional post-launch performance tuning (`auth_rls_initplan` & `multiple_permissive_policies`) is documented in `docs/SUPABASE_ADVISOR_REPORT.md`.

---

## 3. Residual Test-Account Cleanup

Live inspection of `public.profiles` and `public.user_roles` confirmed exactly two Phase 04 verification accounts and zero real customer/staff accounts:

1. `09446f54-4531-400c-a064-fdaa59c27be9` — `full_name: test_rm_1797842808542`, domain `example.com`, roles: `customer`, `rm` (created `2026-12-21T08:46:49Z`).
2. `35a99a80-eaa6-40e7-8753-23c53a8e0814` — `full_name: test_adm_1797842808542`, domain `example.com`, roles: `customer`, `admin` (created `2026-12-21T08:46:52Z`).

### Proposed Cleanup
- Verify zero dependent rows in `event_enquiries`, `event_bookings`, `product_orders`, `media_assets` (currently all `0` rows).
- Revoke active `user_roles` (`is_active = false` / delete), revoke active auth sessions, and remove the two `auth.users` & `profiles` rows via Admin API.

---

## 4. Complete Catalogue Seed Preview

**File:** `supabase/proposed/010_catalogue_seed_preview.sql`  
- **9 Event Categories** (`wedding`, `puberty`, `maternity`, `newborn`, `family`, `celebration`, `academic`, `corporate`, `festival`) from `frontend/events/src/config.js`.
- **6 Product Categories** (`albums`, `add-ons`, `calendars`, `frames`, `polaroids`, `combos`) from `frontend/products/src/data/products.js`.
- **48 Products** (`sku` = `p1`..`p48`) preserving exact names, descriptions, prices (`NULL` preserved for Contact for Price items), image paths (`/products/images/...`), and `occasion_tags`.
- **8 Product Variants** for `p5` (A3 Premium Album) and `p6` (Signature Album) capacity tiers (`80`, `100`, `150`, `200 Photos`).
- **Idempotency:** Uses `ON CONFLICT (slug) DO NOTHING`, `ON CONFLICT (sku) DO NOTHING`, and `WHERE NOT EXISTS (...)`.

---

## 5. Initial Admin Provisioning Requirements

- Provision one authorized initial Admin account using a developer-approved email address via trusted server-side `POST /api/admin/staff` or Supabase Auth Admin API + `user_roles` (`role = 'admin'`).
- Store temporary credentials outside tracked Git files (never in source code or reports).

---

## 6. Isolated Test Accounts Required for Live E2E Verification

Using approved `@example.com` / developer-approved test addresses (no real third-party emails):
- `Customer A` (`customer`)
- `Customer B` (`customer`)
- `Admin` (`admin`)
- `RM A` (`rm`)
- `RM B` (`rm`)
- `PM` (`pm`)
- `Disabled Staff` (`rm` with `is_active = false` / banned)

---

## 7. Proposed Remote Test Records & Storage Files

During approved E2E execution only:
- Test event enquiries, venues, RM assignment, follow-ups, tasks, communications, quotations, and event booking progress under `Customer A` / `RM A` / `Admin`.
- Test cart items and `Pending` product orders under `Customer A`.
- One isolated paid-order fixture (`payment_status = 'Paid'`) marked clearly as a test fixture for PM 10-stage fulfilment verification (never using a real customer order or production payment bypass).
- Synthetic non-sensitive test images uploaded to private buckets (`customer-uploads`, `event-galleries`, `quotation-docs`, `order-artifacts`, `delivery-files`).

---

## 8. Exact Test Environment & Project Reference

- **Supabase Project:** `memories9.Project`
- **Project Reference:** `dqncqkkunidwemfaoiym`
- **Note:** CLI labels this project `production`; destructive/concurrency/paid-order fixture tests will be strictly isolated to the approved test accounts above and cleaned up immediately after verification.

---

## 9. Cleanup Procedure

After E2E verification completes:
1. Delete all test-created `media_assets`, `galleries`, Storage objects, `notifications`, `product_order_progress`, `quality_checks`, `deliveries`, `production_jobs`, `product_order_items`, `product_orders`, `booking_progress`, `event_bookings`, `quotation_items`, `quotations`, `rm_communications`, `rm_tasks`, `rm_followups`, `rm_assignments`, `event_venues`, `event_enquiries`, and `customer_addresses` tied to the isolated test account UUIDs.
2. Delete the isolated test accounts (`Customer A/B`, `RM A/B`, `PM`, `Disabled Staff`).
3. Preserve all seeded catalogue tables (`event_categories`, `product_categories`, `products`, `product_variants`) and the legitimate initial Admin account.

---

## 10. Potential Risks & Rollback Strategy

- **Risk:** Migration 009 revokes `anon` execute on `public` functions; any unauthenticated RPC call to those helpers will fail as intended. **Rollback:** Forward-only `GRANT EXECUTE` if a specific authenticated RPC is later needed.
- **Risk:** Test-data pollution if cleanup is interrupted. **Rollback:** All test records are tagged to isolated test account UUIDs and can be deterministically purged by `customer_id` / `user_id` without touching seeded catalogue rows.
