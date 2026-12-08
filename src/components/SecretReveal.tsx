import { useState } from 'react';
import type { AgentCreatedResponse } from '../types';

interface Props {
  agent: AgentCreatedResponse;
  onClose: () => void;
}

export function SecretReveal({ agent, onClose }: Props) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  };

  const rows: Array<{ label: string; value: string }> = [
    { label: 'Agent ID', value: agent.id },
    { label: 'Client ID', value: agent.clientId },
    { label: 'Client secret', value: agent.clientSecret },
  ];

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Agent registered">
      <div className="modal">
        <h2>Agent registered</h2>
        <p className="muted">
          The client secret is shown <strong>only once</strong>. Copy it now and store it
          securely.
        </p>

        {rows.map((row) => (
          <div key={row.label} className={`secret-row ${row.label === 'Client secret' ? 'highlight' : ''}`}>
            <span className="secret-label">{row.label}</span>
            <code>{row.value}</code>
            <button type="button" onClick={() => copy(row.label, row.value)}>
              {copied === row.label ? 'Copied' : 'Copy'}
            </button>
          </div>
        ))}

        <div className="modal-actions">
          <button type="button" className="primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
