import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types/authtypes";

interface AuthState {
  user: User | null;
}

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null } as AuthState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
    },
    clearUser: (state) => {
      state.user = null;
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;
