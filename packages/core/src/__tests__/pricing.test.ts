import { describe, expect, it } from "vitest";
import { FEES, PROMOS, SAMPLE_CART } from "../catalog";
import { aed, formatMoney } from "../money";
import { computeTotals, lookupPromo, setLineQty } from "../pricing";

describe("computeTotals", () => {
  it("always includes delivery and service fees for a non-empty basket", () => {
    const t = computeTotals([{ productId: "milk", qty: 1 }]);
    expect(t.delivery).toBe(FEES.delivery);
    expect(t.service).toBe(FEES.service);
    expect(t.total).toBe(aed(11.5) + aed(15) + aed(5));
  });

  it("charges nothing for an empty basket", () => {
    const t = computeTotals([]);
    expect(t).toMatchObject({ itemCount: 0, subtotal: 0, delivery: 0, service: 0, total: 0 });
  });

  it("uses integer fils so totals never drift", () => {
    const t = computeTotals([{ productId: "banana", qty: 3 }]); // 3 × 6.95
    expect(t.subtotal).toBe(2085);
    expect(Number.isInteger(t.total)).toBe(true);
  });

  it("applies a percentage promo with a cap", () => {
    const promo = PROMOS[0]!; // FRESH10, capped at AED 30
    const small = computeTotals([{ productId: "milk", qty: 2 }], promo);
    expect(small.discount).toBe(Math.round(aed(23) * 0.1));
    const big = computeTotals([{ productId: "cheese", qty: 20 }], promo);
    expect(big.discount).toBe(aed(30));
  });

  it("reports the VAT already included in the total (5%)", () => {
    const t = computeTotals(SAMPLE_CART);
    expect(t.vatIncluded).toBe(Math.round((t.total * 0.05) / 1.05));
  });
});

describe("lookupPromo", () => {
  it("is case- and whitespace-insensitive", () => {
    expect(lookupPromo("  fresh10 ").ok).toBe(true);
  });
  it("distinguishes unknown from expired codes so the message can be specific", () => {
    expect(lookupPromo("NOPE")).toEqual({ ok: false, reason: "unknown" });
    expect(lookupPromo("WELCOME20")).toEqual({ ok: false, reason: "expired" });
    expect(lookupPromo("")).toEqual({ ok: false, reason: "empty" });
  });
});

describe("setLineQty", () => {
  it("removes a line at zero and clamps to 99", () => {
    const lines = [{ productId: "milk", qty: 1 }];
    expect(setLineQty(lines, "milk", 0)).toEqual([]);
    expect(setLineQty(lines, "milk", 500)[0]!.qty).toBe(99);
    expect(setLineQty(lines, "eggs", 2)).toHaveLength(2);
  });
});

describe("formatMoney", () => {
  it("formats AED in both locales with Western digits", () => {
    expect(formatMoney(18250, "en")).toMatch(/AED\s?182\.50/);
    expect(formatMoney(18250, "ar")).toContain("182.50");
  });
});

describe("Arabic plurals", () => {
  it("uses the right CLDR form", async () => {
    const { ar } = await import("../i18n/ar");
    expect(ar.cart.items(1)).toBe("منتج واحد");
    expect(ar.cart.items(2)).toBe("منتجان");
    expect(ar.cart.items(5)).toBe("5 منتجات");
    expect(ar.cart.items(11)).toBe("11 منتجًا");
  });
});
