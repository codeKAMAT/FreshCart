"use client";

import {
  FEES,
  RETURNING_CUSTOMER,
  findSlot,
  findUsualSlot,
  formatDayMonth,
  formatMoneyCompact,
  formatSlotWindow,
  isBookable,
  nextAvailable,
  type DeliveryDay,
  type DeliverySlot,
} from "@freshcart/core";
import { ArrowRight, Star } from "lucide-react";
import { RadioGroup, Tabs } from "radix-ui";
import { useEffect, useMemo, useState } from "react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useDelayedFlag } from "@/lib/hooks";
import { useLocale, useT } from "@/lib/prefs";
import { analytics } from "@/lib/services";
import { dayName, slotLabel } from "../format";
import { useNav } from "../nav";
import { StepFooter, StepHeading, StepProgress } from "../parts/chrome";
import { RadioDot, SlotConflict, useReserveSlot } from "../parts/slot-bits";
import { useSlots } from "../slots-store";
import { useCheckout } from "../store";

/**
 * 42 options in one dropdown → 7 day tabs × up to 6 visible slots (Hick's law).
 * Sold-out slots are visibly unavailable *before* you pick them, every slot
 * costs the same, and the chosen one is held while you pay.
 */
export function SlotStep() {
  const t = useT();
  const locale = useLocale();
  const nav = useNav();
  const persona = useCheckout((s) => s.persona);
  const savedSlotId = useCheckout((s) => s.slotId);
  const { days, status, error, load } = useSlots();
  const { reserve, busy } = useReserveSlot();
  const slow = useDelayedFlag(status === "loading", 2500);

  useEffect(() => {
    void load();
  }, [load]);

  const usual = useMemo(
    () => (persona === "returning" ? findUsualSlot(days, RETURNING_CUSTOMER.usualSlot) : undefined),
    [days, persona],
  );

  // Guests choose deliberately (a silently pre-picked time causes wrong
  // deliveries); returning shoppers get their usual slot pre-selected.
  // `undefined` = untouched → fall back to the derived default.
  const [picked, setSelected] = useState<string | null | undefined>(undefined);
  const [pickedDay, setActiveDay] = useState<string | null>(null);
  const [conflict, setConflict] = useState<DeliverySlot | null>(null);
  const [problem, setProblem] = useState<"choose" | "offline" | "unknown" | null>(null);

  const initial = findSlot(days, savedSlotId) ?? usual;
  const selected = picked === undefined ? (isBookable(initial) ? initial.id : null) : picked;
  const activeDay = pickedDay ?? initial?.date ?? nextAvailable(days)?.date ?? days[0]?.date ?? null;

  const pick = (slot: DeliverySlot) => {
    setSelected(slot.id);
    setActiveDay(slot.date);
    setProblem(null);
    analytics.track({ name: "slot_selected", dayOffset: slot.dayOffset, startHour: slot.startHour, status: slot.status });
  };

  const onContinue = async () => {
    if (!selected) {
      setProblem("choose");
      return;
    }
    const r = await reserve(selected);
    if (r.ok) {
      nav.complete();
      nav.next();
      return;
    }
    if (r.reason === "taken") {
      setConflict(r.slot);
      setSelected(null);
      requestAnimationFrame(() => document.getElementById("slot-conflict")?.focus());
    } else {
      setProblem(r.reason);
    }
  };

  return (
    <>
      {persona === "guest" && <StepProgress />}
      <StepHeading title={t.slot.title} sub={t.slot.sameFee(formatMoneyCompact(FEES.delivery, locale))} />

      {status === "error" && (
        <Banner
          tone={error === "offline" ? "offline" : "danger"}
          title={error === "offline" ? t.common.offlineTitle : t.slot.loadError}
          action={
            <Button variant={error === "offline" ? "accent" : "secondary"} size="sm" onClick={() => load({ force: true })}>
              {t.common.retry}
            </Button>
          }
        >
          {error === "offline" ? t.common.offlineBody : null}
        </Banner>
      )}

      {(status === "loading" || status === "idle") && <SlotSkeleton slowNote={slow ? t.common.slowNetwork : undefined} />}

      {status === "ready" && (
        <>
          {conflict && (
            <div className="mb-6">
              <SlotConflict lost={conflict} selectedId={selected} onPick={pick} />
            </div>
          )}

          <Tabs.Root
            value={activeDay ?? undefined}
            onValueChange={setActiveDay}
            dir={t.dir}
            activationMode="automatic"
          >
            <Tabs.List
              aria-label={t.slot.dayListLabel}
              className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6"
            >
              {days.map((d) => (
                <DayTab key={d.date} day={d} hasSelection={days.some((x) => x.date === d.date && x.slots.some((s) => s.id === selected))} />
              ))}
            </Tabs.List>

            {days.map((d) => (
              <Tabs.Content key={d.date} value={d.date} className="mt-5 outline-none">
                {d.soldOut ? (
                  <SoldOutDay day={d} days={days} onJump={pick} />
                ) : (
                  <RadioGroup.Root
                    value={d.slots.some((s) => s.id === selected) ? selected! : ""}
                    onValueChange={(id) => {
                      const s = d.slots.find((x) => x.id === id);
                      if (s) pick(s);
                    }}
                    aria-label={t.slot.slotListLabel(`${dayName(d.slots[0] ?? { date: d.date, dayOffset: d.dayOffset }, locale, t)} ${formatDayMonth(d.date, locale)}`)}
                    className="grid grid-cols-2 gap-2.5"
                    dir={t.dir}
                    loop
                  >
                    {d.slots.map((s) => (
                      <SlotCard key={s.id} slot={s} usual={usual?.id === s.id} checked={selected === s.id} />
                    ))}
                  </RadioGroup.Root>
                )}
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </>
      )}

      {problem === "choose" && (
        <Banner tone="danger" className="mt-5" title={t.slot.chooseFirst} />
      )}
      {problem === "offline" && (
        <Banner tone="offline" className="mt-5" title={t.common.offlineTitle}>
          {t.common.offlineBody}
        </Banner>
      )}

      <StepFooter
        note={
          selected && status === "ready" ? (
            <span className="font-semibold text-fg">{slotLabel(findSlot(days, selected)!, locale, t)}</span>
          ) : undefined
        }
      >
        <Button
          size="lg"
          block
          loading={busy}
          loadingLabel={t.slot.reserving}
          onClick={onContinue}
          iconEnd={<ArrowRight aria-hidden className="rtl-flip size-5" />}
        >
          {persona === "returning" ? t.common.saveChanges : t.slot.continue}
        </Button>
      </StepFooter>
    </>
  );
}

function DayTab({ day, hasSelection }: { day: DeliveryDay; hasSelection: boolean }) {
  const t = useT();
  const locale = useLocale();
  const label = dayName({ date: day.date, dayOffset: day.dayOffset }, locale, t);
  return (
    <Tabs.Trigger
      value={day.date}
      className={cn(
        "group relative flex min-h-[68px] min-w-[76px] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border-[1.5px] px-3 py-2 transition-colors",
        "border-border bg-surface hover:border-fg",
        "data-[state=active]:border-fg data-[state=active]:bg-fg data-[state=active]:text-bg",
        day.soldOut && "text-fg-muted",
      )}
    >
      <span className="text-sm font-bold">{label}</span>
      <span className={cn("tabular text-[13px]", !day.soldOut && "opacity-80")}>{formatDayMonth(day.date, locale)}</span>
      {day.soldOut && <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide">{t.slot.dayFull}</span>}
      {hasSelection && (
        <span aria-hidden className="absolute -top-1 end-1 size-3 rounded-full border-2 border-bg bg-accent" />
      )}
    </Tabs.Trigger>
  );
}

function SlotCard({ slot, usual, checked }: { slot: DeliverySlot; usual: boolean; checked: boolean }) {
  const t = useT();
  const locale = useLocale();
  const full = slot.status === "full";
  const statusText = full
    ? t.slot.full
    : usual
      ? t.slot.usual
      : slot.status === "few"
        ? t.slot.fewLeft(slot.remaining)
        : null;

  return (
    <RadioGroup.Item
      value={slot.id}
      disabled={full}
      aria-label={`${formatSlotWindow(slot, locale)}${statusText ? `, ${statusText}` : ""}`}
      className={cn(
        "relative flex min-h-[76px] flex-col items-start justify-between gap-1 rounded-2xl border-[1.5px] p-3.5 text-start transition-[border-color,background-color,transform] duration-150 active:scale-[0.98]",
        checked ? "border-fg bg-accent-soft" : "border-border bg-surface hover:border-fg",
        full &&
          "cursor-not-allowed border-dashed bg-[repeating-linear-gradient(135deg,transparent_0_8px,var(--surface-sunken)_8px_16px)] text-fg-muted hover:border-border active:scale-100",
      )}
    >
      <span className="flex w-full items-start justify-between gap-2">
        <span className={cn("tabular text-[17px] font-bold", full && "line-through decoration-2")}>
          {formatSlotWindow(slot, locale)}
        </span>
        {!full && <RadioDot checked={checked} />}
      </span>
      {statusText && (
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[13px] font-semibold",
            usual && !full && "rounded-full bg-accent px-2 py-0.5 text-accent-fg",
            slot.status === "few" && !usual && "text-warning",
          )}
        >
          {usual && !full && <Star aria-hidden className="size-3 fill-current" />}
          {statusText}
        </span>
      )}
    </RadioGroup.Item>
  );
}

function SoldOutDay({ day, days, onJump }: { day: DeliveryDay; days: DeliveryDay[]; onJump: (s: DeliverySlot) => void }) {
  const t = useT();
  const locale = useLocale();
  const later = days.filter((d) => d.dayOffset > day.dayOffset).flatMap((d) => d.slots);
  const next = later.find(isBookable) ?? nextAvailable(days);
  return (
    <div className="rounded-2xl border-[1.5px] border-dashed border-border-strong p-5 text-center">
      <p className="font-semibold">{t.slot.dayFullBody}</p>
      {next && (
        <Button variant="secondary" className="mt-4" onClick={() => onJump(next)}>
          {t.slot.jumpToNext(slotLabel(next, locale, t))}
        </Button>
      )}
    </div>
  );
}

function SlotSkeleton({ slowNote }: { slowNote?: string }) {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-[68px] w-[76px] shrink-0 rounded-2xl" />
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-[76px] rounded-2xl" />
        ))}
      </div>
      {slowNote && <p className="mt-4 text-center text-sm font-medium text-fg-muted">{slowNote}</p>}
    </div>
  );
}
