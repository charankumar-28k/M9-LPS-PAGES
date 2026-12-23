# Memories 9 — Phase 04.1: Environment Safety Report

## 1. Remote Target Classification
- **Project Name:** `memories9.Project` (`dqncqkkunidwemfaoiym`, region `ap-northeast-2`, PostgreSQL `17.12.0.010`).
- **CLI Label:** `production` (default Supabase CLI environment label for a hosted cloud project).
- **Actual Data State:** Development/pre-launch project (`event_enquiries: 0`, `event_bookings: 0`, `product_orders: 0`, `payment_transactions: 0`, `m9_portal_sync: 0`, `profiles: 2`, `user_roles: 4`).

## 2. Hygiene & Secret Protection Checks
- **Git Exclusions:** `git ls-files "*.env*"` returns only `.env.example`; all `.env` files are excluded by `.gitignore`.
- **Frontend Bundle Scan:** `0` matches for `service_role` or `SUPABASE_SERVICE_ROLE_KEY` in `dist/` and `frontend/*/dist/`.
- **RM/PM Service-Role Requirement:** `backend/rm-server/.env` has no `SUPABASE_SERVICE_ROLE_KEY`. Ordinary RM/PM operations (viewing assigned enquiries, follow-ups, quotations, booking progress, PM orders, QC, deliveries) work via **user-scoped JWTs + RLS** (`createSupabaseUserClient(accessToken)`). A `service_role` key is only needed for privileged server-side tasks (e.g., webhook verification or system notifications).

## 3. Environment Separation Recommendation
- Create a dedicated Supabase **staging/dev project** (or Supabase Branching) for Phase 05+ integration testing before pointing `memories9.Project` to live Vercel production traffic.
