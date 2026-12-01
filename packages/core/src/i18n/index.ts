import type { Locale } from "../types";
import type { ErrorKey } from "../validation";
import { ar } from "./ar";
import { en, type Messages } from "./en";

export type { Messages };
export const messages: Record<Locale, Messages> = { en, ar };

/**
 * Turns a validator's error key into a human sentence. "required" errors get
 * a field-specific message ("Enter a mobile number for your driver"), never a
 * generic one.
 */
export function errorMessage(
  m: Messages,
  key: ErrorKey | null | undefined,
  field: string,
  opts: { amex?: boolean } = {},
): string | undefined {
  if (!key) return undefined;
  if (key === "required") {
    const r = m.errors.required as Record<string, string>;
    return r[field] ?? r.other;
  }
  if (key === "cvcLength" && opts.amex) return m.errors.cvcLengthAmex;
  return m.errors[key];
}
