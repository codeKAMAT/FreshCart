/**
 * Design tokens — the single source of truth for both platforms.
 * Web: mirrored as CSS custom properties in apps/web/src/app/tokens.css.
 * Native: apps/mobile uses `paperPen` at the end of this file (the final V5 design).
 *
 * Direction: a deep forest-ink base with one electric lime accent — fresh
 * produce energy, borrowed in spirit from the founder's reference site — on
 * warm "paper" neutrals. Lime is only ever a *fill* (never text on light),
 * which keeps every text pairing at WCAG AA or better.
 */
export const palette = {
  ink: "#11130F",
  forest900: "#1A1E15",
  forest800: "#252A1E",
  forest700: "#333A2A",
  moss600: "#4F5545",
  moss500: "#6A705D",
  sage400: "#9DA290",
  sage300: "#C7CBB9",
  sage200: "#E0E3D5",
  sage100: "#EDEFE5",
  paper: "#F6F6EF",
  white: "#FFFFFF",
  lime300: "#E4FF85",
  lime400: "#D4FF3A",
  lime500: "#BCE81B",
  tangerine: "#FF6B1A",
  red600: "#BF2F1B",
  red400: "#FF8A75",
  amber700: "#8A5300",
  amber300: "#FFC857",
  green700: "#1B7338",
  green300: "#7BE3A2",
} as const;

export const color = {
  light: {
    bg: palette.paper,
    surface: palette.white,
    surfaceSunken: palette.sage100,
    surfaceInverse: palette.forest800,
    fg: palette.ink,
    fgMuted: "#565B4C",
    fgSubtle: "#6A705D",
    fgInverse: palette.paper,
    border: palette.sage200,
    borderStrong: "#868B78",
    primary: palette.ink,
    primaryHover: palette.forest800,
    primaryFg: palette.lime400,
    accent: palette.lime400,
    accentSoft: "#F1FFC2",
    accentFg: palette.ink,
    focus: palette.ink,
    focusHalo: palette.lime400,
    danger: palette.red600,
    dangerSoft: "#FCEAE6",
    warning: palette.amber700,
    warningSoft: "#FFF3D1",
    success: palette.green700,
    successSoft: "#E3F5E8",
  },
  dark: {
    bg: "#0E100C",
    surface: "#171A13",
    surfaceSunken: "#1F231A",
    surfaceInverse: palette.paper,
    fg: "#F2F3EA",
    fgMuted: "#B0B4A3",
    fgSubtle: "#969B87",
    fgInverse: palette.ink,
    border: "#2B3024",
    borderStrong: "#6F7562",
    primary: palette.lime400,
    primaryHover: palette.lime300,
    primaryFg: palette.ink,
    accent: palette.lime400,
    accentSoft: "#2A3311",
    accentFg: palette.ink,
    focus: palette.lime400,
    focusHalo: "#3A4A00",
    danger: palette.red400,
    dangerSoft: "#3A1610",
    warning: palette.amber300,
    warningSoft: "#33260A",
    success: palette.green300,
    successSoft: "#10301C",
  },
} as const;

/** 4-pt spacing scale (px). */
export const space = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80 } as const;

/** Radius (px). Inputs are calmer (sm/md), containers friendlier (lg/xl). */
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, "2xl": 32, full: 999 } as const;

/** Type scale (px / line-height px). 16px floor for inputs stops iOS zoom. */
export const type = {
  xs: [12, 16],
  sm: [14, 20],
  base: [16, 24],
  lg: [18, 26],
  xl: [20, 28],
  "2xl": [24, 30],
  "3xl": [30, 36],
  "4xl": [40, 44],
  "5xl": [56, 56],
} as const;

export const font = {
  /** Mona Sans (OFL) — same family the founder's reference site uses. */
  sans: "Mona Sans",
  /** Arabic pairing with similar proportions. */
  arabic: "IBM Plex Sans Arabic",
} as const;

/** Minimum interactive size (WCAG 2.5.5 AAA target / Apple HIG). */
export const touch = { min: 44, comfortable: 48, primary: 56 } as const;

export const motion = {
  fast: 120,
  base: 200,
  slow: 320,
  /** Snappy out-curve: fast start, gentle settle. */
  easeOut: [0.2, 0.8, 0.2, 1] as const,
} as const;

/**
 * V5 "paper and pen": the final design, used by apps/mobile (src/theme.ts).
 * Paper, ink, a red pen and a highlighter. Solid colours only; the app adds its
 * translucent overlays (highlighter stroke, focus glow, scrim) on top.
 * Pairings are checked in __tests__/tokens.test.ts.
 */
export const paperPen = {
  /** Page paper. */
  bg: "#F3EEE4",
  /** Cards, footers and sheets sit one shade lighter. */
  surface: "#FBF8F1",
  /** Tags, skeletons, sold-out tiles. */
  paper2: "#EBE4D6",
  /** Inputs and the receipt. */
  white: "#FFFFFF",
  ink: "#1C1A16",
  ink600: "#4F493F",
  muted: "#6B6457",
  inputBorder: "#8A8273",
  /** Card borders. */
  line: "#E3DCCD",
  /** Dashed dividers and chip borders. */
  rule: "#D4CBB8",
  /** Dotted price leaders. */
  dots: "#C9BFAA",
  /** Red pen: errors and handwritten margin notes. */
  red: "#C23A20",
  redStroke: "#E4472B",
  /** Red pen on a butter or blush sticky note, where #C23A20 falls just short of 4.5:1. */
  redOnNote: "#A32E18",
  /** Sticky-note pastels. */
  sage: "#D5E6C9",
  butter: "#FFE8A1",
  blush: "#FFD5C7",
  sky: "#D3E2F4",
  /** Softer blush for error banners, so ink text keeps its contrast. */
  blushSoft: "#FCE6DD",
  blushBorder: "#F2C4B3",
  green: "#2E8A4B",
  greenText: "#23703C",
  gold: "#8A5A00",
  /** The portfolio's "night chapter", used for the offline bar. */
  night: "#17150F",
  nightText: "#D9D2C3",
  /** Titles and icons on the offline bar. */
  onNight: "#FBF8F1",
} as const;

/**
 * V5 dark mode: the same roles as `paperPen`, drawn from the portfolio's
 * "night chapter". Paper becomes a warm near-black and ink becomes paper.
 * Pairings are checked in __tests__/tokens.test.ts.
 */
export const paperPenDark: Record<keyof typeof paperPen, string> = {
  bg: "#17150F",
  surface: "#211E18",
  paper2: "#2C2821",
  white: "#26231C",
  ink: "#F3EEE4",
  ink600: "#D3CABA",
  muted: "#A89F8E",
  inputBorder: "#8E8573",
  line: "#38332A",
  rule: "#4A4337",
  dots: "#5E5647",
  red: "#FF8E70",
  redStroke: "#F26B4E",
  redOnNote: "#FF8E70",
  sage: "#2B3A25",
  butter: "#41361A",
  blush: "#4D2D25",
  sky: "#24324A",
  blushSoft: "#3B231D",
  blushBorder: "#62382C",
  green: "#5CB878",
  greenText: "#93D6A5",
  gold: "#EAC76E",
  night: "#0C0B08",
  nightText: "#D9D2C3",
  onNight: "#F3EEE4",
};
