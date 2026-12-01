import { describe, expect, it } from "vitest";
import { color, paperPen as p, paperPenDark } from "../tokens";

/** WCAG 2.1 relative luminance + contrast ratio. */
function luminance(hex: string): number {
  const n = parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

describe.each(["light", "dark"] as const)("%s theme meets WCAG 2.1 AA", (mode) => {
  const c = color[mode];

  it.each([
    ["fg on bg", c.fg, c.bg],
    ["fg on surface", c.fg, c.surface],
    ["fgMuted on surface", c.fgMuted, c.surface],
    ["fgMuted on bg", c.fgMuted, c.bg],
    ["fgSubtle on surface", c.fgSubtle, c.surface],
    ["primaryFg on primary", c.primaryFg, c.primary],
    ["accentFg on accent", c.accentFg, c.accent],
    ["danger on surface", c.danger, c.surface],
    ["danger on dangerSoft", c.danger, c.dangerSoft],
    ["warning on warningSoft", c.warning, c.warningSoft],
    ["success on successSoft", c.success, c.successSoft],
    ["fg on accentSoft", c.fg, c.accentSoft],
  ])("text: %s ≥ 4.5:1", (_label, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["input border on surface", c.borderStrong, c.surface],
    ["focus ring on bg", c.focus, c.bg],
    ["focus ring on surface", c.focus, c.surface],
    ["primary button on bg", c.primary, c.bg],
  ])("non-text UI: %s ≥ 3:1", (_label, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});

/** Every pairing the V5 mobile screens actually draw. */
describe.each([
  ["light", p],
  ["dark", paperPenDark as typeof p],
] as const)("V5 paper-and-pen palette (%s) meets WCAG 2.1 AA", (_mode, p) => {
  it.each([
    ["ink on paper", p.ink, p.bg],
    ["ink on card", p.ink, p.surface],
    ["ink on input", p.ink, p.white],
    ["card text on the ink pill", p.surface, p.ink],
    ["ink 600 on paper", p.ink600, p.bg],
    ["ink 600 on card", p.ink600, p.surface],
    ["ink 600 on tags", p.ink600, p.paper2],
    ["muted on paper", p.muted, p.bg],
    ["muted on card", p.muted, p.surface],
    ["muted on input (placeholders)", p.muted, p.white],
    ["muted on sold-out tiles", p.muted, p.paper2],
    ["red pen errors on card", p.red, p.surface],
    ["red pen notes on paper", p.red, p.bg],
    ["green on card", p.greenText, p.surface],
    ["green on sage banners", p.greenText, p.sage],
    ["gold on butter tags", p.gold, p.butter],
    ["ink 600 on sky banners", p.ink600, p.sky],
    ["ink 600 on butter banners", p.ink600, p.butter],
    ["ink 600 on error banners", p.ink600, p.blushSoft],
    ["title on the offline bar", p.onNight, p.night],
    ["offline body on the offline bar", p.nightText, p.night],
    ["red pen note on the butter sticky note", p.redOnNote, p.butter],
    ["green note on the sage sticky note", p.greenText, p.sage],
  ])("text: %s ≥ 4.5:1", (_label, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    // Caveat margin notes are set at 19 px bold and larger, so they count as large text.
    ["red pen note on the butter sticky note", p.red, p.butter],
    ["green note on the sage sticky note", p.greenText, p.sage],
  ])("large text: %s ≥ 3:1", (_label, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });

  it.each([
    ["input border on white", p.inputBorder, p.white],
    ["error border on white", p.red, p.white],
    ["selected border on card", p.ink, p.surface],
    ["stepper outline on card", p.ink, p.surface],
  ])("non-text UI: %s ≥ 3:1", (_label, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(3);
  });
});
