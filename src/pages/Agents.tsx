import { useCallback, useEffect, useState } from 'react';
import { listAgents, registerAgent, revokeAgent } from '../api/agents';
import type { AgentCreatedResponse, AgentView } from '../types';
import { AgentTable } from '../components/AgentTable';
import { RegisterAgentForm } from '../components/RegisterAgentForm';
import { SecretReveal } from '../components/SecretReveal';

export function Agents() {
  const [agents, setAgents] = useState<AgentView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [created, setCreated] = useState<AgentCreatedResponse | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setAgents(await listAgents());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load agents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRegistered = (agent: AgentCreatedResponse) => {
    setCreated(agent);
    void load();
  };

  const handleRevoke = async (id: string) => {
    const ok = window.confirm(
      "Revoke this agent's credentials? It will no longer be able to request tokens.",
    );
    if (!ok) return;
    setRevokingId(id);
    setError(null);
    setMessage(null);
    try {
      await revokeAgent(id);
      await load();
      setMessage('Agent credentials revoked.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Revocation failed.');
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h2>Agents</h2>
          <p className="muted">
            Register OAuth 2.0 clients that can request tokens and call tools.
          </p>
        </div>
        <button onClick={() => void load()} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      <div className="card">
        {loading && agents.length === 0 ? (
          <p className="muted">Loading…</p>
        ) : (
          <AgentTable agents={agents} onRevoke={handleRevoke} revokingId={revokingId} />
        )}
      </div>

      <RegisterAgentForm register={registerAgent} onRegistered={handleRegistered} />

      {created && <SecretReveal agent={created} onClose={() => setCreated(null)} />}
    </section>
  );
}
