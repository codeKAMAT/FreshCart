"use client";

import { detectCardBrand, formatMoney, validateCard, type CardInput } from "@freshcart/core";
import { Lock } from "lucide-react";
import { useEffect } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { useDelayedFlag, useIsOffline } from "@/lib/hooks";
import { useLocale, useT } from "@/lib/prefs";
import { CardForm, EMPTY_CARD } from "../parts/card-form";
import { StepFooter, StepHeading, StepProgress } from "../parts/chrome";
import { DeliveryReview } from "../parts/review-rows";
import { useSlots } from "../slots-store";
import { useCheckout, useTotals } from "../store";
import { useValidatedForm } from "../use-form";
import { problemMessage, usePlaceOrder } from "../use-place-order";

const ORDER: (keyof CardInput)[] = ["number", "expiry", "cvc", "name"];

/**
 * The total on the Pay button is the same number the basket showed — no new
 * fees. "Pay" is never greyed out: tapping it with gaps points to the gap.
 */
export function PaymentStep() {
  const t = useT();
  const locale = useLocale();
  const totals = useTotals();
  const address = useCheckout((s) => s.address);
  const offline = useIsOffline();
  const loadSlots = useSlots((s) => s.load);
  const { pay, processing, problem } = usePlaceOrder();
  const stillProcessing = useDelayedFlag(processing, 4000);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  const form = useValidatedForm<CardInput>({
    initial: { ...EMPTY_CARD, name: address.fullName.toUpperCase() },
    validate: (v) => validateCard(v),
    step: "payment",
    order: ORDER,
    summary: t.delivery.errorSummary,
  });

  // After a decline, clear only the security code (as banks expect) and
  // move focus to the explanation so screen-reader users hear it.
  useEffect(() => {
    if (!problem) return;
    form.setValue("cvc", "");
    document.getElementById("pay-problem")?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem]);

  const brand = detectCardBrand(form.values.number);
  const payLabel = t.payment.pay(formatMoney(totals.total, locale));

  const onPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.submit()) return;
    const digits = form.values.number.replace(/\D/g, "");
    await pay({
      method: "card",
      cardNumber: digits,
      paymentLabel: `${t.payment.brands[brand]} •••• ${digits.slice(-4)}`,
    });
  };

  const onWallet = async () => {
    await pay({ method: "apple-pay", paymentLabel: "Apple Pay" });
  };

  return (
    <form onSubmit={onPay} noValidate aria-labelledby="step-title">
      <StepProgress />
      <StepHeading title={t.payment.title} />

      <DeliveryReview />

      {problem && (
        <div id="pay-problem" tabIndex={-1} className="mt-6 outline-none">
          <Banner tone={problem === "offline" ? "offline" : "danger"} title={t.payment.failedTitle} live="alert">
            {problemMessage(t, problem)}
          </Banner>
        </div>
      )}

      <section aria-label={t.payment.payingWith} className="mt-6">
        <Button variant="wallet" size="lg" block onClick={onWallet} disabled={processing}>
          {t.payment.applePay}
        </Button>
        <div className="my-5 flex items-center gap-3 text-sm text-fg-muted" aria-hidden>
          <span className="h-px flex-1 bg-border" />
          {t.payment.or}
          <span className="h-px flex-1 bg-border" />
        </div>
        <CardForm form={form} />
      </section>

      <p className="mt-5 flex items-start gap-2 text-sm text-fg-muted">
        <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t.payment.secure}
      </p>

      <StepFooter
        note={
          offline ? (
            <span className="font-medium text-warning">{t.payment.offline}</span>
          ) : stillProcessing ? (
            <span role="status">{t.payment.stillProcessing}</span>
          ) : undefined
        }
      >
        <Button type="submit" size="lg" block loading={processing} loadingLabel={t.payment.processing}>
          <Lock aria-hidden className="size-[18px]" />
          <span className="tabular">{payLabel}</span>
        </Button>
      </StepFooter>
    </form>
  );
}
