import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types/authtypes";

interface AuthState {
  user: User | null;
  isAuthChecked: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthChecked: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
      state.isAuthChecked = true;
    },
    clearUser: (state) => {
      state.user = null;
      state.isAuthChecked = true;
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
  state.auth.user !== null;
export const selectIsAuthChecked = (state: { auth: AuthState }) =>
  state.auth.isAuthChecked;
