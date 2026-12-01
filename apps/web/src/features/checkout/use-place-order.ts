"use client";

import { OfflineError, computeTotals, findSlot, type Order, type PayFailure, type PaymentMethod } from "@freshcart/core";
import { useCallback, useRef, useState } from "react";
import { announce } from "@/components/ui/announcer";
import { useT } from "@/lib/prefs";
import { analytics, api } from "@/lib/services";
import { useNav } from "./nav";
import { useSlots } from "./slots-store";
import { useCheckout } from "./store";

export type PayProblem = PayFailure | "offline";

/**
 * Pays, builds the order and moves to confirmation with `replace`, so the
 * browser back button can never resubmit a paid order.
 */
export function usePlaceOrder() {
  const t = useT();
  const nav = useNav();
  const [processing, setProcessing] = useState(false);
  const [problem, setProblem] = useState<PayProblem | null>(null);
  const attempts = useRef(0);

  const pay = useCallback(
    async (input: { method: PaymentMethod; cardNumber?: string; paymentLabel: string }) => {
      const s = useCheckout.getState();
      const totals = computeTotals(s.lines, s.promo);
      const slot = findSlot(useSlots.getState().days, s.slotId);
      if (!slot) return false;

      attempts.current += 1;
      setProblem(null);
      setProcessing(true);
      announce(t.payment.processing);
      analytics.track({ name: "payment_submitted", method: input.method, attempt: attempts.current });

      try {
        const r = await api.pay({ amount: totals.total, method: input.method, cardNumber: input.cardNumber });
        if (!r.ok) {
          setProblem(r.reason);
          analytics.track({ name: "payment_failed", reason: r.reason, attempt: attempts.current });
          return false;
        }
        // Edit cut-off: 10 pm the night before; same-day slots get 2h before start.
        const slotStart = new Date(`${slot.date}T${String(slot.startHour).padStart(2, "0")}:00:00`);
        const nightBefore = new Date(slotStart);
        nightBefore.setDate(nightBefore.getDate() - 1);
        nightBefore.setHours(22, 0, 0, 0);
        const cutoff = nightBefore.getTime() > Date.now() + 3_600_000 ? nightBefore.getTime() : slotStart.getTime() - 2 * 3_600_000;
        const editableUntil = new Date(Math.max(cutoff, Date.now() + 30 * 60_000));
        const order: Order = {
          id: r.orderId,
          placedAt: new Date().toISOString(),
          lines: s.lines,
          totals,
          slot,
          address: s.address,
          paymentLabel: input.paymentLabel,
          editableUntil: editableUntil.toISOString(),
        };
        s.placeOrder(order);
        analytics.track({
          name: "order_placed",
          orderId: order.id,
          total: totals.total,
          msFromStart: s.startedAt ? Date.now() - s.startedAt : 0,
          persona: s.persona,
          express: nav.step === "review",
        });
        nav.complete();
        nav.go("confirmation", { replace: true });
        if ("vibrate" in navigator) navigator.vibrate?.(18);
        return true;
      } catch (e) {
        const reason: PayProblem = e instanceof OfflineError ? "offline" : "network";
        setProblem(reason);
        analytics.track({ name: "payment_failed", reason, attempt: attempts.current });
        return false;
      } finally {
        setProcessing(false);
      }
    },
    [nav, t],
  );

  return { pay, processing, problem, clearProblem: () => setProblem(null) };
}

export function problemMessage(t: ReturnType<typeof useT>, p: PayProblem): string {
  if (p === "offline") return t.payment.offline;
  return t.payment[p];
}
