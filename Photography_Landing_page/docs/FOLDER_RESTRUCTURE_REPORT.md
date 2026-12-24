# Memories 9 — Phase 02: Folder Restructuring Report

> **Phase:** 02 — Safe Project Restructuring  
> **Git Checkpoint:** `6358af8` (`chore: pre-backend-migration audit checkpoint`)  
> **Scope:** Directory restructuring, build/dev/Vercel configuration updates, and verification without UI, business workflow, or Supabase database changes.

---

## 1. Original Folder Structure

```text
memories 9 merged/
├── src/                  (Root Customer Portal & Auth app)
├── public/               (Root Customer images & videos)
├── M9/                   (Event Booking app — mount /m9/)
├── products/             (Products Store app — mount /products/)
├── admin/                (Admin Portal app — mount /admin/)
├── rm/                   (RM & PM Portal app — mount /rm/)
├── admin-server/         (Express sync server — port 4101)
├── rm-server/            (Express sync server — port 4102)
├── docs/
│   └── PROJECT_AUDIT.md
├── AuthLayout.jsx
├── index.html
├── postcss.config.js
├── vite.config.js
├── dev.mjs
├── package.json
├── package-lock.json
├── vercel.json
├── .gitignore
├── .vercelignore
└── README.md
```

---

## 2. Final Folder Structure

```text
memories-9/
├── frontend/
│   ├── customer/         (Customer Portal & Auth — mount /)
│   ├── events/           (Event Booking — mount /m9/)
│   ├── products/         (Products Store — mount /products/)
│   ├── admin/            (Admin Portal — mount /admin/)
│   └── operations/       (RM & PM Portal — mount /rm/)
├── backend/
│   ├── admin-server/     (Express server — port 4101)
│   ├── rm-server/        (Express server — port 4102)
│   └── shared/           (Consolidation plan README.md)
├── supabase/
│   ├── migrations/       (.gitkeep)
│   ├── functions/        (.gitkeep)
│   └── tests/            (.gitkeep)
├── shared/
│   ├── constants/        (.gitkeep)
│   └── schemas/          (.gitkeep)
├── docs/
│   ├── PROJECT_AUDIT.md
│   └── FOLDER_RESTRUCTURE_REPORT.md
├── tests/
│   ├── integration/      (.gitkeep)
│   └── e2e/              (.gitkeep)
├── package.json
├── dev.mjs
├── vite.config.js
├── vercel.json
├── .gitignore
├── .env.example
└── README.md
```

> **Note:** Legacy `M9/node_modules`, `products/node_modules`, and empty `admin-server/` / `rm-server/` shells may remain on Windows where `.exe`/`.node` binaries were locked by OS processes; `node_modules/` is excluded from Git via `.gitignore`.

---

## 3. Complete File Migration Mapping

| Source Path | Destination Path | Notes |
| :--- | :--- | :--- |
| `src/` | `frontend/customer/src/` | Customer app source, dashboard, and `customerProfileStore.js` |
| `public/` | `frontend/customer/public/` | Customer static images and videos |
| `AuthLayout.jsx` | `frontend/customer/AuthLayout.jsx` | Moved with customer app |
| `index.html` | `frontend/customer/index.html` | Customer Vite entry HTML |
| `postcss.config.js` | `frontend/customer/postcss.config.js` | Isolated from root so other apps do not inherit Tailwind v4 PostCSS |
| *(new)* | `frontend/customer/package.json` | Independent customer dependencies & scripts |
| *(new)* | `frontend/customer/vite.config.js` | Independent customer Vite config with `/api/admin` & `/api/rm` proxy |
| `M9/*` (excl. `node_modules`, `dist`) | `frontend/events/` | Event booking app (`vite.config.js` keeps `base: '/m9/'`) |
| `products/*` (excl. `node_modules`, `dist`) | `frontend/products/` | Products store (`vite.config.js` keeps `base: './'`) |
| `admin/*` (excl. `node_modules`, `dist`) | `frontend/admin/` | Admin portal (`vite.config.js` keeps `/admin/` base) |
| `rm/*` (excl. `node_modules`, `dist`) | `frontend/operations/` | RM & PM portal (`vite.config.js` keeps `/rm/` base) |
| `admin-server/*` (excl. `node_modules`) | `backend/admin-server/` | Express server on port `4101` |
| `rm-server/*` (excl. `node_modules`) | `backend/rm-server/` | Express server on port `4102` |
| *(new)* | `backend/shared/README.md` | Consolidation plan for `syncEngine.js` and `storage.js` |
| *(new)* | `.env.example` | Placeholder environment variables only |
| *(new)* | `supabase/{migrations,functions,tests}/.gitkeep` | Phase 03 scaffold |
| *(new)* | `shared/{constants,schemas}/.gitkeep` | Phase 03 scaffold |
| *(new)* | `tests/{integration,e2e}/.gitkeep` | Phase 03 scaffold |

---

## 4. Updated Imports and Configurations

### Cross-App Relative Imports Updated
Four files imported `customerProfileStore` across app boundaries and were updated from `../../../src/shared/customerProfileStore` to `../../../customer/src/shared/customerProfileStore`:
1. `frontend/events/src/context/BookingContext.jsx` (line 2)
2. `frontend/products/src/pages/CheckoutPage.jsx` (line 7)
3. `frontend/products/src/pages/OrderReviewPage.jsx` (line 6)
4. `frontend/products/src/pages/PaymentPage.jsx` (line 7)

### Root & Gateway Configurations Updated
- **`dev.mjs`**: Updated backend spawn working directories to `backend/admin-server` and `backend/rm-server`.
- **`vite.config.js`**: Set `root: path.resolve(__dirname, 'frontend/customer')`, `build.outDir: path.resolve(__dirname, 'dist')`, and updated `SUB_APPS` `srcDir` paths to `frontend/events/dist`, `frontend/products/dist`, `frontend/admin/dist`, and `frontend/operations/dist`.
- **`package.json`**: Preserved `dev`, `dev:vite`, `build`, `vercel-build`, `preview`; added `install:all`, `dev:customer`, `dev:events`, `dev:products`, `dev:admin`, `dev:operations`, `dev:admin-server`, `dev:rm-server`, `build:customer`, `build:events`, `build:products`, `build:admin`, `build:operations`, `build:all`, `lint`, and `test`.
- **`vercel.json`**: Removed incorrect `Photography_Landing_page/` prefix from `installCommand`, `buildCommand`, and `outputDirectory` (`dist`); added redirects and rewrites for `/m9/`, `/products/`, `/admin/`, `/rm/`, and `/`.

---

## 5. Dependency Compatibility Report

Each application retains its own `package.json`, `package-lock.json`, and isolated `node_modules/` (npm workspaces were not forced so React 18/19, Vite 5/6/7, and Tailwind 3/4 remain isolated):

| Application | React | Vite | Tailwind / PostCSS | Status |
| :--- | :--- | :--- | :--- | :--- |
| `frontend/customer` | `^19.0.0` | `^6.2.0` (`6.4.6`) | `tailwindcss ^4.1.0` + `@tailwindcss/postcss` | Isolated & compatible |
| `frontend/events` | `^18.3.1` | `^5.4.0` (`5.4.21`) | `css.postcss.plugins: []` (custom CSS) | Isolated & compatible |
| `frontend/products` | `^19.0.0` | `^6.2.0` (`6.4.6`) | `css.postcss.plugins: []` (custom CSS) | Isolated & compatible |
| `frontend/admin` | `^18.3.1` | `^5.4.10` (`5.4.21`) | `tailwindcss ^3.4.14` + `autoprefixer` | Isolated & compatible |
| `frontend/operations` | `^19.0.0` | `vite` (`7.3.8` resolved) | `tailwindcss ^3.4.17` + `autoprefixer` + `@tailwindcss/forms` | Isolated & compatible |
| `backend/admin-server` | — | — | Express `^4.21.2`, Neon, Upstash, Vercel Blob | Isolated & compatible |
| `backend/rm-server` | — | — | Express `^4.21.2`, Neon, Upstash, Vercel Blob | Isolated & compatible |

---

## 6. Frontend Build Results (Baseline vs. Post-Restructure)

### Baseline (Pre-Restructure)
- Root (`memories-9`): **PASS** (`vite v6.4.6`, built in `1.12s`)
- `M9/`: **PASS** (`vite v5.4.21`, built in `797ms`)
- `products/`: **PASS** (`vite v6.4.6`, built in `1.14s`)
- `admin/`: **FAIL** (pre-existing: `admin/node_modules` was not installed; Rollup failed resolving `react-router-dom`)
- `rm/`: **FAIL** (pre-existing: `rm/node_modules` was not installed; PostCSS failed loading `autoprefixer`)

### Post-Restructure (`npm run build:all`, after `npm run install:all`)
| Application | Command | Result | Output Summary |
| :--- | :--- | :--- | :--- |
| `frontend/events` | `npm run build:events` | **PASS** | `vite v5.4.21`, 72 modules, built in `890ms` |
| `frontend/products` | `npm run build:products` | **PASS** | `vite v6.4.6`, 69 modules, built in `1.38s` |
| `frontend/admin` | `npm run build:admin` | **PASS** | `vite v5.4.21`, 2583 modules, built in `4.75s` |
| `frontend/operations` | `npm run build:operations` | **PASS** | `vite v7.3.8`, 1663 modules, built in `4.17s` |
| `frontend/customer` | `npm run build:customer` | **PASS** | `vite v6.4.6`, 56 modules, built in `1.13s` |
| Root unified bundle | `npm run build` (`vite build`) | **PASS** | `vite v6.4.6`, 56 modules + sub-apps copied to `dist/`, built in `1.54s` |

---

## 7. Backend Startup Results

| Service | Entry Point | Port | Result | Observed Output |
| :--- | :--- | :--- | :--- | :--- |
| `admin-server` | `backend/admin-server/index.js` | `4101` | **PASS** | `[admin_server] running on http://localhost:4101` |
| `rm-server` | `backend/rm-server/index.js` | `4102` | **PASS** | `[rm_server] running on http://localhost:4102` |

---

## 8. API Connectivity Results

Verified all 9 endpoints in an isolated local run (using `local-file` storage mode, cleaned up after test):

| Endpoint | Method | Result | Observed Response |
| :--- | :--- | :--- | :--- |
| `/api/admin/health` | `GET` | **PASS** | `status=200 storageMode=local-file rev=6` |
| `/api/admin/sync` | `GET` | **PASS** | `status=200 rev=6` |
| `/api/admin/sync` | `POST` | **PASS** | `status=200 rev=7 peerForwarded=true` |
| `/api/admin/bookings` | `POST` | **PASS** | `status=201 orderId=ENQ-VERIFY-1 assignedRm=null` |
| `/api/admin/internal/sync` | `POST` | **PASS** | `status=200 rev=9` |
| `/api/rm/health` | `GET` | **PASS** | `status=200 storageMode=local-file rev=9` |
| `/api/rm/sync` | `GET` | **PASS** | `status=200 rev=9` |
| `/api/rm/sync` | `POST` | **PASS** | `status=200 rev=10 peerForwarded=true` |
| `/api/rm/internal/sync` | `POST` | **PASS** | `status=200 rev=11` |

---

## 9. Route Verification Results

Verified against the restructured Vite gateway (`vite --host 127.0.0.1 --port 5179`):

| Route | Expected Behavior | Result | Observed Output |
| :--- | :--- | :--- | :--- |
| `/` | Customer portal HTML | **PASS** | `status=200 bytes=1164` |
| `/m9/` | Event booking HTML | **PASS** | `status=200 bytes=413` |
| `/products/` | Products store HTML | **PASS** | `status=200 bytes=882` |
| `/admin/` | Admin portal HTML | **PASS** | `status=200 bytes=689` |
| `/rm/` | RM & PM portal HTML | **PASS** | `status=200 bytes=840` |
| `/m9` | 302 redirect to `/m9/` | **PASS** | `status=302 location=/m9/` |
| `/products` | 302 redirect to `/products/` | **PASS** | `status=302 location=/products/` |
| `/admin` | 302 redirect to `/admin/` | **PASS** | `status=302 location=/admin/` |
| `/rm` | 302 redirect to `/rm/` | **PASS** | `status=302 location=/rm/` |

---

## 10. UI Preservation Verification

| Check | Status | Notes |
| :--- | :--- | :--- |
| Zero modifications to JSX components, CSS, colors, typography, or layouts | **PASS** | Only 4 cross-app `customerProfileStore` import paths were updated |
| Customer login / signup screens (interactive browser) | **NOT TESTED** | Verified via build + HTTP 200 HTML delivery; headless browser interaction not run |
| Event booking / product ordering / Admin / RM / PM interactive navigation | **NOT TESTED** | Verified mount prefixes return valid app shells; interactive SPA navigation not run |
| Static images, fonts, videos, animations, browser console errors | **NOT TESTED** | Assets preserved in `frontend/customer/public/` and sub-app `public/`; live browser console not inspected |

---

## 11. Existing Defects & Newly Introduced Defects

### Pre-Existing Defects (Identified in Audit / Baseline)
1. `admin/` and `rm/` lacked installed `node_modules/` in the initial workspace (resolved via `npm run install:all`).
2. `vercel.json` referenced a nonexistent `Photography_Landing_page/` parent directory (resolved in this phase).
3. Duplicate `syncEngine.js` and `storage.js` in `backend/admin-server/` and `backend/rm-server/` (documented in `backend/shared/README.md` for Phase 03 consolidation).
4. Hardcoded credentials, simulated client-side payments, unauthenticated global sync state (`GET /api/admin/sync`), and base64 uploads in JSON payloads (deferred to Phase 03).
5. `vercel.json` rewrites `/api/admin/*` and `/api/rm/*` to external Vercel URLs (`memories9-admin.vercel.app`, `memories9-rm-pm.vercel.app`), while `backend/*` Express servers are standalone Node processes requiring serverless/hosted adaptation before Vercel deployment.

### Newly Introduced Defects
- **None observed** after updating the 4 cross-app `customerProfileStore` imports and running `npm run build:all` + backend/route verification.

---

## 12. Remaining Backend Migration Tasks (Phase 03+)

1. Replace hardcoded/demo authentication in Customer, Admin, and RM/PM portals with Supabase Auth + role-based claims.
2. Replace single-document `m9:portal_sync:v1` JSON blob with normalized Supabase PostgreSQL tables (`users`, `enquiries`, `bookings`, `orders`, `quotations`, `payments`, `notifications`, `tasks`) and Row-Level Security (RLS).
3. Consolidate `backend/admin-server/syncEngine.js` + `storage.js` and `backend/rm-server/syncEngine.js` + `storage.js` into `backend/shared/`.
4. Move photo/zip uploads from base64 `localStorage`/JSON bodies to Supabase Storage signed uploads.
5. Integrate real payment gateway order creation and webhook signature verification.
6. Remove/gate in-browser mock seed fallbacks so empty DB states do not re-seed demo data.

---

## 13. Rollback Instructions

To revert all restructuring changes back to the pre-restructure Git checkpoint (`6358af8`):

```powershell
git checkout -- .
git clean -fd
```

*(Ensure any running `node` / `vite` processes are stopped before running `git clean -fd`.)*

---

## 14. Supabase Integration Readiness Status

- **Directory Scaffolding:** `supabase/migrations/`, `supabase/functions/`, `supabase/tests/`, `shared/constants/`, `shared/schemas/`, `tests/integration/`, `tests/e2e/` — **READY**
- **Environment Template:** `.env.example` with `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` placeholders — **READY**
- **Database & Auth Implementation:** Not started in Phase 02 (awaiting approval to begin Phase 03).

---

## 15. Final Pre-Supabase Verification & Legacy Cleanup

### Legacy Directory Inspection & Removal
- **`M9/`** (contained `node_modules/`, `src/config.js`, `src/pages/LandingPage.jsx`): Confirmed legacy duplicate of `frontend/events/` with zero active imports or script references. **Removed.**
- **`products/`** (contained `node_modules/`, `src/pages/CartPage.jsx`): Confirmed older duplicate of `frontend/products/` with zero active imports or script references. **Removed.**
- **`Photography_Landing_page/`** (contained `M9/public/event landing page/` static images): Confirmed unreferenced legacy directory; `vercel.json`, `vite.config.js`, `package.json`, `dev.mjs`, `frontend/`, and `backend/` have zero references to it. **Removed.**

### Configuration & Git Hygiene Checks
- **`frontend/customer/vite.config.js`**: Added `mountSubAppsPlugin()` so standalone `npm run dev:customer` also mounts `/m9/`, `/products/`, `/admin/`, and `/rm/` from their built `dist/` folders.
- **Git Exclusions (`.gitignore`)**: Verified `node_modules/` and `dist/` are ignored (`git ls-files "*dist/*"` = `0`, `git ls-files "*node_modules*"` = `0`).

### Fresh Verification Results (Post-Cleanup)
- **`npm run build:all`**: **PASS** (all 5 frontends + root `dist/` bundle):
  - `frontend/events`: `vite v5.4.21`, 72 modules, `1.40s`
  - `frontend/products`: `vite v6.4.6`, 69 modules, `2.02s`
  - `frontend/admin`: `vite v5.4.21`, 2583 modules, `7.64s`
  - `frontend/operations`: `vite v7.3.8`, 1663 modules, `6.04s`
  - `frontend/customer`: `vite v6.4.6`, 56 modules, `1.60s`
  - Root unified `vite build`: `vite v6.4.6`, 56 modules + sub-apps copied to `dist/`, `1.92s`
- **Backend Health Checks**:
  - `admin-server` (`127.0.0.1:4101/api/admin/health`): `200 OK` (`service: "admin_server"`, `storageMode: "local-file"`)
  - `rm-server` (`127.0.0.1:4102/api/rm/health`): `200 OK` (`service: "rm_server"`, `storageMode: "local-file"`)
- **Vite Preview Route & Redirect Checks (`127.0.0.1:4173`)**:
  - `GET /` → `200` (`1007` bytes)
  - `GET /m9/` → `200` (`413` bytes), `GET /m9` → `302 Location=/m9/`
  - `GET /products/` → `200` (`882` bytes), `GET /products` → `302 Location=/products/`
  - `GET /admin/` → `200` (`689` bytes), `GET /admin` → `302 Location=/admin/`
  - `GET /rm/` → `200` (`840` bytes), `GET /rm` → `302 Location=/rm/`

