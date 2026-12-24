# COMPLETE FEATURE CONNECTIVITY MATRIX

**Date:** 2026-12-21  
**Legend:** `CONNECTED` = Frontend wired to authenticated/public backend API & Supabase DB; `DEFERRED` = Explicitly deferred by developer.

| Portal | Feature | Frontend Source | Backend / DB Route | Status |
|---|---|---|---|---|
| Customer | Auth (Register/Login/Session) | `shared/auth/supabaseAuth.js` | Supabase Auth (`m9-customer-auth`) | `CONNECTED` |
| Customer | Overview & Metrics | `frontend/customer/src/dashboard/pages/OverviewPage.jsx` | `/api/customer/*` + Realtime | `CONNECTED` |
| Customer | Profile & Photo | `ProfilePage.jsx` | `/api/customer/profile` + `customer-uploads` | `CONNECTED` |
| Customer | Saved Addresses | `AddressesPage.jsx` | `/api/customer/addresses` | `CONNECTED` |
| Customer | Enquiries & Quotations | `EnquiriesPage.jsx` | `/api/customer/event-enquiries`, `/api/customer/quotations` | `CONNECTED` |
| Customer | Event Bookings & 8-Stage Tracker | `BookingsPage.jsx` | `/api/customer/event-bookings` | `CONNECTED` |
| Customer | Product Orders & 10-Stage Tracker | `OrdersPage.jsx` | `/api/customer/product-orders` | `CONNECTED` |
| Customer | Memories Galleries | `MemoriesPage.jsx` | `GET /api/customer/galleries` + Signed URL | `CONNECTED` |
| Customer | Support & Loyalty | `SupportPage.jsx`, `OverviewPage.jsx` | `/api/customer/support-tickets`, `/api/customer/loyalty` | `CONNECTED` |
| Events | Categories & Enquiry Submission | `frontend/events/src/pages/RequirementsPage.jsx` | `GET /api/events/categories`, `POST /api/events/enquiries` | `CONNECTED` |
| Products | Catalogue & Variants | `adminCatalogSync.js`, `ShopPage.jsx` | `GET /api/products` | `CONNECTED` |
| Products | Personalisation Photo Upload | `StoreContext.jsx` | `POST /api/media/authorize-upload` -> Storage -> `/finalize` | `CONNECTED` |
| Products | Cart & Checkout (Pending Order) | `StoreContext.jsx`, `PaymentPage.jsx` | `/api/customer/cart`, `POST /api/products/orders` | `CONNECTED` |
| Payments | Online Payment Gateway | `PaymentPage.jsx` | `POST /api/payments/webhook` (`503`) | `DEFERRED` |
| Admin | Overview KPIs | `DashboardOverview.jsx` | `/api/admin/event-metrics`, `/api/admin/product-metrics`, `/api/admin/staff` | `CONNECTED` |
| Admin | RM & PM Staff Provisioning | `UsersPage.jsx` | `GET/POST /api/admin/staff` | `CONNECTED` |
| Admin | Enquiries & Manual RM Assignment | `OrdersTab.jsx` | `/api/admin/event-enquiries`, `assign-rm` | `CONNECTED` |
| Admin | Product Catalogue & Orders | `ProductsPage.jsx`, `OrdersTab.jsx` | `/api/admin/products`, `/api/admin/product-orders` | `CONNECTED` |
| Operations (RM) | Enquiries, Follow-ups, Tasks, Comms, Quotations, Bookings, 8-Stage Progress | `frontend/operations/src/context/AppContext.jsx` | `/api/rm/*` + Realtime | `CONNECTED` |
| Operations (PM) | Eligible Paid Orders, Production, QC, Packing, Shipping, Delivery (10-Stage) | `frontend/operations/src/context/AppContext.jsx` | `/api/pm/*` + Realtime | `CONNECTED` |
