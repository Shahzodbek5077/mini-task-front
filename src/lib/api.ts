import axios from "axios",
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import type { TokenResponse } from "../types";

const baseURL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1").replace(/\/$/, "");

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

let accessToken: string | null = localStorage.getItem("minitask_access_token");
let refreshToken: string | null = localStorage.getItem("minitask_refresh_token");
let refreshPromise: Promise<string | null> | null = null;

export function setTokens(tokens: TokenResponse | null) {
  accessToken = tokens?.access_token ?? null;
  refreshToken = tokens?.refresh_token ?? null;
  if (accessToken) localStorage.setItem("minitask_access_token", accessToken);
  else localStorage.removeItem("minitask_access_token");
  if (refreshToken) localStorage.setItem("minitask_refresh_token", refreshToken);
  else localStorage.removeItem("minitask_refresh_token");
}

export function clearTokens() {
  setTokens(null);
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      original.url?.includes("/auth/login") ||
      original.url?.includes("/auth/register") ||
      original.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    if (!refreshToken) {
      clearTokens();
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post<TokenResponse>(`${baseURL}/auth/refresh`, { refresh_token: refreshToken })
          .then(({ data }) => {
            setTokens(data);
            return data.access_token;
          })
          .catch(() => {
            clearTokens();
            return null;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }
      const newToken = await refreshPromise;
      if (!newToken) return Promise.reject(error);
      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch {
      clearTokens();
      return Promise.reject(error);
    }
  },
);

export function getApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((item) => item.msg).join(", ");
    return error.message || "Request failed";
  }
  return error instanceof Error ? error.message : "Something went wrong";
}
