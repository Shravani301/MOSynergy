import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const fetchCommonData = createAsyncThunk(
  "fetchCommonData",
  async (_, { rejectWithValue, getState }) => {
    try {
      // const state = getState().commonData;
      // const cachedData = sessionStorage.getItem("commonData");
      // const lastFetched = sessionStorage.getItem("commonDataTimestamp");
      const now = Date.now();

      // if (
      //   !state.isDirty &&
      //   cachedData &&
      //   lastFetched &&
      //   now - parseInt(lastFetched, 10) < 15 * 60 * 1000
      // ) {
      //   const parsedData = JSON.parse(cachedData);
      //   if (
      //     parsedData?.data &&
      //     Array.isArray(parsedData.data.designations) &&
      //     parsedData.data.designations.length > 0 &&
      //     Array.isArray(parsedData.data.departments) &&
      //     parsedData.data.departments.length > 0 &&
      //     Array.isArray(parsedData.data.companies) &&
      //     parsedData.data.companies.length > 0
      //   ) {
      //     return parsedData;
      //   }
      // }
      const response = await axiosInstance.get(
        `api/CommonData/GetAllCommonData`
      );
      const parsedData = JSON.parse(response.data.data);

      if (
        parsedData &&
        Array.isArray(parsedData.data.designations) &&
        parsedData.data.designations.length > 0 &&
        Array.isArray(parsedData.data.departments) &&
        parsedData.data.departments.length > 0 &&
        Array.isArray(parsedData.data.companies) &&
        parsedData.data.companies.length > 0
      ) {
        sessionStorage.setItem("commonData", response.data.data);
        sessionStorage.setItem("commonDataTimestamp", now.toString());
      }

      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch common data"
      );
    }
  }
);

const commonDataSlice = createSlice({
  name: "commonData",
  initialState: {
    designations: [],
    departments: [],
    companies: [],
    isDirty: false,
    loading: false,
    error: null,
  },
  reducers: {
    updateDesignations: (state, action) => {
      state.designations = action.payload.map((item) => ({
        id: item.id,
        name: item.designation,
      }));
      state.isDirty = true;
    },
    updateDepartments: (state, action) => {
      state.departments = action.payload.map((item) => ({
        id: item.id,
        name: item.name,
        isActive: item.isActive,
      }));
      state.isDirty = true;
    },
    updateCompanies: (state, action) => {
      state.companies = action.payload.map((item) => ({
        id: item.id,
        name: item.name,
        isActive: item.isActive,
      }));
      state.isDirty = true;
    },
    markDirtyForCommonData: (state) => {
      state.isDirty = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommonData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCommonData.fulfilled, (state, action) => {
        state.loading = false;
        const {
          designations = [],
          departments = [],
          companies = [],
        } = action.payload.data;
        state.designations = designations.map((item) => ({
          id: item.id,
          name: item.designation,
        }));
        state.isDirty = false;
        state.departments = departments.map((item) => ({
          id: item.id,
          name: item.name,
          isActive: item.isActive,
        }));
        state.companies = companies.map((item) => ({
          id: item.id,
          name: item.companyName,
          isActive: item.isActive,
          acronym: item.acronym,
        }));
      })
      .addCase(fetchCommonData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});
export const { markDirtyForCommonData } = commonDataSlice.actions;
export const { updateDesignations, updateDepartments, updateCompanies } =
  commonDataSlice.actions;
export default commonDataSlice.reducer;
