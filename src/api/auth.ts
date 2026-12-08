import type { Role } from '../types';
import { extractCsrf, setCsrfToken } from './client';

async function scrapeCsrf(path: string): Promise<string> {
  const res = await fetch(path, { credentials: 'include' });
  const html = await res.text();
  const token = extractCsrf(html);
  if (!token) {
    throw new Error(`Could not read CSRF token from ${path}`);
  }
  return token;
}

/** Fetch a fresh CSRF token for the current session (the token rotates on login). */
export async function refreshCsrf(): Promise<void> {
  setCsrfToken(await scrapeCsrf('/logout'));
}

export async function login(username: string, password: string): Promise<void> {
  const csrf = await scrapeCsrf('/login');
  const res = await fetch('/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password, _csrf: csrf }),
  });
  // Spring redirects back to /login?error on failure and to / on success.
  if (res.url.includes('/login')) {
    throw new Error('Invalid username or password.');
  }
  await refreshCsrf();
}

export async function logout(): Promise<void> {
  const csrf = await scrapeCsrf('/logout');
  await fetch('/logout', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ _csrf: csrf }),
  });
  setCsrfToken(null);
}

/**
 * There is no /api/me endpoint, so infer the role by probing the admin API:
 * 200 => admin, 403 => authenticated approver, 401 => not signed in.
 */
export async function probeRole(): Promise<Role> {
  const res = await fetch('/api/admin/agents', { credentials: 'include' });
  if (res.status === 200) return 'admin';
  if (res.status === 403) return 'approver';
  return 'none';
}
