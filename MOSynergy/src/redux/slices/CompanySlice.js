import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const fetchCompanies = createAsyncThunk(
  "fetchCompanies",
  async (_, { rejectWithValue, getState }) => {
    try {
      // const state = getState().companies;
      // const cachedData = sessionStorage.getItem("companiesData");
      // const lastFetched = sessionStorage.getItem("companiesDataTimestamp");
      const now = Date.now();
      // if (!state.isDirty) {
      //   if (
      //     cachedData &&
      //     lastFetched &&
      //     now - parseInt(lastFetched, 10) < 15 * 60 * 1000
      //   ) {
      //     const parsedData = JSON.parse(cachedData);
      //     if (Array.isArray(parsedData.data) && parsedData.data.length > 0) {
      //       return parsedData;
      //     }
      //   }
      // }

      const response = await axiosInstance.get(`api/Companies/GetCompanies`);
      const parsedData = JSON.parse(response.data.data);

      if (parsedData && parsedData.data.length > 0) {
        sessionStorage.setItem("companiesData", response.data.data);
        sessionStorage.setItem("companiesDataTimestamp", now.toString());
      }

      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch companies"
      );
    }
  }
);

export const addCompany = createAsyncThunk(
  "addCompany",
  async (companyName, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`api/Companies/AddCompany`,
        companyName,
      );

      let parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error adding companies:", error);
      return rejectWithValue(error.response?.data || "Failed to add companies");
    }
  }
);

export const addDesignation = createAsyncThunk(
  "addDesignation",
  async (designationName, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `api/Designation/AddClientDesignation`,
        designationName
      );
      let parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      console.error("Error adding designation:", error);
      return rejectWithValue(
        error.response?.data || "Error adding designation"
      );
    }
  }
);

const companiesSlice = createSlice({
  name: "companies",
  initialState: {
    data: [],
    loading: false,
    error: null,
    isDirty: false,
  },
  addCompany: {
    data: [],
    loading: false,
    error: null,
  },
  addDesignation: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {
    markDirtyForCompanyData: (state) => {
      state.isDirty = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        state.loading = false;
        state.data =
          (action.payload.data &&
            action.payload.data.length > 0 &&
            action.payload.data.map((company) => ({
              id: company.id,
              name: company.companyName,
              acronym: company.acronym,
            }))) ||
          [];
        state.isDirty = false;
      })
      .addCase(fetchCompanies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
    builder
      .addCase(addCompany.pending, (state) => {
        state.loading = true;
      })
      .addCase(addCompany.fulfilled, (state, action) => {
        state.loading = false;
        state.companies?.push(action.payload);
      })
      .addCase(addCompany.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(addDesignation.pending, (state) => {
        state.loading = true;
      })
      .addCase(addDesignation.fulfilled, (state, action) => {
        state.loading = false;
        state.companies?.push(action.payload);
      })
      .addCase(addDesignation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { markDirtyForCompanyData } = companiesSlice.actions;
export default companiesSlice.reducer;
