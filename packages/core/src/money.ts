import type { Fils, Locale } from "./types";

const formatters = new Map<string, Intl.NumberFormat>();

function formatter(locale: Locale, compact: boolean): Intl.NumberFormat {
  const key = `${locale}-${compact}`;
  let f = formatters.get(key);
  if (!f) {
    const options: Intl.NumberFormatOptions = {
      style: "currency",
      currency: "AED",
      // Western digits are the everyday norm in the UAE, in both languages.
      numberingSystem: "latn",
      minimumFractionDigits: compact ? 0 : 2,
      maximumFractionDigits: 2,
    };
    try {
      f = new Intl.NumberFormat(locale === "ar" ? "ar-AE-u-nu-latn" : "en-AE", options);
    } catch {
      // Engines with partial Intl (some Hermes builds) reject numberingSystem.
      const { numberingSystem: _ns, ...rest } = options;
      void _ns;
      f = new Intl.NumberFormat(locale === "ar" ? "ar-AE" : "en-AE", rest);
    }
    formatters.set(key, f);
  }
  return f;
}

/** AED 182.50 / ‏182.50 د.إ.‏ */
export function formatMoney(fils: Fils, locale: Locale = "en"): string {
  return formatter(locale, false).format(fils / 100);
}

/** Drops ".00" for whole amounts — used in tight spots like slot chips. */
export function formatMoneyCompact(fils: Fils, locale: Locale = "en"): string {
  const whole = fils % 100 === 0;
  return formatter(locale, whole).format(fils / 100);
}

export const aed = (amount: number): Fils => Math.round(amount * 100);
