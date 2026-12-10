import { create } from "zustand";
import type { IUser, IAuthResponse } from "@/features/auth/types/auth.types";
interface AuthState {
  user: IUser | null;
  accessToken: string | null;
  status: "initializing" | "authenticated" | "unauthenticated";
  sessionVersion: number;
  setAuth: (data: IAuthResponse) => void;
  updateAuth: (data: IAuthResponse) => void;
  clearAuth: () => void;
}
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  status: "initializing",
  sessionVersion: 0,
  setAuth: (data) =>
    set((state) => ({
      ...data,
      status: "authenticated",
      sessionVersion: state.sessionVersion + 1,
    })),
  updateAuth: (data) => set({ ...data, status: "authenticated" }),
  clearAuth: () =>
    set((state) => ({
      user: null,
      accessToken: null,
      status: "unauthenticated",
      sessionVersion: state.sessionVersion + 1,
    })),
}));
