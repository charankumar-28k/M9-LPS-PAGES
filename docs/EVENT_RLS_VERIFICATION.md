# Memories 9 — Event RLS Verification Summary

- **Customer Isolation:** `event_enquiries`, `quotations`, `event_bookings`, and `booking_progress` restrict `SELECT` to `customer_id = auth.uid()` (plus `status <> 'Draft'` on `quotations`).
- **RM Assignment Isolation:** RMs only access enquiries/follow-ups/communications/quotations/bookings where `public.is_assigned_rm(enquiry_id)` is `TRUE`.
- **Protected Columns:** `guard_customer_protected_columns()` prevents customers from altering `event_enquiries.status`, `quotations` totals, or confirming bookings directly.
- **Endpoint Auth:** Live probe verified all protected `/api/events/enquiries`, `/api/customer/*`, `/api/admin/*`, and `/api/rm/*` event routes return `401` when unauthenticated.
