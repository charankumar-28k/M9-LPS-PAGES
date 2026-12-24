import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { detectStorageMode, loadSyncState, saveSyncState, setMemoryState } from './storage.js';
import { checkSupabaseHealth, createSupabaseServiceClient, createSupabaseUserClient, loadBackendEnv } from '../shared/supabase.js';
import {
  disableLegacyInProduction,
  requireAuth,
  requireRole,
} from '../shared/authMiddleware.js';
import { applyRmPatch, createEmptySyncState } from './syncEngine.js';
import { createRmEventRouter } from './eventRoutes.js';
import { createPmProductRouter } from './pmRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadBackendEnv(__dirname);

const app = express();
app.use(express.json({ limit: '25mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-m9-sync-origin');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use(createRmEventRouter());
app.use(createPmProductRouter());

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

app.get('/api/rm/profile', requireAuth, async (req, res) => {
  const { data, error } = await req.supabaseUser
    .from('profiles')
    .select('id, email, full_name, phone, employee_id, region, availability_status, avatar_url, preferences, created_at, updated_at')
    .eq('id', req.user.id)
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: 'Failed to load profile.' });
    return;
  }
  res.json({ ok: true, profile: data || null });
});

app.patch('/api/rm/profile', requireAuth, async (req, res) => {
  const { fullName, phone, region, availabilityStatus, avatarUrl, preferences } = req.body || {};
  const patch = {};
  if (fullName !== undefined && String(fullName).trim()) patch.full_name = String(fullName).trim();
  if (phone !== undefined) patch.phone = phone ? String(phone).trim() : null;
  if (region !== undefined) patch.region = region ? String(region).trim() : null;
  if (availabilityStatus !== undefined && ['Available', 'In Meeting', 'Busy', 'On Leave', 'Inactive'].includes(availabilityStatus)) {
    patch.availability_status = availabilityStatus;
  }
  if (avatarUrl !== undefined) patch.avatar_url = avatarUrl || null;

  const svc = createSupabaseServiceClient();
  const dbClient = svc || req.supabaseUser;

  if (preferences && typeof preferences === 'object') {
    const { data: curr } = await dbClient
      .from('profiles')
      .select('preferences')
      .eq('id', req.user.id)
      .maybeSingle();
    patch.preferences = {
      ...(curr?.preferences && typeof curr.preferences === 'object' ? curr.preferences : {}),
      ...preferences,
    };
  }

  if (Object.keys(patch).length === 0) {
    res.status(400).json({ error: 'No valid profile fields provided.' });
    return;
  }

  const { data, error } = await dbClient
    .from('profiles')
    .update(patch)
    .eq('id', req.user.id)
    .select('id, email, full_name, phone, employee_id, region, availability_status, avatar_url, preferences, created_at, updated_at')
    .single();

  if (error) {
    res.status(400).json({ error: error.message || 'Unable to update profile.' });
    return;
  }

  if (svc) {
    await svc.from('audit_logs').insert({
      actor_id: req.user.id,
      actor_role: req.user.roles?.includes('admin') ? 'admin' : 'rm',
      action: 'PROFILE_UPDATED',
      table_name: 'profiles',
      record_id: req.user.id,
      new_data: { ...patch, avatar_url: patch.avatar_url ? '[updated]' : undefined },
    }).catch(() => {});
  }

  res.json({ ok: true, profile: data });
});

app.post('/api/rm/auth/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    res.status(400).json({ error: 'Current password and new password are required.' });
    return;
  }
  if (String(newPassword).length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }

  const svc = createSupabaseServiceClient();
  const anon = createSupabaseUserClient();
  if (!svc || !anon) {
    res.status(503).json({ error: 'Authentication service is not configured.' });
    return;
  }

  const { error: verifyErr } = await anon.auth.signInWithPassword({
    email: req.user.email,
    password: String(currentPassword),
  });
  if (verifyErr) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }

  const { error: updErr } = await svc.auth.admin.updateUserById(req.user.id, {
    password: String(newPassword),
  });
  if (updErr) {
    res.status(400).json({ error: updErr.message || 'Unable to update password.' });
    return;
  }

  await svc.from('audit_logs').insert({
    actor_id: req.user.id,
    actor_role: req.user.roles?.includes('admin') ? 'admin' : 'rm',
    action: 'PASSWORD_CHANGED',
    table_name: 'profiles',
    record_id: req.user.id,
  }).catch(() => {});

  res.json({ ok: true });
});

app.post('/api/rm/auth/login-with-id', async (req, res) => {
  const { identifier, password } = req.body || {};
  const rawId = String(identifier || '').trim();
  if (!rawId || !password) {
    res.status(400).json({ error: 'Employee ID and password are required.' });
    return;
  }

  const svc = createSupabaseServiceClient();
  const anon = createSupabaseUserClient();
  if (!svc || !anon) {
    res.status(503).json({ error: 'Authentication service is not configured.' });
    return;
  }

  try {
    const { data: profile, error: profErr } = await svc
      .from('profiles')
      .select('id, email, full_name, employee_id, availability_status')
      .ilike('employee_id', rawId)
      .maybeSingle();

    if (profErr || !profile?.email || profile.availability_status === 'Inactive') {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    const { data: authData, error: authErr } = await anon.auth.signInWithPassword({
      email: profile.email,
      password: String(password),
    });

    if (authErr || !authData?.session?.user) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }

    res.json({
      ok: true,
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
      },
      email: profile.email,
      fullName: profile.full_name || '',
    });
  } catch {
    res.status(500).json({ error: 'Unable to sign in with employee ID.' });
  }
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
