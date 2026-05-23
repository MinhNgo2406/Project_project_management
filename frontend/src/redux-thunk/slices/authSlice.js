import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  apiRequest,
  getCurrentUser,
  removeAccessToken,
  saveAccessToken,
  saveCurrentUser,
} from "../api/client";

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

function normalizeUser(user) {
  if (!user) return null;
  return {
    ...user,
    id: user.id || user._id,
    name: user.name || user.fullName || "Người dùng",
    fullName: user.fullName || user.name || "Người dùng",
    role: user.role || "member",
  };
}

async function persistAuth(data) {
  const token = data?.accessToken || data?.token;
  const user = normalizeUser(data?.user);
  await saveAccessToken(token);
  await saveCurrentUser(user);
  return { user, token };
}

export const bootstrapAuth = createAsyncThunk("auth/bootstrap", async () => {
  const user = await getCurrentUser();
  return normalizeUser(user);
});

export const loginThunk = createAsyncThunk(
  "auth/login",
  async ({ email, password }) => {
    const data = await apiRequest("/api/iam/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    return await persistAuth(data);
  },
);

export const registerThunk = createAsyncThunk(
  "auth/register",
  async ({ fullName, email, password }) => {
    const registerData = await apiRequest("/api/iam/auth/register", {
      method: "POST",
      body: JSON.stringify({ fullName, email, password }),
    });

    await persistAuth(registerData);

    const slugBase = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "workspace";
    const slug = `${slugBase}-${Date.now()}`;

    await apiRequest("/api/iam/workspaces", {
      method: "POST",
      body: JSON.stringify({
        name: `${fullName.trim()} Workspace`,
        slug,
        description: "Workspace created from mobile app",
      }),
    });

    // Login again after workspace creation so JWT contains workspaceId and admin role.
    const loginData = await apiRequest("/api/iam/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    return await persistAuth(loginData);
  },
);

export const logoutThunk = createAsyncThunk("auth/logout", async () => {
  try {
    await apiRequest("/api/iam/auth/logout", { method: "POST" });
  } catch {
    // Token may be expired; still clear local session.
  }
  await removeAccessToken();
  return true;
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setLocalUser: (state, action) => {
      state.user = normalizeUser(action.payload);
      state.isAuthenticated = Boolean(action.payload);
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(action.payload);
      })
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token || null;
        state.isAuthenticated = Boolean(action.payload.token);
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(registerThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token || null;
        state.isAuthenticated = Boolean(action.payload.token);
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });
  },
});

export const { setLocalUser, clearAuthError } = authSlice.actions;
export const selectCurrentUser = (state) => state.auth.user;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export default authSlice.reducer;
