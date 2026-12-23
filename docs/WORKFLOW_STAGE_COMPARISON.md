# Memories 9 — Phase 04.1: Workflow Stage Comparison

## 1. Event Booking Workflow (8 Stages — Exact Match)

Source: `frontend/operations/src/utils/bookingProgressUtils.js` (`BOOKING_TRACK_STAGES`) vs. remote `public.workflow_stages` (`workflow_type = 'event_booking'`).

| Workflow Type | Existing UI Stage | Database Stage (`stage_key` / `stage_label`) | Stage Order | Customer Visibility | Responsible Role | Match / Mismatch | Recommended Action |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `event_booking` | `Booking Confirmed` | `bookingConfirmed` / `Booking Confirmed` | 1 | Visible | Admin / Assigned RM | **MATCH** | None |
| `event_booking` | `Advance Payment Verified` | `advancePaid` / `Advance Payment Verified` | 2 | Visible | Admin / Assigned RM | **MATCH** | None |
| `event_booking` | `Pre-Event Location Check Completed` | `locationChecked` / `Pre-Event Location Check Completed` | 3 | Visible | Assigned RM | **MATCH** | None |
| `event_booking` | `Photography Team Arrived` | `teamArrived` / `Photography Team Arrived` | 4 | Visible | Assigned RM | **MATCH** | None |
| `event_booking` | `Photo Editing in Progress` | `photoEditing` / `Photo Editing in Progress` | 5 | Visible | Assigned RM | **MATCH** | None |
| `event_booking` | `Album Work in Progress` | `albumWork` / `Album Work in Progress` | 6 | Visible | Assigned RM | **MATCH** | None |
| `event_booking` | `Ready for Delivery` | `readyToDeliver` / `Ready for Delivery` | 7 | Visible | Assigned RM | **MATCH** | None |
| `event_booking` | `Delivered` | `delivered` / `Delivered` | 8 | Visible | Assigned RM | **MATCH** | None |

- **Initial / Final Stage:** Starts at `1` (`Booking Confirmed`), ends at `8` (`Delivered`); `Cancelled` is handled on `event_enquiries.status` and `event_bookings.status` (trigger blocks reopening cancelled records).

---

## 2. Product Order Workflow (10 Stages — Exact Match)

Source inspection of `frontend/customer/src/dashboard/pages/OrdersPage.jsx` (lines 5–14) and `frontend/operations/src/data/pmData.js` (`PM_PRODUCT_STAGES`, lines 1–12) confirms **both** the customer tracker UI and PM dashboard UI use **10 stages** (`0..9`), matching remote `public.workflow_stages` (`workflow_type = 'product_order'`) 1-for-1:

| Workflow Type | Existing UI Stage (`OrdersPage.jsx` & `PM_PRODUCT_STAGES`) | Database Stage (`stage_key` / `stage_label`) | Stage Order | Customer Visibility | Responsible Role | Match / Mismatch | Recommended Action |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `product_order` | `Order placed` | `orderPlaced` / `Order placed` | 0 | Visible | System / Customer | **MATCH** | None |
| `product_order` | `Payment confirmed` | `paymentConfirmed` / `Payment confirmed` | 1 | Visible | Backend / Admin | **MATCH** | None |
| `product_order` | `Processing` | `processing` / `Processing` | 2 | Visible | PM | **MATCH** | None |
| `product_order` | `Personalisation` | `personalisation` / `Personalisation` | 3 | Visible | PM | **MATCH** | None |
| `product_order` | `Production` | `production` / `Production` | 4 | Visible | PM | **MATCH** | None |
| `product_order` | `Quality check` | `qualityCheck` / `Quality check` | 5 | Visible | PM | **MATCH** | None |
| `product_order` | `Packed` | `packed` / `Packed` | 6 | Visible | PM | **MATCH** | None |
| `product_order` | `Shipped` | `shipped` / `Shipped` | 7 | Visible | PM | **MATCH** | None |
| `product_order` | `Out for delivery` | `outForDelivery` / `Out for delivery` | 8 | Visible | PM | **MATCH** | None |
| `product_order` | `Delivered` | `delivered` / `Delivered` | 9 | Visible | PM | **MATCH** | None |

- **Compatibility Conclusion:** No UI progress calculations will break; zero corrective migration is needed.
