# Memories 9 — Data Dictionary (Core Columns & Constraints)

> All 36 tables use `UUID` primary keys (`gen_random_uuid()` except `profiles.id` referencing `auth.users(id)`), `TIMESTAMPTZ` `created_at`/`updated_at` timestamps, and `INR` currency (`NUMERIC(12,2)`) for monetary values.

| Table | Primary Key | Unique Business Keys | Key Constraints & Enums |
| :--- | :--- | :--- | :--- |
| `profiles` | `id (UUID -> auth.users)` | `customer_code`, `employee_id` | `availability_status` (`Available\|Busy\|On Leave\|Inactive`), `version >= 1` |
| `user_roles` | `id` | `(user_id, role)` | `role` (`customer\|admin\|rm\|pm`), `is_active` |
| `customer_addresses` | `id` | — | `user_id -> profiles(id) ON DELETE CASCADE` |
| `event_categories` | `id` | `slug` | `9` categories (`wedding`..`festival`), `services_catalog JSONB` |
| `event_venues` | `id` | — | `capacity > 0` |
| `event_enquiries` | `id` | `enquiry_number` | `status` (`New\|Contacted\|Follow-up Required\|Quotation Sent\|Negotiation\|Confirmed\|Cancelled`), `package_type` (`budget\|premium\|elite\|luxury`), `priority` (`Low\|Medium\|High`), `version` |
| `rm_assignments` | `id` | partial `uq_rm_assignments_active_enquiry (enquiry_id WHERE is_active)` | Manual Admin assignment; `rm_user_id`, `assigned_by -> profiles` |
| `rm_followups` | `id` | — | `channel` (`Phone\|WhatsApp\|Email\|In-Person`), `status` (`Pending\|Completed\|Cancelled\|Rescheduled`) |
| `rm_tasks` | `id` | — | `priority` (`Low\|Medium\|High`), `is_completed` |
| `rm_communications` | `id` | — | `channel` (`Phone\|WhatsApp\|Email\|SMS\|Internal`), `direction` (`Inbound\|Outbound\|Note`) |
| `quotations` | `id` | `quotation_number` | `status` (`Draft\|Sent\|Viewed\|Approved\|Rejected\|Expired`), `NUMERIC(12,2)` totals, `version` |
| `quotation_items` | `id` | — | `quantity > 0`, `unit_price >= 0`, `total_price >= 0` |
| `event_bookings` | `id` | `booking_number`, `enquiry_id` | `verification_status` (`Pending\|Payment Verified\|Confirmed Booking`), `status` (`Confirmed\|In Progress\|Completed\|Cancelled`), `version` |
| `booking_progress` | `id` | `(booking_id, stage_key)` | `stage_key` (8 exact stages), `stage_order 1..8` |
| `product_categories` | `id` | `slug`, `name` | `Albums`, `Add-ons`, `Calendars`, `Frames`, `Polaroids`, `Combos` |
| `products` | `id` | `sku`, `slug` | `base_price >= 0`, `status` (`Available\|Unavailable\|Archived`), `occasion_tags TEXT[]` |
| `product_variants` | `id` | — | `variant_type` (`size\|material\|finish\|template`), `price_delta >= 0` |
| `carts` | `id` | `customer_id` | `mode` (`cart\|buy-now`), `delivery_method` (`standard\|express`) |
| `cart_items` | `id` | `(cart_id, item_key)` | `quantity > 0`, `customization JSONB` |
| `product_orders` | `id` | `order_number` | `payment_status` (`Pending\|Authorized\|Paid\|Failed\|Refunded`), `fulfilment_status` (10 stages + `Cancelled`), `current_stage_index 0..9`, `version` |
| `product_order_items` | `id` | — | `quantity > 0`, `customization JSONB` |
| `pm_assignments` | `id` | `order_id` | Optional manual PM assignment; no hardcoded PM names |
| `product_order_progress` | `id` | `(order_id, stage_index)` | `stage_index 0..9` |
| `payment_transactions` | `id` | `transaction_ref`, `idempotency_key` | `payment_purpose` (`product_order\|booking_advance\|booking_balance`), `status` (`Pending\|Authorized\|Captured\|Failed\|Refunded`), `chk_payment_target` |
| `payment_webhook_events` | `id` | `event_id` | Idempotent webhook deduplication |
| `production_jobs` | `id` | — | `job_status` (`Queued\|Personalisation\|In Production\|Completed\|On Hold`) |
| `quality_checks` | `id` | — | `checklist JSONB`, `passed BOOLEAN` |
| `deliveries` | `id` | `order_id` | `courier`, `tracking_id`, `dispatch_status` (`Pending\|Packed\|Shipped\|Out for delivery\|Delivered\|Returned`) |
| `workflow_stages` | `id` | `(workflow_type, stage_key)`, `(workflow_type, stage_index)` | Canonical stages for `event_booking` (8) & `product_order` (10) |
| `status_history` | `id` | — | Append-only (`UPDATE`/`DELETE` blocked by trigger) |
| `audit_logs` | `id` | — | Append-only (`UPDATE`/`DELETE` blocked by trigger) |
| `media_assets` | `id` | `storage_path` | `bucket_name`, `entity_type`, `is_private = TRUE` (no Base64) |
| `galleries` | `id` | `share_token` | `is_published`, `photo_count >= 0` |
| `notifications` | `id` | — | `recipient_role` (`customer\|admin\|rm\|pm`), `is_read` |
| `support_tickets` | `id` | `ticket_number` | `status` (`Open\|In Progress\|Resolved\|Closed`) |
| `loyalty_ledger` | `id` | — | `entry_type` (`earn\|redeem\|adjustment\|expiry`), `points_delta <> 0` |
