import { defineConfig, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

// Same-origin in dev: the dev server proxies auth-server calls to :9000 so
// cookies and CSRF tokens behave exactly as they do in production.
const target = process.env.AGENTGATE_URL ?? 'http://localhost:9000';

// The auth server marks JSESSIONID as Secure. When the dev server is opened from
// another machine over plain HTTP (e.g. http://192.168.1.24:5173) browsers drop
// that cookie, so the session — and with it the CSRF token — is lost and the
// login POST fails with 403. Strip the flag in the dev proxy only; production
// is served over HTTPS by nginx.
function proxyOptions(): ProxyOptions {
  return {
    target,
    changeOrigin: true,
    configure(proxy) {
      proxy.on('proxyRes', (proxyRes) => {
        const cookies = proxyRes.headers['set-cookie'];
        if (Array.isArray(cookies)) {
          proxyRes.headers['set-cookie'] = cookies.map((cookie) =>
            cookie.replace(/;\s*Secure/gi, ''),
          );
        }
      });
    },
  };
}

const proxy: Record<string, ProxyOptions> = Object.fromEntries(
  ['/login', '/logout', '/api', '/oauth2', '/.well-known'].map((path) => [
    path,
    proxyOptions(),
  ]),
);

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy,
  },
});
