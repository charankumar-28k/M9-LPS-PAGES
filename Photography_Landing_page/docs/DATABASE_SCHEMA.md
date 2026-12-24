# Memories 9 — Database Schema Architecture (Phase 04)

> **Target Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  
> **Total Tables:** 36 normalized PostgreSQL tables across 5 functional domains + 8 migration files in `supabase/migrations/`.

---

## 1. Domain Summary & Table Count (36 Tables)

| Domain | Migration File | Tables | Count |
| :--- | :--- | :--- | :---: |
| **Identity & Authorization** | `20261221084501_identity_and_roles.sql` | `profiles`, `user_roles`, `customer_addresses` | 3 |
| **Event Management** | `20261221084502_event_management.sql` | `event_categories`, `event_venues`, `event_enquiries`, `rm_assignments`, `rm_followups`, `rm_tasks`, `rm_communications`, `quotations`, `quotation_items`, `event_bookings`, `booking_progress` | 11 |
| **Product Management** | `20261221084503_product_management.sql` | `product_categories`, `products`, `product_variants`, `carts`, `cart_items`, `product_orders`, `product_order_items`, `pm_assignments`, `product_order_progress` | 9 |
| **Payments & Fulfilment** | `20261221084504_payments_and_fulfilment.sql` | `payment_transactions`, `payment_webhook_events`, `production_jobs`, `quality_checks`, `deliveries` | 5 |
| **Shared Operations & Media** | `20261221084505_shared_operations_and_media.sql` | `workflow_stages`, `status_history`, `audit_logs`, `media_assets`, `galleries`, `notifications`, `support_tickets`, `loyalty_ledger` | 8 |
| **Constraints, Indexes & Functions** | `20261221084506_constraints_indexes_and_functions.sql` | `updated_at` triggers, `version` optimistic lock triggers, append-only immutability, state transitions, `compute_product_order_totals()`, `workflow_stages` seed, 37 indexes | — |
| **RLS & Grants** | `20261221084507_rls_and_grants.sql` | `REVOKE ALL` defaults, `ENABLE ROW LEVEL SECURITY` on all 36 tables, least-privilege `GRANT`s, column-guard triggers, role policies | — |
| **Realtime & Storage Prep** | `20261221084508_realtime_and_storage_prep.sql` | `supabase_realtime` publication (8 tables), 5 private `storage.buckets` + `storage.objects` ownership policies | — |

---

## 2. Key Architectural Decisions

1. **Normalized Relational Model vs. Single JSON Blob:** Replaced the legacy `m9_portal_sync` single-document JSON blob with 36 normalized tables; `JSONB` is reserved strictly for flexible customization (`cart_items.customization`, `product_order_items.customization`), checklists (`verification_checklist`, `quality_checks.checklist`), and audit payloads.
2. **Authoritative RBAC (`user_roles`):** Roles (`customer`, `admin`, `rm`, `pm`) live in `public.user_roles` with `SECURITY DEFINER` helpers (`has_role`, `is_admin`, `is_rm`, `is_pm`, `is_staff`). `handle_new_auth_user()` assigns only `'customer'` on signup.
3. **Manual RM Assignment:** `event_enquiries` starts with no `rm_assignments` row. Only Admins can insert/update `rm_assignments`; RMs can only see enquiries with an active `rm_assignments` row for their `auth.uid()`.
4. **Direct PM Queue for Product Orders:** `product_orders` requires no RM assignment and no hardcoded PM name; verified orders appear directly in the PM queue (`is_pm()`) and Admin dashboard (`is_admin()`).
5. **Exact Workflow Stage Preservation:** `booking_progress` preserves the 8 event stages (`bookingConfirmed` → `delivered`), and `product_order_progress` / `product_orders.fulfilment_status` preserve the 10 PM stages (`Order placed` → `Delivered`).
6. **Private Media Storage:** `media_assets` stores bucket/path metadata only (`customer-uploads`, `event-galleries`, `quotation-docs`, `order-artifacts`, `delivery-files`), avoiding Base64 blobs in PostgreSQL and Vercel payload limits.
