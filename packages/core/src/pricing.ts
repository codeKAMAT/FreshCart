import { FEES, PRODUCT_BY_ID, PROMOS, UAE_VAT_RATE } from "./catalog";
import type { CartLine, FeeSchedule, Fils, Promo, Totals } from "./types";

export type PromoResult =
  | { ok: true; promo: Promo }
  | { ok: false; reason: "empty" | "unknown" | "expired" };

export function lookupPromo(raw: string): PromoResult {
  const code = raw.trim().toUpperCase();
  if (!code) return { ok: false, reason: "empty" };
  const promo = PROMOS.find((p) => p.code === code);
  if (!promo) return { ok: false, reason: "unknown" };
  if (promo.expired) return { ok: false, reason: "expired" };
  return { ok: true, promo };
}

export function lineTotal(line: CartLine): Fils {
  const product = PRODUCT_BY_ID[line.productId];
  return product ? product.price * line.qty : 0;
}

/**
 * Single source of truth for every number the shopper sees.
 * The cart, every checkout step and the confirmation all call this, so the
 * total can never change between screens.
 */
export function computeTotals(
  lines: CartLine[],
  promo: Promo | null = null,
  fees: FeeSchedule = FEES,
): Totals {
  const itemCount = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((sum, l) => sum + lineTotal(l), 0);

  const discount = promo
    ? Math.min(Math.round((subtotal * promo.value) / 100), promo.max)
    : 0;

  // An empty basket owes nothing — fees only apply to a real order.
  const delivery = itemCount > 0 ? fees.delivery : 0;
  const service = itemCount > 0 ? fees.service : 0;
  const total = subtotal - discount + delivery + service;
  const vatIncluded = Math.round((total * UAE_VAT_RATE) / (1 + UAE_VAT_RATE));

  return { itemCount, subtotal, discount, delivery, service, total, vatIncluded };
}

export function setLineQty(lines: CartLine[], productId: string, qty: number): CartLine[] {
  const clamped = Math.max(0, Math.min(99, Math.round(qty)));
  if (clamped === 0) return lines.filter((l) => l.productId !== productId);
  const exists = lines.some((l) => l.productId === productId);
  return exists
    ? lines.map((l) => (l.productId === productId ? { ...l, qty: clamped } : l))
    : [...lines, { productId, qty: clamped }];
}
