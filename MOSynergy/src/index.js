import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { Provider } from "react-redux";
import store from "./redux";
import { BrowserRouter } from "react-router-dom";
import { getEnvironment } from "./constants/api_constants";
import { EventType } from "@azure/msal-browser";
import { getMsalInstance } from "./msal/msalInstanceManager";

const msalInstance = getMsalInstance();

const accounts = msalInstance.getAllAccounts();
if (!msalInstance.getActiveAccount() && accounts.length > 0) {
  msalInstance.setActiveAccount(accounts[0]);
}

msalInstance.addEventCallback((event) => {
  if (event.eventType === EventType.LOGIN_SUCCESS && event.payload.account) {
    const account = event.payload.account;
    msalInstance.setActiveAccount(account);
  }
});

const root = ReactDOM.createRoot(document.getElementById("root"));
const env = getEnvironment();

console.log("Environment:", env);
console.log("Current Environment:", process.env.REACT_APP_ENV);
console.log("API URL:", process.env.REACT_APP_SERVER_BASE_URL);

root.render(
  <BrowserRouter basename={env === "UAT" ? "/synergyui" : "/"}>
    <Provider store={store}>
      <App instance={msalInstance} />
    </Provider>
  </BrowserRouter>
);
