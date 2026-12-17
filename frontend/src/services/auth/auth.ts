import { queryClient } from "../../lib/queryClient";
import type { ApiResponse, User } from "../../types/authtypes";
import { api, refreshAccessToken, setAccessToken } from "../api";

let restorePromise: Promise<User | null> | null = null;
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
    const { data } = await api.post<ApiResponse<User>>(
      "/v1/auth/signin",
      payload,
    );
    return data;
  },

  signUp: async (payload: SignUpPayload) => {
    const { data } = await api.post<ApiResponse<User>>(
      "/v1/auth/signup",
      payload,
    );
    return data;
  },

  verify: async (payload: { userId: string; code: string }): Promise<User> => {
    const { data } = await api.post<
      ApiResponse<{ accessToken: string; user: User }>
    >("/v1/auth/verify-email", payload);
    const { accessToken, user } = data.data;
    setAccessToken(accessToken);
    restorePromise = null;
    return user;
  },

  restoreSession: (): Promise<User | null> => {
    if (!restorePromise) {
      restorePromise = (async () => {
        try {
          await refreshAccessToken();
          const { data } = await api.get<ApiResponse<User>>("/v1/user/me");
          return data.data;
        } catch (e) {
          return null;
        }
      })();
    }
    return restorePromise;
  },

  logout: async () => {
    try {
      await api.post("/v1/auth/logout");
    } finally {
      setAccessToken(null);
      queryClient.clear();
      restorePromise = null;
    }
  },
};
