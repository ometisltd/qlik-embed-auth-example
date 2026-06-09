# Handover Guide

This document is for the development team taking ownership of this integration.

## What Was Built

A silent OAuth2 authentication bridge between Auth0 and Qlik Cloud, embedded in two web portals. Users log in once via Auth0 and Qlik charts load invisibly on subsequent visits.

---

## Ongoing Maintenance

### Adding a New Chart

1. Find the object ID in Qlik Cloud: open the app → right-click the chart → **Edit** → the object ID appears in the browser URL
2. Add the chart reference to `config/qlik.config.js`:
   ```js
   export const charts = {
     salesOverview: { appId: '...', objectId: '...' },
     newChart: { appId: '...', objectId: '...' },   // add here
   };
   ```
3. Add a container element to the HTML page and create the embed in the `s.onload` block in `index.html`:
   ```js
   s.onload = () => {
     // existing charts...

     const embed = document.createElement('qlik-embed');
     embed.setAttribute('ui', 'analytics/chart');
     embed.setAttribute('app-id', charts.newChart.appId);
     embed.setAttribute('object-id', charts.newChart.objectId);
     document.getElementById('your-container-id').appendChild(embed);
   };
   ```

### Adding a New User Role

1. Create the role in Auth0 → **User Management → Roles**
2. Assign it to the relevant users
3. In Qlik Cloud → add the role value to the relevant Space's member list
4. If using Section Access in a Qlik app, update the data load script to include the new role value

### Rotating the OAuth Client Secret

The Qlik SaaS OAuth client (registered in Auth0 and used in Qlik Cloud's IdP config) has a secret that should be rotated periodically:

1. Go to Auth0 → **Applications → Qlik SaaS → Rotate secret**
2. Copy the new secret
3. Go to Qlik Cloud → **Management Console → Identity Provider → Edit**
4. Update the client secret field
5. Save and test the connection immediately

> Do not rotate the secret without immediately updating Qlik Cloud — all users will lose access until updated.

### Updating Redirect URIs

If the portal moves to a new domain:

1. Update `redirectUri` in `config/qlik.config.js`
2. Add the new URI to Auth0 → **Application → Allowed Callback URLs**
3. Add the new URI to Qlik Cloud → **Management Console → OAuth → Edit client → Allowed redirect URIs**
4. Add the new origin to **Allowed origins** in both

---

## Key Config Locations

| What | Where |
|---|---|
| Qlik host, client ID, redirect URI | `config/qlik.config.js` in the portal codebase |
| Auth0 OAuth clients | Auth0 dashboard → Applications |
| Qlik IdP config (Auth0 credentials) | Qlik Cloud → Management Console → Identity Provider |
| Qlik OAuth clients | Qlik Cloud → Management Console → OAuth |
| Role claim namespace | Auth0 Action (Login flow) + Qlik claim mapping |

---

## Who to Contact

| Issue | Contact |
|---|---|
| Qlik Cloud access / app content | Qlik admin team |
| Auth0 config / user roles | Auth0 / CIAM team |
| PingFederate / enterprise identity | Infrastructure / identity team |
| Portal code | Web development team |

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Charts show login prompt instead of loading silently | Auth0 session expired or `prompt=none` rejected | Check Auth0 session lifetime settings |
| `redirect_uri_mismatch` or `Invalid redirect_uri` error | Redirect URI not registered | Add URI to both Auth0 and Qlik Cloud OAuth client |
| Charts load but show no data | Section Access mismatch | Check user's role claim matches Section Access table exactly |
| `invalid_client` error | Wrong client ID | Check `clientId` in `config/qlik.config.js` matches Qlik Cloud OAuth client |
| Charts load for some users but not others | Space permissions or role assignment | Check user has the correct role in Auth0 and is a member of the Qlik Space |
| White screen after authorising | Callback URI mismatch or token exchange failure | Check `redirectUri` in config matches exactly what is registered in Qlik Cloud |
