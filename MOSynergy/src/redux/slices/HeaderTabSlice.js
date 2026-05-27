import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  activeTab: "calendar",
};

const headerTabSlice = createSlice({
  name: "headerTabs",
  initialState,
  reducers: {
    setActiveHeaderTab(state, action) {
      state.activeTab = action.payload;
    },
  },
});

export const { setActiveHeaderTab } = headerTabSlice.actions;

export default headerTabSlice.reducer;
