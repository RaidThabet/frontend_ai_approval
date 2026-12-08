import { decodeToken } from '../api/token';

const DATE_CLAIMS = new Set(['exp', 'iat', 'nbf', 'auth_time']);
const HIGHLIGHT_CLAIMS = new Set(['agent_id', 'principal_type', 'scope']);
const CLAIM_ORDER = ['iss', 'sub', 'aud', 'exp', 'iat', 'scope', 'principal_type', 'agent_id'];

function formatValue(key: string, value: unknown): string {
  if (DATE_CLAIMS.has(key)) {
    const seconds = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(seconds)) {
      return new Date(seconds * 1000).toISOString();
    }
  }
  return typeof value === 'string' ? value : JSON.stringify(value);
}

export function JwtInspector({ token }: { token: string }) {
  let claims: Record<string, unknown>;
  try {
    claims = decodeToken(token) as unknown as Record<string, unknown>;
  } catch {
    return <p className="error">Could not decode the access token.</p>;
  }

  const ordered = CLAIM_ORDER.filter((key) => key in claims);
  const rest = Object.keys(claims).filter((key) => !CLAIM_ORDER.includes(key));
  const keys = [...ordered, ...rest];

  return (
    <div className="card">
      <h3>Decoded JWT claims</h3>
      <p className="muted small">Decoded only — signature verification uses the server's JWKS.</p>
      <div className="table-wrap">
        <table className="claims">
          <tbody>
            {keys.map((key) => (
              <tr key={key} className={HIGHLIGHT_CLAIMS.has(key) ? 'claim-highlight' : undefined}>
                <th>{key}</th>
                <td>
                  <code>{formatValue(key, claims[key])}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
