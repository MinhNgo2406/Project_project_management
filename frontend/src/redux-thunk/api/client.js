const DEFAULT_API_BASE_URL = "http://172.20.10.9:3000";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL;

const TOKEN_KEY = "accessToken";
const USER_KEY = "currentUser";

export async function getAccessToken() {
  try {
    const AsyncStorage =
      require("@react-native-async-storage/async-storage").default;
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function saveAccessToken(token) {
  try {
    const AsyncStorage =
      require("@react-native-async-storage/async-storage").default;
    if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.log("Save token error:", error);
  }
}

export async function saveCurrentUser(user) {
  try {
    const AsyncStorage =
      require("@react-native-async-storage/async-storage").default;
    if (user) await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.log("Save user error:", error);
  }
}

export async function getCurrentUser() {
  try {
    const AsyncStorage =
      require("@react-native-async-storage/async-storage").default;
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function removeAccessToken() {
  try {
    const AsyncStorage =
      require("@react-native-async-storage/async-storage").default;
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
  } catch (error) {
    console.log("Remove auth error:", error);
  }
}

function buildErrorMessage(body, fallback) {
  if (Array.isArray(body?.errors) && body.errors.length) {
    return body.errors
      .map((err) => err.message || err.field)
      .filter(Boolean)
      .join("\n");
  }
  return body?.message || body?.error || fallback;
}

export async function apiRequest(path, options = {}) {
  const token = await getAccessToken();
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  if (!response.ok) {
    const message = buildErrorMessage(
      body,
      `Request failed with status ${response.status}`,
    );
    throw new Error(message);
  }

  return body?.data ?? body;
}
