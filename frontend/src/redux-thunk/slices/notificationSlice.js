import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../api/client";
import { normalizeNotification } from "../utils";

const initialState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchNotifications = createAsyncThunk("notifications/fetch", async () => {
  const data = await apiRequest("/api/bff/notifications");
  const list = Array.isArray(data) ? data : data?.notifications || data?.items || [];
  return list.map(normalizeNotification);
});

export const markNotificationRead = createAsyncThunk("notifications/readOne", async (id) => {
  await apiRequest(`/api/bff/notifications/${id}/read`, { method: "PATCH" });
  return id;
});

export const markAllNotificationsRead = createAsyncThunk("notifications/readAll", async () => {
  await apiRequest("/api/bff/notifications/read-all", { method: "PATCH" });
  return true;
});

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    markLocalRead: (state, action) => {
      state.items = state.items.map((item) =>
        item.id === action.payload ? { ...item, read: true } : item,
      );
    },
    markLocalAllRead: (state) => {
      state.items = state.items.map((item) => ({ ...item, read: true }));
    },
    clearNotifications: (state) => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.items = [];
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        state.items = state.items.map((item) =>
          item.id === action.payload ? { ...item, read: true } : item,
        );
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        state.items = state.items.map((item) => ({ ...item, read: true }));
      });
  },
});

export const { markLocalRead, markLocalAllRead, clearNotifications } = notificationSlice.actions;
export const selectNotifications = (state) => state.notifications.items;
export const selectUnreadCount = (state) => state.notifications.items.filter((item) => !item.read).length;
export default notificationSlice.reducer;
