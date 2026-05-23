import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest } from "../api/client";
import { normalizeProject } from "../utils";

const initialState = {
  items: [],
  selectedProject: null,
  loading: false,
  error: null,
};

export const fetchProjects = createAsyncThunk("projects/fetchProjects", async () => {
  const data = await apiRequest("/api/bff/projects");
  const list = Array.isArray(data) ? data : data?.projects || data?.items || [];
  return list.map(normalizeProject);
});

export const createProjectThunk = createAsyncThunk(
  "projects/createProject",
  async (payload) => {
    const data = await apiRequest("/api/core/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return normalizeProject(data?.project || data);
  },
);

export const updateProjectThunk = createAsyncThunk(
  "projects/updateProject",
  async ({ id, ...payload }) => {
    const data = await apiRequest(`/api/core/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return normalizeProject(data?.project || data);
  },
);

export const deleteProjectThunk = createAsyncThunk(
  "projects/deleteProject",
  async (id) => {
    await apiRequest(`/api/core/projects/${id}`, { method: "DELETE" });
    return id;
  },
);

export const fetchProjectById = createAsyncThunk("projects/fetchProjectById", async (id) => {
  const data = await apiRequest(`/api/bff/projects/${id}`);
  return normalizeProject(data?.project || data);
});

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    addLocalProject: (state, action) => {
      state.items.unshift(normalizeProject(action.payload));
    },
    clearProjects: (state) => {
      state.items = [];
      state.selectedProject = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        state.items = [];
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.selectedProject = action.payload;
      })
      .addCase(createProjectThunk.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateProjectThunk.fulfilled, (state, action) => {
        state.items = state.items.map((project) =>
          project.id === action.payload.id ? action.payload : project,
        );
        if (state.selectedProject?.id === action.payload.id) {
          state.selectedProject = action.payload;
        }
      })
      .addCase(deleteProjectThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((project) => project.id !== action.payload);
        if (state.selectedProject?.id === action.payload) {
          state.selectedProject = null;
        }
      });
  },
});

export const { addLocalProject, clearProjects } = projectSlice.actions;
export const selectProjects = (state) => state.projects.items;
export const selectProjectsLoading = (state) => state.projects.loading;
export const selectProjectsError = (state) => state.projects.error;
export default projectSlice.reducer;
