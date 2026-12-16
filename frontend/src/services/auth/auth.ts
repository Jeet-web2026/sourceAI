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

  verify: async (payload: { userId: string; code: string }) => {
    const { data } = await api.post<{ accessToken: string; user: User }>(
      "/v1/auth/verify-email",
      payload,
    );
    setAccessToken(data.accessToken);
    restorePromise = null;
    return data;
  },

  restoreSession: (): Promise<User | null> => {
    if (!restorePromise) {
      restorePromise = (async () => {
        try {
          await refreshAccessToken();
          const { data } = await api.get<ApiResponse<User>>("/v1/user/me");
          return data.data;
        } catch {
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
      restorePromise = null;
    }
  },
};
