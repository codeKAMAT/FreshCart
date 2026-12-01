"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * 44×44 targets (the old cart had 24px). At quantity 1 the minus turns into
 * a bin so "remove" is explicit — and it's undoable, so no confirm dialog.
 */
export function QuantityStepper({
  qty,
  onChange,
  onRemove,
  labels,
  className,
}: {
  qty: number;
  onChange: (qty: number) => void;
  onRemove: () => void;
  labels: { increase: string; decrease: string; remove: string; quantity: string };
  className?: string;
}) {
  const btn =
    "inline-flex size-11 items-center justify-center rounded-full text-fg transition-[background-color,transform] duration-150 hover:bg-surface active:scale-90";
  const atMin = qty <= 1;

  return (
    <div
      role="group"
      aria-label={labels.quantity}
      className={cn("inline-flex items-center rounded-full bg-surface-sunken p-0.5", className)}
    >
      <button
        type="button"
        className={cn(btn, atMin && "text-danger")}
        aria-label={atMin ? labels.remove : labels.decrease}
        onClick={() => (atMin ? onRemove() : onChange(qty - 1))}
      >
        {atMin ? <Trash2 aria-hidden className="size-[18px]" /> : <Minus aria-hidden className="size-[18px]" strokeWidth={2.5} />}
      </button>
      <output aria-hidden className="tabular w-7 text-center text-base font-bold">
        {qty}
      </output>
      <button
        type="button"
        className={btn}
        aria-label={labels.increase}
        disabled={qty >= 99}
        onClick={() => onChange(qty + 1)}
      >
        <Plus aria-hidden className="size-[18px]" strokeWidth={2.5} />
      </button>
    </div>
  );
}
