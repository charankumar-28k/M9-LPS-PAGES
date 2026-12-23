# Memories 9 — Page-to-Database Mapping

| App | Page / Component | Target PostgreSQL Tables | Operations |
| :--- | :--- | :--- | :--- |
| **Customer Portal** | `LoginPage`, `SignupPage`, `ForgotPasswordPage`, `OtpVerificationPage` | `auth.users`, `profiles`, `user_roles` | Auth + auto-provisioned `customer` role |
| **Customer Portal** | `ProfilePage` | `profiles` | `SELECT`, `UPDATE` own profile |
| **Customer Portal** | `AddressesPage` | `customer_addresses` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` own addresses |
| **Customer Portal** | `EnquiriesPage`, `BookingsPage` | `event_enquiries`, `quotations` (non-Draft), `event_bookings`, `booking_progress` | `SELECT` own records, `UPDATE` quotation response (`Viewed\|Approved\|Rejected`) |
| **Customer Portal** | `OrdersPage` | `product_orders`, `product_order_items`, `product_order_progress`, `deliveries` | `SELECT` own orders & tracking |
| **Customer Portal** | `MemoriesPage` | `galleries`, `media_assets` | `SELECT` published galleries & signed URLs |
| **Customer Portal** | `LoyaltyPage` | `loyalty_ledger` | `SELECT` own points ledger |
| **Customer Portal** | `NotificationsPage`, `SupportPage` | `notifications`, `support_tickets` | `SELECT`/`UPDATE` read state; `INSERT`/`SELECT` tickets |
| **Event Booking (`/m9/`)** | `LandingPage`, `ServicesPage`, `PackagePage` | `event_categories` | Public `SELECT` active categories & services |
| **Event Booking (`/m9/`)** | `CustomerDetailsPage`, `RequirementsPage` | `event_enquiries`, `event_venues` | `INSERT` enquiry (`status='New'`, no RM assigned) |
| **Products Store (`/products/`)** | `HomePage`, `ShopPage`, `CollectionsPage`, `ProductDetailsPage` | `product_categories`, `products`, `product_variants` | Public `SELECT` available catalog |
| **Products Store (`/products/`)** | `ProductCustomizePage`, `CartPage` | `carts`, `cart_items`, `media_assets` | `SELECT`/`INSERT`/`UPDATE`/`DELETE` own cart & private upload refs |
| **Products Store (`/products/`)** | `CheckoutPage`, `PaymentPage`, `OrderConfirmationPage` | `product_orders`, `product_order_items`, `payment_transactions` | `INSERT` pending order & pending payment (verified server-side) |
| **Admin Portal (`/admin/`)** | `DashboardOverview`, `OrdersPage`, `BookingsPage` | `event_enquiries`, `rm_assignments`, `event_bookings`, `product_orders`, `pm_assignments` | `SELECT` all, `INSERT`/`UPDATE` manual `rm_assignments` & `pm_assignments` |
| **Admin Portal (`/admin/`)** | `ProductsPage`, `UsersPage`, `RolesPage`, `PaymentsPage`, `ActivityLogsPage` | `products`, `event_categories`, `profiles`, `user_roles`, `payment_transactions`, `audit_logs`, `status_history` | Admin management & read-only audit inspection |
| **RM Portal (`/rm/`)** | `EnquiryManagementPage`, `EnquiryDetailsPage` | `event_enquiries`, `rm_assignments`, `rm_communications` | `SELECT`/`UPDATE` only assigned enquiries |
| **RM Portal (`/rm/`)** | `FollowUpsPage`, `TasksPage`, `QuotationsPage` | `rm_followups`, `rm_tasks`, `quotations`, `quotation_items` | Manage assigned follow-ups, tasks, Draft/Sent quotations |
| **RM Portal (`/rm/`)** | `BookingsPage`, `BookingTrackPage` | `event_bookings`, `booking_progress`, `status_history` | Manage assigned bookings & 8-stage progress |
| **PM Portal (`/rm/pm-*`)** | `PmOrdersPage`, `PmProductionPage`, `PmDeliveriesPage`, `PmCatalogPage` | `product_orders`, `pm_assignments`, `product_order_progress`, `production_jobs`, `quality_checks`, `deliveries`, `products` | Manage 10-stage fulfilment, QC, courier/tracking, catalog |
