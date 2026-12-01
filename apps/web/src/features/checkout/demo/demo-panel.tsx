"use client";

import type { Scenario, TrackedEvent } from "@freshcart/core";
import { Activity, RotateCcw, ShoppingBasket } from "lucide-react";
import { Switch, ToggleGroup } from "radix-ui";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { usePrefs, type ThemePref } from "@/lib/prefs";
import { analytics, api, scenarioStore, useScenario } from "@/lib/services";
import { useNav } from "../nav";
import { useSlots } from "../slots-store";
import { useCheckout, type Persona } from "../store";

/**
 * Reviewer-facing controls (English only, deliberately outside the product
 * UI): flip persona, network and payment outcomes to see every edge case,
 * and watch the analytics events the flow emits in real time.
 */
export function DemoPanel({ onDone }: { onDone?: () => void }) {
  const scenario = useScenario();
  const persona = useCheckout((s) => s.persona);
  const resetDemo = useCheckout((s) => s.resetDemo);
  const emptyCart = useCheckout((s) => s.emptyCart);
  const theme = usePrefs((s) => s.theme);
  const setTheme = usePrefs((s) => s.setTheme);
  const locale = usePrefs((s) => s.locale);
  const setLocale = usePrefs((s) => s.setLocale);
  const nav = useNav();

  const set = (patch: Partial<Scenario>) => {
    scenarioStore.set(patch);
    if (patch.network && patch.network !== "offline" && useSlots.getState().status === "error") {
      void useSlots.getState().load({ force: true });
    }
  };

  const switchPersona = (p: Persona) => {
    resetDemo(p);
    api.resetRaces();
    nav.go("cart", { replace: true });
    onDone?.();
  };

  return (
    <div className="space-y-6 text-[15px]">
      <Group label="Shopper">
        <Segmented
          label="Shopper"
          value={persona}
          onChange={(v) => switchPersona(v as Persona)}
          options={[
            ["returning", "Returning · Sara"],
            ["guest", "New guest"],
          ]}
        />
        <Hint>{persona === "returning" ? "Express path: Checkout → Pay (2 taps)." : "Guest path: Delivery → Time → Payment."}</Hint>
      </Group>

      <Group label="Network">
        <Segmented
          label="Network"
          value={scenario.network}
          onChange={(v) => set({ network: v as Scenario["network"] })}
          options={[
            ["normal", "Normal"],
            ["slow", "Slow 3G"],
            ["offline", "Offline"],
          ]}
        />
      </Group>

      <Group label="Payment outcome">
        <Segmented
          label="Payment outcome"
          value={scenario.payment}
          onChange={(v) => set({ payment: v as Scenario["payment"] })}
          options={[
            ["approve", "Approve"],
            ["decline", "Decline"],
          ]}
        />
      </Group>

      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
        <span>
          <span className="block font-semibold">Slot sells out at the last second</span>
          <span className="text-sm text-fg-muted">Race condition on reserve</span>
        </span>
        <Switch.Root
          checked={scenario.slotRace}
          onCheckedChange={(slotRace) => {
            api.resetRaces();
            set({ slotRace });
          }}
          className="relative h-7 w-12 shrink-0 rounded-full bg-border transition-colors data-[state=checked]:bg-fg"
        >
          <Switch.Thumb className="block size-6 translate-x-0.5 rounded-full bg-surface shadow transition-transform data-[state=checked]:translate-x-[22px] data-[state=checked]:bg-accent rtl:-translate-x-0.5 rtl:data-[state=checked]:-translate-x-[22px]" />
        </Switch.Root>
      </label>

      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={<ShoppingBasket aria-hidden className="size-4" />}
          onClick={() => {
            emptyCart();
            nav.go("cart", { replace: true });
            onDone?.();
          }}
        >
          Empty basket
        </Button>
        <Button
          variant="secondary"
          size="sm"
          icon={<RotateCcw aria-hidden className="size-4" />}
          onClick={() => {
            scenarioStore.reset();
            api.resetRaces();
            analytics.clear();
            void useSlots.getState().load({ force: true });
            switchPersona(persona);
          }}
        >
          Reset demo
        </Button>
      </div>

      <Group label="Appearance">
        <Segmented
          label="Theme"
          value={theme}
          onChange={(v) => setTheme(v as ThemePref)}
          options={[
            ["system", "Auto"],
            ["light", "Light"],
            ["dark", "Dark"],
          ]}
        />
        <Segmented
          label="Language"
          value={locale}
          onChange={(v) => setLocale(v as "en" | "ar")}
          options={[
            ["en", "English"],
            ["ar", "العربية"],
          ]}
        />
      </Group>

      <EventFeed />
    </div>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-fg-muted">{label}</p>
      {children}
    </div>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="text-sm text-fg-muted">{children}</p>;
}

function Segmented({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(v) => v && onChange(v)}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-full bg-surface-sunken p-1"
    >
      {options.map(([v, text]) => (
        <ToggleGroup.Item
          key={v}
          value={v}
          className={cn(
            "min-h-11 rounded-full px-2 text-sm font-semibold text-fg-muted transition-colors",
            "data-[state=on]:bg-fg data-[state=on]:text-bg hover:text-fg data-[state=on]:hover:text-bg",
          )}
        >
          {text}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

function EventFeed() {
  const [events, setEvents] = useState<TrackedEvent[]>(() => analytics.recent());
  useEffect(() => analytics.subscribe(() => setEvents(analytics.recent())) as () => void, []);

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-fg-muted">
        <Activity aria-hidden className="size-3.5" /> Analytics events (live)
      </p>
      <ol
        className="max-h-64 space-y-1 overflow-y-auto rounded-xl bg-surface-inverse p-3 font-mono text-[12px] leading-relaxed text-fg-inverse"
        aria-label="Recent analytics events"
      >
        {events.length === 0 && <li className="opacity-60">Interact with the checkout to see events…</li>}
        {events.slice(0, 20).map((e) => {
          const { name, ...props } = e.event;
          return (
            <li key={e.id} className="animate-[rise-in_200ms_ease-out] break-words">
              <span className="text-accent">{name}</span>{" "}
              <span className="opacity-70">{JSON.stringify(props)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
