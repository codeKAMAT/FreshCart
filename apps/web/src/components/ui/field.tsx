"use client";

import { Check, ChevronDown, CircleAlert } from "lucide-react";
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";

/**
 * Labels always sit above the input (never placeholder-as-label), hints and
 * errors are wired up with aria-describedby, and errors carry an icon so they
 * don't rely on colour alone (WCAG 1.4.1).
 */
interface FieldShellProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optionalLabel?: string;
  className?: string;
  children: ReactNode;
}

export function FieldShell({ id, label, hint, error, optionalLabel, className, children }: FieldShellProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="flex items-baseline gap-1.5 text-[15px] font-semibold text-fg">
        {label}
        {optionalLabel && <span className="text-sm font-normal text-fg-muted">({optionalLabel})</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm font-medium text-danger">
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const controlStyles = (invalid?: boolean) =>
  cn(
    "peer h-14 w-full rounded-md border-[1.5px] bg-surface px-4 text-base text-fg",
    "placeholder:text-fg-subtle/80 transition-[border-color,box-shadow] duration-150",
    "hover:border-fg focus-visible:border-fg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-focus/25",
    invalid
      ? "border-danger bg-danger-soft/40 focus-visible:border-danger focus-visible:ring-danger/25"
      : "border-border-strong",
    "disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-fg-muted",
  );

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optionalLabel?: string;
  /** Shows a quiet tick once the value has been checked and is valid. */
  valid?: boolean;
  /** Rendered inside the input at the end (e.g. card brand). */
  adornment?: ReactNode;
  containerClassName?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, optionalLabel, valid, adornment, containerClassName, className, ...props },
  ref,
) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const hasEnd = Boolean(adornment) || (valid && !error);

  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optionalLabel={optionalLabel} className={containerClassName}>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-required={optionalLabel ? undefined : true}
          className={cn(controlStyles(Boolean(error)), hasEnd && "pe-12", className)}
          {...props}
        />
        {hasEnd && (
          <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center gap-1.5">
            {adornment}
            {valid && !error && !adornment && (
              <Check aria-hidden className="size-5 text-success" strokeWidth={2.5} />
            )}
          </span>
        )}
      </div>
    </FieldShell>
  );
});

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "id"> {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  containerClassName?: string;
}

/** Native <select>: on phones it opens the OS picker, which beats any custom dropdown. */
export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(function SelectField(
  { label, hint, error, containerClassName, className, children, ...props },
  ref,
) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} className={containerClassName}>
      <div className="relative">
        <select
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={cn(controlStyles(Boolean(error)), "appearance-none pe-12", className)}
          {...props}
        >
          {children}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute end-4 top-1/2 size-5 -translate-y-1/2 text-fg-muted" />
      </div>
    </FieldShell>
  );
});
