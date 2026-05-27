import { createSlice } from "@reduxjs/toolkit";

const dashboardFilterSlice = createSlice({
  name: "dashboardFilter",
  initialState: {
    selectedDashboardDepartments: [],
    selectedDashboardCompanies: [],
    selectedDashboardEmployees: [],
    selectedDashboardDesignations: [],
    dashboardSearchText: "",
    filteredDashboardEvents: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    setSelectedDashboardDepartments: (state, action) => {
      state.selectedDashboardDepartments = action.payload;
    },
    setSelectedDashboardCompanies: (state, action) => {
      state.selectedDashboardCompanies = action.payload;
    },
    setSelectedDashboardEmployees: (state, action) => {
      state.selectedDashboardEmployees = action.payload;
    },
    setSelectedDashboardDesignations: (state, action) => {
      state.selectedDashboardDesignations = action.payload;
    },
    setDashboardSearchText: (state, action) => {
      state.dashboardSearchText = action.payload;
    },
    setFilteredDashboardEvents: (state, action) => {
      state.filteredDashboardEvents = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setDashboardError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearDashboardFilters: (state) => {
      state.selectedDashboardDepartments = [];
      state.selectedDashboardCompanies = [];
      state.selectedDashboardEmployees = [];
      state.selectedDashboardDesignations = [];
      state.dashboardSearchText = "";
      state.filteredDashboardEvents = [];
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const {
  setSelectedDashboardDepartments,
  setSelectedDashboardCompanies,
  setSelectedDashboardEmployees,
  setSelectedDashboardDesignations,
  setDashboardSearchText,
  clearDashboardFilters,
  setFilteredDashboardEvents,
  setDashboardError,
} = dashboardFilterSlice.actions;

export default dashboardFilterSlice.reducer;
