"use client";

import {
  PRODUCT_BY_ID,
  RETURNING_CUSTOMER,
  findSlot,
  findUsualSlot,
  formatMoney,
  nextAvailable,
  validateCard,
  type CardInput,
  type DeliverySlot,
  type PaymentMethod,
} from "@freshcart/core";
import { CreditCard, Lock, ShoppingBasket, Smartphone } from "lucide-react";
import { RadioGroup } from "radix-ui";
import { useEffect, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useDelayedFlag, useIsOffline } from "@/lib/hooks";
import { useLocale, useT } from "@/lib/prefs";
import { useNav } from "../nav";
import { BrandBadge, CardForm, EMPTY_CARD } from "../parts/card-form";
import { StepFooter, StepHeading } from "../parts/chrome";
import { OrderSummary } from "../parts/order-summary";
import { ProductThumb } from "../parts/product-thumb";
import { DeliveryReview, ReviewRow } from "../parts/review-rows";
import { RadioDot, SlotConflict, useReserveSlot } from "../parts/slot-bits";
import { useSlots } from "../slots-store";
import { useCheckout, useTotals } from "../store";
import { useValidatedForm } from "../use-form";
import { problemMessage, usePlaceOrder } from "../use-place-order";

/**
 * Returning-shopper express path: saved address, usual slot and saved card are
 * pre-filled, so the whole checkout is "Checkout" → "Pay". Everything stays
 * visible and changeable — speed without hiding anything.
 */
export function ReviewStep() {
  const t = useT();
  const locale = useLocale();
  const nav = useNav();
  const totals = useTotals();
  const promo = useCheckout((s) => s.promo);
  const lines = useCheckout((s) => s.lines);
  const slotId = useCheckout((s) => s.slotId);
  const holdUntil = useCheckout((s) => s.slotHoldUntil);
  const setSlot = useCheckout((s) => s.setSlot);
  const method = useCheckout((s) => s.paymentMethod);
  const setMethod = useCheckout((s) => s.setPaymentMethod);
  const setPersona = useCheckout((s) => s.setPersona);
  const { days, status, load } = useSlots();
  const { reserve, busy: reserving } = useReserveSlot();
  const { pay, processing, problem } = usePlaceOrder();
  const offline = useIsOffline();
  const busy = reserving || processing;
  const still = useDelayedFlag(processing, 4000);
  const [conflict, setConflict] = useState<DeliverySlot | null>(null);
  const card = RETURNING_CUSTOMER.savedCard;

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (problem) document.getElementById("pay-problem")?.focus();
  }, [problem]);

  // Pre-select Sara's usual slot (or the next free one) once times load.
  useEffect(() => {
    if (status !== "ready" || findSlot(days, slotId)) return;
    const pick = findUsualSlot(days, RETURNING_CUSTOMER.usualSlot) ?? nextAvailable(days);
    if (pick) setSlot(pick.id, null);
  }, [status, days, slotId, setSlot]);

  const form = useValidatedForm<CardInput>({
    initial: { ...EMPTY_CARD, name: card.holder },
    validate: (v) => validateCard(v),
    step: "review",
    order: ["number", "expiry", "cvc", "name"],
    summary: t.delivery.errorSummary,
  });

  const onPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (method === "card" && !form.submit()) return;
    if (!slotId) return;

    const held = holdUntil && new Date(holdUntil).getTime() > Date.now();
    if (!held) {
      const r = await reserve(slotId);
      if (!r.ok) {
        if (r.reason === "taken") {
          setConflict(r.slot);
          requestAnimationFrame(() => document.getElementById("slot-conflict")?.focus());
        }
        return;
      }
    }
    setConflict(null);

    const digits = form.values.number.replace(/\D/g, "");
    const labels: Record<PaymentMethod, string> = {
      "saved-card": `${t.payment.brands[card.brand]} •••• ${card.last4}`,
      "apple-pay": "Apple Pay",
      card: `${t.payment.brands.visa} •••• ${digits.slice(-4)}`,
    };
    await pay({ method, cardNumber: method === "card" ? digits : undefined, paymentLabel: labels[method] });
  };

  return (
    <form onSubmit={onPay} noValidate aria-labelledby="step-title">
      <StepHeading title={t.express.greeting(RETURNING_CUSTOMER.firstName)} sub={t.express.sub} />

      {conflict && (
        <div className="mb-6">
          <SlotConflict
            lost={conflict}
            selectedId={slotId}
            onPick={(alt) => {
              setSlot(alt.id, null);
            }}
          />
        </div>
      )}

      {status === "loading" && <div className="skeleton h-40 rounded-2xl" aria-busy="true" />}
      {status !== "loading" && (
        <DeliveryReview
          extra={
            <ReviewRow
              icon={<ShoppingBasket aria-hidden className="size-[18px]" />}
              label={t.cart.items(totals.itemCount)}
              onChange={() => nav.go("cart")}
              changeLabel={t.cart.title}
            >
              <div className="mt-1 flex -space-x-2 rtl:space-x-reverse">
                {lines.slice(0, 6).map((l) => {
                  const p = PRODUCT_BY_ID[l.productId];
                  return p ? <ProductThumb key={l.productId} product={p} size={36} className="rounded-full ring-2 ring-surface" /> : null;
                })}
                {lines.length > 6 && (
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-surface-sunken text-xs font-bold ring-2 ring-surface">
                    +{lines.length - 6}
                  </span>
                )}
              </div>
            </ReviewRow>
          }
        />
      )}

      {problem && (
        <div id="pay-problem" tabIndex={-1} className="mt-6 outline-none">
          <Banner tone={problem === "offline" ? "offline" : "danger"} title={t.payment.failedTitle} live="alert">
            {problemMessage(t, problem)}
          </Banner>
        </div>
      )}

      <fieldset className="mt-6">
        <legend className="mb-3 text-lg font-bold">{t.payment.payingWith}</legend>
        <RadioGroup.Root
          value={method}
          onValueChange={(v) => setMethod(v as PaymentMethod)}
          className="grid gap-2"
          dir={t.dir}
        >
          <MethodOption value="saved-card" checked={method === "saved-card"}>
            <BrandBadge brand={card.brand} />
            <span className="flex flex-col">
              <span className="font-semibold">{t.payment.savedCard(t.payment.brands[card.brand], card.last4)}</span>
              <span className="text-sm text-fg-muted">{t.payment.expires(card.expiry)}</span>
            </span>
          </MethodOption>
          <MethodOption value="apple-pay" checked={method === "apple-pay"}>
            <Smartphone aria-hidden className="size-5" />
            <span className="font-semibold">Apple Pay</span>
          </MethodOption>
          <MethodOption value="card" checked={method === "card"}>
            <CreditCard aria-hidden className="size-5" />
            <span className="font-semibold">{t.payment.useNewCard}</span>
          </MethodOption>
        </RadioGroup.Root>
        {method === "card" && (
          <div className="mt-4 animate-[rise-in_200ms_ease-out] rounded-2xl border border-border bg-surface p-4">
            <CardForm form={form} />
          </div>
        )}
      </fieldset>

      <div className="mt-6 rounded-2xl border border-border bg-surface p-5 lg:hidden">
        <OrderSummary totals={totals} promoCode={promo?.code} step="review" />
      </div>

      <button
        type="button"
        onClick={() => {
          setPersona("guest");
          nav.go("delivery");
        }}
        className="mt-4 inline-flex min-h-11 items-center text-[15px] font-semibold text-fg-muted underline underline-offset-4"
      >
        {t.express.notYou}
      </button>

      <StepFooter
        note={
          offline ? (
            <span className="font-medium text-warning">{t.payment.offline}</span>
          ) : still ? (
            <span role="status">{t.payment.stillProcessing}</span>
          ) : undefined
        }
      >
        <Button
          type="submit"
          size="lg"
          block
          loading={busy || status === "loading"}
          loadingLabel={reserving ? t.slot.reserving : status === "loading" ? t.common.loading : t.payment.processing}
        >
          <Lock aria-hidden className="size-[18px]" />
          <span className="tabular">{t.payment.pay(formatMoney(totals.total, locale))}</span>
        </Button>
      </StepFooter>
    </form>
  );
}

function MethodOption({ value, checked, children }: { value: PaymentMethod; checked: boolean; children: React.ReactNode }) {
  return (
    <RadioGroup.Item
      value={value}
      className={cn(
        "flex min-h-16 items-center gap-3 rounded-2xl border-[1.5px] bg-surface px-4 text-start transition-colors",
        checked ? "border-fg bg-accent-soft" : "border-border hover:border-fg",
      )}
    >
      {children}
      <span className="ms-auto">
        <RadioDot checked={checked} />
      </span>
    </RadioGroup.Item>
  );
}
