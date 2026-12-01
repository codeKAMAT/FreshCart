"use client";

import { messages, type Locale, type Messages } from "@freshcart/core";
import { useEffect } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemePref = "system" | "light" | "dark";

interface PrefsState {
  locale: Locale;
  theme: ThemePref;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  setTheme: (t: ThemePref) => void;
}

export const PREFS_KEY = "freshcart-prefs";

export const usePrefs = create<PrefsState>()(
  persist(
    (set, get) => ({
      locale: "en",
      theme: "system",
      setLocale: (locale) => set({ locale }),
      toggleLocale: () => set({ locale: get().locale === "en" ? "ar" : "en" }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: PREFS_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

export function useT(): Messages {
  return messages[usePrefs((s) => s.locale)];
}

export function useLocale(): Locale {
  return usePrefs((s) => s.locale);
}

/** Keeps <html lang dir data-theme> in sync with preferences. */
export function usePrefsEffects() {
  const locale = usePrefs((s) => s.locale);
  const theme = usePrefs((s) => s.theme);

  useEffect(() => {
    void usePrefs.persist.rehydrate();
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = messages[locale].dir;
  }, [locale]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === "system") delete html.dataset.theme;
    else html.dataset.theme = theme;
  }, [theme]);
}

/**
 * Runs before first paint (inlined in <head>) so returning Arabic or dark-mode
 * users never see a flash of the wrong direction or colours.
 */
export const BOOT_SCRIPT = `try{var p=JSON.parse(localStorage.getItem("${PREFS_KEY}")||"{}").state||{};var h=document.documentElement;if(p.locale==="ar"){h.lang="ar";h.dir="rtl"}if(p.theme==="dark"||p.theme==="light"){h.dataset.theme=p.theme}}catch(e){}`;
