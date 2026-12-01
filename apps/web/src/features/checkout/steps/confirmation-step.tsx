"use client";

import { PRODUCT_BY_ID, formatMoney, type Order } from "@freshcart/core";
import { CalendarPlus, ChevronDown, MapPin, MessageSquareText, PackageCheck, Pencil, Truck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Collapsible } from "radix-ui";
import { useState } from "react";
import { announce } from "@/components/ui/announcer";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useLocale, useT } from "@/lib/prefs";
import { analytics } from "@/lib/services";
import { addressLines, formatDateTime, slotLabel } from "../format";
import { useNav } from "../nav";
import { StepHeading } from "../parts/chrome";
import { ProductThumb } from "../parts/product-thumb";
import { useCheckout } from "../store";

/**
 * Replaces a bare "Order received": what, when, where, how much, and what
 * happens next — the questions that otherwise become support tickets.
 */
export function ConfirmationStep() {
  const t = useT();
  const locale = useLocale();
  const nav = useNav();
  const order = useCheckout((s) => s.order);
  const persona = useCheckout((s) => s.persona);
  const newOrder = useCheckout((s) => s.newOrder);
  const [itemsOpen, setItemsOpen] = useState(false);
  if (!order) return null;

  const [line1, line2] = addressLines(order.address, t);
  const firstName = order.address.fullName.split(" ")[0];

  return (
    <div className="pb-10">
      <SuccessMark />
      <StepHeading title={t.confirmation.headline(firstName)} sub={t.confirmation.receipt(order.address.email)} />

      <section className="relative overflow-hidden rounded-[28px] bg-surface-inverse p-6 text-fg-inverse">
        <div aria-hidden className="absolute -end-10 -top-10 size-40 rounded-full bg-accent/20 blur-2xl" />
        <p className="text-sm font-semibold uppercase tracking-[0.14em] opacity-70">{t.confirmation.arriving}</p>
        <p className="tabular mt-1 font-wide text-[26px] font-extrabold leading-tight">{slotLabel(order.slot, locale, t)}</p>
        <p className="mt-4 flex items-start gap-2 text-[15px] opacity-85">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>
            {line1}, {line2}
          </span>
        </p>
        <p className="mt-1 text-sm opacity-70">{t.confirmation.orderNumber(order.id)}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="accent" size="md" onClick={() => downloadIcs(order, t.common.appName)} icon={<CalendarPlus aria-hidden className="size-[18px]" />}>
            {t.confirmation.addToCalendar}
          </Button>
          <Button
            variant="secondary"
            size="md"
            className="border-fg-inverse/30 bg-transparent text-fg-inverse hover:bg-fg-inverse/10"
            icon={<Truck aria-hidden className="size-[18px]" />}
            onClick={() => announce(t.confirmation.next1)}
          >
            {t.confirmation.track}
          </Button>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold">{t.confirmation.nextHeading}</h2>
        <ol className="space-y-3">
          {[
            { icon: MessageSquareText, text: t.confirmation.next1 },
            { icon: Pencil, text: t.confirmation.next2(formatDateTime(order.editableUntil, locale)) },
            { icon: PackageCheck, text: t.confirmation.next3 },
          ].map(({ icon: Icon, text }, i) => (
            <li key={i} className="flex items-start gap-3 rounded-2xl bg-surface p-4 ring-1 ring-border">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg">
                <Icon aria-hidden className="size-[18px]" />
              </span>
              <p className="pt-1.5 text-[15px]">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <Collapsible.Root open={itemsOpen} onOpenChange={setItemsOpen} className="mt-8 rounded-2xl border border-border bg-surface">
        <Collapsible.Trigger className="flex min-h-14 w-full items-center justify-between gap-3 px-4 text-start">
          <span className="font-semibold">
            {t.confirmation.items(order.totals.itemCount)} · {t.confirmation.paid}{" "}
            <span className="tabular">{formatMoney(order.totals.total, locale)}</span>
          </span>
          <ChevronDown aria-hidden className="size-5 transition-transform duration-200 data-[state=open]:rotate-180" data-state={itemsOpen ? "open" : "closed"} />
        </Collapsible.Trigger>
        <Collapsible.Content>
          <ul className="divide-y divide-border border-t border-border px-4">
            {order.lines.map((l) => {
              const p = PRODUCT_BY_ID[l.productId];
              if (!p) return null;
              return (
                <li key={l.productId} className="flex items-center gap-3 py-2.5">
                  <ProductThumb product={p} size={40} />
                  <span className="flex-1 text-[15px]">
                    {l.qty} × {p.name[locale]}
                  </span>
                  <span className="tabular text-[15px] font-semibold">{formatMoney(p.price * l.qty, locale)}</span>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-border px-4 py-3 text-sm text-fg-muted">{order.paymentLabel}</p>
        </Collapsible.Content>
      </Collapsible.Root>

      {persona === "guest" && <SaveDetails />}

      <Button
        variant="secondary"
        size="lg"
        block
        className="mt-8"
        onClick={() => {
          newOrder();
          nav.go("cart", { replace: true });
        }}
      >
        {t.confirmation.newOrder}
      </Button>
    </div>
  );
}

/** Account creation moved *after* payment, optional, one field. */
function SaveDetails() {
  const t = useT();
  const saved = useCheckout((s) => s.accountSaved);
  const saveAccount = useCheckout((s) => s.saveAccount);
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string>();

  if (saved) {
    return (
      <p role="status" className="mt-8 rounded-2xl bg-success-soft p-4 font-semibold text-success">
        {t.confirmation.saved}
      </p>
    );
  }

  return (
    <form
      className="mt-8 rounded-2xl border-[1.5px] border-dashed border-border-strong p-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (pw.length < 8) {
          setError(t.confirmation.passwordHint);
          return;
        }
        saveAccount();
        analytics.track({ name: "account_created_post_purchase" });
      }}
    >
      <h2 className="text-lg font-bold">{t.confirmation.saveTitle}</h2>
      <p className="mt-1 text-[15px] text-fg-muted">{t.confirmation.saveBody}</p>
      <TextField
        containerClassName="mt-4"
        label={t.confirmation.password}
        hint={t.confirmation.passwordHint}
        error={error}
        type="password"
        autoComplete="new-password"
        value={pw}
        onChange={(e) => {
          setPw(e.target.value);
          setError(undefined);
        }}
      />
      <Button type="submit" className="mt-4" block>
        {t.confirmation.save}
      </Button>
    </form>
  );
}

/** Lime disc + drawn tick + a small burst. Reduced motion → static tick. */
function SuccessMark() {
  const reduce = useReducedMotion();
  const dots = Array.from({ length: 10 });
  return (
    <div className="relative mb-6 size-20" aria-hidden>
      {!reduce &&
        dots.map((_, i) => {
          const a = (i / dots.length) * Math.PI * 2;
          return (
            <motion.span
              key={i}
              className="absolute start-1/2 top-1/2 size-2 rounded-full"
              style={{ background: i % 2 ? "var(--accent)" : "var(--fg)" }}
              initial={{ x: -4, y: -4, opacity: 0, scale: 0.4 }}
              animate={{ x: Math.cos(a) * 54 - 4, y: Math.sin(a) * 54 - 4, opacity: [0, 1, 0], scale: 1 }}
              transition={{ duration: 0.9, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            />
          );
        })}
      <motion.div
        className="flex size-20 items-center justify-center rounded-full bg-accent"
        initial={reduce ? false : { scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 18 }}
      >
        <svg viewBox="0 0 24 24" className="size-10" fill="none">
          <motion.path
            d="M5 12.5l4.2 4.2L19 7"
            stroke="#11130F"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.15, ease: "easeOut" }}
          />
        </svg>
      </motion.div>
    </div>
  );
}

function downloadIcs(order: Order, appName: string) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  const start = new Date(`${order.slot.date}T${pad(order.slot.startHour)}:00:00`);
  const end = new Date(`${order.slot.date}T${pad(order.slot.endHour)}:00:00`);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FreshCart//Checkout prototype//EN",
    "BEGIN:VEVENT",
    `UID:${order.id}@freshcart.example`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${appName} delivery (${order.id})`,
    `LOCATION:${order.address.unit}\\, ${order.address.building}\\, ${order.address.area}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `freshcart-${order.id}.ics` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
