import { PublicClientApplication } from "@azure/msal-browser";
import { msalConfig } from "./authConfig";

export const getMsalInstance = () => {
  const instance = new PublicClientApplication(msalConfig);
  instance.initialize();
  return instance;
};
