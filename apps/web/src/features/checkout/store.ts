"use client";

import {
  RETURNING_CUSTOMER,
  SAMPLE_CART,
  computeTotals,
  setLineQty,
  type Address,
  type CartLine,
  type Order,
  type PaymentMethod,
  type Promo,
  type Totals,
} from "@freshcart/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Persona = "returning" | "guest";

export const EMPTY_ADDRESS: Address = {
  fullName: "",
  phone: "",
  email: "",
  emirate: "dubai",
  area: "",
  building: "",
  unit: "",
  notes: "",
};

interface CheckoutState {
  persona: Persona;
  lines: CartLine[];
  promo: Promo | null;
  address: Address;
  addressDone: boolean;
  slotId: string | null;
  slotHoldUntil: string | null;
  paymentMethod: PaymentMethod;
  order: Order | null;
  startedAt: number | null;
  accountSaved: boolean;
  /** Last line removed — powers "Undo" instead of an "Are you sure?" dialog. */
  lastRemoved: { line: CartLine; index: number } | null;

  setQty: (productId: string, qty: number) => void;
  removeLine: (productId: string) => void;
  undoRemove: () => void;
  reorderLast: () => void;
  emptyCart: () => void;
  setPromo: (p: Promo | null) => void;
  setAddress: (a: Address) => void;
  setSlot: (id: string | null, holdUntil?: string | null) => void;
  setPaymentMethod: (m: PaymentMethod) => void;
  startCheckout: () => void;
  placeOrder: (o: Order) => void;
  saveAccount: () => void;
  setPersona: (p: Persona) => void;
  newOrder: () => void;
  resetDemo: (persona?: Persona) => void;
}

function initialFor(persona: Persona) {
  const returning = persona === "returning";
  return {
    persona,
    lines: SAMPLE_CART,
    promo: null,
    address: returning ? RETURNING_CUSTOMER.address : EMPTY_ADDRESS,
    addressDone: returning,
    slotId: null,
    slotHoldUntil: null,
    paymentMethod: (returning ? "saved-card" : "card") as PaymentMethod,
    order: null,
    startedAt: null,
    accountSaved: false,
    lastRemoved: null,
  };
}

export const useCheckout = create<CheckoutState>()(
  persist(
    (set, get) => ({
      ...initialFor("returning"),

      setQty: (productId, qty) => set({ lines: setLineQty(get().lines, productId, qty) }),
      removeLine: (productId) => {
        const lines = get().lines;
        const index = lines.findIndex((l) => l.productId === productId);
        if (index < 0) return;
        set({ lines: lines.filter((_, i) => i !== index), lastRemoved: { line: lines[index]!, index } });
      },
      undoRemove: () => {
        const r = get().lastRemoved;
        if (!r) return;
        const lines = [...get().lines];
        lines.splice(Math.min(r.index, lines.length), 0, r.line);
        set({ lines, lastRemoved: null });
      },
      reorderLast: () => set({ lines: RETURNING_CUSTOMER.lastOrderLines, lastRemoved: null }),
      emptyCart: () => set({ lines: [], promo: null, lastRemoved: null }),
      setPromo: (promo) => set({ promo }),
      setAddress: (address) => set({ address, addressDone: true }),
      setSlot: (slotId, slotHoldUntil = null) => set({ slotId, slotHoldUntil }),
      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
      startCheckout: () => {
        if (!get().startedAt) set({ startedAt: Date.now() });
      },
      placeOrder: (order) => set({ order }),
      saveAccount: () => set({ accountSaved: true }),
      // Signing in mid-checkout keeps the basket; only identity-bound data changes.
      setPersona: (persona) => {
        const { lines, promo, startedAt } = get();
        set({ ...initialFor(persona), lines, promo, startedAt });
      },
      newOrder: () => {
        const { persona, accountSaved, address } = get();
        // A guest who saved their details becomes a returning shopper.
        const next = accountSaved ? "returning" : persona;
        set({ ...initialFor(next), address: next === "returning" && persona === "guest" ? address : initialFor(next).address });
      },
      resetDemo: (persona) => set(initialFor(persona ?? get().persona)),
    }),
    {
      name: "freshcart-checkout-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // Card data never touches this store; everything here is safe to keep.
      partialize: (state) => {
        const { lastRemoved, ...rest } = state;
        void lastRemoved; // transient: undo only makes sense in the same session
        return rest;
      },
    },
  ),
);

export function useTotals(): Totals {
  const lines = useCheckout((s) => s.lines);
  const promo = useCheckout((s) => s.promo);
  return computeTotals(lines, promo);
}
