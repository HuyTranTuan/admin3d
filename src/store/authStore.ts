import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AuthUser } from "@/types/models";

export interface SignInPayload {
  user: AuthUser | null;
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string;
  refreshToken: string;
  hasHydrated: boolean;
  signIn: (payload: SignInPayload) => void;
  refreshAuth: (payload: { accessToken?: string; refreshToken?: string }) => void;
  signOut: () => void;
  refreshUserAvatar: (avatar: string) => void;
  updateUser: (userData: Partial<AuthUser>) => void;
  setHasHydrated: (value: boolean) => void;
}

// Mirrors admin/src/store/authStore.js — same state/action shape, AsyncStorage instead of sessionStorage.
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: "",
      refreshToken: "",
      hasHydrated: false,

      signIn: (payload) => {
        set({
          user: payload?.user || null,
          accessToken: payload?.accessToken || "",
          refreshToken: payload?.refreshToken || "",
        });
      },
      refreshAuth: (payload) => {
        set((state) => ({
          ...state,
          accessToken: payload?.accessToken || "",
          refreshToken: payload?.refreshToken || state.refreshToken,
        }));
      },
      signOut: () => {
        set({ user: null, accessToken: "", refreshToken: "" });
      },
      refreshUserAvatar: (avatar) =>
        set((state) => ({
          ...state,
          user: state.user ? { ...state.user, avatar } : null,
        })),
      updateUser: (userData) =>
        set((state) => ({
          ...state,
          user: state.user ? { ...state.user, ...userData } : null,
        })),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "artivox-auth",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
