import { useSettingsStore } from "@/lib/store";
import type { Settings, Theme, Language } from "@/types/settings.types";
import { useEffect } from "react";

/**
 * Hook to access and manage settings
 * Automatically loads settings from localStorage on mount
 */
export function useSettings(): Settings & {
  setApiKey: (key: string) => void;
  setBaseUrl: (url: string | null) => void;
  setModel: (model: string) => void;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: Language) => void;
  resetSettings: () => void;
} {
  const settings = useSettingsStore();

  // Load settings from localStorage on mount (handled by zustand persist middleware)
  useEffect(() => {
    // Settings are automatically loaded by zustand persist middleware
    // This effect is just for documentation purposes
  }, []);

  return {
    ...settings,
    setApiKey: settings.setApiKey,
    setBaseUrl: settings.setBaseUrl,
    setModel: settings.setModel,
    setTheme: settings.setTheme,
    setLanguage: settings.setLanguage,
    resetSettings: settings.resetSettings,
  };
}
