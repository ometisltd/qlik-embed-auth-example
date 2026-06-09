export const qlikHostConfig = {
  host: 'exampleurl.se.qlikcloud.com',
  clientId: 'OAuth Client ID from Qlik Cloud',
  redirectUri: 'http://localhost:3000/callback.html',
  authType: 'oauth2',
};

/**
 * Chart references — find these in Qlik Cloud:
 * App overview → right-click object → the object ID is in the URL.
 */
export const charts = {
  salesOverview: {
    appId: '1d402c47-7e78-47c2-838c-5455a00d15f1',
    objectId: 'JmCrBGC',
  },
  chart2: {
    appId: '1d402c47-7e78-47c2-838c-5455a00d15f1',
    objectId: 'DppxFjn',
  },
};
