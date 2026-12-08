import { useCallback, useEffect, useState } from 'react';
import { logout, probeRole, refreshCsrf } from './api/auth';
import type { Role } from './types';
import { Login } from './pages/Login';
import { Agents } from './pages/Agents';
import { TokenPlayground } from './pages/TokenPlayground';

type Tab = 'agents' | 'token';

export default function App() {
  const [role, setRole] = useState<Role | null>(null);
  const [tab, setTab] = useState<Tab>('agents');
  const [signingOut, setSigningOut] = useState(false);

  const refreshRole = useCallback(async () => {
    const next = await probeRole();
    if (next !== 'none') {
      // A page refresh drops the in-memory token even though the session lives on.
      try {
        await refreshCsrf();
      } catch {
        // Non-fatal: registering an agent will surface a clear error.
      }
    }
    setRole(next);
    setTab(next === 'admin' ? 'agents' : 'token');
  }, []);

  useEffect(() => {
    void refreshRole();
  }, [refreshRole]);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setRole('none');
      setSigningOut(false);
    }
  };

  if (role === null) {
    return <div className="app-loading">Loading…</div>;
  }

  if (role === 'none') {
    return <Login onSuccess={() => void refreshRole()} />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">AG</span>
          <div>
            <strong>AgentGate</strong>
            <span className="muted small"> · {role}</span>
          </div>
        </div>

        <nav className="tabs">
          {role === 'admin' && (
            <button
              className={tab === 'agents' ? 'active' : ''}
              onClick={() => setTab('agents')}
            >
              Agents
            </button>
          )}
          <button
            className={tab === 'token' ? 'active' : ''}
            onClick={() => setTab('token')}
          >
            Token playground
          </button>
        </nav>

        <button className="ghost" onClick={() => void handleLogout()} disabled={signingOut}>
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </header>

      <main>
        {role === 'approver' && (
          <p className="banner">
            Approvals dashboard is coming in phase 2. For now, use the token playground to
            inspect the OAuth flow.
          </p>
        )}
        {tab === 'agents' && role === 'admin' && <Agents />}
        {tab === 'token' && <TokenPlayground />}
      </main>
    </div>
  );
}
