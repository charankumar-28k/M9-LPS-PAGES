# Memories 9 — Event Backend Architecture (Phase 06)

## 1. Modular Backend Design
- `backend/admin-server/eventRoutes.js`: Handles public `GET /api/events/categories`, authenticated customer routes (`POST /api/events/enquiries`, `/api/customer/*`), and Admin-only routes (`/api/admin/event-enquiries`, `/api/admin/rms`, `/api/admin/event-enquiries/:id/assign-rm`, `/api/admin/event-bookings`, `/api/admin/event-metrics`).
- `backend/rm-server/eventRoutes.js`: Handles RM/Admin routes (`/api/rm/event-enquiries`, `/api/rm/followups`, `/api/rm/tasks`, `/api/rm/communications`, `/api/rm/quotations`, `/api/rm/event-enquiries/:id/confirm-booking`, `/api/rm/event-bookings`, `/api/rm/event-bookings/:id/progress`).
- **RLS-First Execution:** All ordinary customer, Admin, and RM queries execute via `req.supabaseUser` (user-scoped JWT client) so PostgreSQL RLS policies (`is_assigned_rm`, `is_admin`, `customer_id = auth.uid()`) are enforced at the database layer.
- **Vite Dev Proxies:** `vite.config.js`, `frontend/customer/vite.config.js`, and `frontend/events/vite.config.js` proxy `/api/events` and `/api/customer` to `127.0.0.1:4101` alongside `/api/admin` (`4101`) and `/api/rm` (`4102`), matching production relative `/api/*` routing on Vercel.
