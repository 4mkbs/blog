import axios from "axios";

// Always the same origin, so the sign-in cookie is first-party. Vite forwards
// /api in development (vite.config.js) and Vercel in production (vercel.json).
const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Kept in memory only. The refresh token is a cookie that scripts cannot read.
let accessToken = null;
let onSessionEnd = () => {};

export const setAccessToken = (token) => {
  accessToken = token;
};

export const setSessionEndHandler = (handler) => {
  onSessionEnd = handler;
};

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

const requestNewSession = async () => {
  // Plain axios, so a 401 here does not start another refresh
  const { data } = await axios.post("/api/users/refresh");
  accessToken = data.token;
  return data;
};

let pendingRefresh = null;

/**
 * Get a new access token using the refresh cookie, which works only once.
 * Requests in this tab share one call, and the lock makes other tabs wait.
 */
export const refreshSession = () => {
  pendingRefresh ??= (
    navigator.locks
      ? navigator.locks.request("auth-refresh", requestNewSession)
      : requestNewSession()
  ).finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
};

// A 401 from login means a wrong password, not an expired token
apiClient.interceptors.response.use(undefined, async (error) => {
  const request = error.config;
  if (error.response?.status !== 401 || request.retried || request.url === "/users/login") {
    throw error;
  }
  try {
    await refreshSession();
  } catch (refreshError) {
    // Stay signed in through network and server errors
    if ([401, 403].includes(refreshError.response?.status)) {
      accessToken = null;
      onSessionEnd();
    }
    throw error;
  }
  return apiClient({ ...request, retried: true });
});

// Posts API
export const postsAPI = {
  getAll: (params = {}) => apiClient.get("/posts", { params }),
  getCategories: () => apiClient.get("/posts/categories"),
  getById: (id) => apiClient.get(`/posts/${id}`),
  getBySlug: (slug) => apiClient.get(`/posts/slug/${slug}`),
  getRelated: (id) => apiClient.get(`/posts/${id}/related`),
  getAllMine: (params) => apiClient.get("/posts/mine", { params }),
  getMine: (id) => apiClient.get(`/posts/mine/${id}`),
  create: (data) => apiClient.post("/posts", data),
  update: (id, data) => apiClient.put(`/posts/${id}`, data),
  delete: (id) => apiClient.delete(`/posts/${id}`),
};

// Pictures
export const mediaAPI = {
  upload: (blob) => apiClient.post("/media", blob, { headers: { "Content-Type": blob.type } }),
};

// Users API
export const usersAPI = {
  register: (data) => apiClient.post("/users/register", data),
  login: (data) => apiClient.post("/users/login", data),
  logout: () => apiClient.post("/users/logout"),
  getProfile: () => apiClient.get("/users/profile"),
  updateProfile: (data) => apiClient.put("/users/profile", data),
};

// Messages API
export const messagesAPI = {
  send: (data) => apiClient.post("/messages", data),
  getAll: (page) => apiClient.get("/messages", { params: { page } }),
  setRead: (id, read) => apiClient.patch(`/messages/${id}`, { read }),
  delete: (id) => apiClient.delete(`/messages/${id}`),
};

export default apiClient;
