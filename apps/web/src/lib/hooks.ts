"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useScenario } from "./services";

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/** True when the device is offline *or* the demo simulates it. */
export function useIsOffline(): boolean {
  const browserOnline = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const { network } = useScenario();
  return !browserOnline || network === "offline";
}

/** Flips to true once `active` has been true for `ms` — for "still working…" hints. */
export function useDelayedFlag(active: boolean, ms: number): boolean {
  const [flag, setFlag] = useState(false);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setFlag(true), ms);
    return () => {
      clearTimeout(t);
      setFlag(false);
    };
  }, [active, ms]);
  return active && flag;
}

export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
