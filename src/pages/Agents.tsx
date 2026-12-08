import { useCallback, useEffect, useState } from 'react';
import { listAgents, registerAgent } from '../api/agents';
import type { AgentCreatedResponse, AgentView } from '../types';
import { AgentTable } from '../components/AgentTable';
import { RegisterAgentForm } from '../components/RegisterAgentForm';
import { SecretReveal } from '../components/SecretReveal';

export function Agents() {
  const [agents, setAgents] = useState<AgentView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<AgentCreatedResponse | null>(null);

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

      <div className="card">
        {loading && agents.length === 0 ? (
          <p className="muted">Loading…</p>
        ) : (
          <AgentTable agents={agents} />
        )}
      </div>

      <RegisterAgentForm register={registerAgent} onRegistered={handleRegistered} />

      {created && <SecretReveal agent={created} onClose={() => setCreated(null)} />}
    </section>
  );
}
