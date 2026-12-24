import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { detectStorageMode, loadSyncState, saveSyncState, setMemoryState } from './storage.js';
import { checkSupabaseHealth, loadBackendEnv } from '../shared/supabase.js';
import {
  disableLegacyInProduction,
  requireAuth,
  requireRole,
} from '../shared/authMiddleware.js';
import { applyRmPatch, createEmptySyncState } from './syncEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadBackendEnv(__dirname);

const app = express();
app.use(express.json({ limit: '25mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-m9-sync-origin');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

async function forwardToAdminServer(state) {
  const peerBase = process.env.ADMIN_SERVER_URL || (process.env.VERCEL ? '' : 'http://localhost:4101');
  if (!peerBase) return { forwarded: false, reason: 'ADMIN_SERVER_URL not set' };

  try {
    const targetUrl = new URL('/api/admin/internal/sync', peerBase);
    const res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-m9-sync-origin': 'rm_server',
      },
      body: JSON.stringify({ state }),
    });
    return { forwarded: res.ok, status: res.status };
  } catch (err) {
    return { forwarded: false, reason: err?.message || 'Peer unreachable' };
  }
}

app.get('/api/rm/health', async (_req, res) => {
  const [{ state, mode }, supabase] = await Promise.all([
    loadSyncState(createEmptySyncState),
    checkSupabaseHealth(),
  ]);
  res.json({
    ok: true,
    service: 'rm_server',
    storageMode: mode || detectStorageMode(),
    peerBindingConfigured: Boolean(process.env.ADMIN_SERVER_URL),
    revision: state.revision,
    updatedAt: state.updatedAt,
    supabase,
  });
});

app.get('/api/rm/auth/me', requireAuth, (req, res) => {
  res.json({ ok: true, user: req.user });
});

app.get('/api/rm/ops/check', requireAuth, requireRole('admin', 'rm', 'pm'), (req, res) => {
  res.json({ ok: true, service: 'rm_server', user: req.user });
});

app.get('/api/rm/sync', disableLegacyInProduction, requireAuth, requireRole('admin', 'rm', 'pm'), async (req, res) => {
  const { state, mode } = await loadSyncState(createEmptySyncState);
  const sinceRev = Number(req.query.sinceRev || 0);
  if (sinceRev && state.revision <= sinceRev) {
    res.json({ unchanged: true, revision: state.revision, storageMode: mode });
    return;
  }
  res.json({
    service: 'rm_server',
    storageMode: mode,
    ...state,
  });
});

app.post('/api/rm/sync', disableLegacyInProduction, requireAuth, requireRole('admin', 'rm', 'pm'), async (req, res) => {
  const { patch, updatedBy = 'rm_portal' } = req.body || {};
  if (!patch || typeof patch !== 'object') {
    res.status(400).json({ error: 'Request body must include a patch object.' });
    return;
  }

  const { state: currentState } = await loadSyncState(createEmptySyncState);
  const nextState = applyRmPatch(currentState, patch, updatedBy);
  const saved = await saveSyncState(nextState);
  const peer = await forwardToAdminServer(nextState);

  res.json({
    ok: saved.ok,
    service: 'rm_server',
    storageMode: saved.mode,
    peerSync: peer,
    ...nextState,
  });
});

app.post('/api/rm/internal/sync', disableLegacyInProduction, requireAuth, requireRole('admin'), async (req, res) => {
  const incoming = req.body?.state;
  if (!incoming || typeof incoming !== 'object') {
    res.status(400).json({ error: 'Invalid sync state payload.' });
    return;
  }

  const { state: current } = await loadSyncState(createEmptySyncState);
  if (Number(incoming.revision || 0) >= Number(current.revision || 0)) {
    await saveSyncState(incoming);
  }
  res.json({ ok: true, service: 'rm_server', revision: incoming.revision });
});

if (!process.env.VERCEL && process.argv[1] && process.argv[1].endsWith('index.js')) {
  const port = Number(process.env.PORT || 4102);
  app.listen(port, () => {
    console.log(`[rm_server] running on http://localhost:${port}`);
  });
}

export default app;
