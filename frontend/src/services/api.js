
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000/api/";

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const publicEndpoints = [
  "accounts/register/",
  "accounts/login/",
  "accounts/token/refresh/",
  "products/",
  "restaurants/",
];

API.interceptors.request.use((config) => {
  const url = (config.url || "").replace(/^\/+/, "");

  const isPublic = publicEndpoints.some((endpoint) =>
    url.startsWith(endpoint)
  );

  if (isPublic) {
    delete config.headers.Authorization;
  } else {
    const token = localStorage.getItem("access_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

let refreshPromise = null;

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isAdminPage =
      window.location.pathname.startsWith("/admin") ||
      window.location.pathname.startsWith("/secure-admin");

    if (
      error.response?.status === 401 &&
      !isAdminPage &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes("accounts/login/") &&
      !originalRequest?.url?.includes("accounts/register/") &&
      !originalRequest?.url?.includes("accounts/token/refresh/") &&
      !originalRequest?.url?.includes("accounts/admin-session/")
    ) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refresh_token");

      if (!refreshToken) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        return Promise.reject(error);
      }

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${API_BASE_URL}accounts/token/refresh/`,
              { refresh: refreshToken }
            )
            .finally(() => {
              refreshPromise = null;
            });
        }

        const response = await refreshPromise;
        const newAccessToken = response.data.access;

        localStorage.setItem("access_token", newAccessToken);

        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return API(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default API;
