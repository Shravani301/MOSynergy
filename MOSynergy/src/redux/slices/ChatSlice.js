import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const addChatMessage = createAsyncThunk(
  "addChatMessage",
  async (
    { id, eventId, employeeId, messageContent, status, sentAt, isRead },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.post("api/Chat/AddChatMessage", {
        id,
        eventId,
        employeeId,
        messageContent,
        status,
        sentAt,
        isRead,
      });
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error adding chat message:", error);
      return rejectWithValue(
        error.response?.data || "Failed to add chat message"
      );
    }
  }
);

export const fetchChatMessages = createAsyncThunk(
  "fetchChatMessages",
  async (chatId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`api/Chat/${chatId}`);
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      return rejectWithValue(
        error.response?.data || "Failed to fetch chat messages"
      );
    }
  }
);

export const sendChatMessage = createAsyncThunk(
  "sendChatMessage",
  async ({ eventId, message, status }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("api/ChatAndStatus/send-chat", {
        eventId,
        message,
        status,
      });

      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error sending chat message:", error);
      return rejectWithValue(
        error.response?.data || "Failed to send chat message"
      );
    }
  }
);

export const updateChatStatus = createAsyncThunk(
  "updateChatStatus",
  async ({ eventId, status }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(
        "api/ChatAndStatus/update-status",
        {
          eventId,
          status,
        }
      );

      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      console.error("Error updating chat status:", error);
      return rejectWithValue(
        error.response?.data || "Failed to update chat status"
      );
    }
  }
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    chatMessages: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.chatMessages = [...state.chatMessages, action.payload];
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to send chat message";
      });

    builder
      .addCase(updateChatStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateChatStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.chatMessages = state.chatMessages.map((msg) =>
          msg.eventId === action.payload.eventId ? action.payload : msg
        );
      })
      .addCase(updateChatStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to update chat status";
      });

    builder
      .addCase(addChatMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addChatMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.chatMessages = [...state.chatMessages, action.payload];
      })
      .addCase(addChatMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to add chat message";
      });

    builder
      .addCase(fetchChatMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChatMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.chatMessages = action.payload.data;
      })
      .addCase(fetchChatMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch chat messages";
      });
  },
});

export default chatSlice.reducer;
