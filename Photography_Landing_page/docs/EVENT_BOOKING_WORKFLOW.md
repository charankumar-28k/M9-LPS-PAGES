# Memories 9 — Event Booking & 8-Stage Progress Workflow

1. **Manual Booking Confirmation (`POST /api/rm/event-enquiries/:id/confirm-booking`):**
   - Validates active RM assignment, prevents duplicate booking for the same `enquiry_id` (`409 Conflict`), and validates `Approved` quotation when `quotationId` is supplied.
   - Inserts `event_bookings` (`BK-YYYY-XXXX`), initializes all **8 `booking_progress` rows** from `workflow_stages` (`bookingConfirmed` completed), updates enquiry to `'Confirmed'`, and writes `audit_logs`.
2. **8 Preserved Stages (`booking_progress`):**
   `1. bookingConfirmed` → `2. advancePaid` → `3. locationChecked` → `4. teamArrived` → `5. photoEditing` → `6. albumWork` → `7. readyToDeliver` → `8. delivered`.
3. **Sequential Progress Updates (`PATCH /api/rm/event-bookings/:id/progress`):**
   - Enforces sequential completion (previous stage must be completed before advancing), records `completed_at`, `verified_by`, `remarks`, updates `event_bookings.status` (`'In Progress'` / `'Completed'`), and logs `status_history`.
