import { generateSlots, markSlotFull } from "./slots";
import type { DeliveryDay, Fils, PaymentMethod } from "./types";

export type NetworkMode = "normal" | "slow" | "offline";
export type PaymentOutcome = "approve" | "decline";

/** Knobs the demo panel can turn to show every edge case on purpose. */
export interface Scenario {
  network: NetworkMode;
  payment: PaymentOutcome;
  /** The chosen slot sells out at the moment the shopper confirms it. */
  slotRace: boolean;
}

export const DEFAULT_SCENARIO: Scenario = { network: "normal", payment: "approve", slotRace: false };

export class OfflineError extends Error {
  constructor() {
    super("offline");
    this.name = "OfflineError";
  }
}

export type PayFailure = "declined" | "insufficient" | "network";
export type PayResult = { ok: true; orderId: string } | { ok: false; reason: PayFailure };
export type ReserveResult =
  | { ok: true; holdUntil: string }
  | { ok: false; reason: "taken"; days: DeliveryDay[] };

/** Stripe-style test numbers so reviewers can trigger outcomes by typing. */
export const TEST_CARDS = {
  success: "4242424242424242",
  declined: "4000000000000002",
  insufficient: "4000000000009995",
} as const;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const HOLD_MINUTES = 15;

function orderId(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `FC-${n}`;
}

/**
 * A fake backend with realistic latency. `isOnline` lets the UI pass in the
 * real `navigator.onLine` so genuine offline also behaves correctly.
 */
export function createMockApi(getScenario: () => Scenario, isOnline: () => boolean = () => true) {
  const raced = new Set<string>();

  async function call<T>(baseMs: number, fn: () => T): Promise<T> {
    const { network } = getScenario();
    if (network === "offline" || !isOnline()) {
      await sleep(300);
      throw new OfflineError();
    }
    const jitter = Math.random() * baseMs * 0.3;
    await sleep(network === "slow" ? baseMs * 5 + jitter : baseMs + jitter);
    // The connection can drop while the request is in flight.
    if (getScenario().network === "offline" || !isOnline()) throw new OfflineError();
    return fn();
  }

  return {
    fetchSlots(now: Date = new Date()): Promise<DeliveryDay[]> {
      return call(450, () => generateSlots(now));
    },

    reserveSlot(slotId: string, days: DeliveryDay[]): Promise<ReserveResult> {
      return call(500, () => {
        if (getScenario().slotRace && !raced.has(slotId)) {
          // Only the first attempt on a slot loses the race, so the
          // alternative the shopper picks next goes through.
          raced.add(slotId);
          return { ok: false as const, reason: "taken" as const, days: markSlotFull(days, slotId) };
        }
        const hold = new Date(Date.now() + HOLD_MINUTES * 60_000).toISOString();
        return { ok: true as const, holdUntil: hold };
      });
    },

    pay(input: { amount: Fils; method: PaymentMethod; cardNumber?: string }): Promise<PayResult> {
      return call(1600, (): PayResult => {
        const digits = (input.cardNumber ?? "").replace(/\D/g, "");
        if (digits === TEST_CARDS.declined) return { ok: false, reason: "declined" };
        if (digits === TEST_CARDS.insufficient) return { ok: false, reason: "insufficient" };
        if (getScenario().payment === "decline") return { ok: false, reason: "declined" };
        return { ok: true, orderId: orderId() };
      });
    },

    resetRaces() {
      raced.clear();
    },
  };
}

export type MockApi = ReturnType<typeof createMockApi>;
