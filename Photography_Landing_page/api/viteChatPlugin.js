import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleChatRequest } from './chat.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function parseEnvFile(filePath) {
  const vars = {};
  if (!fs.existsSync(filePath)) return vars;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function getRuntimeEnv() {
  const fileEnv = {
    ...parseEnvFile(path.join(ROOT_DIR, '.env')),
    ...parseEnvFile(path.join(ROOT_DIR, '.env.local')),
  };
  return {
    ...fileEnv,
    ...process.env,
  };
}

export function geminiChatMiddleware() {
  return (req, res, next) => {
    const pathname = (req.url || '').split('?')[0];
    if (pathname !== '/api/chat') {
      next();
      return;
    }
    handleChatRequest(req, res, getRuntimeEnv());
  };
}

export function geminiChatVitePlugin() {
  return {
    name: 'memories9-gemini-chat-api',
    configureServer(server) {
      server.middlewares.use(geminiChatMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(geminiChatMiddleware());
    },
  };
}
