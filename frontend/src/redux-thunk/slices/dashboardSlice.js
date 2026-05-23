import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../api/client";

const initialState = {
  data: null,
  loading: false,
  error: null,
};

export const fetchDashboard = createAsyncThunk("dashboard/fetch", async () => {
  return await apiRequest("/api/bff/dashboard");
});

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const selectDashboard = (state) => state.dashboard.data;
export default dashboardSlice.reducer;
