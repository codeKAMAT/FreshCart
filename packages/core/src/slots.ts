import type { DeliveryDay, DeliverySlot, Locale, SlotStatus } from "./types";

/** Two-hour windows. 6 a day × 7 days = the 42 slots from the brief. */
export const SLOT_WINDOWS: ReadonlyArray<readonly [number, number]> = [
  [10, 12],
  [12, 14],
  [14, 16],
  [16, 18],
  [18, 20],
  [20, 22],
];

export const DAYS_AHEAD = 7;
/** Same-day slots need this much lead time for picking and packing. */
export const SAME_DAY_LEAD_HOURS = 2;
const CAPACITY = 12;
const FEW_LEFT_THRESHOLD = 3;

function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Small deterministic hash so the demo looks the same on every reload. */
function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function statusFor(remaining: number): SlotStatus {
  if (remaining <= 0) return "full";
  if (remaining <= FEW_LEFT_THRESHOLD) return "few";
  return "available";
}

/**
 * Builds the slot calendar. Rules that make the demo tell a story:
 * - slots that already started (or start within the lead time) are dropped,
 *   not shown-then-failed like the old dropdown;
 * - evenings sell out faster than mornings (working parents);
 * - today 6–8pm is always full and day +5 is fully booked so the sold-out
 *   states are always visible in a demo.
 */
export function generateSlots(now: Date = new Date(), seed = "freshcart"): DeliveryDay[] {
  const days: DeliveryDay[] = [];
  const earliestStart = now.getHours() + now.getMinutes() / 60 + SAME_DAY_LEAD_HOURS;

  for (let offset = 0; offset < DAYS_AHEAD; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const iso = isoDate(date);
    const slots: DeliverySlot[] = [];

    for (const [startHour, endHour] of SLOT_WINDOWS) {
      if (offset === 0 && startHour < earliestStart) continue;

      const evening = startHour >= 18;
      const demand = hash(`${seed}:${iso}:${startHour}`) * (evening ? 0.55 : 1);
      let remaining = Math.round(demand * CAPACITY);

      if (offset === 0 && startHour === 18) remaining = 0;
      if (offset === 0 && startHour === 20) remaining = Math.min(remaining, 2);
      if (offset === 5) remaining = 0;

      slots.push({
        id: `${iso}T${String(startHour).padStart(2, "0")}`,
        date: iso,
        dayOffset: offset,
        startHour,
        endHour,
        remaining,
        status: statusFor(remaining),
      });
    }

    if (offset === 0 && slots.length === 0) continue; // today is over
    days.push({
      date: iso,
      dayOffset: offset,
      slots,
      soldOut: slots.every((s) => s.status === "full"),
    });
  }
  return days;
}

export function allSlots(days: DeliveryDay[]): DeliverySlot[] {
  return days.flatMap((d) => d.slots);
}

export function findSlot(days: DeliveryDay[], id: string | null | undefined): DeliverySlot | undefined {
  if (!id) return undefined;
  return allSlots(days).find((s) => s.id === id);
}

export function isBookable(slot: DeliverySlot | undefined): slot is DeliverySlot {
  return !!slot && slot.status !== "full";
}

export function nextAvailable(days: DeliveryDay[]): DeliverySlot | undefined {
  return allSlots(days).find(isBookable);
}

function slotTime(s: DeliverySlot): number {
  return s.dayOffset * 24 + s.startHour;
}

/** Closest bookable alternatives to a slot that just sold out. */
export function nearestAlternatives(
  days: DeliveryDay[],
  target: DeliverySlot,
  count = 3,
): DeliverySlot[] {
  const t = slotTime(target);
  return allSlots(days)
    .filter((s) => s.id !== target.id && isBookable(s))
    .sort((a, b) => Math.abs(slotTime(a) - t) - Math.abs(slotTime(b) - t) || slotTime(a) - slotTime(b))
    .slice(0, count);
}

/** Finds the next bookable occurrence of the customer's usual weekday + window. */
export function findUsualSlot(
  days: DeliveryDay[],
  usual: { weekday: number; startHour: number },
): DeliverySlot | undefined {
  return allSlots(days).find((s) => {
    const weekday = new Date(`${s.date}T00:00:00`).getDay();
    return weekday === usual.weekday && s.startHour === usual.startHour && isBookable(s);
  });
}

/** Returns a copy of the calendar with one slot marked full (sold-out race). */
export function markSlotFull(days: DeliveryDay[], slotId: string): DeliveryDay[] {
  return days.map((d) => {
    const slots = d.slots.map((s) =>
      s.id === slotId ? { ...s, remaining: 0, status: "full" as const } : s,
    );
    return { ...d, slots, soldOut: slots.every((s) => s.status === "full") };
  });
}

/* ---------- Formatting ---------- */

function slotDate(slot: Pick<DeliverySlot, "date">, hour: number): Date {
  const [y, m, d] = slot.date.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d, hour);
}

const intlLocale = (l: Locale) => (l === "ar" ? "ar-AE-u-nu-latn" : "en-AE");

/** "6 – 8 pm" */
export function formatSlotWindow(slot: DeliverySlot, locale: Locale): string {
  const f = new Intl.DateTimeFormat(intlLocale(locale), { hour: "numeric" });
  const start = slotDate(slot, slot.startHour);
  const end = slotDate(slot, slot.endHour);
  // formatRange isn't guaranteed on every JS engine (e.g. Hermes on Android).
  if (typeof f.formatRange === "function") {
    try {
      return f.formatRange(start, end);
    } catch {
      /* fall through */
    }
  }
  return `${f.format(start)} – ${f.format(end)}`;
}

/** "Thu" / "الخميس" */
export function formatWeekday(date: string, locale: Locale, style: "short" | "long" = "short"): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { weekday: style }).format(
    slotDate({ date }, 12),
  );
}

/** "4 Dec" */
export function formatDayMonth(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short" }).format(
    slotDate({ date }, 12),
  );
}
