# Memories 9 — Data Migration Plan (Legacy JSON/localStorage → PostgreSQL)

> **Constraint:** No existing `localStorage` records or legacy `m9_portal_sync` data are deleted or migrated during Phase 04. Migration executes only after schema application and Phase 05 auth integration.

---

## 1. Source-to-Target Mapping

| Legacy Source | Target PostgreSQL Tables | Transformation Notes |
| :--- | :--- | :--- |
| `admin.m9_services_tab` / `rm.memories9_pm_services_v1` | `event_categories` | Map 9 event categories and nested service arrays |
| `admin.m9_products_tab` / `rm.memories9_pm_products_v1` / `products.js` | `product_categories`, `products`, `product_variants` | Normalize `p1`–`p48` SKUs, categories, and variant price deltas |
| `admin.m9_user_orders` (event enquiries) + `rm.memories9_enquiries_v1` | `event_enquiries`, `rm_assignments`, `event_venues` | Preserve `ENQ-*` numbers; create `rm_assignments` only when `assignedRm` is non-null |
| `rm.memories9_followups_v1`, `rm.memories9_tasks_v1`, `rm.memories9_communications_v1` | `rm_followups`, `rm_tasks`, `rm_communications` | Link to `event_enquiries.id` and `profiles.id` |
| `rm.memories9_quotations_v1` + `admin.m9_user_quotations` | `quotations`, `quotation_items` | Preserve `Draft` privacy; split line items into `quotation_items` |
| `rm.memories9_bookings_v1`, `rm.memories9_booking_progress_v1`, `rm.memories9_verifications_v3` | `event_bookings`, `booking_progress` | Map 8-stage progress objects into 8 normalized `booking_progress` rows |
| `admin.m9_user_orders` (`syncedFrom='products'`) + `rm.memories9_pm_orders_v1` | `product_orders`, `product_order_items`, `pm_assignments`, `product_order_progress`, `deliveries` | Map 10-stage PM progress, `qcChecklist` → `quality_checks`, `courier`/`trackingId` → `deliveries` |
| `uploadedPhotos` (base64 Data URLs) & `orderZip` | `media_assets` + Supabase Storage (`customer-uploads`, `order-artifacts`) | Upload binary files to private buckets; store only storage path metadata in PostgreSQL |

---

## 2. Execution Order & Rollback

1. Seed `event_categories`, `product_categories`, `products`, `product_variants` (idempotent `ON CONFLICT DO NOTHING`).
2. Provision staff `auth.users` + `profiles` + `user_roles` (`admin`, `rm`, `pm`) via privileged server script.
3. Import historical enquiries, quotations, bookings, and product orders in a single transaction per batch, keeping `m9_portal_sync` intact as read-only backup until cutover verification completes.
4. **Rollback:** Because `supabase/migrations/` is additive and `m9_portal_sync` / `localStorage` remain untouched, rollback before cutover requires only reverting backend reads to the legacy sync adapter.
