import axios from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import { ValidationError } from "./auth/errors";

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

type RefreshResponse = {
  accessToken?: string;
  data?: { accessToken: string };
};

const isSessionDead = (e: unknown) =>
  !axios.isAxiosError(e) ||
  e.response?.status === 401 ||
  e.response?.status === 403;

export const refreshAccessToken = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<RefreshResponse>("/v1/auth/refresh-token")
      .then(({ data }) => {
        const token = data.data?.accessToken ?? data.accessToken;
        if (!token) throw new Error("No access token in refresh response.");
        setAccessToken(token);
        return token;
      })
      .catch((e) => {
        if (isSessionDead(e)) setAccessToken(null);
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
  !!url && /\/auth\/(signin|signup|verify-email|refresh|logout)/.test(url);

type ApiErrorBody = {
  message?: string | string[];
  errors?: Record<string, string | string[]>;
};

api.interceptors.response.use(
  (res) => res,
  async (err: AxiosError<ApiErrorBody>) => {
    const original = err.config as RetryConfig | undefined;
    const data = err.response?.data;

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
      } catch (refreshError) {
        if (isSessionDead(refreshError)) {
          onAuthFailure?.();
          return Promise.reject(
            new Error("Session expired. Please sign in again."),
          );
        }
        return Promise.reject(
          new Error("Cannot reach the server. Please try again."),
        );
      }
    }

    if (
      err.response?.status === 400 &&
      data?.errors &&
      typeof data.errors === "object" &&
      !Array.isArray(data.errors)
    ) {
      const msg = Array.isArray(data.message)
        ? data.message.join(", ")
        : data.message;
      return Promise.reject(
        new ValidationError(msg ?? "Validation failed", data.errors),
      );
    }

    const raw = data?.message;
    const message = Array.isArray(raw)
      ? raw.join(", ")
      : raw ||
        (err.request && !err.response
          ? "Cannot reach the server."
          : err.message);
    return Promise.reject(new Error(message));
  },
);
