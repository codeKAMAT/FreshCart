"use client";

import {
  TEST_CARDS,
  detectCardBrand,
  errorMessage,
  formatCardNumber,
  formatCvc,
  formatExpiry,
  type CardBrand,
  type CardInput,
} from "@freshcart/core";
import { CreditCard } from "lucide-react";
import { TextField } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/prefs";
import type { useValidatedForm } from "../use-form";

export function BrandBadge({ brand, className }: { brand: CardBrand; className?: string }) {
  const t = useT();
  if (brand === "unknown") return <CreditCard aria-hidden className={cn("size-5 text-fg-subtle", className)} />;
  const styles: Record<Exclude<CardBrand, "unknown">, string> = {
    visa: "bg-[#1A1F71] text-white italic",
    mastercard: "bg-[#252525] text-[#FFB600]",
    amex: "bg-[#2E77BC] text-white",
  };
  return (
    <span
      className={cn("inline-flex h-6 items-center rounded-[5px] px-1.5 text-[11px] font-black uppercase tracking-wide", styles[brand], className)}
    >
      {t.payment.brands[brand]}
    </span>
  );
}

/**
 * Card number formatted in groups as you type, numeric keypad everywhere,
 * autocomplete tokens so the phone can offer a saved card. The CVC is the
 * only thing cleared after a failed attempt.
 */
export function CardForm({ form }: { form: ReturnType<typeof useValidatedForm<CardInput>> }) {
  const t = useT();
  const brand = detectCardBrand(form.values.number);
  const amex = brand === "amex";
  const err = (f: keyof CardInput) => errorMessage(t, form.shown(f), f, { amex });

  return (
    <div className="space-y-5">
      <TextField
        ref={form.register("number")}
        label={t.payment.cardNumber}
        value={form.values.number}
        onChange={(e) => form.setValue("number", formatCardNumber(e.target.value))}
        onBlur={() => form.blur("number")}
        error={err("number")}
        valid={form.isValid("number")}
        adornment={<BrandBadge brand={brand} />}
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="1234 5678 9012 3456"
        enterKeyHint="next"
        dir="ltr"
        className="tabular tracking-wide"
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          ref={form.register("expiry")}
          label={t.payment.expiry}
          value={form.values.expiry}
          onChange={(e) => form.setValue("expiry", formatExpiry(e.target.value, form.values.expiry))}
          onBlur={() => form.blur("expiry")}
          error={err("expiry")}
          valid={form.isValid("expiry")}
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM / YY"
          enterKeyHint="next"
          dir="ltr"
          className="tabular"
        />
        <TextField
          ref={form.register("cvc")}
          label={t.payment.cvc}
          hint={amex ? t.payment.cvcHintAmex : t.payment.cvcHint}
          value={form.values.cvc}
          onChange={(e) => form.setValue("cvc", formatCvc(e.target.value, brand))}
          onBlur={() => form.blur("cvc")}
          error={err("cvc")}
          valid={form.isValid("cvc")}
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder={amex ? "1234" : "123"}
          enterKeyHint="next"
          dir="ltr"
          className="tabular"
        />
      </div>
      <TextField
        ref={form.register("name")}
        label={t.payment.cardName}
        value={form.values.name}
        onChange={(e) => form.setValue("name", e.target.value)}
        onBlur={() => form.blur("name")}
        error={err("name")}
        valid={form.isValid("name")}
        autoComplete="cc-name"
        autoCapitalize="characters"
        spellCheck={false}
        enterKeyHint="done"
      />
      <div className="rounded-lg bg-surface-sunken p-3 text-[13px] text-fg-muted">
        <p>{t.payment.testCards}</p>
        <div className="mt-1 flex flex-wrap gap-x-4">
          <button
            type="button"
            className="min-h-11 font-semibold text-fg underline underline-offset-4"
            onClick={() =>
              form.setAll({ number: formatCardNumber(TEST_CARDS.success), expiry: "12 / 30", cvc: "123", name: form.values.name || "SARA HADDAD" })
            }
          >
            Fill success card
          </button>
          <button
            type="button"
            className="min-h-11 font-semibold text-fg underline underline-offset-4"
            onClick={() =>
              form.setAll({ number: formatCardNumber(TEST_CARDS.declined), expiry: "12 / 30", cvc: "123", name: form.values.name || "SARA HADDAD" })
            }
          >
            Fill declined card
          </button>
        </div>
      </div>
    </div>
  );
}

export const EMPTY_CARD: CardInput = { number: "", expiry: "", cvc: "", name: "" };
