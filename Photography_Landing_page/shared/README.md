# Backend Shared Module Consolidation Plan

> **Phase 02 Status:** Placeholder directory created. Existing `syncEngine.js` and `storage.js` files remain in `backend/admin-server/` and `backend/rm-server/` untouched for path and runtime compatibility.

## Identified Duplication

1. **`syncEngine.js`**:
   - `backend/admin-server/syncEngine.js` and `backend/rm-server/syncEngine.js` are **100% identical** (byte-for-byte).
   - Both export `createEmptySyncState`, `applyAdminPatch`, `applyRmPatch`, `applyCustomerBookingToAdmin`, `bridgeAdminToRm`, and `bridgeRmToAdmin`.

2. **`storage.js`**:
   - `backend/admin-server/storage.js` and `backend/rm-server/storage.js` share identical logic for `detectStorageMode`, `loadSyncState`, `saveSyncState`, `getMemoryState`, and `setMemoryState` across Upstash Redis, Neon Postgres, Vercel Blob, and local `.m9-portal-sync-db.json`.
   - They differ only in `BLOB_PREFIX` (`m9-portal-sync/state-` vs `m9-rm-sync/state-`) and console log prefixes (`[admin-server]` vs `[rm-server]`).

## Future Consolidation Plan (Phase 03+)

1. Extract `syncEngine.js` into `backend/shared/syncEngine.js` and import from both servers.
2. Extract `storage.js` into `backend/shared/createStorage.js({ serviceName, blobPrefix })` factory.
3. Replace single-document JSON blob sync with normalized Supabase PostgreSQL tables and Row-Level Security (RLS).
