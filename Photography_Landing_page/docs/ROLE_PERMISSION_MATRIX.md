# Memories 9 — Role & Permission Matrix

| Capability | `customer` | `rm` | `pm` | `admin` | Enforcement Layer |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Public catalogue (`event_categories`, `products`) | Read | Read | Read | Full | RLS `SELECT` |
| Own profile & `customer_addresses` | Read/Write | Own Read/Write | Own Read/Write | Full | RLS + `auth.uid()` |
| Submit `event_enquiries` (`status='New'`) | Insert/Read own | Read/Update assigned only | — | Full | RLS `is_assigned_rm()` + trigger |
| Manual `rm_assignments` | — | Read own | — | Full | RLS `is_admin()` |
| Quotations (`Draft` private) | Read non-Draft / Respond | Create/Update assigned | — | Full | RLS + column guard |
| Event `booking_progress` (8 stages) | Read own | Update assigned | — | Full | RLS `is_assigned_rm()` |
| Product orders & 10-stage PM progress | Insert Pending / Read own | — | Read/Update fulfilment | Full | RLS + column guard |
| Staff provisioning (`/api/admin/staff`) | — | — | — | Full | `requireRole('admin')` + `service_role` |
| `audit_logs` | — | — | — | Read only | RLS `is_admin()` + append-only trigger |
