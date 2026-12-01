"use client";

import type { CheckoutStep } from "@freshcart/core";
import { createContext, useContext } from "react";
import type { Persona } from "./store";

export type Step = CheckoutStep;

/**
 * Guests: basket → delivery → time → payment → done (3 checkout steps).
 * Returning: basket → review & pay → done (2 taps when nothing changes).
 * Delivery/time remain reachable for returning shoppers as "Change" edits
 * that bring them straight back to review.
 */
export const SEQUENCES: Record<Persona, Step[]> = {
  guest: ["cart", "delivery", "slot", "payment", "confirmation"],
  returning: ["cart", "review", "confirmation"],
};

export const PROGRESS_STEPS: Step[] = ["delivery", "slot", "payment"];

export const ALL_STEPS: Step[] = ["cart", "delivery", "slot", "payment", "review", "confirmation"];

export function isStep(v: string): v is Step {
  return (ALL_STEPS as string[]).includes(v);
}

export function nextStep(step: Step, persona: Persona): Step {
  if (persona === "returning" && (step === "delivery" || step === "slot" || step === "payment")) return "review";
  const seq = SEQUENCES[persona];
  return seq[Math.min(seq.indexOf(step) + 1, seq.length - 1)] ?? "cart";
}

export function prevStep(step: Step, persona: Persona): Step {
  if (persona === "returning" && (step === "delivery" || step === "slot" || step === "payment")) return "review";
  const seq = SEQUENCES[persona];
  return seq[Math.max(seq.indexOf(step) - 1, 0)] ?? "cart";
}

/** Visual order used to pick the slide direction of a transition. */
export function stepRank(step: Step): number {
  return ALL_STEPS.indexOf(step);
}

export interface NavApi {
  step: Step;
  go: (step: Step, opts?: { replace?: boolean }) => void;
  next: () => void;
  back: () => void;
  /** Call when the shopper finishes a step — records timing analytics. */
  complete: () => void;
}

export const NavContext = createContext<NavApi | null>(null);

export function useNav(): NavApi {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("useNav must be used inside <CheckoutApp>");
  return ctx;
}
