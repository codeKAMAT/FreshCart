import { createContext, useContext } from "react";
import type { Persona, Step } from "./store";

export const SEQUENCES: Record<Persona, Step[]> = {
  guest: ["cart", "delivery", "slot", "payment", "confirmation"],
  returning: ["cart", "review", "confirmation"],
};

export function nextStep(step: Step, persona: Persona): Step {
  if (persona === "returning" && step !== "cart" && step !== "review") return "review";
  const seq = SEQUENCES[persona];
  return seq[Math.min(seq.indexOf(step) + 1, seq.length - 1)] ?? "cart";
}

export function prevStep(step: Step, persona: Persona): Step | null {
  if (step === "tracking") return "confirmation";
  if (step === "cart" || step === "confirmation") return null;
  if (persona === "returning" && step !== "review") return "review";
  const seq = SEQUENCES[persona];
  return seq[Math.max(seq.indexOf(step) - 1, 0)] ?? "cart";
}

export interface Nav {
  step: Step;
  go: (s: Step) => void;
  next: () => void;
  back: () => void;
  /** Leave checkout and return to the scenario picker. */
  exit: () => void;
}

export const NavContext = createContext<Nav | null>(null);
export const useNav = () => {
  const n = useContext(NavContext);
  if (!n) throw new Error("useNav outside NavContext");
  return n;
};
