/**
 * Typed analytics events. The schema doubles as the analytics plan: each
 * event exists to answer a specific funnel question (see docs/analytics-plan.md).
 * In the prototype events go to an in-memory bus that the demo panel shows live.
 */
export type CheckoutStep = "cart" | "delivery" | "slot" | "payment" | "review" | "confirmation";

export type AnalyticsEvent =
  | { name: "checkout_viewed"; step: CheckoutStep; persona: "returning" | "guest" }
  | { name: "cart_qty_changed"; productId: string; qty: number }
  | { name: "cart_item_removed"; productId: string }
  | { name: "cart_item_restored"; productId: string }
  | { name: "cart_reordered"; itemCount: number }
  | { name: "promo_attempted"; ok: boolean; reason?: string }
  | { name: "fee_explainer_opened"; step: CheckoutStep }
  | { name: "checkout_started"; persona: "returning" | "guest"; itemCount: number; total: number }
  | { name: "step_completed"; step: CheckoutStep; ms: number }
  | { name: "field_error_shown"; step: CheckoutStep; field: string; error: string }
  | { name: "slot_selected"; dayOffset: number; startHour: number; status: string }
  | { name: "slot_conflict"; slotId: string }
  | { name: "payment_submitted"; method: string; attempt: number }
  | { name: "payment_failed"; reason: string; attempt: number }
  | { name: "order_placed"; orderId: string; total: number; msFromStart: number; persona: "returning" | "guest"; express: boolean }
  | { name: "tracking_viewed"; orderId: string }
  | { name: "checkout_backgrounded"; step: CheckoutStep }
  | { name: "checkout_resumed"; step: CheckoutStep; awayMs: number }
  | { name: "account_created_post_purchase" };

export interface TrackedEvent {
  id: number;
  at: number;
  event: AnalyticsEvent;
}

type Listener = (e: TrackedEvent) => void;

export function createAnalytics(maxBuffer = 60) {
  const buffer: TrackedEvent[] = [];
  const listeners = new Set<Listener>();
  let seq = 0;

  return {
    track(event: AnalyticsEvent) {
      const entry: TrackedEvent = { id: ++seq, at: Date.now(), event };
      buffer.unshift(entry);
      buffer.length = Math.min(buffer.length, maxBuffer);
      listeners.forEach((l) => l(entry));
    },
    subscribe(l: Listener) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    recent: () => buffer.slice(),
    clear() {
      buffer.length = 0;
    },
  };
}

export type Analytics = ReturnType<typeof createAnalytics>;
