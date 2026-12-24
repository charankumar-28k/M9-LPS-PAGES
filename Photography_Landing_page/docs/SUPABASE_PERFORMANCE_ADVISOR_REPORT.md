# Memories 9 — Phase 04.1: Supabase Performance Advisor Report

> **Source:** `npx supabase inspect db db-stats --remote`, `npx supabase inspect db index-stats --remote`, and static SQL review (`20261221084506_constraints_indexes_and_functions.sql`). Official Dashboard Performance Advisor UI was not accessible via CLI `3.7.0` (**NOT TESTED**).

---

## 1. Observed Database & Index Metrics
- **Database Size:** `13 MB`
- **Total Index Size:** `1016 kB` (`table_size: 64 kB`, `index_hit_rate: 0.90`, `table_hit_rate: 1.00`)
- **Foreign Key & Query Indexes:** `37` targeted indexes created across all foreign keys, `status`, `created_at DESC`, and active `rm_assignments` partial index (`uq_rm_assignments_active_enquiry`).

## 2. Observations & Recommendations
1. **Unused Indexes on Empty Tables:** `inspect db index-stats --remote` reports `unused: true` on several indexes (e.g., `idx_event_enquiries_status`, `idx_product_orders_payment_fulfilment`) solely because the database has `0` business rows. **Do not remove them** — they are required for production query performance.
2. **RLS Policy Evaluation:** Policies on child tables (`quotation_items`, `booking_progress`, `product_order_items`, `product_order_progress`, `deliveries`) use indexed foreign-key `EXISTS` subqueries and `STABLE SECURITY DEFINER` helpers (`is_admin()`, `is_rm()`, `is_pm()`, `is_assigned_rm()`).
3. **Realtime Scalability:** Only 8 operational/notification tables are in `supabase_realtime`, avoiding broadcast overhead on high-volume audit/webhook tables.
