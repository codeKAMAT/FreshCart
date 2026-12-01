import type { Address, CardBrand, CardInput } from "./types";

/**
 * Validators return a message *key* (or null when valid). The UI looks the
 * key up in the active locale, so every error is human and translatable —
 * never "Invalid input".
 */
export type ErrorKey =
  | "required"
  | "nameShort"
  | "emailFormat"
  | "phoneUae"
  | "areaRequired"
  | "buildingRequired"
  | "unitRequired"
  | "cardIncomplete"
  | "cardInvalid"
  | "cardUnsupported"
  | "expiryFormat"
  | "expiryMonth"
  | "expiryPast"
  | "cvcLength"
  | "cardNameRequired";

export type FieldErrors<T> = Partial<Record<keyof T, ErrorKey>>;

const digits = (s: string) => s.replace(/\D/g, "");

/* ---------- Contact & address ---------- */

export function validateName(v: string): ErrorKey | null {
  const t = v.trim();
  if (!t) return "required";
  if (t.length < 2) return "nameShort";
  return null;
}

export function validateEmail(v: string): ErrorKey | null {
  const t = v.trim();
  if (!t) return "required";
  // Deliberately permissive: catch typos, don't reject real addresses.
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) ? null : "emailFormat";
}

/** Accepts 050 123 4567, 501234567, +971 50 123 4567, 00971501234567. */
export function normalizeUaeMobile(v: string): string | null {
  let d = digits(v);
  if (d.startsWith("00971")) d = d.slice(5);
  else if (d.startsWith("971")) d = d.slice(3);
  else if (d.startsWith("0")) d = d.slice(1);
  return /^5[024568]\d{7}$/.test(d) ? `+971${d}` : null;
}

export function validateUaeMobile(v: string): ErrorKey | null {
  if (!v.trim()) return "required";
  return normalizeUaeMobile(v) ? null : "phoneUae";
}

export function validateAddress(a: Address, opts: { requireContact: boolean }): FieldErrors<Address> {
  const e: FieldErrors<Address> = {};
  if (opts.requireContact) {
    const name = validateName(a.fullName);
    if (name) e.fullName = name;
    const email = validateEmail(a.email);
    if (email) e.email = email;
  }
  const phone = validateUaeMobile(a.phone);
  if (phone) e.phone = phone;
  if (!a.area.trim()) e.area = "areaRequired";
  if (!a.building.trim()) e.building = "buildingRequired";
  if (!a.unit.trim()) e.unit = "unitRequired";
  return e;
}

/* ---------- Cards ---------- */

export function detectCardBrand(number: string): CardBrand {
  const d = digits(number);
  if (/^4/.test(d)) return "visa";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return "mastercard";
  if (/^3[47]/.test(d)) return "amex";
  return "unknown";
}

export function cardLength(brand: CardBrand): number {
  return brand === "amex" ? 15 : 16;
}

export function cvcLength(brand: CardBrand): number {
  return brand === "amex" ? 4 : 3;
}

export function luhn(number: string): boolean {
  const d = digits(number);
  let sum = 0;
  let double = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return d.length > 0 && sum % 10 === 0;
}

export function validateCardNumber(v: string): ErrorKey | null {
  const d = digits(v);
  if (!d) return "required";
  const brand = detectCardBrand(d);
  if (d.length < cardLength(brand)) return "cardIncomplete";
  if (brand === "unknown") return "cardUnsupported";
  return luhn(d) ? null : "cardInvalid";
}

export function validateExpiry(v: string, now: Date = new Date()): ErrorKey | null {
  const d = digits(v);
  if (!d) return "required";
  if (d.length !== 4) return "expiryFormat";
  const month = Number(d.slice(0, 2));
  const year = 2000 + Number(d.slice(2));
  if (month < 1 || month > 12) return "expiryMonth";
  // A card is valid through the last day of its expiry month.
  const endOfMonth = new Date(year, month, 1);
  return endOfMonth > now ? null : "expiryPast";
}

export function validateCvc(v: string, brand: CardBrand): ErrorKey | null {
  const d = digits(v);
  if (!d) return "required";
  return d.length === cvcLength(brand) ? null : "cvcLength";
}

export function validateCard(c: CardInput, now?: Date): FieldErrors<CardInput> {
  const e: FieldErrors<CardInput> = {};
  const brand = detectCardBrand(c.number);
  const number = validateCardNumber(c.number);
  if (number) e.number = number;
  const expiry = validateExpiry(c.expiry, now);
  if (expiry) e.expiry = expiry;
  const cvc = validateCvc(c.cvc, brand);
  if (cvc) e.cvc = cvc;
  if (!c.name.trim()) e.name = "cardNameRequired";
  return e;
}

/* ---------- As-you-type formatters ---------- */

/** "4242424242424242" → "4242 4242 4242 4242" (Amex: 4-6-5). */
export function formatCardNumber(v: string): string {
  const brand = detectCardBrand(v);
  const d = digits(v).slice(0, cardLength(brand));
  if (brand === "amex") {
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(" ");
  }
  return d.replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** "0928" → "09 / 28"; a lone "9" becomes "09 / ". */
export function formatExpiry(v: string, prev = ""): string {
  let d = digits(v).slice(0, 4);
  const deleting = v.length < prev.length;
  // Backspacing over the separator should remove a month digit, not get stuck.
  if (deleting && prev.endsWith(" / ")) d = d.slice(0, 1);
  if (d.length === 1 && Number(d) > 1) d = `0${d}`; // "9" → "09"
  if (d.length < 2) return d;
  if (d.length === 2) return deleting ? d : `${d} / `;
  return `${d.slice(0, 2)} / ${d.slice(2)}`;
}

export function formatCvc(v: string, brand: CardBrand): string {
  return digits(v).slice(0, cvcLength(brand));
}

/** "0501234567" → "050 123 4567" */
export function formatUaeMobile(v: string): string {
  const raw = v.trim();
  if (raw.startsWith("+")) return raw.replace(/[^\d+ ]/g, "");
  const d = digits(raw).slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 10)].filter(Boolean).join(" ");
}

export function hasErrors(e: Record<string, unknown>): boolean {
  return Object.values(e).some(Boolean);
}
