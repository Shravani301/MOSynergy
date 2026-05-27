import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";
import {
  acquireTokenSilently,
  loginWithPopup,
  logoutUser,
} from "../../services/authService";

const initialState = {
  token: sessionStorage.getItem("token") || null,
  isAuthorized: JSON.parse(sessionStorage.getItem("isAuthorized")) || false,
  userEmail: sessionStorage.getItem("userEmail") || null,
  userName: sessionStorage.getItem("userName") || null,
  userAzureId: sessionStorage.getItem("userAzureId") || null,
  loading: false,
  error: null,
  isInitialized: false,
};

export const checkAuthorize = createAsyncThunk(
  "checkAuthorize",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `api/Authorization/checkAuthorization?email=${encodeURIComponent(email)}`
      );
      let parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || `Failed to fetch authorization for ${email}`
      );
    }
  }
);

export const acquireTokenSilent = createAsyncThunk(
  "acquireTokenSilent",
  async (scopes, { rejectWithValue }) => {
    try {
      const response = await acquireTokenSilently(scopes);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const loginPopup = createAsyncThunk(
  "loginPopup",
  async (_, { rejectWithValue }) => {
    try {
      const response = await loginWithPopup();
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    initializeUserState: (state) => {
      state.token = sessionStorage.getItem("token") || null;
      state.userEmail = sessionStorage.getItem("userEmail") || null;
      state.userName = sessionStorage.getItem("userName") || null;
      state.userAzureId = sessionStorage.getItem("userAzureId") || null;
      state.isAuthorized =
        JSON.parse(sessionStorage.getItem("isAuthorized")) || false;
      state.isInitialized = true;
    },
    setUserToken: (state, action) => {
      state.token = action.payload;
    },
    clearUserToken: (state) => {
      logoutUser();
      state.token = null;
      state.isAuthorized = false;
      state.userEmail = null;
      state.userName = null;
      state.userAzureId = null;
      state.isInitialized = true;
      sessionStorage.clear();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkAuthorize.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkAuthorize.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.statusCode === 500) {
          state.error = "Server error. Please try again later.";
          return;
        }
        if (action.payload?.statusCode === 401) {
          state.error = "User not authorized";
          return;
        }
        sessionStorage.setItem(
          "isAuthorized",
          action.payload.data.isAuthorized
        );
        state.isAuthorized = action.payload.data.isAuthorized;
      })
      .addCase(checkAuthorize.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(acquireTokenSilent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(acquireTokenSilent.fulfilled, (state, action) => {
        const { accessToken, idTokenClaims } = action.payload;
        state.loading = false;
        state.token = accessToken;
        state.userEmail = idTokenClaims.email;
        state.userName = idTokenClaims.name;
        state.userAzureId = idTokenClaims.oid;

        sessionStorage.setItem("token", accessToken);
        sessionStorage.setItem("userEmail", idTokenClaims.email);
        sessionStorage.setItem("userName", idTokenClaims.name);
        sessionStorage.setItem("userAzureId", idTokenClaims.oid);
      })
      .addCase(acquireTokenSilent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        sessionStorage.clear();
        state.isAuthorized = false;
      })
      .addCase(loginPopup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginPopup.fulfilled, (state, action) => {
        const { accessToken, idTokenClaims } = action.payload;
        state.loading = false;
        state.token = accessToken;
        state.userEmail = idTokenClaims.email;
        state.userName = idTokenClaims.name;
        state.userAzureId = idTokenClaims.oid;

        sessionStorage.setItem("token", accessToken);
        sessionStorage.setItem("userEmail", idTokenClaims.email);
        sessionStorage.setItem("userName", idTokenClaims.name);
        sessionStorage.setItem("userAzureId", idTokenClaims.oid);
      })
      .addCase(loginPopup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setUserToken, clearUserToken, initializeUserState } =
  userSlice.actions;
export default userSlice.reducer;
