export const msalConfig = {
  auth: {
    clientId: process.env.REACT_APP_MSAL_CLIENTID,
    authority: process.env.REACT_APP_MSAL_TENANTID,
    redirectUri: process.env.REACT_APP_MSAL_REDIRECTURI,
  },
  cache: {
    cacheLocation: "sessionStorage",
    storeAuthStateInCookie: true,
  },
};

export const loginRequest = {
  scopes: ["https://graph.microsoft.com/.default", "offline_access"],
};
