import crypto from 'node:crypto';
import { createSupabaseUserClient } from './supabase.js';

const AUTH_CACHE_TTL_MS = 10_000;
const AUTH_CACHE_MAX = 500;
const verifiedTokenCache = new Map();

function getCachedUser(token) {
  const key = crypto.createHash('sha256').update(token).digest('hex');
  const entry = verifiedTokenCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    verifiedTokenCache.delete(key);
    return null;
  }
  return entry.user;
}

function setCachedUser(token, user) {
  if (verifiedTokenCache.size >= AUTH_CACHE_MAX) {
    const oldest = verifiedTokenCache.keys().next().value;
    if (oldest) verifiedTokenCache.delete(oldest);
  }
  const key = crypto.createHash('sha256').update(token).digest('hex');
  verifiedTokenCache.set(key, { user, expiresAt: Date.now() + AUTH_CACHE_TTL_MS });
}

export function isProductionRuntime() {
  return (
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.DISABLE_LEGACY_SYNC === 'true'
  );
}

export function isLegacySyncBlocked() {
  if (isProductionRuntime()) return true;
  // When connected to remote Supabase, disable legacy global JSON endpoints by default
  // unless isolated local fixtures are explicitly opted in.
  const hasRemoteSupabase = Boolean((process.env.SUPABASE_URL || '').trim());
  const allowFixtures = process.env.ALLOW_LOCAL_LEGACY_FIXTURES === 'true';
  return hasRemoteSupabase && !allowFixtures;
}

/**
 * Blocks legacy global-sync endpoints in production/Vercel and by default when remote Supabase is configured.
 * Cannot be bypassed by request parameters.
 */
export function disableLegacyInProduction(_req, res, next) {
  if (isProductionRuntime()) {
    res.status(410).json({
      error: 'Legacy global synchronization endpoint is disabled in production. Use authenticated Supabase APIs.',
    });
    return;
  }
  if (isLegacySyncBlocked()) {
    res.status(410).json({
      error: 'Legacy global synchronization endpoint is disabled while connected to remote Supabase. Use authenticated Supabase APIs.',
    });
    return;
  }
  next();
}

/**
 * Verifies Supabase JWT via auth.getUser() and loads authoritative roles from public.user_roles.
 * Runs getUser + user_roles + profiles concurrently to minimize latency.
 * Never trusts user_metadata or client-supplied role headers.
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';

  if (!token) {
    res.status(401).json({ error: 'Authentication required: missing Bearer token.' });
    return;
  }

  const userClient = createSupabaseUserClient(token);
  if (!userClient) {
    res.status(503).json({ error: 'Supabase authentication is not configured on this server.' });
    return;
  }

  try {
    const cached = getCachedUser(token);
    if (cached) {
      req.user = cached;
      req.accessToken = token;
      req.supabaseUser = userClient;
      next();
      return;
    }

    // Verify JWT first — cannot parallelize profile/role fetch without knowing the user id
    const { data: userData, error: userErr } = await userClient.auth.getUser(token);
    if (userErr || !userData?.user) {
      res.status(401).json({ error: 'Invalid or expired authentication token.' });
      return;
    }

    const userId = userData.user.id;

    // Fetch roles and profile concurrently
    const [{ data: roleRows, error: roleErr }, { data: profileRow, error: profErr }] = await Promise.all([
      userClient
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .eq('is_active', true),
      userClient
        .from('profiles')
        .select('availability_status, full_name')
        .eq('id', userId)
        .maybeSingle(),
    ]);

    if (roleErr || profErr) {
      res.status(403).json({ error: 'Unable to verify authoritative user roles.' });
      return;
    }

    if (profileRow?.availability_status === 'Inactive') {
      res.status(403).json({ error: 'Account is disabled. Contact administrator.' });
      return;
    }

    const roles = (roleRows || []).map((r) => r.role);
    req.user = {
      id: userId,
      email: userData.user.email || '',
      fullName: profileRow?.full_name || '',
      roles,
    };
    setCachedUser(token, req.user);
    req.accessToken = token;
    req.supabaseUser = userClient;
    next();
  } catch {
    res.status(401).json({ error: 'Authentication verification failed.' });
  }
}

/**
 * Enforces authoritative RBAC based on public.user_roles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const userRoles = Array.isArray(req.user.roles) ? req.user.roles : [];
    const authorized = userRoles.some((r) => allowedRoles.includes(r));
    if (!authorized) {
      res.status(403).json({
        error: 'Forbidden: insufficient role permissions.',
        requiredRoles: allowedRoles,
      });
      return;
    }
    next();
  };
}

export const requireAnyRole = requireRole;
