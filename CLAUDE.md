# Qlik Embed Auth Example

This project demonstrates silent OAuth2 authentication between Auth0 and Qlik Cloud using `@qlik/embed-web-components` (vanilla JavaScript).

## Project Purpose

A reference implementation and handover package for customers embedding Qlik Cloud charts into web portals secured by Auth0 (with optional PingFederate federation upstream).

## Architecture

- **IdP**: Auth0 (primary), PingFederate (federation layer — transparent to Qlik)
- **Qlik auth**: OAuth2 authorization code + PKCE, silent re-auth via `prompt=none`
- **Implementation**: Vanilla JS (`@qlik/embed-web-components`)

## Key Config Values

All sensitive values live in `.env` (copy from `.env.example`). Never hardcode them.

| Variable | Description |
|---|---|
| `VITE_QLIK_HOST` | Qlik Cloud tenant URL |
| `VITE_QLIK_CLIENT_ID` | OAuth client ID from Qlik Management Console |
| `VITE_QLIK_REDIRECT_URI` | Must match registered redirect URI in Qlik |
| `VITE_APP_ID` | Qlik app GUID |
| `VITE_OBJECT_ID` | Chart object ID within the app |

## Docs

- [docs/01-qlik-cloud-setup.md](docs/01-qlik-cloud-setup.md) — configure Qlik Cloud IdP and OAuth clients
- [docs/02-auth0-setup.md](docs/02-auth0-setup.md) — register OAuth clients in Auth0
- [docs/03-silent-auth-pattern.md](docs/03-silent-auth-pattern.md) — how the silent auth flow works
- [docs/04-handover.md](docs/04-handover.md) — guide for third-party developers taking this over

## Running Locally

```bash
npm install
cp .env.example .env   # fill in your values
npm run dev
```

## Customer Context

This was built for a customer with two web portals, each serving a different user population:

| Portal | Stack | Users |
|---|---|---|
| **Client Insights** | HighQ | Yellow users — internal/CI analysts |
| **TRI New Site** | Webflow | Blue users — external TRI visitors |

Both portals embed Qlik charts and share a central identity layer:
- **TR CIAM** — Auth0 as the primary IdP, PingFederate federating enterprise/AD identities upstream into Auth0. From Qlik's perspective Auth0 is the sole IdP; PingFederate is transparent.
- **Custom CIAM roles** — roles are carried as a namespaced custom claim in the Auth0 token (e.g. `https://yourcompany.com/roles`). This namespace must match exactly in both the Auth0 Action and the Qlik claim mapping.
- Each portal has its own OAuth client in both Auth0 and Qlik Cloud.
- The two user populations must not see each other's Qlik content — enforced via Qlik Spaces and optionally Section Access.

## Implementations

- `src/vanilla/` — Plain HTML using `@qlik/embed-web-components`
- `src/callback/callback.html` — OAuth redirect callback page (deploy alongside the implementation)
