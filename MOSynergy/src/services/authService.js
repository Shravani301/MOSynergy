import { getMsalInstance } from "../msal/msalInstanceManager";
import { loginRequest } from "../msal/authConfig";
import { toast } from "react-toastify";

const msalInstance = getMsalInstance();

export const acquireTokenSilently = async (scopes) => {
  try {
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length === 0) {
      throw new Error("No user accounts available. Login is required.");
    }

    const response = await msalInstance.acquireTokenSilent({
      account: accounts[0],
      scopes: scopes || loginRequest.scopes,
    });

    return {
      accessToken: response.accessToken,
      idTokenClaims: response.idTokenClaims,
    };
  } catch (error) {
    console.error("Silent Token Acquisition Failed:", error.message);
    if (error.errorMessage?.includes("interaction_required")) {
      return await loginWithPopup();
    }

    throw new Error("Token acquisition failed.");
  }
};


export const loginWithPopup = async () => {
  try {
    if (!msalInstance) {
      toast.error("MSAL instance is not initialized.");
      return;
    }
    const interactionStatus = sessionStorage.getItem("msal.interaction.status") 
    || getCookie("msal.interaction.status");

    if (interactionStatus === "interaction_in_progress") {
      toast.warn("Login is already in progress. Please wait.");
      return;
    }
    sessionStorage.removeItem("msal.interaction.status");
    deleteCookie("msal.interaction.status");

    const response = await msalInstance.loginPopup(loginRequest);

    if (response.account) {
      msalInstance.setActiveAccount(response.account);
    }

    return {
      accessToken: response.accessToken,
      idTokenClaims: response.idTokenClaims,
    };
  } catch (error) {
    console.error("Login Error:", error.message);
    if (error.errorMessage?.includes("interaction_in_progress")) {
      toast.warn("Login is already in progress. Please complete it before retrying.");
    } else {
      toast.error("Login failed. Please try again.");
    }

    throw new Error("Login failed.");
  }
};


const deleteCookie = (name) => {
  if (!getCookie(name)) return;
  
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${window.location.hostname};`;
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; Secure;`;
};

const getCookie = (name) => {
  const cookies = document.cookie.split("; ");
  for (let cookie of cookies) {
    const [key, value] = cookie.split("=");
    if (key === name) {
      return decodeURIComponent(value);
    }
  }
  return null;
};

export const logoutUser = () => {
  try {
    const activeAccount = msalInstance.getActiveAccount();
    if (!activeAccount) {
      return;
    }
    msalInstance.logoutRedirect();
    sessionStorage.clear();
    localStorage.clear();
    toast.success("You have been logged out successfully.");
  } catch (error) {
    toast.error("An error occurred during logout. Please try again.");
  }
};
