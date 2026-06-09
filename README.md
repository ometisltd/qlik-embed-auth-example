# Qlik Cloud Embed — Auth0 Reference Implementation

A working example of embedding Qlik Cloud analytics into a web portal secured by Auth0. This is the handover reference for portal development teams integrating Qlik Cloud charts using OAuth2.

## How It Works

The portal loads Qlik charts using `@qlik/embed-web-components`. Auth is handled transparently: the portal is already protected by Auth0, and Qlik Cloud is configured to trust Auth0 as its Identity Provider. When a user who is already logged into Auth0 visits a page with a Qlik chart, Qlik silently reuses that Auth0 session — no second login prompt appears.

See [docs/03-silent-auth-pattern.md](docs/03-silent-auth-pattern.md) for the full flow.

## Setup

**1. Fill in `config/qlik.config.js`** — replace every placeholder value with your real ones:

| Field | Where to find it |
|---|---|
| `host` | Your Qlik Cloud tenant URL, e.g. `your-tenant.eu.qlikcloud.com` |
| `clientId` | Qlik Cloud → Management Console → OAuth → your client → Client ID |
| `redirectUri` | Must exactly match a registered redirect URI on the OAuth client (see step 2) |
| `charts.*.appId` | Qlik Cloud app URL — the GUID after `/sense/app/` |
| `charts.*.objectId` | Open the app → right-click a chart → Edit → object ID in the browser URL |

```js
export const qlikHostConfig = {
  host: 'your-tenant.eu.qlikcloud.com',       // replace
  clientId: 'your-oauth-client-id',           // replace
  redirectUri: 'http://localhost:3000/callback.html',
};

export const charts = {
  salesOverview: {
    appId: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',    // replace
    objectId: 'xxxxxxx',                               // replace
  },
};
```

**2. Register the callback in Qlik Cloud** — Management Console → OAuth → your client:
- Redirect URI: `http://localhost:3000/callback.html`
- Allowed origin: `http://localhost:3000`

**3. Run:**

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Project Structure

```
├── index.html             # Main page — loads the embed library and renders charts
├── callback.html          # OAuth redirect handler — completes the token exchange
├── config/
│   └── qlik.config.js     # All config: host, client ID, redirect URI, chart IDs
├── vite.config.js         # Dev server (port 3000)
└── docs/
    ├── 01-qlik-cloud-setup.md    # Configure Qlik Cloud IdP and OAuth clients
    ├── 02-auth0-setup.md         # Configure Auth0, role claims, PingFederate notes
    ├── 03-silent-auth-pattern.md # How silent auth works end to end
    └── 04-handover.md            # Adding charts, managing roles, troubleshooting
```

## Key Files Explained

### `config/qlik.config.js`

Single source of truth for all configuration. Both `index.html` and `callback.html` import from this file. Edit this file only — do not hardcode values elsewhere.

### `index.html`

Loads `@qlik/embed-web-components` from CDN using `data-` attributes on the script tag. This is the library's designed auth configuration API — host, client ID and redirect URI are passed as `data-host`, `data-client-id` and `data-redirect-uri`. Chart elements are created after the library loads.

### `callback.html`

Must be deployed at the exact path registered as the OAuth redirect URI in both Qlik Cloud and Auth0. On return from the auth flow, `@qlik/api`'s oauth-callback handler exchanges the authorisation code for a token and redirects the user back to the originating page.

## Documentation

| Guide | Contents |
|---|---|
| [01-qlik-cloud-setup.md](docs/01-qlik-cloud-setup.md) | Set up Auth0 as Qlik's IdP, create OAuth clients, configure Spaces |
| [02-auth0-setup.md](docs/02-auth0-setup.md) | Register clients in Auth0, add role claims, PingFederate federation notes |
| [03-silent-auth-pattern.md](docs/03-silent-auth-pattern.md) | Full silent auth flow, user experience scenarios, token lifecycle |
| [04-handover.md](docs/04-handover.md) | Adding charts, managing roles, rotating secrets, troubleshooting |
