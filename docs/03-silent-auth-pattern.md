# Silent Auth Pattern

## How It Works

The user authenticates once with Auth0 (via the portal's login page). When a page containing Qlik charts loads, `@qlik/embed-web-components` silently obtains a Qlik Cloud session by reusing the existing Auth0 session — no second login prompt is shown.

```
User logs into portal (Auth0)
  → Auth0 sets session cookie in browser

User navigates to page with Qlik charts
  → Library detects no Qlik token in session storage
  → OAuth request to Qlik Cloud (authorisation code + PKCE)
  → Qlik Cloud redirects to Auth0 with prompt=none
  → Auth0 finds existing session cookie → returns tokens without UI
  → Redirect to /callback.html
  → oauth-callback handler exchanges code for token, stores in session storage
  → Qlik Cloud session established
  → Charts render

Subsequent pages / refreshes
  → Token found in session storage → no round trip needed
  → Charts render immediately
```

## User Experience

| Scenario | What the user sees |
|---|---|
| First visit (already logged into Auth0) | Charts appear after ~1–2 seconds. No login prompt. |
| First ever visit (not logged in) | Auth0 login page → returns to portal → charts load |
| Returning visit (token cached) | Charts appear almost instantly |
| Auth0 session expired | Auth0 login page → returns → charts load (one-time) |
| Qlik token expired, Auth0 session valid | Silent re-auth in ~1–2 seconds, no visible prompt |

## The `prompt=none` Mechanism

The key is the OAuth parameter `prompt=none`. When the embed library initiates the auth flow:

1. It redirects to Qlik Cloud's authorisation endpoint
2. Qlik Cloud forwards to Auth0 with `prompt=none` appended
3. Auth0 checks for an existing session:
   - **Session found** → returns tokens immediately, no UI shown
   - **No session** → returns `login_required` error, triggering a visible redirect to Auth0 login
4. On successful return, the library stores the token and renders the charts

## Third-Party Cookie Warning

Some silent auth implementations use hidden iframes to avoid a visible redirect. This approach is increasingly blocked by browsers (Chrome, Firefox, Safari) as part of third-party cookie restrictions.

**This implementation uses the redirect approach**, which is reliable across all browsers. The round-trip is fast enough (~200–500ms) to be invisible in practice when a session exists.

## Token Lifecycle

| Token | Lifetime (Auth0 default) | Handling |
|---|---|---|
| Auth0 ID token | 10 hours | Used for initial Qlik auth |
| Auth0 session | 7 days (sliding) | Resets on each visit — active users rarely re-authenticate |
| Qlik session token | ~1 hour | Refreshed silently when it expires |

Token storage defaults to `session` — tokens are cleared when the browser tab closes. This can be changed to `local` via `data-access-token-storage="local"` on the embed script tag if persistent sessions are required.

## Callback Page

A lightweight page must exist at the `redirectUri` path. `callback.html` at the project root handles this. It loads `@qlik/api`'s dedicated oauth-callback handler, which completes the code exchange and returns the user to the original page.

This page must be deployed at the **exact path** registered as the redirect URI in both Qlik Cloud and Auth0. For production, update `redirectUri` in `config/qlik.config.js` and register the new URI in both systems.
