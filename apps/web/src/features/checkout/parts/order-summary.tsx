"use client";

import { formatMoney, type Totals } from "@freshcart/core";
import { Info } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import { useLocale, useT } from "@/lib/prefs";
import { analytics } from "@/lib/services";
import type { CheckoutStep } from "@freshcart/core";

/**
 * The same breakdown on every screen — delivery and service fees are visible
 * from the basket onwards, with a plain-language explanation one tap away.
 */
export function OrderSummary({
  totals,
  promoCode,
  step,
  className,
  compact,
}: {
  totals: Totals;
  promoCode?: string | null;
  step: CheckoutStep;
  className?: string;
  compact?: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const m = (v: number) => formatMoney(v, locale);

  const row = "flex items-baseline justify-between gap-4 py-1.5";
  return (
    <section aria-label={t.summary.title} className={cn("text-[15px]", className)}>
      {!compact && <h2 className="mb-2 text-lg font-bold">{t.summary.title}</h2>}
      <dl>
        <div className={row}>
          <dt className="text-fg-muted">{t.summary.subtotal(totals.itemCount)}</dt>
          <dd className="tabular font-medium">{m(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 && promoCode && (
          <div className={row}>
            <dt className="text-success">{t.summary.discount(promoCode)}</dt>
            <dd className="tabular font-medium text-success">−{m(totals.discount)}</dd>
          </div>
        )}
        <div className={row}>
          <dt className="text-fg-muted">{t.summary.delivery}</dt>
          <dd className="tabular font-medium">{m(totals.delivery)}</dd>
        </div>
        <div className={row}>
          <dt className="text-fg-muted">{t.summary.service}</dt>
          <dd className="tabular font-medium">{m(totals.service)}</dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-border pt-3">
          <dt className="text-lg font-bold">{t.summary.total}</dt>
          <dd className="tabular text-xl font-extrabold">{m(totals.total)}</dd>
        </div>
      </dl>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-sm text-fg-muted">{t.common.vatIncluded(m(totals.vatIncluded))}</p>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            analytics.track({ name: "fee_explainer_opened", step });
          }}
          className="-me-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-semibold underline decoration-1 underline-offset-4 hover:decoration-2"
        >
          <Info aria-hidden className="size-4" />
          {t.summary.feeInfo}
        </button>
      </div>

      <Sheet open={open} onOpenChange={setOpen} title={t.summary.feeTitle} closeLabel={t.common.close}>
        <dl className="space-y-4">
          <div className="rounded-lg bg-surface-sunken p-4">
            <dt className="flex justify-between font-bold">
              <span>{t.summary.delivery}</span>
              <span className="tabular">{m(totals.delivery)}</span>
            </dt>
            <dd className="mt-1 text-[15px] text-fg-muted">{t.summary.deliveryExplain}</dd>
          </div>
          <div className="rounded-lg bg-surface-sunken p-4">
            <dt className="flex justify-between font-bold">
              <span>{t.summary.service}</span>
              <span className="tabular">{m(totals.service)}</span>
            </dt>
            <dd className="mt-1 text-[15px] text-fg-muted">{t.summary.serviceExplain}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-lg bg-accent-soft p-4 text-[15px] font-medium text-fg">{t.summary.feesFinal}</p>
      </Sheet>
    </section>
  );
}
