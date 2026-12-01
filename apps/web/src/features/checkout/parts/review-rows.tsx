"use client";

import { findSlot } from "@freshcart/core";
import { Clock, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { useLocale, useT } from "@/lib/prefs";
import { addressLines, formatTime, slotLabel } from "../format";
import { useNav } from "../nav";
import { useSlots } from "../slots-store";
import { useCheckout } from "../store";

export function ReviewRow({
  icon,
  label,
  children,
  onChange,
  changeLabel,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  onChange?: () => void;
  changeLabel?: string;
}) {
  const t = useT();
  return (
    <div className="flex items-start gap-3 py-4">
      <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-fg">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-fg-muted">{label}</p>
        <div className="mt-0.5 font-semibold leading-snug">{children}</div>
      </div>
      {onChange && (
        <button
          type="button"
          onClick={onChange}
          className="-me-2 -mt-1 inline-flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold underline decoration-1 underline-offset-4 hover:bg-surface-sunken hover:decoration-2"
          aria-label={changeLabel ? `${t.common.change}: ${changeLabel}` : t.common.change}
        >
          {t.common.change}
        </button>
      )}
    </div>
  );
}

/** "Deliver to" + "Delivery time" with one-tap Change links. */
export function DeliveryReview({ extra }: { extra?: ReactNode }) {
  const t = useT();
  const locale = useLocale();
  const nav = useNav();
  const address = useCheckout((s) => s.address);
  const slotId = useCheckout((s) => s.slotId);
  const holdUntil = useCheckout((s) => s.slotHoldUntil);
  const days = useSlots((s) => s.days);
  const slot = findSlot(days, slotId);
  const [line1, line2] = addressLines(address, t);

  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-surface px-4">
      <ReviewRow
        icon={<MapPin aria-hidden className="size-[18px]" />}
        label={t.payment.deliverTo}
        onChange={() => nav.go("delivery")}
        changeLabel={t.payment.deliverTo}
      >
        <p>{line1}</p>
        <p className="font-normal text-fg-muted">{line2}</p>
      </ReviewRow>
      <ReviewRow
        icon={<Clock aria-hidden className="size-[18px]" />}
        label={t.payment.deliveryTime}
        onChange={() => nav.go("slot")}
        changeLabel={t.payment.deliveryTime}
      >
        {slot ? <p className="tabular">{slotLabel(slot, locale, t)}</p> : <p className="text-fg-muted">—</p>}
        {holdUntil && slot && (
          <p className="mt-0.5 text-sm font-normal text-success">{t.slot.hold(formatTime(holdUntil, locale))}</p>
        )}
      </ReviewRow>
      {extra}
    </div>
  );
}
