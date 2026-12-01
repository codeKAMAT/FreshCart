"use client";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { announce } from "@/components/ui/announcer";
import { Banner } from "@/components/ui/banner";
import { Sheet } from "@/components/ui/sheet";
import { useIsOffline } from "@/lib/hooks";
import { useLocale, useT } from "@/lib/prefs";
import { analytics, scenarioStore } from "@/lib/services";
import { PRODUCT_BY_ID, RETURNING_CUSTOMER } from "@freshcart/core";
import { DemoPanel } from "./demo/demo-panel";
import { NavContext, isStep, nextStep, prevStep, stepRank, type NavApi, type Step } from "./nav";
import { CheckoutHeader } from "./parts/chrome";
import { OrderSummary } from "./parts/order-summary";
import { useSlots } from "./slots-store";
import { useCheckout, useTotals } from "./store";
import { CartStep } from "./steps/cart-step";
import { ConfirmationStep } from "./steps/confirmation-step";
import { DeliveryStep } from "./steps/delivery-step";
import { PaymentStep } from "./steps/payment-step";
import { ReviewStep } from "./steps/review-step";
import { SlotStep } from "./steps/slot-step";

/** Sends people to the furthest step they're actually allowed to be on. */
function guard(requested: Step): Step {
  const s = useCheckout.getState();
  if (s.order) return "confirmation";
  if (requested === "confirmation" || s.lines.length === 0) return "cart";
  if (requested === "review") return s.persona === "returning" ? "review" : "delivery";
  if (requested === "slot" && !s.addressDone) return "delivery";
  if (requested === "payment") {
    if (s.persona === "returning") return "review";
    if (!s.addressDone) return "delivery";
    if (!s.slotId) return "slot";
  }
  return requested;
}

const readHash = (): Step => {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return isStep(h) ? h : "cart";
};

/** Deep links from the case-study page, e.g. /checkout/?demo=declined */
function applyDemoParam(): Step | null {
  const params = new URLSearchParams(window.location.search);
  const demo = params.get("demo");
  if (!demo) return null;
  const store = useCheckout.getState();
  scenarioStore.reset();
  window.history.replaceState(null, "", window.location.pathname);
  switch (demo) {
    case "guest":
      store.resetDemo("guest");
      return "cart";
    case "returning":
      store.resetDemo("returning");
      return "cart";
    case "empty":
      store.resetDemo("returning");
      store.emptyCart();
      return "cart";
    case "soldout":
      store.resetDemo("guest");
      store.setAddress(RETURNING_CUSTOMER.address);
      scenarioStore.set({ slotRace: true });
      return "slot";
    case "declined":
      store.resetDemo("returning");
      scenarioStore.set({ payment: "decline" });
      return "review";
    case "offline":
      store.resetDemo("returning");
      scenarioStore.set({ network: "offline" });
      return "cart";
    case "slow":
      store.resetDemo("guest");
      store.setAddress(RETURNING_CUSTOMER.address);
      scenarioStore.set({ network: "slow" });
      void useSlots.getState().load({ force: true });
      return "slot";
    default:
      return null;
  }
}

export function CheckoutApp() {
  const [initialStep, setInitialStep] = useState<Step | null>(null);

  // Side effects (store resets, history.replaceState for deep links) belong
  // here, after rehydration — never during render, where they'd update
  // Next's router mid-render.
  useEffect(() => {
    // Cancellation guard: StrictMode runs effects twice in dev, and only the
    // surviving run may consume the one-shot ?demo= param.
    let cancelled = false;
    void Promise.resolve(useCheckout.persist.rehydrate()).then(() => {
      if (!cancelled) setInitialStep(guard(applyDemoParam() ?? readHash()));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!initialStep) return <CheckoutSkeleton />;
  return <CheckoutShell initialStep={initialStep} />;
}

function CheckoutShell({ initialStep }: { initialStep: Step }) {
  const t = useT();
  const [step, setStep] = useState<Step>(initialStep);
  const [direction, setDirection] = useState(1);
  const [demoOpen, setDemoOpen] = useState(false);
  const enteredAt = useRef(0);
  const firstRender = useRef(true);
  const stepRef = useRef(step);
  useLayoutEffect(() => {
    stepRef.current = step;
  }, [step]);

  const apply = useCallback((target: Step, mode: "push" | "replace" | "none") => {
    const to = guard(target);
    setDirection(stepRank(to) >= stepRank(stepRef.current) ? 1 : -1);
    if (mode !== "none") {
      const url = `${window.location.pathname}#${to}`;
      if (mode === "push" && to !== stepRef.current) window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    }
    setStep(to);
  }, []);

  // Keep the URL honest on load, and honour the browser/Android back button.
  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}#${stepRef.current}`);
    const onPop = () => apply(readHash(), "replace");
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [apply]);

  // On every step change: analytics, title, scroll, and move focus to the
  // new heading so screen readers announce where you are.
  useEffect(() => {
    enteredAt.current = Date.now();
    analytics.track({ name: "checkout_viewed", step, persona: useCheckout.getState().persona });
    const titles: Record<Step, string> = {
      cart: t.cart.title,
      delivery: t.steps.delivery,
      slot: t.steps.slot,
      payment: t.steps.payment,
      review: t.steps.review,
      confirmation: t.confirmation.title,
    };
    document.title = `${titles[step]} · ${t.common.appName}`;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.getElementById("step-title")?.focus({ preventScroll: true }));
  }, [step, t]);

  // Sara gets interrupted: measure it, and keep her place when she returns.
  useEffect(() => {
    let hiddenAt = 0;
    const onVis = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        analytics.track({ name: "checkout_backgrounded", step: stepRef.current });
      } else if (hiddenAt) {
        analytics.track({ name: "checkout_resumed", step: stepRef.current, awayMs: Date.now() - hiddenAt });
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const nav = useMemo<NavApi>(
    () => ({
      step,
      go: (s, o) => apply(s, o?.replace ? "replace" : "push"),
      next: () => apply(nextStep(stepRef.current, useCheckout.getState().persona), "push"),
      back: () => apply(prevStep(stepRef.current, useCheckout.getState().persona), "push"),
      complete: () =>
        analytics.track({ name: "step_completed", step: stepRef.current, ms: Date.now() - enteredAt.current }),
    }),
    [step, apply],
  );

  const showAside = step !== "confirmation";

  return (
    <NavContext.Provider value={nav}>
      <MotionConfig reducedMotion="user">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-fg px-4 py-3 font-semibold text-bg focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
        >
          {t.common.skipToContent}
        </a>
        <CheckoutHeader onOpenDemo={() => setDemoOpen(true)} />
        <OfflineBar />

        <div className="mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[300px_minmax(0,1fr)_340px]">
          <aside aria-label="Demo controls" className="hidden xl:block">
            <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-3xl border border-border bg-surface p-5">
              <p className="mb-1 font-wide text-lg font-extrabold">Demo controls</p>
              <p className="mb-5 text-sm text-fg-muted">For reviewers — not part of the product UI.</p>
              <DemoPanel />
            </div>
          </aside>

          <main id="main" className="mx-auto w-full min-w-0 max-w-[560px] pt-6">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                initial={{ opacity: 0, x: 28 * direction * (t.dir === "rtl" ? -1 : 1) }}
                animate={{ opacity: 1, x: 0, transition: { duration: 0.26, ease: [0.2, 0.8, 0.2, 1] } }}
                exit={{ opacity: 0, x: -20 * direction * (t.dir === "rtl" ? -1 : 1), transition: { duration: 0.12 } }}
              >
                <StepView step={step} />
              </motion.div>
            </AnimatePresence>
          </main>

          {showAside ? <DesktopSummary step={step} /> : <div className="hidden lg:block" />}
        </div>

        <UndoToast />

        <Sheet open={demoOpen} onOpenChange={setDemoOpen} title="Demo controls" description="For reviewers — trigger every edge case." closeLabel={t.common.close}>
          <DemoPanel onDone={() => setDemoOpen(false)} />
        </Sheet>
      </MotionConfig>
    </NavContext.Provider>
  );
}

function StepView({ step }: { step: Step }) {
  switch (step) {
    case "cart":
      return <CartStep />;
    case "delivery":
      return <DeliveryStep />;
    case "slot":
      return <SlotStep />;
    case "payment":
      return <PaymentStep />;
    case "review":
      return <ReviewStep />;
    case "confirmation":
      return <ConfirmationStep />;
  }
}

function DesktopSummary({ step }: { step: Step }) {
  const totals = useTotals();
  const promo = useCheckout((s) => s.promo);
  const lines = useCheckout((s) => s.lines);
  if (lines.length === 0) return <div className="hidden lg:block" />;
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-24 mt-6 rounded-3xl border border-border bg-surface p-6">
        <OrderSummary totals={totals} promoCode={promo?.code} step={step} />
      </div>
    </aside>
  );
}

function OfflineBar() {
  const t = useT();
  const offline = useIsOffline();
  const [prevOffline, setPrevOffline] = useState(offline);
  const [backOnline, setBackOnline] = useState(false);

  // Adjust state while rendering when the input changes (no effect cascade).
  if (offline !== prevOffline) {
    setPrevOffline(offline);
    setBackOnline(!offline);
  }

  useEffect(() => {
    if (!backOnline) return;
    announce(t.common.backOnline);
    const id = setTimeout(() => setBackOnline(false), 3000);
    return () => clearTimeout(id);
  }, [backOnline, t]);

  if (!offline && !backOnline) return null;
  return (
    <div className="mx-auto max-w-[560px] px-4 pt-4 sm:px-6 lg:max-w-[1320px]">
      {offline ? (
        <Banner tone="offline" title={t.common.offlineTitle}>
          {t.common.offlineBody}
        </Banner>
      ) : (
        <Banner tone="success" title={t.common.backOnline} />
      )}
    </div>
  );
}

/** "Removed · Undo" beats "Are you sure?" — fast, forgiving, one hand. */
function UndoToast() {
  const t = useT();
  const locale = useLocale();
  const lastRemoved = useCheckout((s) => s.lastRemoved);
  const undo = useCheckout((s) => s.undoRemove);
  const [expired, setExpired] = useState<object | null>(null);

  useEffect(() => {
    if (!lastRemoved) return;
    const name = PRODUCT_BY_ID[lastRemoved.line.productId]?.name[locale] ?? "";
    announce(`${t.cart.removed(name)}. ${t.cart.undo}`);
    const id = setTimeout(() => setExpired(lastRemoved), 6000);
    return () => clearTimeout(id);
  }, [lastRemoved, t, locale]);

  const product = lastRemoved && expired !== lastRemoved ? PRODUCT_BY_ID[lastRemoved.line.productId] : null;
  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed inset-x-4 bottom-36 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-surface-inverse py-2 pe-2 ps-4 text-fg-inverse shadow-2xl lg:bottom-8"
        >
          <span className="text-[15px] font-medium">{t.cart.removed(product.name[locale])}</span>
          <button
            type="button"
            onClick={() => {
              undo();
              analytics.track({ name: "cart_item_restored", productId: product.id });
            }}
            className="min-h-11 rounded-full bg-accent px-4 font-bold text-accent-fg"
          >
            {t.cart.undo}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CheckoutSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading checkout">
      <div className="h-16 border-b border-border" />
      <div className="mx-auto max-w-[560px] space-y-4 px-4 pt-8">
        <div className="skeleton h-9 w-2/3 rounded-lg" />
        <div className="skeleton h-5 w-1/3 rounded-lg" />
        <div className="skeleton mt-6 h-80 rounded-2xl" />
        <div className="skeleton h-40 rounded-2xl" />
      </div>
    </div>
  );
}
