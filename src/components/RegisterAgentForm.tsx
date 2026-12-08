import { useState, type FormEvent } from 'react';
import type { AgentCreatedResponse } from '../types';
import type { RegisterAgentInput } from '../api/agents';

const SCOPES = ['tools.read', 'tools.invoke'];

interface Props {
  register: (input: RegisterAgentInput) => Promise<AgentCreatedResponse>;
  onRegistered: (agent: AgentCreatedResponse) => void;
}

export function RegisterAgentForm({ register, onRegistered }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [scopes, setScopes] = useState<string[]>(['tools.read']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleScope = (scope: string) => {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    if (scopes.length === 0) {
      setError('Select at least one scope.');
      return;
    }

    setSubmitting(true);
    try {
      const agent = await register({
        name: name.trim(),
        description: description.trim(),
        scopes,
      });
      onRegistered(agent);
      setName('');
      setDescription('');
      setScopes(['tools.read']);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card" onSubmit={submit}>
      <h3>Register agent</h3>
      <p className="muted small">
        Creates an OAuth 2.0 client. The secret is returned once and never shown again.
      </p>

      <label>
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="file-agent"
          autoComplete="off"
        />
      </label>

      <label>
        Description
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Agent registered from the dashboard"
          autoComplete="off"
        />
      </label>

      <fieldset className="scopes">
        <legend>Scopes</legend>
        {SCOPES.map((scope) => (
          <label key={scope} className="checkbox">
            <input
              type="checkbox"
              checked={scopes.includes(scope)}
              onChange={() => toggleScope(scope)}
            />
            <code>{scope}</code>
          </label>
        ))}
      </fieldset>

      {error && <p className="error">{error}</p>}

      <button className="primary" disabled={submitting}>
        {submitting ? 'Registering…' : 'Register agent'}
      </button>
    </form>
  );
}
