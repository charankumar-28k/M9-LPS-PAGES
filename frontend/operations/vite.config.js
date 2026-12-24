import http from 'node:http';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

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
            if (req.url?.startsWith('/api/rm/health')) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ ok: false, offline: true }));
              return;
            }
            res.writeHead(503, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Backend service is unavailable.' }));
          }
        });

        req.pipe(proxyReq);
      });
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || (process.env.VERCEL ? '/' : '/rm/'),
  plugins: [
    react(),
    offlineSafeApiProxyPlugin([
      { prefix: '/api/rm', port: 4102 },
      { prefix: '/api/pm', port: 4102 },
      { prefix: '/api/media', port: 4101 },
      { prefix: '/api/admin', port: 4101 },
    ]),
  ],
});
