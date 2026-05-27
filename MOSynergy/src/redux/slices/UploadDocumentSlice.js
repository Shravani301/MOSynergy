import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";
import { toast } from "react-toastify";

export const uploadAttachments = createAsyncThunk(
  "attachments/upload",
  async (files, { rejectWithValue }) => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file); 
    });

    try {
      const response = await axiosInstance.post(
        "/api/Attachment/UploadAttachments",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      let parsedData = JSON.parse(response?.data?.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || "Failed to upload attachments"
      );
    }
  }
);

const initialState = {
  uploadedFiles: [],
  loading: false,
  error: null,
  successMessage: null,
};

const attachmentSlice = createSlice({
  name: "attachments",
  initialState,
  reducers: {
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadAttachments.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(uploadAttachments.fulfilled, (state, action) => {
        state.loading = false;
        state.uploadedFiles = action.payload.files;
        state.successMessage = "Files uploaded successfully!";
        toast.success(state.successMessage);
      })
      .addCase(uploadAttachments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "File upload failed.";
        toast.error(state.error);
      });
  },
});

export const { clearSuccessMessage, clearError } = attachmentSlice.actions;
export default attachmentSlice.reducer;
