import { createSlice } from "@reduxjs/toolkit";

export const getEndOfMonth = (date) => {
  return new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  ).toISOString();
};

const calendarSlice = createSlice({
  name: "calendar",
  initialState: {
    selectedDate: new Date().toISOString(),
    selectedMonth: getEndOfMonth(new Date()),
  },
  reducers: {
    setSelectedDate: (state, action) => {
      state.selectedDate = action.payload;
    },
    resetToToday: (state) => {
      const today = new Date();
      state.selectedDate = today.toISOString();
      state.selectedMonth = getEndOfMonth(today);
    },
    setCurrentMonth: (state, action) => {
      const newDate = new Date(action.payload);
      state.selectedMonth = getEndOfMonth(newDate);
    },
  },
});

export const { setSelectedDate, resetToToday, setCurrentMonth } =
  calendarSlice.actions;
export default calendarSlice.reducer;
