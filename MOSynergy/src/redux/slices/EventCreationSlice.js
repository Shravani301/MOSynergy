import { createSlice } from '@reduxjs/toolkit';

const eventCreationSlice = createSlice({
  name: 'eventCreation',
  initialState: {
    eventCreationTime: null, 
  },
  reducers: {
    setEventCreationTime(state, action) {
      state.eventCreationTime = action.payload; 
    },
    resetEventCreationTime(state) {
        state.eventCreationTime = null; 
      },
  },
});

export const { setEventCreationTime,resetEventCreationTime } = eventCreationSlice.actions;
export default eventCreationSlice.reducer;
