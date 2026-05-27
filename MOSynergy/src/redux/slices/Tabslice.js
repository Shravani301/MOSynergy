import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activeTab: "daily",
};

const tabSlice = createSlice({
  name: "calendarTabs",
  initialState,
  reducers: {
    setActiveTab(state, action) {
      state.activeTab = action.payload;
    },
  },
});

export const { setActiveTab } = tabSlice.actions;

export default tabSlice.reducer; 
