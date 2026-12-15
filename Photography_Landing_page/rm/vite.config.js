import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || (process.env.VERCEL ? '/' : '/rm/'),
  plugins: [react()],
  server: {
    proxy: {
      '/api/rm': {
        target: 'http://localhost:4102',
        changeOrigin: true,
      },
      '/api/admin': {
        target: 'http://localhost:4101',
        changeOrigin: true,
      },
    },
  },
});
