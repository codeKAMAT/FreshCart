import { tokens, type Locale } from "@freshcart/core";
import { Fragment, createContext, createElement, useContext, useMemo, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { usePrefs } from "./store";

/** Translucent overlays and app-only colours that sit on top of the core palette. */
const OVERLAY_LIGHT = {
  highlight: "rgba(255, 216, 74, 0.9)",
  focusGlow: "rgba(255, 216, 74, 0.55)",
  greenTint: "rgba(46, 138, 75, 0.12)",
  greenBorder: "rgba(46, 138, 75, 0.25)",
  tape: "rgba(251, 248, 241, 0.72)",
  scrim: "rgba(23, 21, 15, 0.45)",
  black: "#000000",
  /** Primary pill on hover. */
  inkHover: "#38332B",
  /** Background wash for hovered outline buttons, chips and rows. */
  hoverTint: "rgba(28, 26, 22, 0.06)",
  rippleInk: "rgba(28, 26, 22, 0.08)",
  rippleLight: "rgba(251, 248, 241, 0.2)",
  /** The rider on the tracking map stays highlighter yellow in both modes. */
  marker: "#FFD84A",
  receiptDots: "#DDD4C3",
  mapBuilding: "#E2D9C7",
  mapTree: "#B9D3A8",
  routeFaint: "rgba(138, 130, 115, 0.45)",
  walletBorder: "#000000",
};

const OVERLAY_DARK: typeof OVERLAY_LIGHT = {
  highlight: "rgba(255, 216, 74, 0.3)",
  focusGlow: "rgba(255, 216, 74, 0.35)",
  greenTint: "rgba(147, 214, 165, 0.14)",
  greenBorder: "rgba(147, 214, 165, 0.32)",
  tape: "rgba(243, 238, 228, 0.22)",
  scrim: "rgba(0, 0, 0, 0.6)",
  black: "#000000",
  inkHover: "#DCD4C5",
  hoverTint: "rgba(243, 238, 228, 0.07)",
  rippleInk: "rgba(243, 238, 228, 0.12)",
  rippleLight: "rgba(28, 26, 22, 0.18)",
  marker: "#FFD84A",
  receiptDots: "#4A4337",
  mapBuilding: "#34302A",
  mapTree: "#3E5236",
  routeFaint: "rgba(168, 159, 142, 0.45)",
  walletBorder: "#4A443A",
};

/**
 * V5 "paper and pen" colours. The solid colours come from @freshcart/core
 * (tokens.paperPen and tokens.paperPenDark), where every text pairing is
 * contrast-tested in both modes.
 */
export const LIGHT = { ...tokens.paperPen, ...OVERLAY_LIGHT };
export const DARK: Record<keyof typeof LIGHT, string> = { ...tokens.paperPenDark, ...OVERLAY_DARK };

/**
 * The live palette. Components read `C` while they render; ThemeProvider
 * swaps its values between LIGHT and DARK and remounts the tree, so every
 * screen redraws in the new mode.
 */
export const C: Record<keyof typeof LIGHT, string> = { ...LIGHT };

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

type ThemeValue = { c: typeof C; rtl: boolean; locale: Locale; fonts: (typeof FONTS)["latin" | "arabic"]; dark: boolean };

const LATIN: ThemeValue = { c: C, rtl: false, locale: "en", fonts: FONTS.latin, dark: false };
const ThemeContext = createContext<ThemeValue>(LATIN);

/**
 * One subscription to the locale and colour mode for the whole tree. Every Txt reads this
 * context instead of subscribing to the store itself, which keeps screen
 * mounts cheap (there are a few hundred text nodes per screen).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const locale = usePrefs((s) => s.locale);
  const pref = usePrefs((s) => s.theme);
  const system = useColorScheme();
  const dark = pref === "dark" || (pref === "system" && system === "dark");
  // Swap the live palette before anything below renders with it.
  if ((C.bg === DARK.bg) !== dark) Object.assign(C, dark ? DARK : LIGHT);
  const value = useMemo<ThemeValue>(() => ({ c: C, rtl: locale === "ar", locale, fonts: locale === "ar" ? FONTS.arabic : FONTS.latin, dark }), [locale, dark]);
  // Keyed on the mode, so the whole tree remounts and redraws with the new colours.
  return createElement(ThemeContext.Provider, { value }, createElement(Fragment, { key: dark ? "dark" : "light" }, children));
}

export function useTheme() {
  return useContext(ThemeContext);
}
