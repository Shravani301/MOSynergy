import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const getEventDetailsByOrganiserEmail = createAsyncThunk(
  "getEventDetailsByOrganiserEmail",
  async (organiserEmail, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `api/Chat/GetEventDetailsByOrganiserEmail?organiserEmail=${organiserEmail}`
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error requesting event details:", error);
      return rejectWithValue(
        error.response?.data || "Failed to request joining meeting"
      );
    }
  }
);

export const getEventDetailsByEmployeeEmail = createAsyncThunk(
  "getEventDetailsByEmployeeEmail",
  async (employeeEmail, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `api/Chat/GetEventDetailsByEmployeeEmail?employeeEmail=${employeeEmail}`
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error in event details", error);
      return rejectWithValue(
        error.response?.data || "Failed to send meeting request"
      );
    }
  }
);
export const meetingRequest = createAsyncThunk(
  "meetingRequest",
  async (meetingRequest, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `api/Meeting/MeetingRequest`,
        meetingRequest
      );
      const parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to send meeting request"
      );
    }
  }
);

const dashboardSlice = createSlice({
  name: "events",
  initialState: {
    eventDetails: {
      data: [],
      loading: false,
      error: null,
    },
    meetingRequest: {
      data: null,
      loading: false,
      error: null,
    },
  },

  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getEventDetailsByOrganiserEmail.pending, (state) => {
        state.eventDetails.loading = true;
        state.eventDetails.error = null;
      })
      .addCase(getEventDetailsByOrganiserEmail.fulfilled, (state, action) => {
        state.eventDetails.loading = false;
        state.eventDetails.eventDetailsdata = action.payload;
      })
      .addCase(getEventDetailsByOrganiserEmail.rejected, (state, action) => {
        state.eventDetails.loading = false;
        state.eventDetails.error = action.payload || "Something went wrong";
      });

    builder
      .addCase(getEventDetailsByEmployeeEmail.pending, (state) => {
        state.eventDetails.loading = true;
        state.error = null;
      })
      .addCase(getEventDetailsByEmployeeEmail.fulfilled, (state, action) => {
        state.eventDetails.loading = false;
        state.eventDetails.data = action.payload || "Something went wrong";
      })
      .addCase(getEventDetailsByEmployeeEmail.rejected, (state, action) => {
        state.eventDetails.loading = false;
        state.eventDetails.error = action.payload || "Something went wrong";
      });
    builder
      .addCase(meetingRequest.pending, (state) => {
        state.meetingRequest.loading = true;
        state.meetingRequest.error = null;
      })
      .addCase(meetingRequest.fulfilled, (state, action) => {
        state.meetingRequest.loading = false;
        state.meetingRequest.data = action.payload?.data;
      })
      .addCase(meetingRequest.rejected, (state, action) => {
        state.meetingRequest.loading = false;
        state.meetingRequest.error = action?.payload;
      });
  },
});

export default dashboardSlice.reducer;
