# MEMORIES 9 — EVENT PIPELINE & CUSTOMER DATA ISOLATION FIX REPORT

**Date:** 2026-12-21  
**Supabase Project:** `memories9.Project` (`dqncqkkunidwemfaoiym`)  

---

## 1. Root Causes Identified

### 1.1 Missing Event Enquiry in Supabase, Customer Dashboard & Admin Orders
1. **Silent Offline HTTP `200` in Vite Proxy (`vite.config.js` & `frontend/*/vite.config.js`):**
   `offlineSafeApiProxyPlugin` previously caught backend connection errors and returned **HTTP `200 OK` `{ ok: false, offline: true, unchanged: true }`**. When `admin-server` was unreachable or restarting, `apiFetch('/api/events/enquiries', { method: 'POST' })` treated HTTP `200` as success, navigated to `/thank-you`, and never persisted the enquiry.
2. **Hardcoded Preview Text in `frontend/events/src/pages/ThankYouPage.jsx`:**
   `ThankYouPage.jsx` displayed a hardcoded `'M9-2026-7492A'` reference and `"Frontend demonstration preview..."` instead of `formData.submittedEnquiryNumber`.
3. **Missing Empty/Error State in `frontend/customer/src/dashboard/pages/EnquiriesPage.jsx`:**
   When `event_enquiries` returned `0` rows (or an API error occurred), `EnquiriesPage.jsx` rendered a blank page below the header button.
4. **Stale Prebuilt Sub-App `dist/` Bundles:**
   Root `npm run dev` serves `frontend/events/dist`, `frontend/products/dist`, `frontend/admin/dist`, and `frontend/operations/dist` from disk. Any frontend fix requires `npm run build:all` before restarting `npm run dev`.

### 1.2 Dummy Orders, Bookings & Products on New Customer Dashboards
1. **`frontend/customer/src/dashboard/pages/OverviewPage.jsx`:**
   Still contained hardcoded HTML cards for `BK-2026-0189`, `BK-2025-0914`, `ORD-2026-0841`, `ORD-2026-0795`, three hardcoded `Completed Memories` gallery cards, hardcoded `245 pts` in Loyalty Summary, and `"Your Udaipur wedding photography is in editing..."` in the welcome banner.
2. **`frontend/customer/src/dashboard/pages/BookingsPage.jsx`:**
   Rendered `MOCK_BOOKINGS.map(...)` in JSX even though `loadBookings` fetched real records from `/api/customer/event-bookings`.
3. **`frontend/customer/src/dashboard/pages/LoyaltyPage.jsx`:**
   Displayed hardcoded `245` points and `HISTORY` instead of `GET /api/customer/loyalty`.
4. **`frontend/customer/src/dashboard/pages/OrdersPage.jsx`:**
   Contained dead `MOCK_ORDERS` array.

---

## 2. Files Modified & Fixes Applied
- [vite.config.js](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/vite.config.js) & all 5 `frontend/*/vite.config.js`: Changed `offlineSafeApiProxyPlugin` error handler from HTTP `200` to HTTP `503 Service Unavailable`.
- [frontend/events/src/pages/ThankYouPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/events/src/pages/ThankYouPage.jsx): Wired `formData.submittedEnquiryNumber` and removed demonstration-only text.
- [frontend/customer/src/dashboard/pages/EnquiriesPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/customer/src/dashboard/pages/EnquiriesPage.jsx): Added loading, error, and empty-state rendering for `GET /api/customer/event-enquiries` + Realtime.
- [frontend/customer/src/dashboard/pages/OverviewPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/customer/src/dashboard/pages/OverviewPage.jsx): Removed all hardcoded bookings, orders, galleries, loyalty `245 pts`, and banner text; connected to live `/api/customer/*` + Realtime with `0` / empty states for new customers.
- [frontend/customer/src/dashboard/pages/BookingsPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/customer/src/dashboard/pages/BookingsPage.jsx): Removed `MOCK_BOOKINGS` and rendered live `bookings` from `GET /api/customer/event-bookings`.
- [frontend/customer/src/dashboard/pages/LoyaltyPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/customer/src/dashboard/pages/LoyaltyPage.jsx): Connected to `GET /api/customer/loyalty`.
- [frontend/customer/src/dashboard/pages/OrdersPage.jsx](file:///d:/My%20Projects/mf%20task%20intern/memories%209%20merged/frontend/customer/src/dashboard/pages/OrdersPage.jsx): Removed dead `MOCK_ORDERS`.

---

## 3. Status of Previously Submitted Enquiry
- Read-only inspection of `public.event_enquiries` in `memories9.Project` confirmed **`enqCount: 0`** (the earlier enquiry was never persisted before the proxy/build fix).
- Please **resubmit your event enquiry** after restarting `npm run dev` — it will now persist in `event_enquiries`, show your real `ENQ-2026-XXXX` reference on `/m9/#/thank-you`, and appear immediately in both **Customer → My Enquiries** and **Admin → Orders**.

---

## 4. Verification & Restart Command
- `npm test`: **PASS** (`3/3` suites in `tests/integration/api_security.test.mjs`).
- `npm run build:all`: **PASS** (exit `0`; all 5 sub-apps rebuilt into `frontend/*/dist` and root `dist/`).
- **Restart Command (run from repo root):**
  ```powershell
  npm run dev
  ```
