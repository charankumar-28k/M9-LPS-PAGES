# MEMORIES 9 — MANUAL WORKFLOW VERIFICATION GUIDE

## 1. Local Startup Command
Run from the repository root (`d:\My Projects\mf task intern\memories 9 merged`):

```bash
npm run dev
```

This starts:
- **Admin Backend:** `http://localhost:4101`
- **RM/PM Backend:** `http://localhost:4102`
- **Unified Vite Dev Server (same-origin proxies):** `http://localhost:5173`

## 2. Local Application URLs
- **Customer Website & Dashboard:** `http://localhost:5173/`
- **Event Booking Website:** `http://localhost:5173/m9/`
- **Product Store:** `http://localhost:5173/products/`
- **Admin Dashboard:** `http://localhost:5173/admin/`
- **Operations Dashboard (RM & PM):** `http://localhost:5173/rm/`

## 3. Provision Initial Admin (`admin@gmail.com`) Securely
Because `dqncqkkunidwemfaoiym` is an internet-accessible remote project, create `admin@gmail.com` with your chosen strong password:
1. In **Supabase Dashboard -> Authentication -> Users -> Add user**, create `admin@gmail.com` with your strong password (auto-confirm enabled).
2. Copy the created user's UUID and run in **SQL Editor**:
```sql
INSERT INTO public.user_roles (user_id, role, is_active)
VALUES ('<ADMIN_USER_UUID>', 'admin', TRUE)
ON CONFLICT (user_id, role) DO UPDATE SET is_active = TRUE;
```
3. Sign in at `http://localhost:5173/admin/` with `admin@gmail.com` and create RM and PM accounts directly from **Team & Roles** (`/admin/`).

## 4. Manual Verification Flow
1. **Customer Auth & Shared Session:** Register/login on `http://localhost:5173/`, then open `/m9/` and `/products/` in the same browser to confirm shared `m9-customer-auth` session.
2. **Event Pipeline:** Submit an event enquiry on `/m9/` -> verify it appears unassigned in `/admin/` -> manually assign an RM -> sign in as that RM on `/rm/` -> add follow-up/quotation -> customer responds -> RM confirms booking & updates 8-stage progress -> verify live updates in Customer & Admin dashboards.
3. **Product Pipeline:** Browse the 48 Supabase-backed products on `/products/` -> upload personalisation photo -> checkout to create a `Pending` order -> verify order appears in Customer (`/`) and Admin (`/admin/`), and remains excluded from PM (`/rm/`) because payment gateway is **DEFERRED**.
