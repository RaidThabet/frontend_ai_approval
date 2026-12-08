import { useState, type FormEvent } from 'react';
import { requestToken } from '../api/token';
import { callDemo } from '../api/tools';
import type { DemoCallResult, TokenResponse } from '../types';
import { JwtInspector } from '../components/JwtInspector';

const SCOPES = ['tools.read', 'tools.invoke'];

export function TokenPlayground() {
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [scope, setScope] = useState('tools.read');

  const [token, setToken] = useState<TokenResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [demo, setDemo] = useState<DemoCallResult | null>(null);
  const [demoBusy, setDemoBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setToken(null);
    setDemo(null);
    setBusy(true);
    try {
      setToken(await requestToken(clientId.trim(), clientSecret.trim(), scope));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Token request failed.');
    } finally {
      setBusy(false);
    }
  };

  const callTool = async () => {
    setDemo(null);
    setDemoBusy(true);
    try {
      setDemo(await callDemo(token?.access_token ?? null));
    } finally {
      setDemoBusy(false);
    }
  };

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <h2>Token playground</h2>
          <p className="muted">
            Client-credentials flow → decode the JWT → call the protected demo tool.
          </p>
        </div>
      </header>

      <form className="card" onSubmit={submit}>
        <h3>Request a token</h3>
        <label>
          Client ID
          <input
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            placeholder="client-id from registration"
            autoComplete="off"
          />
        </label>
        <label>
          Client secret
          <input
            type="password"
            value={clientSecret}
            onChange={(e) => setClientSecret(e.target.value)}
            placeholder="client-secret from registration"
            autoComplete="off"
          />
        </label>
        <label>
          Scope
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            {SCOPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="error">{error}</p>}

        <button className="primary" disabled={busy || !clientId || !clientSecret}>
          {busy ? 'Requesting…' : 'Request token'}
        </button>
      </form>

      {token && (
        <>
          <div className="card">
            <h3>Access token</h3>
            <p className="muted small">
              Type <code>{token.token_type}</code> · expires in{' '}
              <code>{token.expires_in}s</code> · scope <code>{token.scope}</code>
            </p>
            <textarea readOnly rows={4} value={token.access_token} />
            <button onClick={() => void callTool()} disabled={demoBusy}>
              {demoBusy ? 'Calling…' : 'Call /api/tools/demo'}
            </button>
          </div>

          <JwtInspector token={token.access_token} />
        </>
      )}

      {demo && (
        <div className={`card ${demo.ok ? 'success-card' : 'error-card'}`}>
          <h3>Demo tool response</h3>
          <p>
            HTTP <strong>{demo.status}</strong>
            {demo.ok ? ' — authorized' : ' — denied'}
          </p>
          {demo.data && <pre>{JSON.stringify(demo.data, null, 2)}</pre>}
          {!demo.data && demo.error && <p className="muted">{demo.error}</p>}
        </div>
      )}
    </section>
  );
}
