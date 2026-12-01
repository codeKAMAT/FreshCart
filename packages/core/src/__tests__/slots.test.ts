import { describe, expect, it } from "vitest";
import {
  allSlots,
  findUsualSlot,
  formatSlotWindow,
  generateSlots,
  markSlotFull,
  nearestAlternatives,
  nextAvailable,
} from "../slots";

// Monday 30 Nov 2026, 07:00 — before the first 10:00 window needs its 2h lead
const MORNING = new Date(2026, 10, 30, 7, 0);

describe("generateSlots", () => {
  it("covers 7 days × 6 windows when the day has just started", () => {
    const days = generateSlots(MORNING);
    expect(days).toHaveLength(7);
    expect(allSlots(days)).toHaveLength(42);
  });

  it("drops same-day windows that start within the 2h lead time", () => {
    const days = generateSlots(new Date(2026, 10, 30, 15, 30));
    expect(days[0]!.slots.map((s) => s.startHour)).toEqual([18, 20]);
  });

  it("skips today entirely once it's over", () => {
    const days = generateSlots(new Date(2026, 10, 30, 21, 0));
    expect(days[0]!.dayOffset).toBe(1);
  });

  it("is deterministic so the demo is repeatable", () => {
    expect(generateSlots(MORNING)).toEqual(generateSlots(MORNING));
  });

  it("always shows a full evening today and a fully booked day", () => {
    const days = generateSlots(MORNING);
    expect(days[0]!.slots.find((s) => s.startHour === 18)!.status).toBe("full");
    expect(days.find((d) => d.dayOffset === 5)!.soldOut).toBe(true);
  });
});

describe("slot helpers", () => {
  const days = generateSlots(MORNING);

  it("never suggests a full slot", () => {
    expect(nextAvailable(days)!.status).not.toBe("full");
    const full = days[0]!.slots.find((s) => s.status === "full")!;
    for (const alt of nearestAlternatives(days, full)) expect(alt.status).not.toBe("full");
  });

  it("orders alternatives by closeness in time", () => {
    const target = days[1]!.slots[2]!; // tomorrow 14:00
    const [first] = nearestAlternatives(markSlotFull(days, target.id), target);
    expect(Math.abs(first!.dayOffset * 24 + first!.startHour - (24 + 14))).toBeLessThanOrEqual(2);
  });

  it("finds Sara's usual Thursday 6–8pm", () => {
    const usual = findUsualSlot(days, { weekday: 4, startHour: 18 });
    expect(usual?.date).toBe("2026-12-03");
  });

  it("formats windows per locale", () => {
    const slot = days[1]!.slots[4]!; // 18–20
    expect(formatSlotWindow(slot, "en")).toMatch(/6\s?[–-]\s?8\s?pm/i);
    expect(formatSlotWindow(slot, "ar")).toMatch(/6/);
  });
});
