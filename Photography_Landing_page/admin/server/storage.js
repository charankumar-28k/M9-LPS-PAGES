import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATE_KEY = 'm9:portal_sync:v1';
const LOCAL_STORE_FILE = path.resolve(__dirname, '..', '.m9-portal-sync-db.json');

let memoryState = null;
let redisClientPromise = null;
let neonClientPromise = null;
let pgTableReady = false;

export function detectStorageMode() {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (redisUrl && redisToken) return 'upstash-redis';
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) return 'neon-postgres';
  return process.env.VERCEL ? 'memory' : 'local-file';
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
