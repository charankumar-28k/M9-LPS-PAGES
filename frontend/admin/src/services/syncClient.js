const SYNC_EVENT = 'm9-admin-storage-sync';
const BROADCAST_CHANNEL_NAME = 'm9_portal_sync_v1';

function isSeedCatalogRow(row, prefix) {
  return Boolean(row?.id && new RegExp(`^${prefix}-\\d+$`).test(String(row.id)) && !row.image);
}

let lastRevision = 0;
let pendingPatch = {};
let flushTimer = null;
let started = false;
let channel = null;
let pollTimer = null;

function getChannel() {
  if (!channel && typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
  }
  return channel;
}

export function dispatchLocalSyncEvent(key, value) {
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key, value } }));
}

function applyRemoteSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return;
  if (typeof snapshot.revision === 'number') {
    lastRevision = Math.max(lastRevision, snapshot.revision);
  }

  const adminSlice = snapshot.admin && typeof snapshot.admin === 'object' ? snapshot.admin : {};
  const isBookingsOnly = adminSlice._bookingsOnly === true;

  for (const [key, val] of Object.entries(adminSlice)) {
    if (!key.startsWith('m9_')) continue;
    try {
      let resolvedVal = val;
      if (
        (key === 'm9_products_tab' || key === 'm9_services_tab') &&
        Array.isArray(val) &&
        snapshot.updatedBy !== 'admin_portal'
      ) {
        const prefix = key === 'm9_products_tab' ? 'products' : 'services';
        const existingRaw = localStorage.getItem(key);
        const existingArr = existingRaw ? JSON.parse(existingRaw) : [];
        if (Array.isArray(existingArr) && existingArr.length > 0) {
          const remoteCustom = val.filter((r) => !isSeedCatalogRow(r, prefix));
          const localCustom = existingArr.filter((r) => !isSeedCatalogRow(r, prefix));
          if (remoteCustom.length === 0 && localCustom.length > 0) {
            const localIds = new Set(localCustom.map((r) => r.id));
            resolvedVal = [...localCustom, ...val.filter((r) => !localIds.has(r.id))];
            queueAdminSync(key, resolvedVal);
          }
        }
      }
      if (key === 'm9_user_orders' && isBookingsOnly && Array.isArray(val)) {
        const existingRaw = localStorage.getItem(key);
        const existingArr = existingRaw ? JSON.parse(existingRaw) : [];
        if (Array.isArray(existingArr) && existingArr.length > 0) {
          const incomingIds = new Set(val.map((o) => o.orderId || o.id));
          resolvedVal = [
            ...val,
            ...existingArr.filter((o) => !incomingIds.has(o.orderId || o.id)),
          ];
        }
      }
      const serialized = JSON.stringify(resolvedVal);
      const prevRaw = localStorage.getItem(key);
      if (prevRaw !== serialized) {
        localStorage.setItem(key, serialized);
        dispatchLocalSyncEvent(key, resolvedVal);
      }
    } catch {
      // Ignore storage failures
    }
  }

  const rmSlice = snapshot.rm && typeof snapshot.rm === 'object' ? snapshot.rm : {};
  for (const [key, val] of Object.entries(rmSlice)) {
    if (!key.startsWith('memories9_')) continue;
    try {
      const serialized = JSON.stringify(val);
      if (localStorage.getItem(key) !== serialized) {
        localStorage.setItem(key, serialized);
      }
    } catch {
      // Ignore storage failures
    }
  }
}

import { supabase } from '../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../shared/auth/apiClient';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

export async function pullAdminSync(force = false) {
  try {
    const query = !force && lastRevision > 0 ? `?sinceRev=${lastRevision}` : '';
    const data = await apiFetch(`/api/admin/sync${query}`, { cache: 'no-store' });
    if (data?.offline) {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      return;
    }
    if (!data?.unchanged) {
      applyRemoteSnapshot(data);
    }
  } catch (err) {
    if (err?.status === 401 || err?.status === 403 || err?.status === 410) {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    }
  }
}

async function flushAdminPatch() {
  const patch = pendingPatch;
  pendingPatch = {};
  flushTimer = null;

  if (Object.keys(patch).length === 0) return;

  try {
    const data = await apiFetch('/api/admin/sync', {
      method: 'POST',
      body: JSON.stringify({ patch, updatedBy: 'admin_portal' }),
    });
    if (data && !data?.offline) {
      applyRemoteSnapshot(data);
      getChannel()?.postMessage({
        origin: 'admin_portal',
        revision: data.revision || lastRevision,
        keys: Object.keys(patch),
      });
      return;
    }
  } catch {
    // Fall back to browser BroadcastChannel sync when server is not running
  }

  getChannel()?.postMessage({
    origin: 'admin_portal',
    revision: Date.now(),
    keys: Object.keys(patch),
  });
}

export function queueAdminSync(key, value) {
  if (!key.startsWith('m9_') || key === 'm9_admin_auth') return;
  pendingPatch[key] = value;
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(flushAdminPatch, 120);
}

export function ensureAdminSyncStarted() {
  if (started || typeof window === 'undefined') return;
  started = true;
  // Legacy global JSON polling disabled when Supabase Realtime is active
  if (supabase) return;

  const ch = getChannel();
  if (ch) {
    ch.addEventListener('message', (event) => {
      if (event.data?.origin === 'rm_portal') {
        pullAdminSync(true);
        for (const key of event.data?.keys || []) {
          if (key.startsWith('m9_')) {
            try {
              const raw = localStorage.getItem(key);
              if (raw) dispatchLocalSyncEvent(key, JSON.parse(raw));
            } catch {
              // Ignore parse error
            }
          }
        }
      }
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('m9_') && e.newValue) {
      try {
        dispatchLocalSyncEvent(e.key, JSON.parse(e.newValue));
      } catch {
        // Ignore parse error
      }
    }
  });

  window.addEventListener('focus', () => pullAdminSync(false));
  pollTimer = setInterval(() => pullAdminSync(false), 4500);
}

export { SYNC_EVENT };
