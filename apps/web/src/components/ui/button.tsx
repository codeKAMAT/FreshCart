"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./spinner";

export const buttonStyles = cva(
  [
    "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold",
    "transition-[background-color,color,box-shadow,transform,opacity] duration-150 ease-out-soft",
    "active:scale-[0.98] disabled:active:scale-100",
    "disabled:opacity-45",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-fg hover:bg-primary-hover shadow-[0_10px_30px_-14px_rgb(17_19_15/0.55)]",
        accent: "bg-accent text-accent-fg hover:brightness-95",
        secondary:
          "border-[1.5px] border-border-strong bg-surface text-fg hover:border-fg hover:bg-surface-sunken",
        ghost: "text-fg hover:bg-surface-sunken",
        link: "h-auto px-0 text-fg underline decoration-[1.5px] underline-offset-4 hover:decoration-[3px]",
        danger: "bg-danger text-white hover:brightness-95",
        wallet: "bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200",
      },
      size: {
        sm: "h-11 rounded-full px-4 text-sm", // 44px — the minimum we ship
        md: "h-12 rounded-full px-5 text-base",
        lg: "h-14 rounded-full px-6 text-[17px]", // primary CTAs: 56px thumb target
        icon: "size-11 shrink-0 rounded-full",
      },
      block: { true: "w-full" },
    },
    compoundVariants: [{ variant: "link", className: "h-11 rounded-none" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonStyles> {
  /** Shows a spinner, swaps the label and blocks repeat taps without losing focus. */
  loading?: boolean;
  loadingLabel?: ReactNode;
  icon?: ReactNode;
  iconEnd?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, block, loading, loadingLabel, icon, iconEnd, children, onClick, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonStyles({ variant, size, block }), loading && "cursor-progress", className)}
      aria-busy={loading || undefined}
      // aria-disabled (not disabled) keeps the button focusable while busy,
      // so keyboard and screen-reader users don't lose their place.
      aria-disabled={loading || undefined}
      onClick={(e) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...props}
    >
      {loading ? (
        <>
          <Spinner className="size-5" />
          <span>{loadingLabel ?? children}</span>
        </>
      ) : (
        <>
          {icon}
          {children}
          {iconEnd}
        </>
      )}
    </button>
  );
});
