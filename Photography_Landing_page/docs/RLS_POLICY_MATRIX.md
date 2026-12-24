# Memories 9 — Row Level Security (RLS) Policy Matrix

> RLS is enabled on all 36 tables (`REVOKE ALL` from `PUBLIC`, `anon`, `authenticated`; explicit least-privilege `GRANT`s + `USING`/`WITH CHECK` policies + `BEFORE UPDATE` column-guard triggers).

| Table | `anon` (Public) | `customer` | `rm` (Assigned Only) | `pm` | `admin` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `event_categories`, `product_categories`, `products`, `product_variants` | `SELECT` active/available | `SELECT` active/available | `SELECT` | `SELECT` | `ALL` (via service/admin) |
| `workflow_stages` | `SELECT` active | `SELECT` active | `SELECT` active | `SELECT` active | `SELECT` active |
| `profiles` | — | `SELECT`/`UPDATE` own | `SELECT` staff, `UPDATE` own | `SELECT` staff, `UPDATE` own | `SELECT`/`UPDATE` all |
| `user_roles` | — | `SELECT` own | `SELECT` own | `SELECT` own | `SELECT` all |
| `customer_addresses` | — | `ALL` own | — | — | `ALL` |
| `event_enquiries` | — | `SELECT` own, `INSERT` (`New`), no status edit | `SELECT`/`UPDATE` assigned only (`is_assigned_rm`) | — | `SELECT`/`INSERT`/`UPDATE` |
| `rm_assignments` | — | — | `SELECT` own assignments | — | `ALL` (manual assign) |
| `rm_followups`, `rm_communications` | — | — | `ALL` assigned enquiries | — | `ALL` |
| `rm_tasks` | — | — | `ALL` own tasks | — | `ALL` |
| `quotations`, `quotation_items` | — | `SELECT` non-Draft own, `UPDATE` (`Viewed\|Approved\|Rejected`) | `ALL` assigned enquiries | — | `ALL` |
| `event_bookings`, `booking_progress` | — | `SELECT` own | `ALL` assigned bookings | — | `ALL` |
| `carts`, `cart_items` | — | `ALL` own | — | — | — |
| `product_orders`, `product_order_items` | — | `SELECT` own, `INSERT` (`Pending`/`Order placed`/`0`) | — | `SELECT`/`UPDATE` orders | `SELECT`/`INSERT`/`UPDATE` |
| `pm_assignments`, `product_order_progress`, `production_jobs`, `quality_checks`, `deliveries` | — | `SELECT` own order progress & delivery | — | `ALL` | `ALL` |
| `payment_transactions` | — | `SELECT` own, `INSERT` (`Pending` only) | — | — | `SELECT`/`INSERT` |
| `payment_webhook_events` | — | — | — | — | `service_role` only |
| `status_history` | — | `SELECT` own entities (append-only) | `SELECT` assigned enquiries/bookings | `SELECT` product orders | `SELECT` all |
| `audit_logs` | — | — | — | — | `SELECT` all (append-only) |
| `media_assets` | — | `ALL` own | `ALL` | `ALL` | `ALL` |
| `galleries` | — | `SELECT` own (`is_published = TRUE`) | `ALL` | — | `ALL` |
| `notifications` | — | `SELECT`/`UPDATE` own | `SELECT`/`UPDATE` own | `SELECT`/`UPDATE` own | `SELECT`/`UPDATE` all |
| `support_tickets` | — | `ALL` own | — | — | `ALL` |
| `loyalty_ledger` | — | `SELECT` own | — | — | `SELECT` all |
