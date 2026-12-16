import type { ApiResponse, User } from "../../types/authtypes";
import { api, refreshAccessToken, setAccessToken } from "../api";

export interface SignInPayload {
  email: string;
}

export interface SignUpPayload {
  name: string;
  email: string;
  password: string;
}

export const authService = {
  signIn: async (payload: SignInPayload) => {
    const { data } = await api.post<ApiResponse<User>>("/v1/auth/signin", payload);
    return data;
  },

  signUp: async (payload: SignUpPayload) => {
    const { data } = await api.post<ApiResponse<User>>("/v1/auth/signup", payload);
    return data;
  },

  verify: async (payload: { userId: string; code: string }) => {
    const { data } = await api.post<{ accessToken: string, user: any }>(
      "v1/auth/verify-email",
      payload,
    );
    setAccessToken(data.accessToken);
    return data;
  },

  restoreSession: async () => {
    try {
      await refreshAccessToken();
      return true;
    } catch {
      return false;
    }
  },

  logout: async () => {
    try {
      await api.post("/v1/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },
};
