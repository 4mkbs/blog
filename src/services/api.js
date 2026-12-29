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

// A 401 here means a wrong password, not an expired token
const NO_REFRESH = new Set(["/users/login"]);

apiClient.interceptors.response.use(undefined, async (error) => {
  const request = error.config;
  if (error.response?.status !== 401 || request.retried || NO_REFRESH.has(request.url)) {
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
  getCategoryNames: () => apiClient.get("/posts/categories/list"),
  getFeed: (params) => apiClient.get("/posts/feed", { params }),
  getBookmarks: (params) => apiClient.get("/posts/bookmarks", { params }),
  getSeries: (id) => apiClient.get(`/posts/${id}/series`),
  getStats: () => apiClient.get("/posts/stats"),
  addView: (id) => apiClient.post(`/posts/${id}/view`),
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
  getAuthor: (id) => apiClient.get(`/users/${encodeURIComponent(id)}/public`),
  forgotPassword: (email) => apiClient.post("/users/password/forgot", { email }),
  resetPassword: (token, password) => apiClient.post("/users/password/reset", { token, password }),
  verifyEmail: (token) => apiClient.post("/users/verify", { token }),
  resendVerification: () => apiClient.post("/users/verify/resend"),
  changePassword: (data) => apiClient.put("/users/password", data),
  deleteAccount: (password) => apiClient.delete("/users/me", { data: { password } }),
};

// Messages API
export const messagesAPI = {
  send: (data) => apiClient.post("/messages", data),
  getAll: (page) => apiClient.get("/messages", { params: { page } }),
  setRead: (id, read) => apiClient.patch(`/messages/${id}`, { read }),
  delete: (id) => apiClient.delete(`/messages/${id}`),
};

const reactionPath = (postId, type) => `/posts/${postId}/reactions/${type}`;

export const reactionsAPI = {
  get: (postId) => apiClient.get(`/posts/${postId}/reactions`),
  add: (postId, type) => apiClient.put(reactionPath(postId, type)),
  remove: (postId, type) => apiClient.delete(reactionPath(postId, type)),
};

export const commentsAPI = {
  getAll: (postId, page) => apiClient.get(`/posts/${postId}/comments`, { params: { page } }),
  create: (postId, text, parent) => apiClient.post(`/posts/${postId}/comments`, { text, parent }),
  update: (id, text) => apiClient.put(`/comments/${id}`, { text }),
  delete: (id) => apiClient.delete(`/comments/${id}`),
};

const followPath = (type, target) => `/follows/${type}/${encodeURIComponent(target)}`;

export const followsAPI = {
  getAll: () => apiClient.get("/follows"),
  add: (type, target) => apiClient.put(followPath(type, target)),
  remove: (type, target) => apiClient.delete(followPath(type, target)),
};

export const notificationsAPI = {
  getAll: (page) => apiClient.get("/notifications", { params: { page } }),
  countUnread: () => apiClient.get("/notifications/unread"),
  markAllRead: () => apiClient.post("/notifications/read"),
};

export const reportsAPI = {
  create: (data) => apiClient.post("/reports", data),
};

// Editors and admins only
export const adminAPI = {
  getReports: (page) => apiClient.get("/admin/reports", { params: { page } }),
  resolveReport: (id) => apiClient.post(`/admin/reports/${id}/resolve`),
  getPosts: (params) => apiClient.get("/admin/posts", { params }),
  setHidden: (id, hidden) => apiClient.patch(`/admin/posts/${id}`, { hidden }),
  deleteComment: (id) => apiClient.delete(`/admin/comments/${id}`),
  getUsers: (params) => apiClient.get("/admin/users", { params }),
  updateUser: (id, data) => apiClient.patch(`/admin/users/${id}`, data),
  getCategories: () => apiClient.get("/admin/categories"),
  addCategory: (name) => apiClient.post("/admin/categories", { name }),
  renameCategory: (id, name) => apiClient.put(`/admin/categories/${id}`, { name }),
  deleteCategory: (id) => apiClient.delete(`/admin/categories/${id}`),
};

export default apiClient;
