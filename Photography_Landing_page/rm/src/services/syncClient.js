const RM_SYNC_EVENT = 'm9-rm-storage-sync';
const BROADCAST_CHANNEL_NAME = 'm9_portal_sync_v1';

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

export function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (Array.isArray(fallback)) {
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
    }
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

function applyRemoteSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return false;
  if (typeof snapshot.revision === 'number') {
    lastRevision = Math.max(lastRevision, snapshot.revision);
  }

  let changed = false;
  const rmSlice = snapshot.rm && typeof snapshot.rm === 'object' ? snapshot.rm : {};
  const changedSlice = {};

  for (const [key, val] of Object.entries(rmSlice)) {
    if (!key.startsWith('memories9_')) continue;
    try {
      const serialized = JSON.stringify(val);
      if (localStorage.getItem(key) !== serialized) {
        localStorage.setItem(key, serialized);
        changedSlice[key] = val;
        changed = true;
      }
    } catch {
      // Ignore storage errors
    }
  }

  const adminSlice = snapshot.admin && typeof snapshot.admin === 'object' ? snapshot.admin : {};
  for (const [key, val] of Object.entries(adminSlice)) {
    if (!key.startsWith('m9_')) continue;
    try {
      const serialized = JSON.stringify(val);
      if (localStorage.getItem(key) !== serialized) {
        localStorage.setItem(key, serialized);
      }
    } catch {
      // Ignore storage errors
    }
  }

  if (changed) {
    window.dispatchEvent(new CustomEvent(RM_SYNC_EVENT, { detail: changedSlice }));
  }
  return changed;
}

export async function pullRmSync(force = false) {
  try {
    const query = !force && lastRevision > 0 ? `?sinceRev=${lastRevision}` : '';
    const res = await fetch(`/api/rm/sync${query}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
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
  } catch {
    // Server offline; local BroadcastChannel sync still active
  }
}

async function flushRmPatch() {
  const patch = pendingPatch;
  pendingPatch = {};
  flushTimer = null;

  if (Object.keys(patch).length === 0) return;

  try {
    const res = await fetch('/api/rm/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ patch, updatedBy: 'rm_portal' }),
    });
    if (res.ok) {
      const data = await res.json();
      if (!data?.offline) {
        applyRemoteSnapshot(data);
        getChannel()?.postMessage({
          origin: 'rm_portal',
          revision: data.revision || lastRevision,
          keys: Object.keys(patch),
        });
        return;
      }
    }
  } catch {
    // Fall back to local BroadcastChannel
  }

  getChannel()?.postMessage({
    origin: 'rm_portal',
    revision: Date.now(),
    keys: Object.keys(patch),
  });
}

export function queueRmSync(key, value) {
  if (!key.startsWith('memories9_')) return;
  pendingPatch[key] = value;
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(flushRmPatch, 120);
}

export function ensureRmSyncStarted(onSliceChange) {
  if (typeof window === 'undefined') return () => {};

  if (!started) {
    started = true;
    pullRmSync(true);

    const ch = getChannel();
    if (ch) {
      ch.addEventListener('message', (event) => {
        if (event.data?.origin === 'admin_portal') {
          pullRmSync(true);
        }
      });
    }

    window.addEventListener('focus', () => pullRmSync(false));
    pollTimer = setInterval(() => pullRmSync(false), 4500);
  }

  const handler = (e) => {
    if (e.detail && onSliceChange) {
      onSliceChange(e.detail);
    }
  };
  window.addEventListener(RM_SYNC_EVENT, handler);
  return () => window.removeEventListener(RM_SYNC_EVENT, handler);
}
