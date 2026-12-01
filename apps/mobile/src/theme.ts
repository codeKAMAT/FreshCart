import { tokens, type Locale } from "@freshcart/core";
import { createContext, createElement, useContext, useMemo, type ReactNode } from "react";
import { usePrefs } from "./store";

/**
 * V5 "paper and pen" tokens. The solid colours come from @freshcart/core
 * (tokens.paperPen), where every text pairing is contrast-tested; only the
 * translucent overlays live here.
 */
export const C = {
  ...tokens.paperPen,
  highlight: "rgba(255, 216, 74, 0.9)",
  focusGlow: "rgba(255, 216, 74, 0.55)",
  greenTint: "rgba(46, 138, 75, 0.12)",
  greenBorder: "rgba(46, 138, 75, 0.25)",
  tape: "rgba(251, 248, 241, 0.72)",
  scrim: "rgba(23, 21, 15, 0.45)",
  black: "#000000",
} as const;

export const FONTS = {
  latin: {
    regular: "Geist_400Regular",
    medium: "Geist_500Medium",
    semibold: "Geist_600SemiBold",
    bold: "Geist_700Bold",
    heavy: "Geist_700Bold",
    display: "Fraunces_600SemiBold",
    displayBold: "Fraunces_700Bold",
    mono: "GeistMono_400Regular",
    monoBold: "GeistMono_600SemiBold",
    hand: "Caveat_700Bold",
  },
  // Fraunces, Geist Mono and Caveat have no Arabic glyphs, so every role falls back to Plex.
  arabic: {
    regular: "IBMPlexSansArabic_400Regular",
    medium: "IBMPlexSansArabic_500Medium",
    semibold: "IBMPlexSansArabic_600SemiBold",
    bold: "IBMPlexSansArabic_700Bold",
    heavy: "IBMPlexSansArabic_700Bold",
    display: "IBMPlexSansArabic_700Bold",
    displayBold: "IBMPlexSansArabic_700Bold",
    mono: "IBMPlexSansArabic_500Medium",
    monoBold: "IBMPlexSansArabic_600SemiBold",
    hand: "IBMPlexSansArabic_700Bold",
  },
} as const;

export type Weight = "regular" | "medium" | "semibold" | "bold" | "heavy";
/** sans = Geist, display = Fraunces, mono = Geist Mono, hand = Caveat. */
export type Face = "sans" | "display" | "mono" | "hand";

type ThemeValue = { c: typeof C; rtl: boolean; locale: Locale; fonts: (typeof FONTS)["latin" | "arabic"] };

const LATIN: ThemeValue = { c: C, rtl: false, locale: "en", fonts: FONTS.latin };
const ThemeContext = createContext<ThemeValue>(LATIN);

/**
 * One subscription to the locale for the whole tree. Every Txt reads this
 * context instead of subscribing to the store itself, which keeps screen
 * mounts cheap (there are a few hundred text nodes per screen).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const locale = usePrefs((s) => s.locale);
  const value = useMemo<ThemeValue>(() => (locale === "ar" ? { c: C, rtl: true, locale, fonts: FONTS.arabic } : LATIN), [locale]);
  return createElement(ThemeContext.Provider, { value }, children);
}

/** Forces the English, left-to-right theme: the reviewer-facing scenario picker is English only. */
export function LatinTheme({ children }: { children: ReactNode }) {
  return createElement(ThemeContext.Provider, { value: LATIN }, children);
}

export function useTheme() {
  return useContext(ThemeContext);
}
