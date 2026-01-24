"use client";

import * as React from "react";
import type { Locale } from "@/i18n/config";
import { defaultLocale } from "@/i18n/config";
import en from "@/i18n/locales/en.json";
import zh from "@/i18n/locales/zh.json";

const messages = {
  en,
  zh,
};

type Messages = typeof en;

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Messages;
}

const I18nContext = React.createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  // Always initialize with defaultLocale to match server-side rendering
  const [locale, setLocaleState] = React.useState<Locale>(defaultLocale);

  // Sync with localStorage after mount (client-side only)
  React.useEffect(() => {
    const savedLocale = localStorage.getItem("open-prompt-locale") as Locale;
    if (savedLocale && (savedLocale === "en" || savedLocale === "zh")) {
      setLocaleState(savedLocale);
    }
  }, []);

  const setLocale = React.useCallback((newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem("open-prompt-locale", newLocale);
  }, []);

  const value = React.useMemo(
    () => ({
      locale,
      setLocale,
      t: messages[locale],
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = React.useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }
  return context;
}
