import { createSlice } from "@reduxjs/toolkit";

const filtersSlice = createSlice({
  name: "filters",
  initialState: {
    selectedDepartments: [],
    selectedCompanies: [],
    selectedEmployees: [],
    selectedDesignations: [],
    searchText: "",
    filteredEvents: [],
    isLoading: false,
    error: null,
  },
  reducers: {
    setSelectedDepartments: (state, action) => {
      state.selectedDepartments = action.payload;
    },
    setSelectedCompanies: (state, action) => {
      state.selectedCompanies = action.payload;
    },
    setSelectedEmployees: (state, action) => {
      state.selectedEmployees = action.payload;
    },
    setSelectedDesignations: (state, action) => {
      state.selectedDesignations = action.payload;
    },
    setSearchText: (state, action) => {
      state.searchText = action.payload;
    },
    setFilteredEvents: (state, action) => {
      state.filteredEvents = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    clearFilters: (state) => {
      state.selectedDepartments = [];
      state.selectedCompanies = [];
      state.selectedEmployees = [];
      state.selectedDesignations = [];
      state.searchText = "";
      state.filteredEvents = [];
      state.isLoading = false;
      state.error = null;
    },
  },
});

export const {
  setSelectedDepartments,
  setSelectedCompanies,
  setSelectedEmployees,
  setSelectedDesignations,
  setSearchText,
  clearFilters,
  setFilteredEvents,
  setLoading,
  setError,
} = filtersSlice.actions;

export default filtersSlice.reducer;
