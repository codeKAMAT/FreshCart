"use client";

import {
  OfflineError,
  findSlot,
  formatSlotWindow,
  nearestAlternatives,
  type DeliverySlot,
} from "@freshcart/core";
import { Clock } from "lucide-react";
import { useCallback, useState } from "react";
import { announce } from "@/components/ui/announcer";
import { Banner } from "@/components/ui/banner";
import { cn } from "@/lib/cn";
import { useLocale, useT } from "@/lib/prefs";
import { analytics, api } from "@/lib/services";
import { formatTime, slotLabel } from "../format";
import { useSlots } from "../slots-store";
import { useCheckout } from "../store";

export type ReserveOutcome = { ok: true } | { ok: false; reason: "taken"; slot: DeliverySlot } | { ok: false; reason: "offline" | "unknown" };

/**
 * Reserves a slot and holds it for 15 minutes, so it can't sell out while
 * Sara types her card details (the old flow failed *after* selection).
 */
export function useReserveSlot() {
  const t = useT();
  const locale = useLocale();
  const setSlot = useCheckout((s) => s.setSlot);
  const [busy, setBusy] = useState(false);

  const reserve = useCallback(
    async (slotId: string): Promise<ReserveOutcome> => {
      const { days, replace } = useSlots.getState();
      const slot = findSlot(days, slotId);
      if (!slot) return { ok: false, reason: "unknown" };
      setBusy(true);
      try {
        const r = await api.reserveSlot(slotId, days);
        if (r.ok) {
          setSlot(slotId, r.holdUntil);
          announce(t.slot.hold(formatTime(r.holdUntil, locale)));
          return { ok: true };
        }
        replace(r.days);
        setSlot(null);
        analytics.track({ name: "slot_conflict", slotId });
        return { ok: false, reason: "taken", slot };
      } catch (e) {
        return { ok: false, reason: e instanceof OfflineError ? "offline" : "unknown" };
      } finally {
        setBusy(false);
      }
    },
    [locale, setSlot, t],
  );

  return { reserve, busy };
}

/** "That slot just filled up" + the three closest free alternatives. */
export function SlotConflict({
  lost,
  selectedId,
  onPick,
  id = "slot-conflict",
}: {
  lost: DeliverySlot;
  selectedId: string | null;
  onPick: (slot: DeliverySlot) => void;
  id?: string;
}) {
  const t = useT();
  const locale = useLocale();
  const days = useSlots((s) => s.days);
  const alternatives = nearestAlternatives(days, lost, 3);

  return (
    <div id={id} tabIndex={-1} className="outline-none">
      <Banner tone="warning" title={t.slot.conflictTitle} live="alert">
        <p>
          <s className="tabular">{slotLabel(lost, locale, t)}</s>
        </p>
        <p className="mt-1">{t.slot.conflictBody}</p>
      </Banner>
      <div role="radiogroup" aria-label={t.slot.conflictTitle} className="mt-3 grid gap-2">
        {alternatives.map((alt) => {
          const checked = selectedId === alt.id;
          return (
            <button
              key={alt.id}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => onPick(alt)}
              className={cn(
                "flex min-h-14 items-center justify-between gap-3 rounded-xl border-[1.5px] bg-surface px-4 text-start transition-colors",
                checked ? "border-fg bg-accent-soft" : "border-border hover:border-fg",
              )}
            >
              <span className="flex items-center gap-2 font-semibold">
                <Clock aria-hidden className="size-4 text-fg-muted" />
                {slotLabel(alt, locale, t)}
              </span>
              <RadioDot checked={checked} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        checked ? "border-fg bg-fg" : "border-border-strong",
      )}
    >
      <span className={cn("size-2.5 rounded-full bg-accent transition-transform duration-200", checked ? "scale-100" : "scale-0")} />
    </span>
  );
}

export function SlotWindow({ slot }: { slot: DeliverySlot }) {
  const locale = useLocale();
  return <span className="tabular">{formatSlotWindow(slot, locale)}</span>;
}
