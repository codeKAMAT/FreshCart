"use client";

import {
  PRODUCT_BY_ID,
  RETURNING_CUSTOMER,
  computeTotals,
  formatMoney,
  generateSlots,
  lookupPromo,
  nextAvailable,
} from "@freshcart/core";
import { ArrowRight, Lock, Tag, Truck, X } from "lucide-react";
import { Collapsible } from "radix-ui";
import { useMemo, useState } from "react";
import { announce } from "@/components/ui/announcer";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { TextField } from "@/components/ui/field";
import { asset } from "@/lib/cn";
import { useLocale, useT } from "@/lib/prefs";
import { analytics } from "@/lib/services";
import { slotLabel } from "../format";
import { useNav } from "../nav";
import { StepFooter, StepHeading } from "../parts/chrome";
import { OrderSummary } from "../parts/order-summary";
import { ProductThumb } from "../parts/product-thumb";
import { useCheckout, useTotals } from "../store";

export function CartStep() {
  const t = useT();
  const locale = useLocale();
  const nav = useNav();
  const lines = useCheckout((s) => s.lines);
  const persona = useCheckout((s) => s.persona);
  const promo = useCheckout((s) => s.promo);
  const setQty = useCheckout((s) => s.setQty);
  const removeLine = useCheckout((s) => s.removeLine);
  const startCheckout = useCheckout((s) => s.startCheckout);
  const totals = useTotals();

  // Earliest delivery, shown before checkout so time isn't a surprise either.
  const earliest = useMemo(() => nextAvailable(generateSlots(new Date())), []);

  if (lines.length === 0) return <EmptyCart />;

  const onCheckout = () => {
    startCheckout();
    analytics.track({ name: "checkout_started", persona, itemCount: totals.itemCount, total: totals.total });
    nav.complete();
    nav.next();
  };

  return (
    <>
      <StepHeading title={t.cart.title} sub={t.cart.items(totals.itemCount)} />

      {earliest && (
        <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-2 text-sm font-semibold text-fg">
          <Truck aria-hidden className="size-4" />
          {t.cart.earliest(slotLabel(earliest, locale, t))}
        </p>
      )}

      <ul className="divide-y divide-border rounded-2xl border border-border bg-surface px-4">
        {lines.map((line) => {
          const p = PRODUCT_BY_ID[line.productId];
          if (!p) return null;
          const name = p.name[locale];
          return (
            <li key={line.productId} className="flex items-center gap-3 py-3.5 animate-[rise-in_240ms_ease-out]">
              <ProductThumb product={p} size={60} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold leading-tight">{name}</p>
                <p className="text-sm text-fg-muted">{p.unit[locale]}</p>
                <p className="tabular mt-0.5 text-[15px] font-bold">{formatMoney(p.price * line.qty, locale)}</p>
              </div>
              <QuantityControl
                name={name}
                qty={line.qty}
                onChange={(q) => {
                  setQty(line.productId, q);
                  announce(t.cart.qtyStatus(name, q));
                  analytics.track({ name: "cart_qty_changed", productId: line.productId, qty: q });
                }}
                onRemove={() => {
                  removeLine(line.productId);
                  analytics.track({ name: "cart_item_removed", productId: line.productId });
                }}
              />
            </li>
          );
        })}
      </ul>

      <PromoCode />

      <div className="mt-6 rounded-2xl border border-border bg-surface p-5 lg:hidden">
        <OrderSummary totals={totals} promoCode={promo?.code} step="cart" />
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-sm text-fg-muted">
        <Lock aria-hidden className="size-3.5" />
        {t.cart.secure}
      </p>

      <StepFooter showTotal={false}>
        <Button
          size="lg"
          block
          onClick={onCheckout}
          iconEnd={<ArrowRight aria-hidden className="rtl-flip size-5" />}
        >
          <span>{t.cart.checkout}</span>
          <span aria-hidden className="opacity-50">·</span>
          <span className="tabular">{formatMoney(totals.total, locale)}</span>
        </Button>
        <Button variant="link" block className="mt-1 text-[15px] font-semibold text-fg-muted">
          {t.cart.continueShopping}
        </Button>
      </StepFooter>
    </>
  );
}

function QuantityControl(props: { name: string; qty: number; onChange: (q: number) => void; onRemove: () => void }) {
  const t = useT();
  return (
    <QuantityStepper
      {...props}
      labels={{
        increase: t.cart.increase(props.name),
        decrease: t.cart.decrease(props.name),
        remove: t.cart.remove(props.name),
        quantity: t.cart.qtyStatus(props.name, props.qty),
      }}
    />
  );
}

/**
 * The old promo field sat above the total and pulled attention (and sent
 * people off hunting for codes). Now it's a quiet, collapsed link.
 */
function PromoCode() {
  const t = useT();
  const locale = useLocale();
  const promo = useCheckout((s) => s.promo);
  const setPromo = useCheckout((s) => s.setPromo);
  const lines = useCheckout((s) => s.lines);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();

  if (promo) {
    const saved = computeTotals(lines, promo).discount;
    return (
      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-success-soft px-4 py-2" role="status">
        <p className="flex items-center gap-2 text-[15px] font-semibold text-success">
          <Tag aria-hidden className="size-4" />
          {t.cart.promoApplied(promo.code)} · <span className="tabular">−{formatMoney(saved, locale)}</span>
        </p>
        <button
          type="button"
          onClick={() => setPromo(null)}
          className="-me-2 inline-flex size-11 items-center justify-center rounded-full text-fg-muted hover:bg-surface"
          aria-label={t.cart.promoRemove}
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
    );
  }

  const apply = () => {
    const r = lookupPromo(code);
    analytics.track({ name: "promo_attempted", ok: r.ok, reason: r.ok ? undefined : r.reason });
    if (r.ok) {
      setPromo(r.promo);
      setError(undefined);
      setCode("");
    } else {
      setError(t.cart.promoErrors[r.reason]);
    }
  };

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="mt-4">
      <Collapsible.Trigger className="inline-flex min-h-11 items-center gap-2 rounded-full text-[15px] font-semibold underline decoration-1 underline-offset-4 hover:decoration-2">
        <Tag aria-hidden className="size-4" />
        {t.cart.promoToggle}
      </Collapsible.Trigger>
      <Collapsible.Content className="data-[state=open]:animate-[rise-in_200ms_ease-out]">
        <form
          className="mt-2 flex items-start gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
          noValidate
        >
          <TextField
            label={t.cart.promoLabel}
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              if (error) setError(undefined);
            }}
            error={error}
            hint={t.cart.promoTry}
            optionalLabel={t.common.optional}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="done"
            containerClassName="flex-1"
          />
          <Button type="submit" variant="secondary" size="lg" className="mt-[30px] h-14 rounded-md">
            {t.cart.promoApply}
          </Button>
        </form>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

function EmptyCart() {
  const t = useT();
  const locale = useLocale();
  const persona = useCheckout((s) => s.persona);
  const reorderLast = useCheckout((s) => s.reorderLast);
  const last = computeTotals(RETURNING_CUSTOMER.lastOrderLines);

  return (
    <div className="flex flex-col items-center py-10 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/img/cart.png")} alt="" width={140} height={140} className="mb-6 drop-shadow-[0_18px_24px_rgb(0_0_0/0.15)]" />
      <h1 id="step-title" tabIndex={-1} className="font-wide text-[28px] font-extrabold outline-none">
        {t.cart.emptyTitle}
      </h1>
      <p className="mt-2 max-w-xs text-fg-muted">{t.cart.emptyBody}</p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3">
        {persona === "returning" && (
          <Button
            size="lg"
            block
            onClick={() => {
              reorderLast();
              announce(t.cart.items(last.itemCount));
              analytics.track({ name: "cart_reordered", itemCount: last.itemCount });
            }}
          >
            <span className="flex flex-col items-center leading-tight">
              <span>{t.cart.reorder}</span>
              <span className="text-xs font-medium opacity-75">
                {t.cart.reorderMeta(last.itemCount, formatMoney(last.subtotal, locale))}
              </span>
            </span>
          </Button>
        )}
        <Button size="lg" variant={persona === "returning" ? "secondary" : "primary"} block>
          {t.cart.browse}
        </Button>
      </div>
    </div>
  );
}
