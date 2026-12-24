# Memories 9 — Legacy Auth Migration Plan

## 1. Replaced Legacy Auth Mechanisms
| Legacy Mechanism | Replacement in Phase 05 |
| :--- | :--- |
| `frontend/customer`: `setTimeout` simulated login/signup/OTP & `m9_customer_session` trust | `supabase.auth.signInWithPassword`, `signUp`, `resetPasswordForEmail`, `verifyOtp`, `updateUser`, `onAuthStateChange` (`m9-customer-auth`) |
| `frontend/events` & `frontend/products`: `m9_customer_session` trust in `dashboardUrl.js` | Verified `m9-customer-auth` Supabase session + `supabase.auth.signOut()` |
| `frontend/admin`: Hardcoded `admin@memories9.com` / `admin123` (`m9_admin_auth`) | `supabase.auth.signInWithPassword` + `public.user_roles` (`admin` check) |
| `frontend/operations`: `DEMO_USERS` + `localStorage` `m9_relationship_managers` / `m9_product_managers` / `memories9_password_overrides` | `supabase.auth.signInWithPassword` + `public.user_roles` (`rm` / `pm` / `admin`) + `supabase.auth.updateUser` |

## 2. Legacy Sync Endpoints Status
- `/api/admin/sync`, `/api/rm/sync`, `/api/admin/internal/sync`, `/api/rm/internal/sync`, and `POST /api/admin/bookings` are blocked (`410 Gone`) when connected to remote Supabase or in production, and require `requireAuth` (+ `requireRole`) otherwise.
- Full business data migration from `localStorage` / `syncClient.js` to normalized Supabase tables occurs in **Phase 06** (Events/RM) and **Phase 07** (Products/PM).
