import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Same-origin in dev: the dev server proxies auth-server calls to :9000 so
// cookies and CSRF tokens behave exactly as they do in production.
const target = process.env.AGENTGATE_URL ?? 'http://localhost:9000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/login': { target, changeOrigin: true },
      '/logout': { target, changeOrigin: true },
      '/api': { target, changeOrigin: true },
      '/oauth2': { target, changeOrigin: true },
      '/.well-known': { target, changeOrigin: true },
    },
  },
});
