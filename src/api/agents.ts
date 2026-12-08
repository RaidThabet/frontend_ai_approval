import type { AgentCreatedResponse, AgentView } from '../types';
import { getCsrfToken, readError } from './client';

export async function listAgents(): Promise<AgentView[]> {
  const res = await fetch('/api/admin/agents', { credentials: 'include' });
  if (!res.ok) {
    throw new Error(await readError(res));
  }
  return res.json();
}

export interface RegisterAgentInput {
  name: string;
  description: string;
  scopes: string[];
}

export async function registerAgent(
  input: RegisterAgentInput,
): Promise<AgentCreatedResponse> {
  const csrf = getCsrfToken();
  if (!csrf) {
    throw new Error('Missing CSRF token. Please sign in again.');
  }
  const res = await fetch('/api/admin/agents', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': csrf,
    },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await readError(res));
  }
  return res.json();
}

export async function revokeAgent(id: string): Promise<void> {
  const csrf = getCsrfToken();
  if (!csrf) {
    throw new Error('Missing CSRF token. Please sign in again.');
  }
  const res = await fetch(`/api/admin/agents/${id}/revoke`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'X-CSRF-TOKEN': csrf },
  });
  if (!res.ok) {
    throw new Error(await readError(res));
  }
}
