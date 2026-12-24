# Memories 9 — Event API Documentation

All protected endpoints require `Authorization: Bearer <supabase_access_token>` and use relative `/api/*` paths.

## Public & Customer Endpoints (`backend/admin-server/eventRoutes.js`)
- `GET /api/events/categories` → `200 { ok: true, categories: [...] }`
- `POST /api/events/enquiries` (`requireAuth`) → `201 { ok: true, enquiry }` (`409` on 30s duplicate)
- `GET /api/customer/event-enquiries` (`requireAuth`) → `200 { ok: true, enquiries }`
- `GET /api/customer/event-enquiries/:id` (`requireAuth`) → `200 { ok: true, enquiry }` (`404` if not owned)
- `GET /api/customer/quotations` (`requireAuth`) → `200 { ok: true, quotations }` (excludes `Draft`)
- `PATCH /api/customer/quotations/:id/respond` (`requireAuth`) → `{ status: 'Viewed' | 'Approved' | 'Rejected' }`
- `GET /api/customer/event-bookings` (`requireAuth`) → `200 { ok: true, bookings }`
- `GET /api/customer/event-bookings/:id` (`requireAuth`) → `200 { ok: true, booking }`
- `GET /api/customer/event-bookings/:id/progress` (`requireAuth`) → `200 { ok: true, progress }`

## Admin Endpoints (`backend/admin-server/eventRoutes.js`)
- `GET /api/admin/event-enquiries` (`requireRole('admin')`)
- `GET /api/admin/event-enquiries/:id` (`requireRole('admin')`)
- `GET /api/admin/rms` (`requireRole('admin')`)
- `POST /api/admin/event-enquiries/:id/assign-rm` (`requireRole('admin')`) → `{ rmUserId, region, adminNote }`
- `GET /api/admin/event-bookings` (`requireRole('admin')`)
- `GET /api/admin/event-metrics` (`requireRole('admin')`)

## RM Endpoints (`backend/rm-server/eventRoutes.js`)
- `GET /api/rm/event-enquiries`, `GET /api/rm/event-enquiries/:id` (`requireRole('rm', 'admin')`)
- `GET /api/rm/followups`, `POST /api/rm/event-enquiries/:id/followups`, `PATCH /api/rm/followups/:id`
- `GET /api/rm/tasks`, `POST /api/rm/tasks`, `PATCH /api/rm/tasks/:id`
- `GET /api/rm/communications`, `POST /api/rm/event-enquiries/:id/communications`
- `GET /api/rm/quotations`, `POST /api/rm/event-enquiries/:id/quotations`, `PATCH /api/rm/quotations/:id`
- `POST /api/rm/event-enquiries/:id/confirm-booking`
- `GET /api/rm/event-bookings`, `PATCH /api/rm/event-bookings/:id/progress`
