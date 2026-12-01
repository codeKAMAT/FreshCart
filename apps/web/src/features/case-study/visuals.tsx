import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/* ---------------- Flow: before vs after ---------------- */

type FlowNode = { label: string; note?: string; pain?: boolean; accent?: boolean };

function FlowRow({ nodes, tone }: { nodes: FlowNode[]; tone: "before" | "after" }) {
  return (
    <ol className="flex flex-wrap items-stretch gap-y-3">
      {nodes.map((n, i) => (
        <li key={n.label} className="flex items-center">
          <div
            className={cn(
              "relative min-w-[120px] rounded-2xl border px-4 py-3",
              tone === "before" ? "border-white/15 bg-white/[0.04]" : "border-lime/40 bg-lime/10",
              n.accent && "border-lime bg-lime text-ink",
            )}
          >
            <p className="text-[15px] font-bold">{n.label}</p>
            {n.note && <p className={cn("mt-0.5 text-[13px]", n.accent ? "text-ink/70" : "text-paper/60")}>{n.note}</p>}
            {n.pain && (
              <span className="absolute -end-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-[#FF6B4A] text-[11px] font-black text-ink">
                !
              </span>
            )}
          </div>
          {i < nodes.length - 1 && (
            <svg aria-hidden viewBox="0 0 24 12" className="rtl-flip mx-1.5 h-3 w-6 shrink-0 text-paper/40">
              <path d="M0 6h20m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          )}
        </li>
      ))}
    </ol>
  );
}

export function FlowComparison() {
  return (
    <div className="space-y-10">
      <div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-paper/50">Before · 6 screens · ~20 inputs</p>
        <FlowRow
          tone="before"
          nodes={[
            { label: "Cart", note: "24px buttons", pain: true },
            { label: "Sign up", note: "4 fields, forced", pain: true },
            { label: "Address", note: "11 fields", pain: true },
            { label: "Slot", note: "42-item dropdown", pain: true },
            { label: "Payment", note: "+AED 20 surprise", pain: true },
            { label: "Done", note: "'Order received'", pain: true },
          ]}
        />
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-lime">After · guest · 3 checkout steps</p>
        <FlowRow
          tone="after"
          nodes={[
            { label: "Basket", note: "fees + total shown" },
            { label: "1 · Delivery", note: "8 fields, no account" },
            { label: "2 · Time", note: "tabs + held slot" },
            { label: "3 · Pay", note: "same total, Apple Pay" },
            { label: "Confirmed", note: "when, where, next", accent: true },
          ]}
        />
      </div>
      <div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-lime">After · returning (Sara) · 2 taps</p>
        <FlowRow
          tone="after"
          nodes={[
            { label: "Basket", note: "tap Checkout" },
            { label: "Review & pay", note: "saved address, usual slot, saved card" },
            { label: "Confirmed", note: "under 2 minutes", accent: true },
          ]}
        />
      </div>
    </div>
  );
}

/* ---------------- Low-fi wireframes ---------------- */

const bar = (w: string, h = "h-2", extra = "") => <div className={cn("rounded-full bg-ink/15", w, h, extra)} />;

function WirePhone({ title, notes, children }: { title: string; notes: string[]; children: ReactNode }) {
  return (
    <figure className="flex w-[200px] shrink-0 snap-start flex-col">
      <div className="relative h-[400px] overflow-hidden rounded-[30px] border-2 border-ink/80 bg-white p-3">
        <div className="mb-3 flex items-center justify-between">
          {bar("w-14", "h-2.5")}
          <div className="flex gap-1">
            <div className="size-3 rounded-full border border-ink/30" />
            <div className="size-3 rounded-full border border-ink/30" />
          </div>
        </div>
        {children}
      </div>
      <figcaption className="mt-3">
        <p className="font-bold">{title}</p>
        <ul className="mt-1 space-y-0.5 text-[13px] text-ink/65">
          {notes.map((n) => (
            <li key={n}>— {n}</li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

const Box = ({ className, children }: { className?: string; children?: ReactNode }) => (
  <div className={cn("rounded-lg border border-dashed border-ink/30", className)}>{children}</div>
);
const Cta = ({ label }: { label: string }) => (
  <div className="absolute inset-x-3 bottom-3 space-y-1.5">
    <div className="flex justify-between">{bar("w-12")}{bar("w-10")}</div>
    <div className="flex h-9 items-center justify-center rounded-full bg-ink text-[10px] font-bold uppercase tracking-wider text-lime">{label}</div>
  </div>
);
const Progress = ({ n }: { n: number }) => (
  <div className="mb-3 grid grid-cols-3 gap-1">
    {[0, 1, 2].map((i) => (
      <div key={i} className={cn("h-1 rounded-full", i < n ? "bg-ink" : i === n ? "bg-lime ring-1 ring-ink/30" : "bg-ink/10")} />
    ))}
  </div>
);

export function Wireframes() {
  return (
    <div
      className="no-scrollbar -mx-4 flex snap-x gap-6 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6"
      tabIndex={0}
      role="region"
      aria-label="Low-fidelity wireframes (scrolls sideways)"
    >
      <WirePhone title="Basket" notes={["fees + total visible", "earliest slot shown", "promo collapsed", "1 CTA in thumb zone"]}>
        {bar("w-24", "h-3.5", "mb-1")}
        <div className="mb-3 h-4 w-28 rounded-full bg-lime/50" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="mb-2 flex items-center gap-2">
            <Box className="size-9" />
            <div className="flex-1 space-y-1">{bar("w-16")}{bar("w-10")}</div>
            <div className="h-6 w-14 rounded-full bg-ink/10" />
          </div>
        ))}
        <Box className="mt-2 space-y-1.5 p-2">
          <div className="flex justify-between">{bar("w-10")}{bar("w-8")}</div>
          <div className="flex justify-between">{bar("w-12")}{bar("w-8")}</div>
          <div className="flex justify-between">{bar("w-14")}{bar("w-8")}</div>
        </Box>
        <Cta label="Checkout · total" />
      </WirePhone>

      <WirePhone title="1 · Delivery" notes={["guest by default", "'sign in' first", "labels above inputs", "8 fields, autofill"]}>
        <Progress n={0} />
        {bar("w-28", "h-3.5", "mb-2")}
        <div className="mb-3 h-5 w-24 rounded-full bg-ink/10" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="mb-2.5 space-y-1">
            {bar("w-12", "h-1.5")}
            <Box className="h-6" />
          </div>
        ))}
        <Cta label="Continue" />
      </WirePhone>

      <WirePhone title="2 · Time" notes={["day tabs (Hick's law)", "full = struck, disabled", "'only 2 left' up front", "held for 15 min"]}>
        <Progress n={1} />
        {bar("w-28", "h-3.5", "mb-3")}
        <div className="mb-3 flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={cn("h-10 w-9 shrink-0 rounded-lg border", i === 1 ? "border-ink bg-ink" : "border-ink/25")} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Box
              key={i}
              className={cn(
                "h-11",
                i === 2 && "border-solid border-ink bg-lime/40",
                i === 4 && "bg-[repeating-linear-gradient(135deg,transparent_0_4px,rgb(0_0_0/0.08)_4px_8px)]",
              )}
            />
          ))}
        </div>
        <Cta label="Continue" />
      </WirePhone>

      <WirePhone title="3 · Pay" notes={["review with 'Change'", "Apple Pay first", "formatted card fields", "Pay never greyed out"]}>
        <Progress n={2} />
        {bar("w-16", "h-3.5", "mb-3")}
        <Box className="mb-3 space-y-2 p-2">
          <div className="flex justify-between">{bar("w-20")}{bar("w-8")}</div>
          <div className="flex justify-between">{bar("w-16")}{bar("w-8")}</div>
        </Box>
        <div className="mb-2 h-8 rounded-full bg-ink/80" />
        {bar("w-16", "h-1.5", "mx-auto mb-2")}
        <Box className="mb-2 h-6" />
        <div className="mb-2 grid grid-cols-2 gap-1.5">
          <Box className="h-6" />
          <Box className="h-6" />
        </div>
        <Box className="h-6" />
        <Cta label="Pay total" />
      </WirePhone>

      <WirePhone title="Confirmed" notes={["arrival window as hero", "next steps", "add to calendar", "save details (optional)"]}>
        <div className="mb-3 size-10 rounded-full bg-lime" />
        {bar("w-28", "h-3.5", "mb-1")}
        {bar("w-20", "h-2", "mb-3")}
        <div className="mb-3 space-y-1.5 rounded-xl bg-ink p-3">
          <div className="h-1.5 w-10 rounded-full bg-white/30" />
          <div className="h-3 w-24 rounded-full bg-white/80" />
          <div className="mt-2 flex gap-1.5">
            <div className="h-5 flex-1 rounded-full bg-lime" />
            <div className="h-5 flex-1 rounded-full border border-white/30" />
          </div>
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="mb-2 flex items-center gap-2">
            <div className="size-5 rounded-full bg-lime/60" />
            {bar("w-24")}
          </div>
        ))}
      </WirePhone>
    </div>
  );
}
