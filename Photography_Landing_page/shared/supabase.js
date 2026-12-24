import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

export function loadBackendEnv(serviceDir) {
  const candidates = [
    path.join(serviceDir, '.env'),
    path.resolve(serviceDir, '..', '.env'),
    path.resolve(serviceDir, '..', '.env.local'),
    path.resolve(serviceDir, '..', '..', '.env'),
  ];
  for (const envPath of candidates) {
    try {
      if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
        process.loadEnvFile(envPath);
      }
    } catch {
      // Ignore unreadable .env files
    }
  }
}

export function getValidatedSupabaseEnv() {
  const rawUrl = (process.env.SUPABASE_URL || '').trim();
  const url = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
  const anonKey = (process.env.SUPABASE_ANON_KEY || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  const errors = [];
  if (!url) {
    errors.push('SUPABASE_URL is missing');
  } else {
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:' && parsed.hostname !== '127.0.0.1' && parsed.hostname !== 'localhost') {
        errors.push('SUPABASE_URL must use https://');
      }
    } catch {
      errors.push('SUPABASE_URL is not a valid URL');
    }
  }

  if (!anonKey) {
    errors.push('SUPABASE_ANON_KEY is missing');
  }

  return {
    valid: errors.length === 0,
    url,
    anonKey,
    serviceRoleKey,
    hasAnonKey: Boolean(anonKey),
    hasServiceRoleKey: Boolean(serviceRoleKey),
    errors,
  };
}

/**
 * User-scoped Supabase client (enforces RLS using SUPABASE_ANON_KEY + caller JWT).
 */
export function createSupabaseUserClient(accessToken = '') {
  const env = getValidatedSupabaseEnv();
  if (!env.valid) return null;

  const headers = accessToken
    ? { Authorization: `Bearer ${accessToken}` }
    : {};

  return createClient(env.url, env.anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: { headers },
  });
}

/**
 * Privileged server-side Supabase client (requires SUPABASE_SERVICE_ROLE_KEY).
 * Never falls back to anon key.
 */
export function createSupabaseServiceClient() {
  const env = getValidatedSupabaseEnv();
  if (!env.url || !env.serviceRoleKey) return null;

  return createClient(env.url, env.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

/**
 * Read-only Supabase connectivity check without exposing any credentials.
 * Strictly separates network reachability, auth service health, and REST/DB authorization.
 */
export async function checkSupabaseHealth() {
  const env = getValidatedSupabaseEnv();
  if (!env.valid) {
    return {
      configured: false,
      reachable: false,
      authHealthy: false,
      restAuthorized: false,
      databaseAccessible: false,
      hasServiceRoleKey: env.hasServiceRoleKey,
      errors: env.errors,
    };
  }

  const startedAt = Date.now();
  let projectRef = null;
  try {
    projectRef = new URL(env.url).hostname.split('.')[0] || null;
  } catch {
    projectRef = null;
  }

  let authHealthy = false;
  let authStatus = null;
  let restAuthorized = false;
  let databaseAccessible = false;
  let restStatus = null;
  let networkReached = false;
  let error = null;

  try {
    const authRes = await fetch(`${env.url}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: env.anonKey },
    });
    networkReached = true;
    authStatus = authRes.status;
    authHealthy = authRes.ok;
  } catch (err) {
    error = err?.message || 'Auth health request failed';
  }

  try {
    const checkKey = env.serviceRoleKey || env.anonKey;
    const restRes = await fetch(`${env.url}/rest/v1/`, {
      method: 'GET',
      headers: {
        apikey: checkKey,
        Authorization: `Bearer ${checkKey}`,
      },
    });
    networkReached = true;
    restStatus = restRes.status;
    // Only HTTP 200 proves REST/DB authorization succeeded; 401/403 must NOT be treated as authorized.
    restAuthorized = restRes.status === 200;
    databaseAccessible = restRes.status === 200;
    if (restRes.status === 401 || restRes.status === 403) {
      error = env.hasServiceRoleKey
        ? `REST authorization failed (${restRes.status})`
        : 'REST schema/DB check unauthorized (401): SUPABASE_SERVICE_ROLE_KEY not configured';
    }
  } catch (err) {
    error = error || err?.message || 'REST health request failed';
  }

  return {
    configured: true,
    projectRef,
    reachable: networkReached,
    authHealthy,
    authStatus,
    userScopedOpsReady: authHealthy && env.hasAnonKey,
    restAuthorized,
    databaseAccessible,
    restStatus,
    serviceRoleConfigured: env.hasServiceRoleKey,
    hasServiceRoleKey: env.hasServiceRoleKey,
    latencyMs: Date.now() - startedAt,
    ...(error ? { note: error } : {}),
  };
}
