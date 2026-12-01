"use client";

import { formatMoney } from "@freshcart/core";
import { ArrowLeft, Check, FlaskConical, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import { usePrefs, useLocale, useT } from "@/lib/prefs";
import { PROGRESS_STEPS, useNav, type Step } from "../nav";
import { useCheckout, useTotals } from "../store";

const iconBtn =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-fg transition-colors hover:bg-surface-sunken";

function subscribeScheme(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function useSystemDark() {
  return useSyncExternalStore(
    subscribeScheme,
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false,
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const t = useT();
  const theme = usePrefs((s) => s.theme);
  const setTheme = usePrefs((s) => s.setTheme);
  const systemDark = useSystemDark();
  // Resolve "system" so the icon shows what the user currently sees.
  const isDark = theme === "dark" || (theme === "system" && systemDark);
  return (
    <button
      type="button"
      className={cn(iconBtn, className)}
      aria-label={`${t.common.theme}: ${isDark ? t.common.themeDark : t.common.themeLight}`}
      aria-pressed={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Moon aria-hidden className="size-5" /> : <Sun aria-hidden className="size-5" />}
    </button>
  );
}

export function LanguageToggle({ className }: { className?: string }) {
  const t = useT();
  const toggle = usePrefs((s) => s.toggleLocale);
  const locale = useLocale();
  return (
    <button
      type="button"
      onClick={toggle}
      title={t.common.switchLanguageLabel}
      lang={locale === "en" ? "ar" : "en"}
      className={cn(iconBtn, "w-auto px-3 text-[15px] font-bold", className)}
    >
      {t.common.switchLanguage}
    </button>
  );
}

export function CheckoutHeader({ onOpenDemo }: { onOpenDemo: () => void }) {
  const t = useT();
  const { step, back } = useNav();
  const showBack = step !== "cart" && step !== "confirmation";

  return (
    <header className="pt-safe sticky top-0 z-30 border-b border-border/70 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-1 px-3 sm:px-6">
        {showBack ? (
          <button type="button" onClick={back} className={iconBtn} aria-label={t.common.back}>
            <ArrowLeft aria-hidden className="rtl-flip size-[22px]" />
          </button>
        ) : (
          <Link href="/" className="rounded-full px-1 py-1" aria-label={`${t.common.appName} — case study home`}>
            <Logo label={t.common.appName} />
          </Link>
        )}
        {showBack && (
          <span className="ms-1 truncate font-wide text-[17px] font-bold lowercase">{t.common.appName}</span>
        )}
        <div className="ms-auto flex items-center">
          <ThemeToggle />
          <LanguageToggle />
          <button
            type="button"
            onClick={onOpenDemo}
            className={cn(iconBtn, "xl:hidden")}
            aria-label="Open demo controls"
          >
            <FlaskConical aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

/** Three labelled segments. Finished steps are buttons, so you can jump back. */
export function StepProgress() {
  const t = useT();
  const { step, go } = useNav();
  const current = PROGRESS_STEPS.indexOf(step);
  if (current < 0) return null;
  const labels: Record<string, string> = { delivery: t.steps.delivery, slot: t.steps.slot, payment: t.steps.payment };

  return (
    <nav aria-label={t.steps.progressLabel} className="mb-6">
      <p className="mb-2 text-sm font-semibold text-fg-muted">{t.steps.stepOf(current + 1, PROGRESS_STEPS.length)}</p>
      <ol className="grid grid-cols-3 gap-2">
        {PROGRESS_STEPS.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const content = (
            <>
              <span
                aria-hidden
                className={cn(
                  "block h-1.5 w-full rounded-full transition-colors duration-300",
                  done ? "bg-fg" : active ? "bg-accent ring-1 ring-fg/15" : "bg-border",
                )}
              />
              <span className={cn("mt-2 flex items-center gap-1 text-sm", active ? "font-bold text-fg" : "text-fg-muted")}>
                {done && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
                {labels[s]}
              </span>
            </>
          );
          return (
            <li key={s}>
              {done ? (
                <button type="button" onClick={() => go(s as Step)} className="block min-h-11 w-full text-start">
                  {content}
                </button>
              ) : (
                <div aria-current={active ? "step" : undefined} className="min-h-11">
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Sticky action bar in the thumb zone. The total rides along with the CTA,
 * so the price is never more than a glance away.
 */
export function StepFooter({ children, showTotal = true, note }: { children: ReactNode; showTotal?: boolean; note?: ReactNode }) {
  const t = useT();
  const locale = useLocale();
  const totals = useTotals();
  return (
    <div className="pb-safe sticky bottom-0 z-20 -mx-4 mt-8 border-t border-border/70 bg-bg/90 px-4 pt-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-t-2xl lg:border-x lg:px-5">
      {showTotal && (
        <div className="mb-2 flex items-baseline justify-between text-[15px] lg:hidden">
          <span className="text-fg-muted">
            {t.summary.total} · {t.cart.items(totals.itemCount)}
          </span>
          <span className="tabular text-lg font-extrabold">{formatMoney(totals.total, locale)}</span>
        </div>
      )}
      {children}
      {note && <div className="mt-2 text-center text-sm text-fg-muted">{note}</div>}
    </div>
  );
}

export function StepHeading({ title, sub, id = "step-title" }: { title: ReactNode; sub?: ReactNode; id?: string }) {
  return (
    <div className="mb-6">
      <h1 id={id} tabIndex={-1} className="font-wide text-[28px] font-extrabold leading-[1.1] tracking-tight outline-none sm:text-[34px]">
        {title}
      </h1>
      {sub && <p className="mt-2 text-[16px] text-fg-muted">{sub}</p>}
    </div>
  );
}

export function usePromoCode() {
  return useCheckout((s) => s.promo?.code ?? null);
}
