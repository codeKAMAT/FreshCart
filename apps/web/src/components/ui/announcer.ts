"use client";

/**
 * One shared polite live region for transient announcements ("Avocados: 2 in
 * basket", "Slot reserved"). A single region avoids the chatter of many.
 */
let region: HTMLElement | null = null;

function ensureRegion(): HTMLElement {
  if (region && document.body.contains(region)) return region;
  region = document.createElement("div");
  region.setAttribute("aria-live", "polite");
  region.setAttribute("aria-atomic", "true");
  region.setAttribute("role", "status");
  Object.assign(region.style, {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: "0",
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    whiteSpace: "nowrap",
    border: "0",
  });
  document.body.appendChild(region);
  return region;
}

export function announce(message: string) {
  if (typeof document === "undefined") return;
  const el = ensureRegion();
  el.textContent = "";
  // Re-setting on the next frame makes repeat messages announce again.
  requestAnimationFrame(() => {
    el.textContent = message;
  });
}
