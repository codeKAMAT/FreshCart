"use client";

import { createAnalytics, createMockApi, DEFAULT_SCENARIO, type Scenario } from "@freshcart/core";
import { useSyncExternalStore } from "react";

/**
 * App-wide singletons. The scenario lives outside React so the mock API can
 * read the latest value mid-request (e.g. switching to offline while paying).
 */
let scenario: Scenario = { ...DEFAULT_SCENARIO };
const scenarioListeners = new Set<() => void>();

export const scenarioStore = {
  get: () => scenario,
  set(patch: Partial<Scenario>) {
    scenario = { ...scenario, ...patch };
    scenarioListeners.forEach((l) => l());
  },
  reset() {
    scenario = { ...DEFAULT_SCENARIO };
    scenarioListeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    scenarioListeners.add(l);
    return () => scenarioListeners.delete(l);
  },
};

export function useScenario(): Scenario {
  return useSyncExternalStore(scenarioStore.subscribe, scenarioStore.get, () => DEFAULT_SCENARIO);
}

export const api = createMockApi(scenarioStore.get, () =>
  typeof navigator === "undefined" ? true : navigator.onLine,
);

export const analytics = createAnalytics();

if (typeof window !== "undefined" && process.env.NODE_ENV !== "production") {
  analytics.subscribe((e) => console.debug("[analytics]", e.event.name, e.event));
}
