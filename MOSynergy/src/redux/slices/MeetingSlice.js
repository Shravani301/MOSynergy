import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const askToJoinMeeting = createAsyncThunk(
  "askToJoin",
  async (
    { eventId, requesterEmail, requesterMessage, action },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.post("api/Meeting/AskToJoin", {
        eventId,
        requesterEmail,
        requesterMessage,
        action,
      });
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error requesting to join meeting:", error);
      return rejectWithValue(
        error.response?.data || "Failed to request joining meeting"
      );
    }
  }
);

export const meetingRequest = createAsyncThunk(
  "meetingRequest",
  async (
    { meetingEventRetryId, organiserMessage, isAccepted },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.post("api/Meeting/MeetingRequest", {
        meetingEventRetryId,
        organiserMessage,
        isAccepted,
      });

      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error in meeting request:", error);
      return rejectWithValue(
        error.response?.data || "Failed to send meeting request"
      );
    }
  }
);

const meetingSlice = createSlice({
  name: "meeting",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(askToJoinMeeting.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(askToJoinMeeting.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(askToJoinMeeting.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });

    builder
      .addCase(meetingRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(meetingRequest.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(meetingRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Something went wrong";
      });
  },
});

export default meetingSlice.reducer;
