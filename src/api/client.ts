let csrfToken: string | null = null;

export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

export function getCsrfToken(): string | null {
  return csrfToken;
}

/** Read the Spring Security CSRF token out of a rendered HTML form. */
export function extractCsrf(html: string): string | null {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const input = doc.querySelector('input[name="_csrf"]');
  return input instanceof HTMLInputElement ? input.value : null;
}

/** Best-effort human-readable message from a non-2xx response. */
export async function readError(res: Response): Promise<string> {
  try {
    const body: unknown = await res.json();
    if (body && typeof body === 'object') {
      const record = body as Record<string, unknown>;
      if (typeof record.error === 'string') return record.error;
      if (typeof record.error_description === 'string') return record.error_description;
    }
  } catch {
    // Body was not JSON (e.g. an empty 401) — fall through.
  }
  return `Request failed (HTTP ${res.status})`;
}
