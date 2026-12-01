import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  RETURNING_CUSTOMER,
  SAMPLE_CART,
  computeTotals,
  markSlotFull,
  messages,
  setLineQty,
  type Address,
  type CartLine,
  type DeliveryDay,
  type Locale,
  type Order,
  type PaymentMethod,
  type Promo,
} from "@freshcart/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Persona = "returning" | "guest";
/** "tracking" comes after the order is placed, from "Track my order" on the confirmation. */
export type Step = "cart" | "delivery" | "slot" | "payment" | "review" | "confirmation" | "tracking";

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

/* ---------- Preferences ---------- */

interface Prefs {
  locale: Locale;
  theme: "light" | "dark";
  setLocale: (l: Locale) => void;
  setTheme: (t: Prefs["theme"]) => void;
}

export const usePrefs = create<Prefs>()(
  persist(
    (set) => ({
      locale: "en",
      // Light by default; dark only when the shopper picks it.
      theme: "light",
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "freshcart-prefs",
      storage: createJSONStorage(() => AsyncStorage),
      // v0 stored "system" by default; anything but an explicit dark choice becomes light.
      version: 1,
      migrate: (state) => {
        const s = (state ?? {}) as Partial<Prefs> & { theme?: string };
        return { ...s, theme: s.theme === "dark" ? "dark" : "light" } as Prefs;
      },
    },
  ),
);

export const useT = () => messages[usePrefs((s) => s.locale)];

/* ---------- Checkout ---------- */

interface Checkout {
  persona: Persona;
  step: Step;
  lines: CartLine[];
  promo: Promo | null;
  address: Address;
  addressDone: boolean;
  slotId: string | null;
  slotHoldUntil: string | null;
  paymentMethod: PaymentMethod;
  order: Order | null;
  startedAt: number | null;
  setStep: (s: Step) => void;
  setQty: (id: string, qty: number) => void;
  setPromo: (p: Promo | null) => void;
  setAddress: (a: Address) => void;
  setSlot: (id: string | null, hold?: string | null) => void;
  setPaymentMethod: (m: PaymentMethod) => void;
  startCheckout: () => void;
  placeOrder: (o: Order) => void;
  reorderLast: () => void;
  emptyCart: () => void;
  signIn: () => void;
  checkoutAsGuest: () => void;
  reset: (persona?: Persona) => void;
}

function initial(persona: Persona) {
  const returning = persona === "returning";
  return {
    persona,
    step: "cart" as Step,
    lines: SAMPLE_CART,
    promo: null,
    address: returning ? RETURNING_CUSTOMER.address : EMPTY_ADDRESS,
    addressDone: returning,
    slotId: null,
    slotHoldUntil: null,
    paymentMethod: (returning ? "saved-card" : "card") as PaymentMethod,
    order: null,
    startedAt: null,
  };
}

export const useCheckout = create<Checkout>()(
  persist(
    (set, get) => ({
      ...initial("returning"),
      setStep: (step) => set({ step }),
      setQty: (id, qty) => set({ lines: setLineQty(get().lines, id, qty) }),
      setPromo: (promo) => set({ promo }),
      setAddress: (address) => set({ address, addressDone: true }),
      setSlot: (slotId, slotHoldUntil = null) => set({ slotId, slotHoldUntil }),
      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
      startCheckout: () => !get().startedAt && set({ startedAt: Date.now() }),
      placeOrder: (order) => set({ order, step: "confirmation" }),
      reorderLast: () => set({ lines: RETURNING_CUSTOMER.lastOrderLines }),
      emptyCart: () => set({ lines: [], promo: null, step: "cart" }),
      signIn: () => {
        const { lines, promo } = get();
        set({ ...initial("returning"), lines, promo, step: "review" });
      },
      checkoutAsGuest: () => {
        const { lines, promo } = get();
        set({ ...initial("guest"), lines, promo, step: "delivery" });
      },
      reset: (persona) => set(initial(persona ?? get().persona)),
    }),
    { name: "freshcart-checkout-v1", storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const useTotals = () => {
  const lines = useCheckout((s) => s.lines);
  const promo = useCheckout((s) => s.promo);
  return computeTotals(lines, promo);
};

/* ---------- Demo shell (not persisted: the app always opens on the scenario picker) ---------- */

export type ScenarioId = "express" | "guest" | "empty" | "soldout" | "declined" | "offline" | "slow";

interface Demo {
  screen: "onboarding" | "checkout";
  scenario: ScenarioId | null;
  enter: (id: ScenarioId) => void;
  exit: () => void;
}

export const useDemo = create<Demo>()((set) => ({
  screen: "onboarding",
  scenario: null,
  enter: (scenario) => set({ screen: "checkout", scenario }),
  exit: () => set({ screen: "onboarding" }),
}));

/* ---------- Slots (fresh each session) ---------- */

interface Slots {
  days: DeliveryDay[];
  status: "idle" | "loading" | "ready" | "error";
  error: "offline" | "unknown" | null;
  set: (p: Partial<Pick<Slots, "days" | "status" | "error">>) => void;
  markFull: (id: string) => void;
}

export const useSlots = create<Slots>()((set, get) => ({
  days: [],
  status: "idle",
  error: null,
  set: (p) => set(p),
  markFull: (id) => set({ days: markSlotFull(get().days, id) }),
}));
