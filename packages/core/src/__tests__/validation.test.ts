import { describe, expect, it } from "vitest";
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  formatUaeMobile,
  luhn,
  normalizeUaeMobile,
  validateAddress,
  validateCard,
  validateCardNumber,
  validateEmail,
  validateExpiry,
} from "../validation";
import { RETURNING_CUSTOMER } from "../catalog";

describe("UAE mobile numbers", () => {
  it.each([
    ["050 123 4567", "+971501234567"],
    ["0501234567", "+971501234567"],
    ["+971 55 123 4567", "+971551234567"],
    ["00971 52 123 4567", "+971521234567"],
    ["561234567", "+971561234567"],
  ])("accepts %s", (input, expected) => {
    expect(normalizeUaeMobile(input)).toBe(expected);
  });

  it.each(["04 123 4567", "050 123", "+44 7700 900123"])("rejects %s", (input) => {
    expect(normalizeUaeMobile(input)).toBeNull();
  });

  it("formats as the user types", () => {
    expect(formatUaeMobile("0501234567")).toBe("050 123 4567");
    expect(formatUaeMobile("0501")).toBe("050 1");
  });
});

describe("email", () => {
  it("catches common typos without rejecting real addresses", () => {
    expect(validateEmail("sara@example.ae")).toBeNull();
    expect(validateEmail("sara.h+groceries@mail.co.uk")).toBeNull();
    expect(validateEmail("sara@example")).toBe("emailFormat");
    expect(validateEmail("")).toBe("required");
  });
});

describe("address", () => {
  it("passes a complete returning-customer address", () => {
    expect(validateAddress(RETURNING_CUSTOMER.address, { requireContact: true })).toEqual({});
  });
  it("returns one specific key per missing field", () => {
    const e = validateAddress(
      { ...RETURNING_CUSTOMER.address, area: "", building: " ", unit: "", phone: "123" },
      { requireContact: true },
    );
    expect(e).toEqual({ area: "areaRequired", building: "buildingRequired", unit: "unitRequired", phone: "phoneUae" });
  });
});

describe("cards", () => {
  it("detects brands", () => {
    expect(detectCardBrand("4242")).toBe("visa");
    expect(detectCardBrand("5555")).toBe("mastercard");
    expect(detectCardBrand("2221")).toBe("mastercard");
    expect(detectCardBrand("3782")).toBe("amex");
  });

  it("validates with Luhn and gives distinct reasons", () => {
    expect(luhn("4242424242424242")).toBe(true);
    expect(validateCardNumber("4242 4242 4242 4242")).toBeNull();
    expect(validateCardNumber("4242 4242")).toBe("cardIncomplete");
    expect(validateCardNumber("4242 4242 4242 4241")).toBe("cardInvalid");
  });

  it("formats numbers in groups, Amex 4-6-5", () => {
    expect(formatCardNumber("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(formatCardNumber("378282246310005")).toBe("3782 822463 10005");
  });

  it("validates expiry through the end of the month", () => {
    const now = new Date(2026, 10, 30); // 30 Nov 2026
    expect(validateExpiry("11 / 26", now)).toBeNull();
    expect(validateExpiry("10 / 26", now)).toBe("expiryPast");
    expect(validateExpiry("13 / 27", now)).toBe("expiryMonth");
    expect(validateExpiry("1", now)).toBe("expiryFormat");
  });

  it("auto-formats expiry and lets backspace through the separator", () => {
    expect(formatExpiry("9")).toBe("09 / ");
    expect(formatExpiry("12")).toBe("12 / ");
    expect(formatExpiry("1228")).toBe("12 / 28");
    expect(formatExpiry("12 /", "12 / ")).toBe("1");
  });

  it("requires a 4-digit CVC for Amex", () => {
    const e = validateCard(
      { number: "378282246310005", expiry: "12 / 30", cvc: "123", name: "S H" },
      new Date(2026, 10, 30),
    );
    expect(e).toEqual({ cvc: "cvcLength" });
  });
});
