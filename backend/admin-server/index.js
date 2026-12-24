import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { detectStorageMode, loadSyncState, saveSyncState, setMemoryState } from './storage.js';
import {
  checkSupabaseHealth,
  createSupabaseServiceClient,
  loadBackendEnv,
} from '../shared/supabase.js';
import {
  disableLegacyInProduction,
  requireAuth,
  requireRole,
} from '../shared/authMiddleware.js';
import {
  applyAdminPatch,
  applyCustomerBookingToAdmin,
  bridgeAdminToRm,
  createEmptySyncState,
} from './syncEngine.js';
import { createAdminEventRouter } from './eventRoutes.js';
import { createAdminProductRouter } from './productRoutes.js';
import { createCustomerPortalRouter } from './customerRoutes.js';
import { createMediaRouter } from './mediaRoutes.js';
import { createAdminOpsRouter } from './adminOpsRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadBackendEnv(__dirname);

const app = express();
app.use(express.json({ limit: '25mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-m9-sync-origin');
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use(createAdminEventRouter());
app.use(createAdminProductRouter());
app.use(createCustomerPortalRouter());
app.use(createMediaRouter());
app.use(createAdminOpsRouter());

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
  const [{ state, mode }, supabase] = await Promise.all([
    loadSyncState(createEmptySyncState),
    checkSupabaseHealth(),
  ]);
  res.json({
    ok: true,
    service: 'admin_server',
    storageMode: mode || detectStorageMode(),
    peerBindingConfigured: Boolean(process.env.RM_SERVER_URL),
    revision: state.revision,
    updatedAt: state.updatedAt,
    supabase,
  });
});

app.get('/api/admin/auth/me', requireAuth, (req, res) => {
  res.json({ ok: true, user: req.user });
});

app.get('/api/admin/staff', requireAuth, requireRole('admin'), async (_req, res) => {
  const svc = createSupabaseServiceClient();
  if (!svc) {
    res.status(503).json({ error: 'Privileged Supabase client not configured.' });
    return;
  }
  const { data: roleRows, error: rErr } = await svc
    .from('user_roles')
    .select('user_id, role, is_active, assigned_by, created_at')
    .in('role', ['admin', 'rm', 'pm']);
  if (rErr) {
    res.status(500).json({ error: 'Failed to retrieve staff roles.' });
    return;
  }
  const ids = [...new Set((roleRows || []).map((r) => r.user_id))];
  const { data: profiles } = ids.length
    ? await svc
        .from('profiles')
        .select('id, full_name, email, phone, employee_id, region, branch, availability_status')
        .in('id', ids)
    : { data: [] };
  res.json({ ok: true, staff: profiles || [], roles: roleRows || [] });
});

app.post('/api/admin/staff', requireAuth, requireRole('admin'), async (req, res) => {
  const svc = createSupabaseServiceClient();
  if (!svc) {
    res.status(503).json({ error: 'Privileged Supabase client not configured.' });
    return;
  }
  const { email, fullName = '', role, region = null, branch = null, phone = null, employeeId = null, password = null } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !['admin', 'rm', 'pm'].includes(role)) {
    res.status(400).json({ error: 'Valid email and staff role (admin, rm, or pm) are required.' });
    return;
  }
  if (password && String(password).length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }

  try {
    const authRes = password
      ? await svc.auth.admin.createUser({
          email: normalizedEmail,
          password: String(password),
          email_confirm: true,
          user_metadata: { full_name: fullName },
        })
      : await svc.auth.admin.inviteUserByEmail(normalizedEmail, {
          data: { full_name: fullName },
        });

    if (authRes.error || !authRes.data?.user) {
      res.status(400).json({ error: authRes.error?.message || 'Unable to provision staff user.' });
      return;
    }

    const staffId = authRes.data.user.id;
    const { error: pErr } = await svc.from('profiles').upsert({
      id: staffId,
      email: normalizedEmail,
      full_name: fullName || normalizedEmail.split('@')[0],
      phone,
      employee_id: employeeId ? String(employeeId).trim() : null,
      region,
      branch,
      availability_status: 'Available',
    });
    if (pErr) {
      await svc.auth.admin.deleteUser(staffId).catch(() => {});
      res.status(400).json({ error: pErr.message || 'Failed to create staff profile.' });
      return;
    }

    const { error: rErr } = await svc.from('user_roles').upsert(
      { user_id: staffId, role, is_active: true, assigned_by: req.user.id },
      { onConflict: 'user_id,role' }
    );
    if (rErr) {
      await svc.from('profiles').delete().eq('id', staffId).catch(() => {});
      await svc.auth.admin.deleteUser(staffId).catch(() => {});
      res.status(400).json({ error: rErr.message || 'Failed to assign staff role.' });
      return;
    }

    await svc.from('audit_logs').insert({
      actor_id: req.user.id,
      actor_role: 'admin',
      action: 'STAFF_PROVISIONED',
      table_name: 'user_roles',
      record_id: staffId,
      new_data: { email: normalizedEmail, role, employeeId, region, branch },
    });

    res.status(201).json({
      ok: true,
      staff: { id: staffId, email: normalizedEmail, fullName, employeeId, role, region, branch },
    });
  } catch {
    res.status(500).json({ error: 'Internal error provisioning staff account.' });
  }
});

app.patch('/api/admin/staff/:userId/roles', requireAuth, requireRole('admin'), async (req, res) => {
  const svc = createSupabaseServiceClient();
  if (!svc) {
    res.status(503).json({ error: 'Privileged Supabase client not configured.' });
    return;
  }
  const { userId } = req.params;
  const { role, isActive, disableAccount } = req.body || {};

  if (disableAccount === true) {
    await svc.from('profiles').update({ availability_status: 'Inactive' }).eq('id', userId);
    await svc.from('user_roles').update({ is_active: false }).eq('user_id', userId);
    await svc.auth.admin.signOut(userId);
  } else if (role && ['admin', 'rm', 'pm', 'customer'].includes(role)) {
    await svc.from('user_roles').upsert(
      { user_id: userId, role, is_active: Boolean(isActive), assigned_by: req.user.id },
      { onConflict: 'user_id,role' }
    );
    if (!isActive) {
      await svc.auth.admin.signOut(userId);
    }
  } else {
    res.status(400).json({ error: 'Provide disableAccount: true or a valid role + isActive flag.' });
    return;
  }

  await svc.from('audit_logs').insert({
    actor_id: req.user.id,
    actor_role: 'admin',
    action: disableAccount ? 'STAFF_DISABLED' : 'STAFF_ROLE_UPDATED',
    table_name: 'user_roles',
    record_id: userId,
    new_data: { role, isActive, disableAccount: Boolean(disableAccount) },
  });

  res.json({ ok: true, userId });
});

app.patch('/api/admin/staff/:userId', requireAuth, requireRole('admin'), async (req, res) => {
  const svc = createSupabaseServiceClient();
  if (!svc) {
    res.status(503).json({ error: 'Privileged Supabase client not configured.' });
    return;
  }
  const { userId } = req.params;
  const { fullName, email, password, region } = req.body || {};

  const authPatch = {};
  if (email && String(email).trim()) {
    authPatch.email = String(email).trim().toLowerCase();
    authPatch.email_confirm = true;
  }
  if (password && String(password).trim() && String(password).trim() !== '••••••••') {
    if (String(password).trim().length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    authPatch.password = String(password).trim();
  }
  if (fullName && String(fullName).trim()) {
    authPatch.user_metadata = { full_name: String(fullName).trim() };
  }

  if (Object.keys(authPatch).length > 0) {
    const { error: authErr } = await svc.auth.admin.updateUserById(userId, authPatch);
    if (authErr) {
      res.status(400).json({ error: authErr.message || 'Failed to update auth account.' });
      return;
    }
  }

  const profilePatch = {};
  if (fullName && String(fullName).trim()) profilePatch.full_name = String(fullName).trim();
  if (email && String(email).trim()) profilePatch.email = String(email).trim().toLowerCase();
  if (region !== undefined) profilePatch.region = region ? String(region).trim() : null;

  if (Object.keys(profilePatch).length > 0) {
    const { error: profErr } = await svc.from('profiles').update(profilePatch).eq('id', userId);
    if (profErr) {
      res.status(400).json({ error: profErr.message || 'Failed to update profile.' });
      return;
    }
  }

  await svc.from('audit_logs').insert({
    actor_id: req.user.id,
    actor_role: 'admin',
    action: 'STAFF_UPDATED',
    table_name: 'profiles',
    record_id: userId,
    new_data: { fullName, email, region, passwordChanged: Boolean(authPatch.password) },
  }).catch(() => {});

  res.json({ ok: true, userId });
});

app.delete('/api/admin/staff/:userId', requireAuth, requireRole('admin'), async (req, res) => {
  const svc = createSupabaseServiceClient();
  if (!svc) {
    res.status(503).json({ error: 'Privileged Supabase client not configured.' });
    return;
  }
  const { userId } = req.params;
  if (userId === req.user.id) {
    res.status(400).json({ error: 'You cannot delete your own admin account.' });
    return;
  }

  try {
    // Release active assignments and staff roles first
    await svc
      .from('rm_assignments')
      .update({ is_active: false, unassigned_at: new Date().toISOString() })
      .eq('rm_user_id', userId)
      .eq('is_active', true);

    await svc
      .from('event_bookings')
      .update({ assigned_rm_id: null })
      .eq('assigned_rm_id', userId);

    await svc
      .from('user_roles')
      .delete()
      .eq('user_id', userId)
      .in('role', ['rm', 'pm']);

    const { error: delErr } = await svc.auth.admin.deleteUser(userId);
    if (delErr) {
      // Historical records (quotations/payments with ON DELETE RESTRICT) prevent hard-deleting auth user;
      // ban auth login and deactivate profile so the staff member is completely removed from Team & Roles.
      await svc.from('profiles').update({ availability_status: 'Inactive' }).eq('id', userId);
      await svc.auth.admin.updateUserById(userId, { ban_duration: '876000h' }).catch(() => {});
      await svc.auth.admin.signOut(userId).catch(() => {});
    }

    await svc.from('audit_logs').insert({
      actor_id: req.user.id,
      actor_role: 'admin',
      action: 'STAFF_DELETED',
      table_name: 'profiles',
      record_id: userId,
    }).catch(() => {});

    res.json({ ok: true, userId, deleted: !delErr });
  } catch (err) {
    res.status(500).json({ error: err?.message || 'Failed to delete staff account.' });
  }
});

app.get('/api/admin/sync', disableLegacyInProduction, requireAuth, requireRole('admin'), async (req, res) => {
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

app.post('/api/admin/sync', disableLegacyInProduction, requireAuth, requireRole('admin'), async (req, res) => {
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

app.post('/api/admin/bookings', disableLegacyInProduction, requireAuth, async (req, res) => {
  const booking = req.body?.booking || req.body;
  if (!booking || typeof booking !== 'object' || !booking.customerName) {
    res.status(400).json({ error: 'Valid booking details are required.' });
    return;
  }

  // Strictly bind customer identity from verified JWT and keep unassigned until Admin assigns an RM
  const normalizedBooking = {
    ...booking,
    customerId: req.user.id,
    email: req.user.email || booking.email,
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

app.post('/api/admin/internal/sync', disableLegacyInProduction, requireAuth, requireRole('admin'), async (req, res) => {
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
