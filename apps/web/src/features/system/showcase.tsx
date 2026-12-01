"use client";

import { tokens } from "@freshcart/core";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { LanguageToggle, ThemeToggle } from "@/features/checkout/parts/chrome";
import { RadioDot } from "@/features/checkout/parts/slot-bits";
import { cn } from "@/lib/cn";

const { color, space, radius, type, touch, motion } = tokens;

function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-24 border-t border-border py-14">
      <h2 id={`${id}-h`} className="font-wide text-3xl font-extrabold lowercase">
        {title}
      </h2>
      {intro && <p className="mt-2 max-w-2xl text-fg-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-bold uppercase tracking-[0.12em] text-fg-muted">{label}</span>
      {children}
    </div>
  );
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

export function SystemShowcase() {
  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="pt-safe sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Link href="/" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-surface-sunken" aria-label="Back to case study">
            <ArrowLeft aria-hidden className="rtl-flip size-5" />
          </Link>
          <LogoMark />
          <span className="font-wide text-lg font-extrabold lowercase">design system</span>
          <div className="ms-auto flex items-center">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="py-14">
          <h1 className="font-display text-[clamp(48px,9vw,112px)] lowercase">tokens → components</h1>
          <p className="mt-4 max-w-2xl text-lg text-fg-muted">
            One source of truth (<code className="rounded bg-surface-sunken px-1.5 py-0.5 text-[15px]">packages/core/src/tokens.ts</code>)
            generates the web CSS variables and is imported directly by React Native. Toggle the theme above: every swatch and
            component below re-renders from the same semantic tokens.
          </p>
          <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2">
            {["colour", "type", "spacing", "buttons", "inputs", "selection", "feedback", "motion"].map((s) => (
              <a key={s} href={`#${s}`} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold lowercase hover:border-fg">
                {s}
              </a>
            ))}
          </nav>
        </div>

        <Section id="colour" title="colour" intro="Semantic tokens, light and dark. Lime is only ever a fill — text pairs are unit-tested for WCAG AA (4.5:1 text, 3:1 UI).">
          <div className="grid gap-8 lg:grid-cols-2">
            {(["light", "dark"] as const).map((mode) => (
              <div key={mode} className="rounded-3xl p-5 ring-1 ring-border" style={{ background: color[mode].bg }}>
                <p className="mb-4 font-bold" style={{ color: color[mode].fg }}>
                  {mode}
                </p>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {Object.entries(color[mode]).map(([name, hex]) => (
                    <li key={name} className="overflow-hidden rounded-xl" style={{ background: color[mode].surface, color: color[mode].fg }}>
                      <div className="h-14" style={{ background: hex, boxShadow: `inset 0 -1px 0 ${color[mode].border}` }} />
                      <div className="px-2.5 py-2">
                        <p className="truncate text-[13px] font-semibold">--{kebab(name)}</p>
                        <p className="tabular text-xs" style={{ color: color[mode].fgMuted }}>
                          {hex}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="type" title="type" intro="Mona Sans (variable width 75–125) for Latin, IBM Plex Sans Arabic for Arabic. 16px floor on inputs prevents iOS zoom. Display = width 125, weight 800, tight tracking.">
          <p className="font-display mb-8 text-6xl lowercase">display · مرحبا</p>
          <ul className="divide-y divide-border">
            {Object.entries(type)
              .reverse()
              .map(([name, [size, lh]]) => (
                <li key={name} className="flex items-baseline gap-6 py-3">
                  <span className="tabular w-24 shrink-0 text-sm text-fg-muted">
                    {name} · {size}/{lh}
                  </span>
                  <span style={{ fontSize: size, lineHeight: `${lh}px` }} className="truncate font-semibold">
                    Your weekly shop, sorted
                  </span>
                </li>
              ))}
          </ul>
        </Section>

        <Section id="spacing" title="spacing, radius, touch" intro="4-point spacing scale. Radius is calmer on inputs, friendlier on containers. Every interactive element is at least 44×44.">
          <div className="grid gap-10 lg:grid-cols-3">
            <ul className="space-y-2">
              {Object.entries(space)
                .filter(([, v]) => v > 0)
                .map(([k, v]) => (
                  <li key={k} className="flex items-center gap-3">
                    <span className="tabular w-16 text-sm text-fg-muted">
                      {k} · {v}px
                    </span>
                    <span className="h-3 rounded-full bg-accent ring-1 ring-fg/10" style={{ width: v * 2 }} />
                  </li>
                ))}
            </ul>
            <ul className="grid grid-cols-3 gap-3">
              {Object.entries(radius).map(([k, v]) => (
                <li key={k} className="flex flex-col items-center gap-2">
                  <span className="size-16 border-2 border-fg bg-surface" style={{ borderRadius: Math.min(v, 32) }} />
                  <span className="text-sm text-fg-muted">
                    {k} · {v === 999 ? "pill" : `${v}px`}
                  </span>
                </li>
              ))}
            </ul>
            <ul className="flex items-end gap-4">
              {Object.entries(touch).map(([k, v]) => (
                <li key={k} className="flex flex-col items-center gap-2">
                  <span className="flex items-center justify-center rounded-full border-2 border-dashed border-fg text-xs font-bold" style={{ width: v, height: v }}>
                    {v}
                  </span>
                  <span className="text-sm text-fg-muted">{k}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="buttons" title="buttons" intro="States are forced here for review; in the app they come from :hover, :focus-visible and the loading prop. 'Disabled' exists in the system but the checkout never uses it for Pay.">
          <div className="space-y-8">
            {(
              [
                ["primary", "Checkout"],
                ["secondary", "Change"],
                ["accent", "Add to calendar"],
                ["wallet", "Pay with Apple Pay"],
              ] as const
            ).map(([variant, label]) => (
              <div key={variant}>
                <p className="mb-3 font-bold">{variant}</p>
                <div className="flex flex-wrap items-end gap-6">
                  <State label="default">
                    <Button variant={variant}>{label}</Button>
                  </State>
                  <State label="hover">
                    <Button variant={variant} className={cn(variant === "primary" && "!bg-primary-hover", variant === "secondary" && "!border-fg !bg-surface-sunken", variant === "accent" && "brightness-95", variant === "wallet" && "!bg-neutral-800 dark:!bg-neutral-200")}>
                      {label}
                    </Button>
                  </State>
                  <State label="focus">
                    <Button variant={variant} className="outline outline-[3px] outline-offset-2 outline-focus">
                      {label}
                    </Button>
                  </State>
                  <State label="disabled">
                    <Button variant={variant} disabled>
                      {label}
                    </Button>
                  </State>
                  <State label="loading">
                    <Button variant={variant} loading loadingLabel="Processing…">
                      {label}
                    </Button>
                  </State>
                </div>
              </div>
            ))}
            <div>
              <p className="mb-3 font-bold">sizes</p>
              <div className="flex flex-wrap items-end gap-4">
                <Button size="sm">sm · 44</Button>
                <Button size="md">md · 48</Button>
                <Button size="lg" iconEnd={<ArrowRight aria-hidden className="rtl-flip size-5" />}>
                  lg · 56 primary
                </Button>
                <Button size="lg" variant="primary" icon={<Lock aria-hidden className="size-[18px]" />}>
                  Pay AED 154.15
                </Button>
              </div>
            </div>
          </div>
        </Section>

        <Section id="inputs" title="inputs" intro="Label always above, hint below, error replaces hint with icon + text and aria-invalid/aria-describedby. Validation on blur; errors clear as you type.">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <TextField label="Default" hint="Your driver will call this number" placeholder="050 123 4567" readOnly />
            <TextField label="Hover" placeholder="050 123 4567" className="!border-fg" readOnly />
            <TextField label="Focus" defaultValue="050 12" className="!border-fg !ring-[3px] !ring-focus/25" readOnly />
            <TextField label="Error" defaultValue="04 123 4567" error="Enter a UAE mobile number, like 050 123 4567" readOnly />
            <TextField label="Valid" defaultValue="050 123 4567" valid readOnly />
            <TextField label="Disabled" defaultValue="Dubai" disabled />
            <SelectField label="Native select" defaultValue="dubai">
              <option value="dubai">Dubai</option>
              <option value="abu-dhabi">Abu Dhabi</option>
            </SelectField>
            <TextField label="Loading (async check)" defaultValue="FRESH10" adornment={<span className="size-5 animate-spin rounded-full border-2 border-fg/20 border-t-fg" aria-hidden />} readOnly />
            <TextField label="Promo code" optionalLabel="optional" placeholder="FRESH10" readOnly />
          </div>
        </Section>

        <Section id="selection" title="selection & quantity" intro="Radio cards for slots and payment methods (roving focus with arrow keys via Radix). Full slots are struck through and dashed — never colour alone.">
          <div className="flex flex-wrap items-start gap-6">
            <State label="slot · default">
              <SlotSample label="10 am – 12 pm" />
            </State>
            <State label="slot · selected">
              <SlotSample label="6 – 8 pm" checked badge="Your usual" />
            </State>
            <State label="slot · few left">
              <SlotSample label="8 – 10 pm" few="Only 2 left" />
            </State>
            <State label="slot · full">
              <SlotSample label="6 – 8 pm" full />
            </State>
            <State label="quantity stepper">
              <div className="flex flex-col gap-3">
                <QuantityStepper qty={2} onChange={() => {}} onRemove={() => {}} labels={{ increase: "Add one", decrease: "Remove one", remove: "Remove", quantity: "Quantity 2" }} />
                <QuantityStepper qty={1} onChange={() => {}} onRemove={() => {}} labels={{ increase: "Add one", decrease: "Remove one", remove: "Remove", quantity: "Quantity 1" }} />
              </div>
            </State>
          </div>
        </Section>

        <Section id="feedback" title="feedback" intro="role=alert only for errors the user must act on; everything else is a polite status.">
          <div className="grid gap-3 md:grid-cols-2">
            <Banner tone="info" title="Info" live="off">Same AED 15 delivery fee for every slot.</Banner>
            <Banner tone="success" title="Success" live="off">FRESH10 applied — you&apos;re saving.</Banner>
            <Banner tone="warning" title="That slot just filled up" live="off">These are the closest times still free.</Banner>
            <Banner tone="danger" title="Payment didn't go through" live="off">Your bank declined this payment. You haven&apos;t been charged.</Banner>
            <Banner tone="offline" title="You're offline" live="off">Your basket and details are saved on this device.</Banner>
            <div className="space-y-2 rounded-lg border border-border p-4">
              <div className="skeleton h-5 w-2/3 rounded" />
              <div className="skeleton h-5 w-1/2 rounded" />
              <p className="pt-1 text-sm text-fg-muted">Skeleton (slow network), then &ldquo;Still working on it…&rdquo; after 2.5s</p>
            </div>
          </div>
        </Section>

        <Section id="motion" title="motion" intro="Short, purposeful, interruptible. All transforms are removed under prefers-reduced-motion; opacity-only fades remain.">
          <ul className="grid gap-3 sm:grid-cols-4">
            {[
              ["fast", `${motion.fast}ms`, "press, hover"],
              ["base", `${motion.base}ms`, "toggles, reveals"],
              ["slow", `${motion.slow}ms`, "sheets, step slides"],
              ["ease-out", `cubic-bezier(${motion.easeOut.join(", ")})`, "everything"],
            ].map(([k, v, use]) => (
              <li key={k} className="rounded-2xl bg-surface p-4 ring-1 ring-border">
                <p className="font-bold">{k}</p>
                <p className="tabular text-sm text-fg-muted">{v}</p>
                <p className="mt-2 text-sm">{use}</p>
              </li>
            ))}
          </ul>
        </Section>
      </main>
    </div>
  );
}

function SlotSample({ label, checked, badge, few, full }: { label: string; checked?: boolean; badge?: string; few?: string; full?: boolean }) {
  return (
    <div
      className={cn(
        "flex min-h-[76px] w-40 flex-col justify-between gap-1 rounded-2xl border-[1.5px] p-3.5",
        checked ? "border-fg bg-accent-soft" : "border-border bg-surface",
        full && "border-dashed bg-[repeating-linear-gradient(135deg,transparent_0_8px,var(--surface-sunken)_8px_16px)] text-fg-muted",
      )}
    >
      <span className="flex items-start justify-between gap-2">
        <span className={cn("tabular text-[17px] font-bold", full && "line-through decoration-2")}>{label}</span>
        {!full && <RadioDot checked={!!checked} />}
      </span>
      {badge && <span className="self-start rounded-full bg-accent px-2 py-0.5 text-[13px] font-semibold text-accent-fg">{badge}</span>}
      {few && <span className="text-[13px] font-semibold text-warning">{few}</span>}
      {full && <span className="text-[13px] font-semibold">Full</span>}
    </div>
  );
}
