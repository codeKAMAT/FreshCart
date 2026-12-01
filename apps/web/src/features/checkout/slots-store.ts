"use client";

import { markSlotFull, OfflineError, type DeliveryDay } from "@freshcart/core";
import { create } from "zustand";
import { api } from "@/lib/services";

type Status = "idle" | "loading" | "ready" | "error";

interface SlotsState {
  days: DeliveryDay[];
  status: Status;
  error: "offline" | "unknown" | null;
  load: (opts?: { force?: boolean }) => Promise<void>;
  replace: (days: DeliveryDay[]) => void;
  markFull: (slotId: string) => void;
}

/** Delivery calendar fetched from the mock API (not persisted — always fresh). */
export const useSlots = create<SlotsState>()((set, get) => ({
  days: [],
  status: "idle",
  error: null,
  async load({ force } = {}) {
    const { status } = get();
    if (status === "loading" || (status === "ready" && !force)) return;
    set({ status: "loading", error: null });
    try {
      const days = await api.fetchSlots(new Date());
      set({ days, status: "ready" });
    } catch (e) {
      set({ status: "error", error: e instanceof OfflineError ? "offline" : "unknown" });
    }
  },
  replace: (days) => set({ days, status: "ready" }),
  markFull: (slotId) => set({ days: markSlotFull(get().days, slotId) }),
}));
