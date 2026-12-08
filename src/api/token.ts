import { decodeJwt, type JWTPayload } from 'jose';
import type { TokenResponse } from '../types';
import { readError } from './client';

export async function requestToken(
  clientId: string,
  clientSecret: string,
  scope: string,
): Promise<TokenResponse> {
  const res = await fetch('/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
    },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope }),
  });
  if (!res.ok) {
    throw new Error(await readError(res));
  }
  return res.json();
}

export function decodeToken(token: string): JWTPayload {
  return decodeJwt(token);
}
