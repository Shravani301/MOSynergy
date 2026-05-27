import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

export const getAttachments = createAsyncThunk(
  "attachments/getAttachments",
  async (attachmentId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `/api/Attachment/ViewAttachment?id=${attachmentId}`,
        { responseType: "json" }
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to fetch the attachment"
      );
    }
  }
);

const attachmentsSlice = createSlice({
  name: "attachments",
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAttachments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAttachments.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getAttachments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch attachment";
      });
  },
});

export default attachmentsSlice.reducer;
