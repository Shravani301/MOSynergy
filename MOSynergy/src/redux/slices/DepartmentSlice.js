import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const fetchDepartments = createAsyncThunk(
  "fetchDepartments",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `api/Departments/GetDepartments`
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch departments"
      );
    }
  }
);

const departmentsSlice = createSlice({
  name: "departments",
  initialState: {
    data: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.statusCode === 500) {
          state.error = "Server error. Please try again later.";
          state.data = [];
          return;
        }
        state.data =
          action.payload?.data?.map((department) => ({
            id: department.id,
            name: department.name,
            isActive: department.isActive,
          })) || [];
      })

      .addCase(fetchDepartments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default departmentsSlice.reducer;
