# AgentGate Dashboard (frontend)

Minimal React + TypeScript + Vite dashboard for the AgentGate authorization
server. Same-origin: the Vite dev server proxies auth-server calls, and in
production the built assets are served by the auth server itself.

## Scope (MVP)

- Form login as `admin` or `approver`
- Agents (admin): list registered OAuth 2.0 clients and register new ones,
  revealing the one-time client secret
- Token playground: request a client-credentials JWT, decode its claims, and
  call the protected `/api/tools/demo` endpoint

An approvals dashboard is planned for phase 2.

## Run locally

The auth server must be running on `http://localhost:9000`.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The dev proxy forwards `/login`, `/logout`, `/api`, `/oauth2`, and
`/.well-known` to `http://localhost:9000`. Override the backend with:

```bash
AGENTGATE_URL=http://127.0.0.1:9000 npm run dev
```

Demo accounts: `admin` / `changeme-admin`, `approver` / `changeme-approver`.

## Production (same-origin)

Build and copy the static output into the auth server's resources, then rebuild
its image so the dashboard is served from the same origin:

```bash
cd frontend
npm ci
npm run build

rm -rf ../agentgate-auth-server/src/main/resources/static
mkdir -p ../agentgate-auth-server/src/main/resources/static
cp -r dist/* ../agentgate-auth-server/src/main/resources/static/
```

Spring Boot then serves `index.html` at `/`. Rebuild/push the auth-server image
and restart the App Service per `DEPLOYMENT_RUNBOOK.md` sections 1.2–1.3.

## How auth works here

- Login is Spring Security form login. The client submits `/_csrf` scraped from
  the rendered login page, then fetches a fresh token from `GET /logout`.
- State-changing API calls send the token in the `X-CSRF-TOKEN` header
  (Spring's default header name, not `X-XSRF-TOKEN`).
- `/oauth2/token` uses HTTP Basic client authentication; Bearer calls to
  `/api/tools/demo` need the `tools.read` scope.
- There is no `/api/me`, so the role is inferred by probing
  `GET /api/admin/agents`: `200` = admin, `403` = approver, `401` = signed out.

## Layout

```
src/
├── api/          client, auth, agents, token, tools
├── components/   AgentTable, RegisterAgentForm, SecretReveal, JwtInspector
├── pages/        Login, Agents, TokenPlayground
├── App.tsx       role-aware shell + tabs
└── types.ts
```
