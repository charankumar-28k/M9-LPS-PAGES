# Memories 9 — Complete Project Knowledge Base (Chatbot Training Document)

**Platform:** Memories 9 (Photography Studio, Event Booking & Handcrafted Photo Keepsakes Platform)  
**Tech Stack:** React 19 / Vite (5 Frontend Apps) · Node.js / Express (2 Backend API Servers) · Supabase (PostgreSQL, Auth, Row-Level Security, Realtime, Storage)  
**Currency:** INR (`₹`)  

---

## 1. System Architecture & Topology

Memories 9 is a unified monorepo with **5 React/Vite frontends**, **2 Express backend microservices**, and a **shared Supabase PostgreSQL database**.

### Local Development Topology (`npm run dev` via `dev.mjs`)
- **Main Vite Host (`http://localhost:5173`)** — serves `frontend/customer` at `/` and mounts the other 4 built sub-apps via `vite.config.js`:
  - `/` → **Customer Atelier & Dashboard** (`frontend/customer`)
  - `/m9/` → **Event Photography Booking Portal** (`frontend/events/dist`)
  - `/products/` → **Photo Keepsakes & Products Store** (`frontend/products/dist`)
  - `/admin/` → **Studio Admin Panel** (`frontend/admin/dist`)
  - `/rm/` → **RM & PM Operations Portal** (`frontend/operations/dist`)
- **Admin & Customer API Server (`http://localhost:4101`)** — `backend/admin-server/index.js`
  - Handles `/api/admin/*`, `/api/events/*`, `/api/products/*`, `/api/payments/*`, `/api/media/*`, `/api/customer/*`.
- **RM & PM Operations API Server (`http://localhost:4102`)** — `backend/rm-server/index.js`
  - Handles `/api/rm/*`, `/api/pm/*`.

### Build & Test Commands
- `npm run dev` — Starts `admin-server` (4101), `rm-server` (4102), and Vite (5173).
- `npm run build:all` — Builds all 5 frontends (`events`, `products`, `admin`, `operations`, `customer`) and copies sub-apps into `dist/`.
- `npm test` — Runs `node --test tests/integration/*.test.mjs`.

---

## 2. Frontend Portals & Routes

### A. Customer Portal (`frontend/customer`, mounted at `/`)
- **Overview & Navigation:** Customer Atelier home, links to `/m9/` (Events App) and `/products/` (Products App), plus authenticated dashboard tabs:
  - **User Dashboard** (`OverviewPage.jsx`) — Summary of enquiries, bookings, orders, loyalty points.
  - **My Profile** (`ProfilePage.jsx`) — View/edit customer profile.
  - **My Enquiries** (`EnquiriesPage.jsx`) — Lists customer's `event_enquiries` and non-Draft `quotations` in real time. Under **View Details**, customers can view the quotation breakdown and click **Download PDF** (view/download only; if an RM deletes a quotation, it is removed here too).
  - **My Bookings** (`BookingsPage.jsx`) — Lists confirmed `event_bookings` and live **8-stage event progress** (`booking_progress`).
  - **My Orders** (`OrdersPage.jsx`) — Lists `product_orders`, fulfilment stages, and delivery tracking.
  - **My Memories** (`MemoriesPage.jsx`) — Delivered event galleries and media assets (`galleries`, `media_assets`).
  - **My Loyalty** (`LoyaltyPage.jsx`) — Loyalty points ledger (`loyalty_ledger`).
  - **My Addresses** (`AddressesPage.jsx`) — Saved shipping addresses (`customer_addresses`).
  - **Support** (`SupportPage.jsx`) — Raise and track `support_tickets`.

### B. Event Photography Booking Portal (`frontend/events`, mounted at `/m9/`)
- Displays active `event_categories` (Wedding, Pre-Wedding, Engagement, Maternity, Birthday, Corporate, etc.).
- Allows authenticated customers to select services, venue/city, event date, guest count, package tier (`budget`, `premium`, `elite`, `luxury`), budget, and special requirements, submitting via `POST /api/events/enquiries`.

### C. Products Storefront (`frontend/products`, mounted at `/products/`)
- Displays `products` and `product_variants` (photo albums, frames, keepsakes).
- Supports customer-isolated cart (`carts`, `cart_items`), checkout (`POST /api/products/checkout`), and payment initiation (`POST /api/payments/initiate`).

### D. Admin Panel (`frontend/admin`, mounted at `/admin/`)
Protected by Supabase Auth + `admin` role (`frontend/admin/src/routes/AppRoutes.jsx`):
- `/` — `DashboardOverview` (studio KPIs, recent activity)
- `/orders` — `OrdersPage` / `OrdersTab` (view all event enquiries & product orders; manually assign/reassign RMs via `POST /api/admin/event-enquiries/:id/assign-rm`)
- `/users` & `/roles` — `UsersPage` (Team & Roles: create/manage **Relationship Managers** and **Product Managers** with `employee_id`, email, password, region)
- `/rm-dashboard` — `RmDashboardPage` (read-only oversight of RM assignments, task checklists, and progress stages)
- `/businesses` — `BusinessesPage` (event categories & venues)
- `/products` — `ProductsPage` (product catalogue CRUD)
- `/bookings` — `BookingsPage` (all confirmed event bookings)
- `/payments` — `PaymentsPage` (payment transactions ledger)
- `/analytics` — `AnalyticsPage` (enquiries, bookings, orders, verified revenue, task completion)
- `/support` — `SupportPage` (manage customer support tickets)
- `/notifications` — `NotificationsPage`
- `/activity-logs` — `ActivityLogsPage` (`audit_logs` + `status_history`)
- `/settings` — `SettingsPage` (`system_settings`)

### E. Operations Portal — RM & PM (`frontend/operations`, mounted at `/rm/`)
Single sign-in at `/rm/login` with **Relationship Manager** and **Product Manager** tabs (`AuthContext.jsx`):
- **Login:** Supports **Email + Password** (`supabase.auth.signInWithPassword`) OR **Employee ID + Password** (e.g. `RM-101`, `PM-201`) via `POST /api/rm/auth/login-with-id`. Displays the staff member's `full_name` created by Admin in the header (`Welcome back, <name>!`).
- **RM Routes (`allowedRoles: ['RM', 'Admin']`):**
  - `/rm-dashboard` — KPI cards (**New Enquiries**, **Confirmed Bookings**, **Pending Follow-ups**, **Total Enquiries**, **Quotations Sent**, **Conversion Rate**), Recent Enquiries table, Upcoming Event, Follow-up reminders.
  - `/enquiries` & `/my-enquiries` — **Assigned Enquiries** (filtered by RLS to only enquiries assigned to the logged-in RM; create/view/delete quotations, schedule follow-ups, update status).
  - `/enquiries/:id` — Full enquiry brief, services, venue, assigned RM, status control.
  - `/follow-ups` — **Customer Management** (pending/completed/overdue follow-ups, manual 4-item verification checklist, payment proof upload & verification, manual **Confirm Booking** button).
  - `/bookings` & `/booking-calendar` — **Booking Management** (Confirmed & Delivered event bookings).
  - `/bookings/:id/track` — **8-stage event progress tracker**.
  - `/customers` — Customer directory.
  - `/communications` — Chronological communication log (Phone, WhatsApp, Email, User Dashboard).
  - `/tasks` — RM reminders & tasks.
  - `/reports` — RM conversion & revenue analytics.
  - `/notifications`, `/profile`, `/settings`.
- **PM Routes (`allowedRoles: ['PM', 'Admin']`):**
  - `/pm-dashboard`, `/pm-orders`, `/pm-production`, `/pm-deliveries`, `/pm-catalog`, `/pm-analytics`.

---

## 3. Authentication, Roles & Security Model

- **Identity Provider:** Supabase Auth (`auth.users`) paired with `public.profiles` and `public.user_roles`.
- **Authoritative Roles (`public.user_roles`):**
  - `customer` — Customer portal, `/m9/`, `/products/`.
  - `rm` — Relationship Manager (`/rm/` RM workspace).
  - `pm` — Product Manager (`/rm/` PM workspace).
  - `admin` — Studio Admin (`/admin/`).
- **Backend Verification (`backend/shared/authMiddleware.js`):**
  - Every protected endpoint requires `Authorization: Bearer <supabase_jwt>`.
  - `requireAuth` verifies the JWT via `supabase.auth.getUser(token)`, checks `profiles.availability_status !== 'Inactive'`, and loads active roles from `public.user_roles` (never trusts client headers or `user_metadata`).
  - `requireRole(...allowedRoles)` enforces RBAC.
  - User-scoped Supabase client (`createSupabaseUserClient(token)`) passes the caller's JWT to PostgreSQL so **Row-Level Security (RLS)** is enforced at the database layer.
- **Legacy Sync Endpoints:** Disabled with HTTP `410` in production or when connected to remote Supabase (`disableLegacyInProduction`).

---

## 4. Complete Backend API Reference

### A. Admin & Customer Server (`backend/admin-server`, Port `4101`)

| Method & Path | Auth / Role | Purpose |
| --- | --- | --- |
| `GET /api/admin/health` | Public | Health check for service, storage mode, and Supabase connectivity |
| `GET /api/admin/auth/me` | `requireAuth` | Return verified caller identity & roles |
| `GET /api/admin/staff` | `admin` | List active/all staff profiles (`admin`, `rm`, `pm`) and roles |
| `POST /api/admin/staff` | `admin` | Provision new RM/PM/Admin user (`email`, `fullName`, `role`, `employeeId`, `region`, `branch`, `password` >= 6 chars) |
| `PATCH /api/admin/staff/:userId/roles` | `admin` | Enable/disable staff role or deactivate account |
| `GET /api/admin/rms` | `admin` | List active Relationship Managers for assignment dropdown |
| `GET /api/admin/event-enquiries` | `admin` | List all event enquiries with active RM assignment |
| `GET /api/admin/event-enquiries/:id` | `admin` | Get single event enquiry + assignments |
| `POST /api/admin/event-enquiries/:id/assign-rm` | `admin` | Manually assign/reassign an RM (deactivates prior assignment, keeps status `New` if `New`, notifies RM) |
| `GET /api/admin/event-bookings` | `admin` | List all event bookings & progress |
| `GET /api/admin/event-metrics` | `admin` | Event pipeline metrics |
| `GET /api/admin/rm-assignments` | `admin` | List active RM assignments for Admin RM oversight |
| `GET /api/admin/rm-tasks` | `admin` | List RM tasks across enquiries |
| `GET /api/admin/event-categories` | `admin` | List all event categories |
| `POST /api/admin/event-categories` | `admin` | Create event category |
| `PATCH /api/admin/event-categories/:id` | `admin` | Update event category |
| `GET /api/admin/products` | `admin` | List all products & variants |
| `POST /api/admin/products` | `admin` | Create product & default variant |
| `PATCH /api/admin/products/:id` | `admin` | Update product |
| `GET /api/admin/product-orders` | `admin` | List all product orders |
| `GET /api/admin/product-metrics` | `admin` | Product order metrics |
| `GET /api/admin/support-tickets` | `admin` | List customer support tickets |
| `PATCH /api/admin/support-tickets/:id` | `admin` | Update ticket status, priority, or assignee |
| `GET /api/admin/notifications` | `admin` | List admin notifications |
| `PATCH /api/admin/notifications/:id/read` | `admin` | Mark admin notification read |
| `GET /api/admin/activity-logs` | `admin` | Merged `audit_logs` + `status_history` |
| `GET /api/admin/analytics` | `admin` | Studio analytics (enquiries, bookings, orders, revenue, tasks) |
| `GET /api/admin/settings` | `admin` | Read `system_settings` |
| `PATCH /api/admin/settings` | `admin` | Update `system_settings` & admin profile |
| `GET /api/admin/payment-transactions` | `admin` | List payment transactions |
| `GET /api/events/categories` | Public | List active event categories for `/m9/` |
| `POST /api/events/enquiries` | `requireAuth` | Submit new customer event enquiry (30s duplicate guard) |
| `GET /api/customer/profile` | `requireAuth` | Get customer profile & addresses |
| `PATCH /api/customer/profile` | `requireAuth` | Update customer profile |
| `GET /api/customer/event-enquiries` | `requireAuth` | List customer's own event enquiries |
| `GET /api/customer/event-enquiries/:id` | `requireAuth` | Get customer's single event enquiry |
| `GET /api/customer/quotations` | `requireAuth` | List customer's non-Draft quotations + items |
| `PATCH /api/customer/quotations/:id/respond` | `requireAuth` | Record customer quotation response (`Viewed`, `Approved`, `Rejected`) |
| `GET /api/customer/event-bookings` | `requireAuth` | List customer's event bookings + 8-stage progress |
| `GET /api/customer/event-bookings/:id` | `requireAuth` | Get single customer booking |
| `GET /api/customer/event-bookings/:id/progress` | `requireAuth` | Get 8-stage progress for a booking |
| `GET /api/customer/notifications` | `requireAuth` | List customer notifications |
| `PATCH /api/customer/notifications/:id/read` | `requireAuth` | Mark notification read |
| `GET /api/customer/support-tickets` | `requireAuth` | List customer's support tickets |
| `POST /api/customer/support-tickets` | `requireAuth` | Create new support ticket |
| `GET /api/customer/loyalty` | `requireAuth` | Get customer loyalty ledger & balance |
| `GET /api/products/catalog` | Public | List active products & variants |
| `GET /api/customer/cart` | `requireAuth` | Get customer's cart & items |
| `POST /api/customer/cart/items` | `requireAuth` | Add/update item in cart |
| `DELETE /api/customer/cart/items/:itemId` | `requireAuth` | Remove item from cart |
| `POST /api/products/checkout` | `requireAuth` | Create `product_orders` from cart or direct items |
| `GET /api/customer/product-orders` | `requireAuth` | List customer's product orders |
| `GET /api/customer/product-orders/:id/progress` | `requireAuth` | Get product order fulfilment stages |
| `POST /api/payments/initiate` | `requireAuth` | Initiate payment transaction |
| `GET /api/payments/:id/status` | `requireAuth` | Check payment status |
| `POST /api/payments/webhook` | Webhook | Payment provider webhook handler |
| `GET/POST /api/media/*` | Authenticated | Media upload URLs, gallery listing, and signed download URLs (`mediaRoutes.js`) |

### B. RM & PM Operations Server (`backend/rm-server`, Port `4102`)

| Method & Path | Auth / Role | Purpose |
| --- | --- | --- |
| `GET /api/rm/health` | Public | Service & Supabase health check |
| `GET /api/rm/auth/me` | `requireAuth` | Verify caller token & roles |
| `POST /api/rm/auth/login-with-id` | Public | Sign in using `profiles.employee_id` + password (returns Supabase session) |
| `GET /api/rm/ops/check` | `admin`, `rm`, `pm` | Verify operations role access |
| `GET /api/rm/event-enquiries` | `rm`, `admin` | List enquiries assigned to RM (RLS-enforced via `is_assigned_rm`) with `assignedRm` profile info |
| `GET /api/rm/event-enquiries/:id` | `rm`, `admin` | Full enquiry detail + followups, tasks, communications, quotations, booking |
| `PATCH /api/rm/event-enquiries/:id` | `rm`, `admin` | Update status (`New`, `Contacted`, `Follow-up Required`, `Quotation Sent`, `Negotiation`, `Confirmed`, `Cancelled`) |
| `GET /api/rm/followups` | `rm`, `admin` | List RM follow-ups |
| `POST /api/rm/event-enquiries/:id/followups` | `rm`, `admin` | Schedule follow-up |
| `PATCH /api/rm/followups/:id` | `rm`, `admin` | Update follow-up status/notes |
| `GET /api/rm/tasks` | `rm`, `admin` | List RM tasks |
| `POST /api/rm/tasks` | `rm`, `admin` | Create RM task |
| `PATCH /api/rm/tasks/:id` | `rm`, `admin` | Toggle/update RM task |
| `GET /api/rm/communications` | `rm`, `admin` | List RM communication logs |
| `POST /api/rm/event-enquiries/:id/communications` | `rm`, `admin` | Log Phone/WhatsApp/Email/SMS/Internal communication |
| `GET /api/rm/quotations` | `rm`, `admin` | List quotations + `quotation_items` |
| `POST /api/rm/event-enquiries/:id/quotations` | `rm`, `admin` | Create quotation (`Draft` or `Sent`); if `Sent`, updates enquiry to `Quotation Sent` & notifies customer |
| `PATCH /api/rm/quotations/:id` | `rm`, `admin` | Update quotation (`Draft`, `Sent`, `Approved`, `Expired`) |
| `DELETE /api/rm/quotations/:id` | `rm`, `admin` | Delete quotation and revert enquiry status from `Quotation Sent` to `Contacted` |
| `POST /api/rm/event-enquiries/:id/confirm-booking` | `rm`, `admin` | Confirm booking, create `event_bookings` + 8 `booking_progress` rows, set enquiry `Confirmed`, notify customer |
| `GET /api/rm/event-bookings` | `rm`, `admin` | List RM event bookings + `booking_progress` |
| `PATCH /api/rm/event-bookings/:id/progress` | `rm`, `admin` | Advance/update one of the 8 event stages (sequentially enforced) |
| `GET /api/pm/orders` | `pm`, `admin` | List product orders for PM fulfilment |
| `GET /api/pm/orders/:id` | `pm`, `admin` | Single product order detail |
| `PATCH /api/pm/orders/:id/progress` | `pm`, `admin` | Update product order fulfilment stage |
| `POST /api/pm/orders/:id/production` | `pm`, `admin` | Create/update `production_jobs` |
| `POST /api/pm/orders/:id/quality-check` | `pm`, `admin` | Record `quality_checks` |
| `POST /api/pm/orders/:id/delivery` | `pm`, `admin` | Create `deliveries` dispatch record |
| `PATCH /api/pm/deliveries/:id` | `pm`, `admin` | Update courier/tracking/delivery status |

---

## 5. Supabase Database Schema (37 Tables)

Defined in `supabase/migrations/`:

1. **Identity & Roles (`20261221084501_identity_and_roles.sql`)**
   - `profiles` — `id` (UUID, PK = `auth.users.id`), `email`, `full_name`, `phone`, `employee_id`, `region`, `branch`, `availability_status` (`Available` | `Busy` | `Inactive`), `avatar_url`.
   - `user_roles` — `user_id`, `role` (`customer` | `rm` | `pm` | `admin`), `is_active`, `assigned_by`.
   - `customer_addresses` — Saved customer shipping addresses.

2. **Event Management (`20261221084502_event_management.sql`)**
   - `event_categories` — Public event photography categories & `services_catalog` (JSONB).
   - `event_venues` — `name`, `address_line`, `city`, `state`, `pincode`, `capacity`.
   - `event_enquiries` — `enquiry_number` (`ENQ-YYYY-XXXX`), `customer_id`, `venue_id`, `customer_name`, `email`, `phone`, `city`, `event_type`, `event_date`, `venue_name`, `guest_count`, `package_type` (`budget`|`premium`|`elite`|`luxury`), `budget_tier`, `budget_amount`, `selected_services`, `selected_features`, `status` (`New` | `Contacted` | `Follow-up Required` | `Quotation Sent` | `Negotiation` | `Confirmed` | `Cancelled`), `priority` (`Low`|`Medium`|`High`), `source`, `received_date`.
   - `rm_assignments` — Manual Admin assignment (`enquiry_id`, `rm_user_id`, `assigned_by`, `region`, `admin_note`, `is_active`). Unique partial index `uq_rm_assignments_active_enquiry` ensures at most **one active RM per enquiry**.
   - `rm_followups` — Scheduled follow-ups (`Pending` | `Completed` | `Cancelled` | `Rescheduled`).
   - `rm_tasks` — RM checklist/reminder tasks.
   - `rm_communications` — Communication log (`Phone`, `WhatsApp`, `Email`, `SMS`, `Internal`).
   - `quotations` — `quotation_number` (`QTN-YYYY-XXXX`), `enquiry_id`, `customer_id`, `created_by_rm_id`, `title`, `status` (`Draft`|`Sent`|`Viewed`|`Approved`|`Rejected`|`Expired`), `subtotal_amount`, `discount_amount`, `tax_amount`, `total_amount`, `notes`, `terms`, `sent_at`, `approved_at`.
   - `quotation_items` — Line items (`item_name`, `description`, `quantity`, `unit_price`, `total_price`).
   - `event_bookings` — `booking_number` (`BK-YYYY-XXXX`), `enquiry_id` (unique), `quotation_id`, `customer_id`, `assigned_rm_id`, `total_package_amount`, `advance_amount`, `balance_due`, `verification_status` (`Pending`|`Payment Verified`|`Confirmed Booking`), `status` (`Confirmed`|`In Progress`|`Completed`|`Cancelled`).
   - `booking_progress` — **Exact 8 stages** per booking:
     1. `bookingConfirmed`
     2. `advancePaid`
     3. `locationChecked`
     4. `teamArrived`
     5. `photoEditing`
     6. `albumWork`
     7. `readyToDeliver`
     8. `delivered`

3. **Product Management (`20261221084503_product_management.sql`)**
   - `product_categories`, `products`, `product_variants`
   - `carts`, `cart_items`
   - `product_orders`, `product_order_items`
   - `pm_assignments`, `product_order_progress`

4. **Payments & Fulfilment (`20261221084504_payments_and_fulfilment.sql`)**
   - `payment_transactions`, `payment_webhook_events`
   - `production_jobs`, `quality_checks`, `deliveries`

5. **Shared Operations, Media & Settings (`20261221084505_shared_operations_and_media.sql`, `20261222112500_system_settings.sql`)**
   - `workflow_stages` — Seeded stage definitions for `event_booking` (8 stages) and `product_order`.
   - `status_history`, `audit_logs` — Immutable audit trail.
   - `media_assets`, `galleries` — Customer photo/video galleries & deliverables.
   - `notifications` — Role/user-targeted notifications.
   - `support_tickets` — Customer support tickets.
   - `loyalty_ledger` — Customer loyalty points.
   - `system_settings` — Global studio settings (`platform_name`, `support_email`, `currency`, `maintenance_mode`, etc.).

### Key RLS Policies (`20261221084507_rls_and_grants.sql` & `20261221090235_security_hardening.sql`)
- `event_enquiries`: Customers see only their own (`customer_id = auth.uid()`); Admin sees all; RMs see **only** enquiries where `public.is_assigned_rm(id)` is true.
- `quotations`: Customers see only non-`Draft` quotations belonging to them (`customer_id = auth.uid() AND status <> 'Draft'`).
- `event_bookings` & `booking_progress`: Customers see their own; RMs see their assigned bookings; Admins see all.

---

## 6. End-to-End Business Pipelines

### Pipeline 1: Event Photography Booking (Customer → Admin → RM → Customer)
1. **Enquiry Submission:** Customer submits an event enquiry on `/m9/` (`POST /api/events/enquiries`). Saved in `event_enquiries` with `status = 'New'`, unassigned.
2. **Manual RM Assignment:** Admin reviews unassigned enquiries in `/admin/orders`, selects an active RM, and assigns (`POST /api/admin/event-enquiries/:id/assign-rm`).
   - Enquiry **remains `status = 'New'`** so it appears in the RM's **New Enquiries** counter until the RM contacts the client.
3. **RM Quotation:** In `/rm/my-enquiries`, the RM creates & sends a quotation (`POST /api/rm/event-enquiries/:id/quotations` with `status = 'Sent'`).
   - Enquiry status updates to `Quotation Sent`.
   - Customer immediately receives it under **My Enquiries → View Details** on `/` and can **Download PDF** (view/download only; no approve button on customer side).
   - If the RM deletes a quotation (`DELETE /api/rm/quotations/:id`), it is deleted from Supabase and disappears from the Customer's **My Enquiries** page; RM can only download the PDF **after** sending.
4. **Payment Verification & Booking Confirmation:**
   - In `/rm/follow-ups` (**Customer Management**), the RM completes the 4-item manual verification checklist, records & verifies the advance payment, and clicks **Confirm Booking** (`POST /api/rm/event-enquiries/:id/confirm-booking`).
   - Creates `event_bookings` + 8 `booking_progress` rows, sets enquiry status to `Confirmed`, moves the record into **Booking Management** (`/rm/bookings`), and notifies the customer (`/bookings`).
5. **8-Stage Delivery Tracking:** RM advances stages sequentially (`PATCH /api/rm/event-bookings/:id/progress`) from `bookingConfirmed` through `delivered`, reflected live in Customer **My Bookings**.

### Pipeline 2: Photo Keepsake Products (Customer → PM → Delivery)
1. Customer browses `/products/`, adds items to cart (`carts`/`cart_items`), and checks out (`POST /api/products/checkout`).
2. Online payment gateway integration is currently **deferred** (manual/simulated verification supported).
3. Paid product orders enter the **PM Queue** (`/rm/pm-orders`), where the Product Manager tracks `production_jobs`, `quality_checks`, and `deliveries` (`POST/PATCH /api/pm/orders/:id/*`).

---

## 7. Realtime & Storage

- **Realtime (`shared/realtime/realtimeConfig.js` & `useRealtimeSubscription.js`):** Subscribes to `postgres_changes` on `event_enquiries`, `rm_assignments`, `quotations`, `event_bookings`, `booking_progress`, `product_orders`, `product_order_progress`, `notifications`, `support_tickets`, `media_assets`, `galleries` so all portals refresh automatically.
- **Storage (`shared/storage/` & `mediaRoutes.js`):** Uses Supabase Storage buckets for payment proofs, product imagery, and customer event galleries via signed URLs.

---

## 8. Chatbot Training Guidelines & Guardrails

- **Role Awareness:** Never expose Admin or RM internal notes, Draft quotations, or other customers' data to a customer user.
- **Payment Status:** Online payment gateway is **deferred**; advance payments for events are verified manually by the RM/Admin using transaction references and proof uploads.
- **Enquiry Status Meanings (for Customer explanations):**
  - `New` — Enquiry received, awaiting initial RM contact.
  - `Contacted` — RM has reached out or begun reviewing the brief.
  - `Follow-up Required` — RM has scheduled a follow-up call/message.
  - `Quotation Sent` — RM has shared a quotation; visible under **My Enquiries → View Details** with a **Download PDF** option.
  - `Confirmed` — Advance payment & checklist verified; moved to **My Bookings** with live 8-stage tracking.
- **Staff Login Help:** RMs and PMs sign in at `/rm/` using either their studio **Email** or **Employee ID** (e.g. `RM-101`, `PM-201`) created by Admin in **Team & Roles** (`/admin/users`).
