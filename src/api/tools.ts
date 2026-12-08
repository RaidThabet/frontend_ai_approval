import type { DemoCallResult, DemoResult } from '../types';

export async function callDemo(token: string | null): Promise<DemoCallResult> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/tools/demo', { headers });

  let data: DemoResult | null = null;
  let error: string | null = null;
  try {
    data = (await res.json()) as DemoResult;
  } catch {
    // The 401 path returns an empty body.
    error = res.ok ? null : `HTTP ${res.status}`;
  }

  return { status: res.status, ok: res.ok, data, error };
}
