import {
  DEFAULT_SCENARIO,
  OfflineError,
  createAnalytics,
  createMockApi,
  type Scenario,
} from "@freshcart/core";
import { useSyncExternalStore } from "react";
import { useSlots } from "./store";

/** Same mock backend and analytics schema as the web app. */
let scenario: Scenario = { ...DEFAULT_SCENARIO };
const listeners = new Set<() => void>();

export const scenarioStore = {
  get: () => scenario,
  set(p: Partial<Scenario>) {
    scenario = { ...scenario, ...p };
    listeners.forEach((l) => l());
  },
  reset() {
    scenario = { ...DEFAULT_SCENARIO };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export const useScenario = () => useSyncExternalStore(scenarioStore.subscribe, scenarioStore.get);

export const api = createMockApi(scenarioStore.get);
export const analytics = createAnalytics();

export async function loadSlots(force = false) {
  const s = useSlots.getState();
  if (s.status === "loading" || (s.status === "ready" && !force)) return;
  s.set({ status: "loading", error: null });
  try {
    const days = await api.fetchSlots(new Date());
    s.set({ days, status: "ready" });
  } catch (e) {
    s.set({ status: "error", error: e instanceof OfflineError ? "offline" : "unknown" });
  }
}
