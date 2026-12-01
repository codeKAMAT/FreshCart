"use client";

import { useEffect } from "react";
import { asset } from "@/lib/cn";
import { usePrefsEffects } from "@/lib/prefs";

/** Global side effects: sync <html> with preferences, register the service worker. */
export function AppEffects() {
  usePrefsEffects();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(asset("/sw.js"), { scope: asset("/") }).catch(() => {
      /* offline support is progressive enhancement */
    });
  }, []);

  return null;
}
