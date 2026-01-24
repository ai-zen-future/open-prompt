import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Settings, Theme, Language } from "@/types/settings.types";
import { defaultSettings, STORAGE_KEY } from "@/types/settings.types";

interface SettingsStore extends Settings {
  setApiKey: (key: string | null) => void;
  setBaseUrl: (url: string | null) => void;
  setModel: (model: string) => void;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: Language) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,

      setApiKey: (key) => set({ apiKey: key }),
      setBaseUrl: (url) => set({ baseUrl: url }),
      setModel: (model) => set({ model }),
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),

      resetSettings: () => set(defaultSettings),
    }),
    {
      name: STORAGE_KEY,
    },
  ),
);
