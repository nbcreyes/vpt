import axios from "axios";
import { useAuthStore } from "../store/authStore.js";
import { useTenantStore } from "../store/tenantStore.js";
import { toast } from "../store/toastStore.js";

const client = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor ───────────────────────────────────────────────────────
client.interceptors.request.use((config) => {
  // Attach Bearer token
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Attach tenant slug so backend can resolve tenant without subdomains
  const tenant = useTenantStore.getState().tenant;
  if (tenant?.slug) {
    config.headers["X-Tenant-Slug"] = tenant.slug;
  }

  // Attach CSRF token from cookie
  const csrf = document.cookie
    .split("; ")
    .find((row) => row.startsWith("csrf_token="))
    ?.split("=")[1];
  if (csrf) {
    config.headers["X-CSRF-Token"] = csrf;
  }

  return config;
});

// ── Response interceptor — auto-refresh on 401 ───────────────────────────────
let isRefreshing = false;
let refreshQueue = [];

function processQueue(error, token = null) {
  refreshQueue.forEach((prom) => {
    error ? prom.reject(error) : prom.resolve(token);
  });
  refreshQueue = [];
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes("/auth/refresh") &&
      !original.url?.includes("/auth/login")
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        })
          .then((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            return client(original);
          })
          .catch((err) => Promise.reject(err));
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const res = await client.post("/auth/refresh");
        const { accessToken } = res.data;
        useAuthStore.getState().setAuth(
          useAuthStore.getState().user,
          accessToken
        );
        processQueue(null, accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return client(original);
      } catch (refreshError) {
        processQueue(refreshError, null);
        useAuthStore.getState().clearAuth();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Normalize error shape
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "Something went wrong";

    const fields = error.response?.data?.fields ?? null;

    if (error.response?.status >= 500) {
      toast.error(message);
    }

    const normalized = new Error(message);
    normalized.status = error.response?.status;
    normalized.fields = fields;
    return Promise.reject(normalized);
  }
);

export default client;