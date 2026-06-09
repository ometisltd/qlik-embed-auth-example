# Auth0 Setup

## 1. Create OAuth Client for Qlik SaaS

In the Auth0 dashboard → **Applications → Create Application**:

| Setting | Value |
|---|---|
| Name | `Qlik SaaS` |
| Type | Regular Web Application |
| Allowed callback URLs | Qlik Cloud tenant callback URL |
| Allowed logout URLs | Qlik Cloud tenant URL |

Under **Advanced Settings → Grant Types**, ensure **Authorization Code** is enabled.

Record the **Client ID** and **Client Secret** — these go into the Qlik Cloud IdP configuration (step 1 of [01-qlik-cloud-setup.md](01-qlik-cloud-setup.md)).

---

## 2. Create OAuth Clients for Each Portal

For each web portal (HighQ, Webflow, local dev):

| Setting | Value |
|---|---|
| Name | e.g. `CI Portal` / `TRI Webflow` |
| Type | Single Page Application |
| Allowed callback URLs | `https://yourportal.com/oauth/callback` |
| Allowed web origins | `https://yourportal.com` |
| Allowed logout URLs | `https://yourportal.com` |

Record the **Client ID** for each — these go into each portal's `qlik-embed` config.

---

## 3. Add Custom Role Claim via Auth0 Action

Auth0 requires custom claims to be namespaced. Create an **Action** (Login flow) to add roles to the token:

```javascript
// Auth0 Action: Add roles to token
exports.onExecutePostLogin = async (event, api) => {
  const namespace = 'https://yourcompany.com';
  const roles = event.authorization?.roles ?? [];
  api.idToken.setCustomClaim(`${namespace}/roles`, roles);
  api.accessToken.setCustomClaim(`${namespace}/roles`, roles);
};
```

> The namespace (`https://yourcompany.com`) must match exactly what is configured in the Qlik claim mapping.

---

## 4. Assign Roles to Users

In Auth0 → **User Management → Roles**:

1. Create roles matching your Qlik space structure (e.g. `ci-analyst`, `tri-viewer`)
2. Assign roles to users or to connections (for PingFederate-federated users, roles may come through automatically if configured in PingFederate)

---

## 5. PingFederate Federation Notes

PingFederate sits upstream of Auth0 as an enterprise identity source. From Qlik's perspective this is transparent — Auth0 is the IdP.

Confirm with the Auth0/PingFederate team:
- That PingFederate-originated users have roles assigned correctly in Auth0 after federation
- That the namespaced role claim is populated for federated users, not just direct Auth0 users

---

## 6. Verify

Use the Auth0 **Log** or the `/userinfo` endpoint to confirm the token contains the expected claims:

```bash
curl -H "Authorization: Bearer {access_token}" \
  https://{your-auth0-domain}/userinfo
```

Expected output should include:
```json
{
  "sub": "auth0|...",
  "email": "user@example.com",
  "https://yourcompany.com/roles": ["ci-analyst"]
}
```
