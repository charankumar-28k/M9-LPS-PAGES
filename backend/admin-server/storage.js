import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATE_KEY = 'm9:portal_sync:v1';
const BLOB_PREFIX = 'm9-portal-sync/state-';
const LOCAL_STORE_FILE = path.resolve(__dirname, '..', '.m9-portal-sync-db.json');

let memoryState = null;
let memoryBlobPath = null;
let redisClientPromise = null;
let neonClientPromise = null;
let pgTableReady = false;

function getSupabaseConfig() {
  const rawUrl = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '').trim();
  if (!rawUrl || !key) return null;
  const baseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
  return { baseUrl, key };
}

export function detectStorageMode() {
  if (process.env.SUPABASE_SYNC_TABLE_READY === 'true' && getSupabaseConfig()) return 'supabase';
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (redisUrl && redisToken) return 'upstash-redis';
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) return 'neon-postgres';
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return 'vercel-blob';
  return process.env.VERCEL ? 'memory' : 'local-file';
}

function supabaseHeaders(key, extra = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
}

async function supabaseLoadState() {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;
  const url = `${cfg.baseUrl}/rest/v1/m9_portal_sync?id=eq.${encodeURIComponent(STATE_KEY)}&select=payload&limit=1`;
  const res = await fetch(url, { headers: supabaseHeaders(cfg.key), cache: 'no-store' });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase read failed (${res.status}): ${body}`);
  }
  const rows = await res.json();
  return Array.isArray(rows) && rows[0]?.payload ? rows[0].payload : null;
}

async function supabaseSaveState(state) {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;
  const url = `${cfg.baseUrl}/rest/v1/m9_portal_sync`;
  const res = await fetch(url, {
    method: 'POST',
    headers: supabaseHeaders(cfg.key, {
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify({
      id: STATE_KEY,
      payload: state,
      updated_at: new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase write failed (${res.status}): ${body}`);
  }
  return true;
}

async function getRedisClient() {
  if (!redisClientPromise) {
    redisClientPromise = import('@upstash/redis').then(({ Redis }) => {
      const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
      const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
      return new Redis({ url, token });
    });
  }
  return redisClientPromise;
}

async function getNeonSql() {
  if (!neonClientPromise) {
    neonClientPromise = import('@neondatabase/serverless').then(({ neon }) => {
      const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
      return neon(url);
    });
  }
  const sql = await neonClientPromise;
  if (!pgTableReady) {
    await sql`
      CREATE TABLE IF NOT EXISTS m9_portal_sync (
        id TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    pgTableReady = true;
  }
  return sql;
}

function readLocalFileState() {
  try {
    if (!fs.existsSync(LOCAL_STORE_FILE)) return null;
    const raw = fs.readFileSync(LOCAL_STORE_FILE, 'utf8');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalFileState(state) {
  try {
    fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Ignore write failure in read-only runtimes
  }
}

export async function loadSyncState(createInitialState) {
  const mode = detectStorageMode();

  if (mode === 'supabase') {
    try {
      const stored = await supabaseLoadState();
      if (stored && typeof stored === 'object') {
        memoryState = stored;
        return { state: stored, mode };
      }
      const initial = readLocalFileState() || createInitialState();
      await supabaseSaveState(initial);
      memoryState = initial;
      return { state: initial, mode };
    } catch (err) {
      console.error('[admin-server] Supabase read failed, falling back:', err?.message);
    }
  }

  if (mode === 'upstash-redis') {
    try {
      const redis = await getRedisClient();
      const stored = await redis.get(STATE_KEY);
      if (stored && typeof stored === 'object') {
        memoryState = stored;
        return { state: stored, mode };
      }
      const initial = createInitialState();
      await redis.set(STATE_KEY, initial);
      memoryState = initial;
      return { state: initial, mode };
    } catch (err) {
      console.error('[admin-server] Upstash Redis read failed, falling back:', err?.message);
    }
  }

  if (mode === 'neon-postgres') {
    try {
      const sql = await getNeonSql();
      const rows = await sql`SELECT payload FROM m9_portal_sync WHERE id = ${STATE_KEY} LIMIT 1`;
      if (rows.length > 0 && rows[0]?.payload) {
        memoryState = rows[0].payload;
        return { state: rows[0].payload, mode };
      }
      const initial = createInitialState();
      await sql`
        INSERT INTO m9_portal_sync (id, payload, updated_at)
        VALUES (${STATE_KEY}, ${JSON.stringify(initial)}::jsonb, NOW())
        ON CONFLICT (id) DO NOTHING
      `;
      memoryState = initial;
      return { state: initial, mode };
    } catch (err) {
      console.error('[admin-server] Neon Postgres read failed, falling back:', err?.message);
    }
  }

  if (mode === 'vercel-blob') {
    try {
      const { list, put } = await import('@vercel/blob');
      const { blobs } = await list({ prefix: BLOB_PREFIX, limit: 25 });
      const sorted = [...(blobs || [])].sort((a, b) =>
        String(b.pathname || '').localeCompare(String(a.pathname || ''))
      );
      const latest = sorted[0];
      if (latest?.url) {
        if (memoryState && memoryBlobPath === latest.pathname) {
          return { state: memoryState, mode };
        }
        const res = await fetch(latest.url, { cache: 'no-store' });
        if (res.ok) {
          const parsed = await res.json();
          if (parsed && typeof parsed === 'object') {
            memoryState = parsed;
            memoryBlobPath = latest.pathname;
            return { state: parsed, mode };
          }
        }
      }
      const initial = memoryState || createInitialState();
      const pathname = `${BLOB_PREFIX}${String(initial.revision || 1).padStart(10, '0')}-${Date.now()}.json`;
      await put(pathname, JSON.stringify(initial), {
        access: 'public',
        addRandomSuffix: false,
        contentType: 'application/json',
      });
      memoryState = initial;
      memoryBlobPath = pathname;
      return { state: initial, mode };
    } catch (err) {
      console.error('[admin-server] Vercel Blob read failed, falling back:', err?.message);
    }
  }

  if (mode === 'local-file') {
    const fileState = readLocalFileState();
    if (fileState) {
      memoryState = fileState;
      return { state: fileState, mode };
    }
    const initial = memoryState || createInitialState();
    writeLocalFileState(initial);
    memoryState = initial;
    return { state: initial, mode };
  }

  if (!memoryState) {
    memoryState = createInitialState();
  }
  return { state: memoryState, mode: 'memory' };
}

export async function saveSyncState(nextState) {
  const mode = detectStorageMode();
  memoryState = nextState;

  if (mode === 'supabase') {
    try {
      await supabaseSaveState(nextState);
      writeLocalFileState(nextState);
      return { ok: true, mode };
    } catch (err) {
      console.error('[admin-server] Supabase write failed, falling back:', err?.message);
      if (!process.env.VERCEL) {
        writeLocalFileState(nextState);
        return { ok: true, mode: 'local-file' };
      }
    }
  }

  if (mode === 'upstash-redis') {
    try {
      const redis = await getRedisClient();
      await redis.set(STATE_KEY, nextState);
      return { ok: true, mode };
    } catch (err) {
      console.error('[admin-server] Upstash Redis write failed:', err?.message);
    }
  }

  if (mode === 'neon-postgres') {
    try {
      const sql = await getNeonSql();
      await sql`
        INSERT INTO m9_portal_sync (id, payload, updated_at)
        VALUES (${STATE_KEY}, ${JSON.stringify(nextState)}::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()
      `;
      return { ok: true, mode };
    } catch (err) {
      console.error('[admin-server] Neon Postgres write failed:', err?.message);
    }
  }

  if (mode === 'vercel-blob') {
    try {
      const { put, list, del } = await import('@vercel/blob');
      const pathname = `${BLOB_PREFIX}${String(nextState.revision || 1).padStart(10, '0')}-${Date.now()}.json`;
      await put(pathname, JSON.stringify(nextState), {
        access: 'public',
        addRandomSuffix: false,
        contentType: 'application/json',
      });
      memoryBlobPath = pathname;
      try {
        const { blobs } = await list({ prefix: BLOB_PREFIX, limit: 25 });
        const stale = [...(blobs || [])]
          .sort((a, b) => String(b.pathname || '').localeCompare(String(a.pathname || '')))
          .slice(2)
          .map((b) => b.url)
          .filter(Boolean);
        if (stale.length > 0) await del(stale);
      } catch {
        // Non-fatal cleanup error
      }
      return { ok: true, mode };
    } catch (err) {
      console.error('[admin-server] Vercel Blob write failed:', err?.message);
    }
  }

  if (mode === 'local-file') {
    writeLocalFileState(nextState);
    return { ok: true, mode };
  }

  return { ok: true, mode: 'memory' };
}

export function setMemoryState(state) {
  memoryState = state;
  if (detectStorageMode() === 'local-file') {
    writeLocalFileState(state);
  }
}
