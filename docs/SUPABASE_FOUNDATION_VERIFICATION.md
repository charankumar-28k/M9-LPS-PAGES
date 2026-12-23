# Memories 9 — Phase 03.1: Supabase Foundation Verification Report

> **Phase:** 03.1 — Supabase Foundation Corrections  
> **Scope:** Resolve RM 401 investigation, health-check accuracy, shared customer auth key, cross-origin local dev auth plan, SDK/CLI verification, bundle secret scan, and Vercel compatibility before Phase 04.

---

## 1. RM Server 401 Investigation & Project Alignment

- **Root Cause of RM 401:** Both `backend/admin-server/.env` and `backend/rm-server/.env` point to the same Supabase project (`dqncqkkunidwemfaoiym.supabase.co`), and both have a valid `anon` key. However, `backend/admin-server/.env` has `SUPABASE_SERVICE_ROLE_KEY` populated (`role: "service_role"`), whereas `backend/rm-server/.env` has `SUPABASE_SERVICE_ROLE_KEY=` left blank.
- **Why 401 Occurred:** Supabase's `/rest/v1/` OpenAPI root endpoint rejects `anon` keys with `401` (`"Only the service_role API key can be used for this endpoint."`). Because `rm-server` lacked `SUPABASE_SERVICE_ROLE_KEY`, `checkSupabaseHealth()` fell back to `SUPABASE_ANON_KEY`, causing `/rest/v1/` to return `401`.
- **Project Alignment Check (observed without printing secrets):**
  - `admin-server`: `urlHost: dqncqkkunidwemfaoiym.supabase.co`, `anonRef: dqncqkkunidwemfaoiym`, `hasServiceRoleKey: true`, `serviceRef: dqncqkkunidwemfaoiym`
  - `rm-server`: `urlHost: dqncqkkunidwemfaoiym.supabase.co`, `anonRef: dqncqkkunidwemfaoiym`, `hasServiceRoleKey: false`

---

## 2. Health-Check Logic Correction (`backend/shared/supabase.js`)

Updated `checkSupabaseHealth()` so network reachability, auth service health, and REST/database authorization are strictly separated (a `401` response is **never** reported as authorized or database-accessible):

- `reachable`: `true` only when an HTTP response is received from Supabase.
- `authHealthy`: `true` only when `/auth/v1/health` returns `200`.
- `restAuthorized`: `true` only when `/rest/v1/` returns `200` (`401`/`403` sets `restAuthorized: false`).
- `databaseAccessible`: `true` only when `restStatus === 200` (`false` on `401`/`403`/error).

### Actual Health-Check Output (Post-Fix)
| Service | Endpoint | Status | Observed Supabase Health |
| :--- | :--- | :--- | :--- |
| `admin_server` | `GET http://127.0.0.1:4101/api/admin/health` | **PASS (`200`)** | `projectRef: "dqncqkkunidwemfaoiym"`, `reachable: true`, `authHealthy: true (200)`, `restAuthorized: true (200)`, `databaseAccessible: true`, `hasServiceRoleKey: true`, `latencyMs: 2104` |
| `rm_server` | `GET http://127.0.0.1:4102/api/rm/health` | **DEGRADED / UNAUTHORIZED REST (`200` server, `401` REST)** | `projectRef: "dqncqkkunidwemfaoiym"`, `reachable: true`, `authHealthy: true (200)`, `restAuthorized: false (401)`, `databaseAccessible: false`, `hasServiceRoleKey: false`, `latencyMs: 627`, `error: "REST schema/DB check unauthorized (401): SUPABASE_SERVICE_ROLE_KEY not configured"` |

---

## 3. Authentication Storage Keys & Cross-Origin Local Dev Plan

### Same-Origin Session Configuration
- **Shared Customer Session (`storageKey: 'm9-customer-auth'`):**
  - `frontend/customer/src/lib/supabaseClient.js`
  - `frontend/events/src/lib/supabaseClient.js` (updated from `m9-events-auth`)
  - `frontend/products/src/lib/supabaseClient.js` (updated from `m9-products-auth`)
- **Isolated Staff Sessions:**
  - `frontend/admin/src/lib/supabaseClient.js` → `storageKey: 'm9-admin-auth'`
  - `frontend/operations/src/lib/supabaseClient.js` → `storageKey: 'm9-operations-auth'`

### Cross-Application Authentication Plan for Local Development
- **Recommended Same-Origin Mode (`npm run dev` on `http://localhost:5173`):** Customer (`/`), Events (`/m9/`), and Products (`/products/`) share the same origin, so `localStorage['m9-customer-auth']` automatically shares the Supabase session across all three customer-facing apps.
- **Standalone Multi-Origin Mode (e.g., `5173`, `5174`, `5175`):** Browsers isolate `localStorage` per origin (`scheme + host + port`). In Phase 04+ auth integration, cross-origin local development can be supported without exposing secrets by:
  1. Using a short-lived server-issued session handoff or PKCE/token exchange endpoint via `/api/auth/session` when redirecting across ports, or
  2. Configuring `frontend/customer/vite.config.js` (already updated with `mountSubAppsPlugin()`) / root `npm run dev` so all customer journeys stay on `http://localhost:5173`.

---

## 4. Supabase SDK & CLI Verification

- **SDK Upgrade & Security Audit:**
  - Initial `2.49.1` flagged advisories in `npm audit --omit=dev` (`@supabase/auth-js`, `@supabase/supabase-js`).
  - Upgraded all 8 `package.json` manifests (root, 5 frontends, 2 backends) to **`@supabase/supabase-js@2.120.1`** (`--save-exact`).
  - Re-ran `npm audit --omit=dev`: **`0` Supabase vulnerabilities** (`supabase vulns: []`).
- **Supabase CLI Installation:**
  - Installed official `supabase` devDependency in root `package.json`: `npx supabase --version` → **`3.7.0`** (**PASS**).
- **Supabase CLI Project Link (`npx supabase link --project-ref dqncqkkunidwemfaoiym`):**
  - **BLOCKED (Not Linked):** Failed with `AccessTokenRequiredError: Access token not provided. Supply an access token by running supabase login or setting the SUPABASE_ACCESS_TOKEN environment variable.` Interactive `supabase login` + database password are required from the developer's terminal.

---

## 5. Git Exclusion & Frontend Bundle Secret Scan

- **Git Tracking Check (`git ls-files "*.env*"`):** `0` secret `.env` files tracked (only `.env.example` is tracked).
- **Frontend Bundle Scan (`dist/` and `frontend/*/dist/`):** `0` matches for `service_role` or `SUPABASE_SERVICE_ROLE_KEY`.

---

## 6. Frontend Build Results (`npm run build:all`)

| Application | Result | Output Summary |
| :--- | :--- | :--- |
| `frontend/events` | **PASS** | `vite v5.4.21`, 72 modules, `784ms` |
| `frontend/products` | **PASS** | `vite v6.4.6`, 69 modules, `1.18s` |
| `frontend/admin` | **PASS** | `vite v5.4.21`, 2583 modules, `4.42s` |
| `frontend/operations` | **PASS** | `vite v7.3.8`, 1663 modules, `3.44s` |
| `frontend/customer` | **PASS** | `vite v6.4.6`, 56 modules, `958ms` |
| Root unified `vite build` | **PASS** | `vite v6.4.6`, 56 modules + sub-apps copied to `dist/`, `1.13s` |

---

## 7. Vercel Deployment Compatibility

- **Frontend:** `vercel.json` builds `dist/` via `npm run vercel-build` and routes `/`, `/m9/`, `/products/`, `/admin/`, `/rm/` cleanly. All frontend API calls use relative `/api/*` paths in production and Vite dev proxies locally.
- **Backend:** `backend/admin-server` and `backend/rm-server` use `backend/shared/supabase.js` (stateless `createClient` with `persistSession: false`), which is compatible with Vercel Serverless Functions once Express entrypoints are wrapped under `/api/*` in Phase 04/deployment.

---

## 8. Remaining Blockers & Phase 04 Readiness

### Remaining Blockers
1. **Supabase CLI Not Linked:** Run `npx supabase login` and `npx supabase link --project-ref dqncqkkunidwemfaoiym` in a terminal with your Supabase account access token and database password before pushing CLI migrations.
2. **RM Server Service Role Key:** `backend/rm-server/.env` lacks `SUPABASE_SERVICE_ROLE_KEY`, causing `rm-server` `/rest/v1/` checks to return `401` (`databaseAccessible: false`). Add `SUPABASE_SERVICE_ROLE_KEY` to `backend/rm-server/.env` if `rm-server` will perform privileged server-side writes.

### Phase 04 Readiness
- **SDK, Clients & Env Validation:** **READY** (`@supabase/supabase-js@2.120.1`, `0` vulnerabilities, shared `m9-customer-auth` key, isolated `m9-admin-auth` & `m9-operations-auth`).
- **Database Tables & RLS:** **NOT STARTED** (strictly deferred to Phase 04).
- **CLI Remote Link:** **BLOCKED** until `supabase login` + `supabase link` is completed by the user (or migrations are applied via Supabase SQL Editor).
