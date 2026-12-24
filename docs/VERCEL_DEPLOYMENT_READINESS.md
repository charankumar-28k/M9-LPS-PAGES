# VERCEL DEPLOYMENT READINESS REPORT

**Project:** Memories 9  
**Date:** 2026-12-21  
**Status:** Frontend Builds Ready; Serverless Routing & Build Script Adaptation Required Before Phase 12 Deploy

---

## 1. Verified Ready
- All 5 frontend applications (`customer`, `events`, `products`, `admin`, `operations`) and root `dist/` build cleanly (`npm run build:all`, exit `0`).
- `backend/admin-server/index.js` and `backend/rm-server/index.js` already guard `app.listen(...)` with `if (!process.env.VERCEL && ...)` and `export default app`.
- Zero `service_role` secrets in generated frontend bundles (`Bundle secret matches: 0`).
- Large media uploads use direct browser-to-Supabase signed URLs, avoiding Vercel request body limits.
- Realtime uses direct browser-to-Supabase WebSockets.

## 2. Remaining Serverless Adaptation Requirements (For Phase 12)
1. **`package.json` `vercel-build` script:** Currently only runs `build:events`, `build:products`, and root `vite build`. It must be updated to include `admin` and `operations` (or call `npm run build:all` with dependencies installed) so `/admin/` and `/rm/` are present in `dist/`.
2. **`vercel.json` API rewrites:** Currently only rewrites `/api/admin/(.*)` and `/api/rm/(.*)` to external Vercel URLs. Routes under `/api/customer/*`, `/api/events/*`, `/api/products/*`, `/api/media/*`, `/api/pm/*`, and `/api/payments/*` must be routed to the deployed serverless backend entry points (or consolidated `/api/*` serverless functions).
3. **Production Environment Variables:** Configure `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings (never commit `.env`).
