import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  server: {
    proxy: {
      '/api/admin': {
        target: 'http://localhost:4101',
        changeOrigin: true,
      },
      '/api/rm': {
        target: 'http://localhost:4102',
        changeOrigin: true,
      },
    },
  },
});
