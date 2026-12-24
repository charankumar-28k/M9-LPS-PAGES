import http from 'node:http';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { geminiChatVitePlugin } from '../api/viteChatPlugin.js';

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
            res.end(JSON.stringify({ error: 'Backend service is unavailable.' }));
          }
        });

        req.pipe(proxyReq);
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    geminiChatVitePlugin(),
    offlineSafeApiProxyPlugin([
      { prefix: '/api/admin', port: 4101 },
      { prefix: '/api/products', port: 4101 },
      { prefix: '/api/payments', port: 4101 },
      { prefix: '/api/media', port: 4101 },
      { prefix: '/api/customer', port: 4101 },
      { prefix: '/api/rm', port: 4102 },
      { prefix: '/api/pm', port: 4102 },
    ]),
  ],
  css: {
    postcss: {
      plugins: [],
    },
  },
});
