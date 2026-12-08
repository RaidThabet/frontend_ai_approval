import type { AgentView } from '../types';

interface Props {
  agents: AgentView[];
  onRevoke?: (id: string) => void;
  revokingId?: string | null;
}

export function AgentTable({ agents, onRevoke, revokingId }: Props) {
  if (agents.length === 0) {
    return <p className="muted">No agents registered yet. Register one below to get started.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Client ID</th>
            <th>Scopes</th>
            <th>Status</th>
            {onRevoke && <th />}
          </tr>
        </thead>
        <tbody>
          {agents.map((agent) => (
            <tr key={agent.id}>
              <td>
                <strong>{agent.name}</strong>
                {agent.description && (
                  <div className="muted small">{agent.description}</div>
                )}
              </td>
              <td>
                <code>{agent.clientId}</code>
              </td>
              <td>
                <div className="badges">
                  {agent.scopes.map((scope) => (
                    <span key={scope} className="badge">
                      {scope}
                    </span>
                  ))}
                </div>
              </td>
              <td>
                {agent.revoked ? (
                  <span className="badge badge-revoked">Revoked</span>
                ) : (
                  <span className="badge badge-active">Active</span>
                )}
              </td>
              {onRevoke && (
                <td className="cell-action">
                  {!agent.revoked && (
                    <button
                      className="danger"
                      onClick={() => onRevoke(agent.id)}
                      disabled={revokingId === agent.id}
                    >
                      {revokingId === agent.id ? 'Revoking…' : 'Revoke'}
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
