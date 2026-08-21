import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type AppLanguage = "en" | "vi";

interface UiState {
  currentLanguage: AppLanguage;
  setCurrentLanguage: (lang: AppLanguage) => void;
}

// Mirrors admin/src/store/uiStore.js's language concern (sidebar state doesn't apply on mobile).
export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      currentLanguage: "en",
      setCurrentLanguage: (lang) => {
        if (lang === "en" || lang === "vi") set({ currentLanguage: lang });
      },
    }),
    {
      name: "artivox-ui",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
