import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CUSTOMER_ROOT = path.resolve(__dirname, 'frontend/customer');

const SUB_APPS = [
  { prefix: '/m9', srcDir: path.resolve(__dirname, 'frontend/events/dist'), outSubDir: 'm9' },
  { prefix: '/products', srcDir: path.resolve(__dirname, 'frontend/products/dist'), outSubDir: 'products' },
  { prefix: '/admin', srcDir: path.resolve(__dirname, 'frontend/admin/dist'), outSubDir: 'admin' },
  { prefix: '/rm', srcDir: path.resolve(__dirname, 'frontend/operations/dist'), outSubDir: 'rm' },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function createSubAppMiddleware(prefix, rootDir) {
  const slashPrefix = `${prefix}/`;
  return (req, res, next) => {
    const rawUrl = req.url || '/';
    const pathname = rawUrl.split('?')[0];

    if (pathname === prefix) {
      res.writeHead(302, { Location: slashPrefix });
      res.end();
      return;
    }

    if (!pathname.startsWith(slashPrefix)) {
      next();
      return;
    }

    let relPath;
    try {
      relPath = decodeURIComponent(pathname.slice(slashPrefix.length));
    } catch {
      next();
      return;
    }

    if (!relPath || relPath.endsWith('/')) {
      relPath = 'index.html';
    }

    const targetPath = path.resolve(rootDir, relPath);
    if (!targetPath.startsWith(rootDir)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    const fileToServe =
      fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()
        ? targetPath
        : path.join(rootDir, 'index.html');

    if (!fs.existsSync(fileToServe)) {
      next();
      return;
    }

    const ext = path.extname(fileToServe).toLowerCase();
    if (ext === '.html') {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    fs.createReadStream(fileToServe).pipe(res);
  };
}

function mountSubAppsPlugin() {
  return {
    name: 'mount-memories9-subapps',
    configureServer(server) {
      for (const app of SUB_APPS) {
        server.middlewares.use(createSubAppMiddleware(app.prefix, app.srcDir));
      }
    },
    configurePreviewServer(server) {
      for (const app of SUB_APPS) {
        const builtDir = path.resolve(__dirname, 'dist', app.outSubDir);
        const dir = fs.existsSync(builtDir) ? builtDir : app.srcDir;
        server.middlewares.use(createSubAppMiddleware(app.prefix, dir));
      }
    },
    closeBundle() {
      const appsToBundle = process.env.VERCEL
        ? SUB_APPS.filter((a) => a.outSubDir === 'm9' || a.outSubDir === 'products')
        : SUB_APPS;
      for (const app of appsToBundle) {
        if (fs.existsSync(app.srcDir)) {
          const outDir = path.resolve(__dirname, 'dist', app.outSubDir);
          fs.mkdirSync(outDir, { recursive: true });
          fs.cpSync(app.srcDir, outDir, { recursive: true });
        }
      }
    },
  };
}

function offlineSafeApiProxyPlugin(targets) {
  return {
    name: 'offline-safe-api-proxy',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const match = targets.find((t) => req.url?.startsWith(t.prefix));
        if (!match) {
          next();
          return;
        }

        const proxyReq = http.request(
          {
            hostname: '127.0.0.1',
            port: match.port,
            path: req.url,
            method: req.method,
            headers: { ...req.headers, host: `127.0.0.1:${match.port}` },
          },
          (proxyRes) => {
            res.writeHead(proxyRes.statusCode || 200, proxyRes.headers);
            proxyRes.pipe(res);
          }
        );

        proxyReq.on('error', () => {
          if (!res.headersSent) {
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Backend service is unavailable. Please ensure npm run dev is running.' }));
          }
        });

        req.pipe(proxyReq);
      });
    },
  };
}

export default defineConfig({
  root: CUSTOMER_ROOT,
  build: {
    outDir: path.resolve(__dirname, 'dist'),
    emptyOutDir: true,
  },
  plugins: [
    react(),
    mountSubAppsPlugin(),
    offlineSafeApiProxyPlugin([
      { prefix: '/api/admin', port: 4101 },
      { prefix: '/api/events', port: 4101 },
      { prefix: '/api/products', port: 4101 },
      { prefix: '/api/payments', port: 4101 },
      { prefix: '/api/media', port: 4101 },
      { prefix: '/api/customer', port: 4101 },
      { prefix: '/api/rm', port: 4102 },
      { prefix: '/api/pm', port: 4102 },
    ]),
  ],
});
