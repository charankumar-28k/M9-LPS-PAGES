# Memories 9 — Manual RM Assignment Workflow

1. **Enquiry Creation:** Customer submits `POST /api/events/enquiries` → creates `event_enquiries` with `status = 'New'` and **zero** `rm_assignments` rows.
2. **Unassigned Isolation:** Ordinary RMs cannot see unassigned enquiries (`RLS is_assigned_rm(id)` returns `FALSE`).
3. **Admin Assignment:** Admin fetches active RMs via `GET /api/admin/rms` and manually posts `POST /api/admin/event-enquiries/:id/assign-rm`.
4. **Reassignment & History:** Backend deactivates prior active `rm_assignments` (`is_active = FALSE, unassigned_at = NOW()`), inserts the new active assignment, transitions `'New'` → `'Contacted'`, logs `RM_ASSIGNED` in `audit_logs`, and creates an RM `notifications` record. Previous RM loses access immediately.
