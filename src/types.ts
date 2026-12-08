export type Role = 'admin' | 'approver' | 'none';

export interface AgentView {
  id: string;
  clientId: string;
  name: string;
  description: string | null;
  scopes: string[];
}

export interface AgentCreatedResponse {
  id: string;
  clientId: string;
  clientSecret: string;
  name: string;
  scopes: string[];
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export interface DemoResult {
  status: string;
  agent_id: string;
  principal_type: string;
  scope: string;
}

export interface DemoCallResult {
  status: number;
  ok: boolean;
  data: DemoResult | null;
  error: string | null;
}
