import axios from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

let accessToken: string | null = null;
export const getAccessToken = () => accessToken;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

let onAuthFailure: (() => void) | null = null;
export const setAuthFailureHandler = (fn: () => void) => {
  onAuthFailure = fn;
};

const refreshClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
});

let refreshPromise: Promise<string> | null = null;

export const refreshAccessToken = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<{ accessToken: string }>("/auth/refresh")
      .then(({ data }) => {
        setAccessToken(data.accessToken);
        return data.accessToken;
      })
      .catch((e) => {
        setAccessToken(null);
        throw e;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const isAuthRoute = (url?: string) =>
  !!url && /\/auth\/(signin|signup|refresh|logout)/.test(url);

api.interceptors.response.use(
  (res) => res,
  async (err: AxiosError<{ message?: string | string[] }>) => {
    const original = err.config as RetryConfig | undefined;

    if (
      err.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthRoute(original.url)
    ) {
      original._retry = true;
      try {
        const token = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        onAuthFailure?.();
        return Promise.reject(
          new Error("Session expired. Please sign in again."),
        );
      }
    }

    const raw = err.response?.data?.message;
    const message = Array.isArray(raw)
      ? raw.join(", ")
      : raw ||
        (err.request && !err.response
          ? "Cannot reach the server."
          : err.message);
    return Promise.reject(new Error(message));
  },
);
