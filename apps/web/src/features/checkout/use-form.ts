"use client";

import type { CheckoutStep, ErrorKey } from "@freshcart/core";
import { useCallback, useRef, useState } from "react";
import { announce } from "@/components/ui/announcer";
import { analytics } from "@/lib/services";

type Errors<T> = Partial<Record<keyof T, ErrorKey>>;

/**
 * "Reward early, punish late" validation:
 * - an error appears only after the field is left (blur) or on submit;
 * - once a field shows an error it re-validates on every keystroke, so the
 *   message disappears the moment it's fixed;
 * - on submit, focus jumps to the first problem and the count is announced.
 */
export function useValidatedForm<T extends object>(opts: {
  initial: T;
  validate: (values: T) => Errors<T>;
  step: CheckoutStep;
  order: (keyof T)[];
  summary: (count: number) => string;
}) {
  const [values, setValues] = useState<T>(opts.initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const refs = useRef<Partial<Record<keyof T, HTMLElement | null>>>({});
  const reported = useRef(new Set<string>());

  const errors = opts.validate(values);

  const report = useCallback(
    (field: keyof T, error: ErrorKey | undefined) => {
      if (!error) return;
      const key = `${String(field)}:${error}`;
      if (reported.current.has(key)) return;
      reported.current.add(key);
      analytics.track({ name: "field_error_shown", step: opts.step, field: String(field), error });
    },
    [opts.step],
  );

  const shown = (field: keyof T): ErrorKey | undefined =>
    submitted || touched[field] ? errors[field] : undefined;

  return {
    values,
    errors,
    shown,
    isValid: (field: keyof T) => !errors[field] && Boolean(touched[field]),
    setValue<K extends keyof T>(field: K, value: T[K]) {
      setValues((v) => ({ ...v, [field]: value }));
    },
    setAll(next: T) {
      setValues(next);
    },
    blur(field: keyof T) {
      setTouched((t) => ({ ...t, [field]: true }));
      report(field, errors[field]);
    },
    register(field: keyof T) {
      return (el: HTMLElement | null) => {
        refs.current[field] = el;
      };
    },
    /** Returns true when valid; otherwise focuses the first invalid field. */
    submit(): boolean {
      setSubmitted(true);
      const invalid = opts.order.filter((f) => errors[f]);
      invalid.forEach((f) => report(f, errors[f]));
      if (invalid.length === 0) return true;
      announce(opts.summary(invalid.length));
      refs.current[invalid[0]!]?.focus();
      return false;
    },
    submitted,
    errorCount: Object.values(errors).filter(Boolean).length,
  };
}
