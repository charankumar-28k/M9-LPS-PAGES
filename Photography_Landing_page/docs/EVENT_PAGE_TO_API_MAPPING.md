# Memories 9 — Event Page-to-API-to-Database Mapping

| App | Page / Component | API Endpoint | Database Tables |
| :--- | :--- | :--- | :--- |
| **Events (`/m9/`)** | `LandingPage.jsx`, `ServicesPage.jsx` | `GET /api/events/categories` | `event_categories` |
| **Events (`/m9/`)** | `RequirementsPage.jsx` | `POST /api/events/enquiries` | `event_venues`, `event_enquiries` |
| **Customer (`/`)** | `EnquiriesPage.jsx` | `GET /api/customer/event-enquiries`, `GET /api/customer/quotations`, `PATCH /api/customer/quotations/:id/respond` | `event_enquiries`, `quotations`, `quotation_items` |
| **Customer (`/`)** | `BookingsPage.jsx` | `GET /api/customer/event-bookings`, `GET /api/customer/event-bookings/:id/progress` | `event_bookings`, `booking_progress` |
| **Admin (`/admin/`)** | `OrdersTab.jsx` | `GET /api/admin/event-enquiries`, `GET /api/admin/rms`, `POST /api/admin/event-enquiries/:id/assign-rm` | `event_enquiries`, `rm_assignments`, `user_roles`, `profiles`, `notifications`, `audit_logs` |
| **Admin (`/admin/`)** | `BookingsPage.jsx`, `DashboardOverview.jsx` | `GET /api/admin/event-bookings`, `GET /api/admin/event-metrics` | `event_bookings`, `booking_progress`, `event_enquiries`, `rm_assignments`, `quotations` |
| **Operations (`/rm/`)** | `AppContext.jsx` (RM pages) | `GET /api/rm/event-enquiries`, `/api/rm/followups`, `/api/rm/tasks`, `/api/rm/communications`, `/api/rm/quotations`, `/api/rm/event-bookings` | `event_enquiries`, `rm_followups`, `rm_tasks`, `rm_communications`, `quotations`, `quotation_items`, `event_bookings`, `booking_progress` |
