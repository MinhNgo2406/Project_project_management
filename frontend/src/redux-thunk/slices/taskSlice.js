import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../api/client";
import { denormalizePriority, denormalizeStatus, normalizeTask } from "../utils";

const initialState = {
  items: [],
  myTasks: [],
  selectedTask: null,
  loading: false,
  error: null,
};

export const fetchTasks = createAsyncThunk("tasks/fetchTasks", async (projectId) => {
  const path = projectId ? `/api/bff/tasks?projectId=${projectId}` : "/api/bff/tasks";
  const data = await apiRequest(path);
  const list = Array.isArray(data) ? data : data?.tasks || data?.items || [];
  return list.map(normalizeTask);
});

export const fetchMyTasks = createAsyncThunk("tasks/fetchMyTasks", async () => {
  const data = await apiRequest("/api/bff/tasks/mine");
  const list = Array.isArray(data) ? data : data?.tasks || data?.items || [];
  return list.map(normalizeTask);
});

export const createTaskThunk = createAsyncThunk("tasks/createTask", async (payload) => {
  const body = {
    ...payload,
    priority: denormalizePriority(payload.priority),
    status: denormalizeStatus(payload.status || "todo"),
  };
  const data = await apiRequest("/api/core/tasks", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return normalizeTask(data?.task || data);
});

export const updateTaskThunk = createAsyncThunk(
  "tasks/updateTask",
  async ({ id, ...payload }) => {
    const body = {
      ...payload,
      ...(payload.priority ? { priority: denormalizePriority(payload.priority) } : {}),
    };
    const data = await apiRequest(`/api/core/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    return normalizeTask(data?.task || data);
  },
);

export const updateTaskStatusThunk = createAsyncThunk(
  "tasks/updateStatus",
  async ({ id, status }) => {
    const data = await apiRequest(`/api/core/tasks/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: denormalizeStatus(status) }),
    });
    return normalizeTask(data?.task || data);
  },
);

export const deleteTaskThunk = createAsyncThunk(
  "tasks/deleteTask",
  async (id) => {
    await apiRequest(`/api/core/tasks/${id}`, { method: "DELETE" });
    return id;
  },
);

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    addLocalTask: (state, action) => {
      const task = normalizeTask(action.payload);
      state.items.unshift(task);
      state.myTasks.unshift(task);
    },
    clearTasks: (state) => {
      state.items = [];
      state.myTasks = [];
      state.selectedTask = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const replaceTask = (list, payload) =>
      list.map((task) => (task.id === payload.id ? payload : task));

    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.items = [];
      })
      .addCase(fetchMyTasks.fulfilled, (state, action) => {
        state.myTasks = action.payload;
      })
      .addCase(fetchMyTasks.rejected, (state) => {
        state.myTasks = [];
      })
      .addCase(createTaskThunk.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
        state.myTasks.unshift(action.payload);
      })
      .addCase(updateTaskThunk.fulfilled, (state, action) => {
        state.items = replaceTask(state.items, action.payload);
        state.myTasks = replaceTask(state.myTasks, action.payload);
        if (state.selectedTask?.id === action.payload.id) {
          state.selectedTask = action.payload;
        }
      })
      .addCase(updateTaskStatusThunk.fulfilled, (state, action) => {
        state.items = replaceTask(state.items, action.payload);
        state.myTasks = replaceTask(state.myTasks, action.payload);
        if (state.selectedTask?.id === action.payload.id) {
          state.selectedTask = action.payload;
        }
      })
      .addCase(deleteTaskThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((task) => task.id !== action.payload);
        state.myTasks = state.myTasks.filter((task) => task.id !== action.payload);
        if (state.selectedTask?.id === action.payload) {
          state.selectedTask = null;
        }
      });
  },
});

export const { addLocalTask, clearTasks } = taskSlice.actions;
export const selectTasks = (state) => state.tasks.items;
export const selectMyTasks = (state) => state.tasks.myTasks;
export const selectTasksLoading = (state) => state.tasks.loading;
export const selectTasksError = (state) => state.tasks.error;
export default taskSlice.reducer;
