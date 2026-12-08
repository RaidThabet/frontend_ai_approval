import type { AgentView } from '../types';

export function AgentTable({ agents }: { agents: AgentView[] }) {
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
            <th>Agent ID</th>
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
                <code className="small">{agent.id}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
