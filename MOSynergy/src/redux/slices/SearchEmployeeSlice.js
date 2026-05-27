import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const searchEmployees = createAsyncThunk(
  "employees/SearchEmployeeDetails",
  async ({ searchText = "anu" } = {}, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("api/Employee/SearchEmployeeDetails", {
        params: { searchText },
      });
      const parsedData = JSON.parse(response?.data?.data);
      return parsedData || [];
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to fetch employees");
    }
  }
);

const employeesSlice = createSlice({
  name: "employeeSearch",
  initialState: {
    searchResults: {
      data: [],
      loading: false,
      error: null,
    },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(searchEmployees.pending, (state) => {
        state.searchResults.loading = true;
        state.searchResults.error = null;
      })
      .addCase(searchEmployees.fulfilled, (state, action) => {
        state.searchResults.loading = false;
        state.searchResults.data = action.payload;
      })
      .addCase(searchEmployees.rejected, (state, action) => {
        state.searchResults.loading = false;
        state.searchResults.error = action.payload;
      });
  },
});

export default employeesSlice.reducer;
