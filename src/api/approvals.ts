import type { ApprovalResponse, ApprovalStatus } from '../types';
import { getCsrfToken, readError } from './client';

export type ApprovalDecision = 'APPROVED' | 'REJECTED';

export async function listApprovals(status?: ApprovalStatus | 'ALL'): Promise<ApprovalResponse[]> {
  const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`/api/approvals${query}`, { credentials: 'include' });
  if (!res.ok) {
    throw new Error(await readError(res));
  }
  return res.json();
}

export async function decideApproval(id: string, decision: ApprovalDecision): Promise<ApprovalResponse> {
  const csrf = getCsrfToken();
  if (!csrf) {
    throw new Error('Missing CSRF token. Please sign in again.');
  }
  const res = await fetch(`/api/approvals/${id}/decision`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf },
    body: JSON.stringify({ decision }),
  });
  if (!res.ok) {
    throw new Error(await readError(res));
  }
  return res.json();
}

export interface CreateApprovalInput {
  agentId: string;
  action: string;
  resourceId: string;
  description: string;
}

export async function createApproval(input: CreateApprovalInput): Promise<ApprovalResponse> {
  const csrf = getCsrfToken();
  if (!csrf) {
    throw new Error('Missing CSRF token. Please sign in again.');
  }
  const res = await fetch('/api/approvals', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await readError(res));
  }
  return res.json();
}
