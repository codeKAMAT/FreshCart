import type { Messages } from "./i18n/en";
import { formatDayMonth, formatSlotWindow, formatWeekday } from "./slots";
import type { Address, DeliverySlot, Locale } from "./types";

const intl = (l: Locale) => (l === "ar" ? "ar-AE-u-nu-latn" : "en-AE");

/** "Today" / "Tomorrow" / "Thu" */
export function dayName(slot: Pick<DeliverySlot, "date" | "dayOffset">, locale: Locale, t: Messages): string {
  if (slot.dayOffset === 0) return t.slot.today;
  if (slot.dayOffset === 1) return t.slot.tomorrow;
  return formatWeekday(slot.date, locale);
}

/** "Today, 8 – 10 pm" · "Thu 3 Dec, 6 – 8 pm" */
export function slotLabel(slot: DeliverySlot, locale: Locale, t: Messages): string {
  const sep = locale === "ar" ? "، " : ", ";
  const day =
    slot.dayOffset <= 1
      ? dayName(slot, locale, t)
      : `${formatWeekday(slot.date, locale)} ${formatDayMonth(slot.date, locale)}`;
  return `${day}${sep}${formatSlotWindow(slot, locale)}`;
}

export function formatTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intl(locale), { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}

export function formatDateTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intl(locale), {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function addressLines(a: Address, t: Messages): [string, string] {
  return [`${a.unit}, ${a.building}`, `${a.area}, ${t.delivery.emirates[a.emirate]}`];
}
