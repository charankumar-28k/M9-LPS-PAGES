import express from 'express';
import { detectStorageMode, loadSyncState, saveSyncState, setMemoryState } from './storage.js';
import {
  applyAdminPatch,
  applyCustomerBookingToAdmin,
  bridgeAdminToRm,
  createEmptySyncState,
} from './syncEngine.js';

const app = express();
app.use(express.json({ limit: '25mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-m9-sync-origin');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

async function forwardToRmServer(state) {
  const peerBase = process.env.RM_SERVER_URL || (process.env.VERCEL ? '' : 'http://localhost:4102');
  if (!peerBase) return { forwarded: false, reason: 'RM_SERVER_URL not set' };

  try {
    const targetUrl = new URL('/api/rm/internal/sync', peerBase);
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-m9-sync-origin': 'admin_server',
      },
      body: JSON.stringify({ state }),
    });
    return { forwarded: res.ok, status: res.status };
  } catch (err) {
    return { forwarded: false, reason: err?.message || 'Peer unreachable' };
  }
}

app.get('/api/admin/health', async (_req, res) => {
  const { state, mode } = await loadSyncState(createEmptySyncState);
  res.json({
    ok: true,
    service: 'admin_server',
    storageMode: mode || detectStorageMode(),
    peerBindingConfigured: Boolean(process.env.RM_SERVER_URL),
    revision: state.revision,
    updatedAt: state.updatedAt,
  });
});

app.get('/api/admin/sync', async (req, res) => {
  const { state, mode } = await loadSyncState(createEmptySyncState);
  const sinceRev = Number(req.query.sinceRev || 0);
  if (sinceRev && state.revision <= sinceRev) {
    res.json({ unchanged: true, revision: state.revision, storageMode: mode });
    return;
  }
  res.json({
    service: 'admin_server',
    storageMode: mode,
    ...state,
  });
});

app.post('/api/admin/sync', async (req, res) => {
  const { patch, updatedBy = 'admin_portal' } = req.body || {};
  if (!patch || typeof patch !== 'object') {
    res.status(400).json({ error: 'Request body must include a patch object.' });
    return;
  }

  const { state: currentState } = await loadSyncState(createEmptySyncState);
  const nextState = applyAdminPatch(currentState, patch, updatedBy);
  const saved = await saveSyncState(nextState);
  const peer = await forwardToRmServer(nextState);

  res.json({
    ok: saved.ok,
    service: 'admin_server',
    storageMode: saved.mode,
    peerSync: peer,
    ...nextState,
  });
});

app.post('/api/admin/bookings', async (req, res) => {
  const booking = req.body?.booking || req.body;
  if (!booking || typeof booking !== 'object' || !booking.customerName) {
    res.status(400).json({ error: 'Valid booking details are required.' });
    return;
  }

  // Strictly keep unassigned until Admin assigns an RM in Admin Portal
  const normalizedBooking = {
    ...booking,
    status: 'New',
    assignedRm: null,
    syncedFrom: booking.syncedFrom || 'm9-booking',
  };

  const { state: currentState } = await loadSyncState(createEmptySyncState);
  let nextState = applyCustomerBookingToAdmin(currentState, normalizedBooking);
  const isProductOrder =
    normalizedBooking.syncedFrom === 'products' ||
    normalizedBooking.enquiryDetails?.source === 'Media to Products Store';
  if (isProductOrder) {
    nextState = bridgeAdminToRm(nextState);
  }
  const saved = await saveSyncState(nextState);
  const peer = isProductOrder ? await forwardToRmServer(nextState) : { forwarded: false };

  res.status(201).json({
    ok: saved.ok,
    service: 'admin_server',
    storageMode: saved.mode,
    assignedToRm: false,
    forwardedToPm: Boolean(peer?.forwarded),
    order: normalizedBooking,
    revision: nextState.revision,
  });
});

app.post('/api/admin/internal/sync', async (req, res) => {
  const incoming = req.body?.state;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid sync state payload.' });
    return;
  }

  const { state: current } = await loadSyncState(createEmptySyncState);
  if (Number(incoming.revision || 0) >= Number(current.revision || 0)) {
    await saveSyncState(incoming);
  }
  res.json({ ok: true, service: 'admin_server', revision: incoming.revision });
});

if (!process.env.VERCEL && process.argv[1] && process.argv[1].endsWith('index.js')) {
  const port = Number(process.env.PORT || 4101);
  app.listen(port, () => {
    console.log(`[admin_server] running on http://localhost:${port}`);
  });
}

export default app;
