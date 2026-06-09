# Qlik Cloud Setup

## 1. Configure Identity Provider (Auth0)

1. Go to **Management Console → Identity Provider → Create new**
2. Select **OIDC**
3. Enter the Auth0 discovery URL:
   ```
   https://{your-auth0-domain}/.well-known/openid-configuration
   ```
4. Enter the OAuth client credentials created in [02-auth0-setup.md](02-auth0-setup.md) (the Qlik SaaS client)
5. Map claims:

   | Auth0 claim | Qlik field |
   |---|---|
   | `sub` | User ID |
   | `email` | Email |
   | `https://yourcompany.com/roles` | Groups (custom namespaced claim) |

6. Save and click **Test connection** — a test user should authenticate via Auth0
7. Set this IdP as **Active**

> **Note**: Auth0 requires custom claims to be namespaced (e.g. `https://yourcompany.com/roles`). The exact namespace must be agreed with the Auth0 team and used consistently in both the Auth0 Action and the Qlik claim mapping.

---

## 2. Create OAuth Clients (one per web app)

For each portal (HighQ / Webflow / React dev), go to **Management Console → OAuth → Create client**:

| Setting | Value |
|---|---|
| Type | Web (authorization code + PKCE) |
| Allowed redirect URIs | `https://yourportal.com/oauth/callback` |
| Allowed origins | `https://yourportal.com` |
| Scopes | `openid profile email` |

Record the **Client ID** — this goes into the portal's config (never the client secret for public clients).

---

## 3. Create Spaces and Assign Content

1. Go to **Management Console → Spaces → Create space** (one per user group)
2. Move relevant Qlik apps into the appropriate space
3. Assign access: **Roles → Add member** using the group claim value from Auth0

---

## 4. Section Access (row-level security)

If users within the same space need to see different subsets of data, implement Section Access in each Qlik app's data load script:

```qlik
Section Access;
LOAD * INLINE [
  ACCESS, USERID,   REDUCTION
  USER,   user@a.com, A
  USER,   user@b.com, B
];
Section Application;
```

The `USERID` value must match the `sub` or `email` claim coming through from Auth0.

---

## 5. Verify

- Log in as a yellow-path user → confirm only CI space content is visible
- Log in as a blue-path user → confirm only TRI space content is visible
- Check **Management Console → Audit** if access is denied unexpectedly
