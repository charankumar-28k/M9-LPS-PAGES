# Memories 9 — Phase 04.1: Legacy Sync & `m9_portal_sync` Security Audit

## 1. Remote `public.m9_portal_sync` Inspection

- **Structure:** `id TEXT PRIMARY KEY`, `payload JSONB NOT NULL`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`.
- **Row Count:** `0` rows (`16 kB`, verified via `inspect db table-stats --remote`).
- **API Accessibility (Read-Only Probe):**
  - `anon` role (`GET /rest/v1/m9_portal_sync?select=id&limit=1`): **`401`** (`permission denied for table m9_portal_sync`).
  - `service_role` (`GET /rest/v1/m9_portal_sync?select=id,updated_at&limit=5`): **`403`** (`permission denied for table m9_portal_sync`).
- **Realtime:** Not in `supabase_realtime` publication.

---

## 2. Legacy Application Sync Endpoints & Exposure Audit

Inspected `backend/admin-server/index.js`, `backend/rm-server/index.js`, `backend/admin-server/storage.js`, `frontend/admin/src/services/syncClient.js`, `frontend/operations/src/services/syncClient.js`, and `frontend/customer/src/dashboard/syncedStore.js`:

- **Finding (HIGH):** Legacy Express endpoints (`GET /api/admin/sync`, `POST /api/admin/sync`, `GET /api/rm/sync`, `POST /api/rm/sync`) currently have **no authentication or role verification**. When backed by `.m9-portal-sync-db.json`, Upstash Redis, Neon Postgres, or Vercel Blob, any unauthenticated caller hitting `/api/admin/sync` or `/api/rm/sync` can read the full global state (`customerName`, `email`, `phone`, `city`, `address`, `quotations`, `orders`, `payment`, `adminNote`, `staff` lists).
- **Client-side Sync:** `localStorage` (`m9_user_orders`, `memories9_enquiries_v1`, etc.) and `BroadcastChannel` (`m9_portal_sync_v1`) remain active in the browser until Phase 05/06 migration.

### Proposed Remediation (Phase 05)
1. Replace `GET /api/admin/sync` and `GET /api/rm/sync` with authenticated, role-scoped Supabase queries (`createSupabaseUserClient(accessToken)` + RLS).
2. Remove `m9_portal_sync` after Phase 05/06 data cutover (do not drop in Phase 04.1).
