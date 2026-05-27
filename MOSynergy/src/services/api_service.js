import axios from "axios";
import { acquireTokenSilently, logoutUser } from "./authService";
import { parseJwt } from "../utils/Token";

const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_SERVER_BASE_URL,
  headers: {
    Accept: "application/json",
  },
});

const setAuthToken = (token) => {
  axiosInstance.defaults.headers.common.Authorization = token
    ? `Bearer ${token}`
    : null;
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const retryApiCall = async (fn, retries = 3, delayMs = 2000) => {
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      const isServerError = [500, 502, 503, 504].includes(
        error?.response?.status
      );
      if (attempt < retries - 1 && isServerError) {
        console.warn(`Retrying API call... Attempt ${attempt + 1}`);
        await delay(delayMs * (attempt + 1));
      } else {
        throw error;
      }
    }
  }
};

export const setupInterceptors = (store) => {
  axiosInstance.interceptors.request.use(
    async (config) => {
      let token = store.getState().user.token;

      if (token) {
        const decodedToken = parseJwt(token);
        const currentTime = Math.floor(Date.now() / 1000);

        if (decodedToken?.exp && decodedToken.exp < currentTime) {
          try {
            const result = await acquireTokenSilently();
            token = result.accessToken;
            setAuthToken(token);
          } catch (error) {
            logoutUser();
            window.location.href = "/";
            throw new axios.Cancel("Session expired. Redirecting to login.");
          }
        }
      }

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const result = await acquireTokenSilently();
          const token = result.accessToken;
          setAuthToken(token);
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          logoutUser();
          window.location.href = "/";
          return Promise.reject(refreshError);
        }
      }

      if ([500, 502, 503, 504].includes(error?.response?.status)) {
        return retryApiCall(() => axiosInstance(originalRequest));
      }

      return Promise.reject(error);
    }
  );
};

export default axiosInstance;
