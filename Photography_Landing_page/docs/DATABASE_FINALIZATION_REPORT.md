# MEMORIES 9 — DATABASE FINALIZATION REPORT

**Project:** Memories 9  
**Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
**Date:** 2026-12-21  

---

## 1. Migration History (10/10 Synced Local & Remote)
Verified via `npx supabase migration list --remote`:
- `20261221084501_identity_and_roles.sql` — `profiles`, `user_roles`, `customer_addresses`
- `20261221084502_event_management.sql` — `event_categories`, `event_enquiries`, `event_venues`, `rm_assignments`, `rm_followups`, `rm_tasks`, `rm_communications`, `quotations`, `quotation_items`, `event_bookings`, `booking_progress`
- `20261221084503_product_management.sql` — `product_categories`, `products`, `product_variants`, `carts`, `cart_items`, `product_orders`, `product_order_items`, `pm_assignments`, `product_order_progress`
- `20261221084504_payments_and_fulfilment.sql` — `payment_transactions`, `payment_webhook_events`, `production_jobs`, `quality_checks`, `deliveries`
- `20261221084505_shared_operations_and_media.sql` — `media_assets`, `galleries`, `notifications`, `workflow_stages`, `status_history`, `audit_logs`, `support_tickets`, `loyalty_ledger`
- `20261221084506_constraints_indexes_and_functions.sql` — 37 indexes, triggers, and RBAC/workflow functions
- `20261221084507_rls_and_grants.sql` — RLS enabled on all 36 normalized tables & least-privilege grants
- `20261221084508_realtime_and_storage_prep.sql` — 8 Realtime publication tables & 5 private Storage buckets
- `20261221090235_security_hardening.sql` — RLS enabled on `public.m9_portal_sync`, `private.check_user_role`, revoked `PUBLIC`/`anon` execute on `SECURITY DEFINER` helpers & triggers
- `20261221102000_fix_public_catalogue_rls.sql` — Split `anon` vs `authenticated` `SELECT` policies on public catalogue tables so anonymous catalogue queries succeed without needing `EXECUTE` on `public.is_staff()`

## 2. Catalogue Seed Verification
- `event_categories`: **9**
- `product_categories`: **6**
- `products`: **48** (preserving `NULL` prices for Contact for Price items)
- `product_variants`: **8** (`p5`, `p6`)

## 3. Residual Test-Account Cleanup
- `09446f54-4531-400c-a064-fdaa59c27be9` (`test_rm_1797842808542`): `user_roles` & `profiles` deleted; Auth identity soft-deleted.
- `35a99a80-eaa6-40e7-8753-23c53a8e0814` (`test_adm_1797842808542`): `user_roles` & `profiles` deleted; Auth identity soft-deleted.
