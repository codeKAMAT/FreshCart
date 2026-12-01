"use client";

import {
  DUBAI_AREAS,
  EMIRATES,
  errorMessage,
  formatUaeMobile,
  validateAddress,
  type Address,
} from "@freshcart/core";
import { ArrowRight, UserRound } from "lucide-react";
import { Banner } from "@/components/ui/banner";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { useT } from "@/lib/prefs";
import { useNav } from "../nav";
import { StepFooter, StepHeading, StepProgress } from "../parts/chrome";
import { useCheckout } from "../store";
import { useValidatedForm } from "../use-form";

const ORDER: (keyof Address)[] = ["fullName", "email", "phone", "area", "building", "unit"];

/**
 * 11 fields + a forced 4-field sign-up became 8 fields, no account.
 * - No postcode: UAE homes don't have one, so it could only produce errors.
 * - Every field has a visible label, the right autocomplete token and keyboard.
 * - Returning shoppers never see this screen unless they choose "Change".
 */
export function DeliveryStep() {
  const t = useT();
  const nav = useNav();
  const persona = useCheckout((s) => s.persona);
  const saved = useCheckout((s) => s.address);
  const setAddress = useCheckout((s) => s.setAddress);
  const setPersona = useCheckout((s) => s.setPersona);
  const isGuest = persona === "guest";

  const form = useValidatedForm<Address>({
    initial: saved,
    validate: (v) => validateAddress(v, { requireContact: true }),
    step: "delivery",
    order: ORDER,
    summary: t.delivery.errorSummary,
  });
  const err = (f: keyof Address) => errorMessage(t, form.shown(f), f);
  const bind = (f: keyof Address) => ({
    ref: form.register(f),
    value: form.values[f],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => form.setValue(f, e.target.value as never),
    onBlur: () => form.blur(f),
    error: err(f),
    valid: form.isValid(f),
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.submit()) return;
    setAddress({ ...form.values, phone: formatUaeMobile(form.values.phone) });
    nav.complete();
    nav.next();
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby="step-title">
      {isGuest && <StepProgress />}
      <StepHeading title={t.delivery.title} sub={isGuest ? t.delivery.guestNote : undefined} />

      {isGuest && (
        <button
          type="button"
          onClick={() => {
            setPersona("returning");
            nav.go("review");
          }}
          className="-mt-2 mb-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-sunken px-4 text-[15px] font-semibold hover:bg-border"
        >
          <UserRound aria-hidden className="size-4" />
          {t.delivery.signIn}
        </button>
      )}

      {form.submitted && form.errorCount > 0 && (
        <Banner tone="danger" className="mb-6" title={t.delivery.errorSummary(form.errorCount)} live="off" />
      )}

      <fieldset className="space-y-5">
        <legend className="mb-4 text-lg font-bold">{t.delivery.contactHeading}</legend>
        <TextField
          label={t.delivery.fullName}
          {...bind("fullName")}
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
        />
        <TextField
          label={t.delivery.email}
          hint={t.delivery.emailHint}
          {...bind("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="next"
        />
        <TextField
          label={t.delivery.phone}
          hint={t.delivery.phoneHint}
          {...bind("phone")}
          onChange={(e) => form.setValue("phone", formatUaeMobile(e.target.value))}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="050 123 4567"
          enterKeyHint="next"
          dir="ltr"
          className="text-start rtl:text-end"
        />
      </fieldset>

      <fieldset className="mt-8 space-y-5">
        <legend className="mb-4 text-lg font-bold">{t.delivery.addressHeading}</legend>
        <SelectField
          label={t.delivery.emirate}
          ref={form.register("emirate")}
          value={form.values.emirate}
          onChange={(e) => form.setValue("emirate", e.target.value as Address["emirate"])}
          autoComplete="address-level1"
        >
          {EMIRATES.map((em) => (
            <option key={em} value={em}>
              {t.delivery.emirates[em]}
            </option>
          ))}
        </SelectField>
        <TextField
          label={t.delivery.area}
          hint={t.delivery.areaHint}
          {...bind("area")}
          list="area-suggestions"
          autoComplete="address-level2"
          autoCapitalize="words"
          enterKeyHint="next"
        />
        <datalist id="area-suggestions">
          {DUBAI_AREAS.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
        <TextField
          label={t.delivery.building}
          {...bind("building")}
          autoComplete="address-line1"
          autoCapitalize="words"
          enterKeyHint="next"
        />
        <TextField
          label={t.delivery.unit}
          {...bind("unit")}
          autoComplete="address-line2"
          enterKeyHint="next"
        />
        <TextField
          label={t.delivery.notes}
          hint={t.delivery.notesHint}
          optionalLabel={t.common.optional}
          value={form.values.notes}
          onChange={(e) => form.setValue("notes", e.target.value)}
          autoComplete="off"
          enterKeyHint="done"
        />
      </fieldset>

      <StepFooter>
        <Button type="submit" size="lg" block iconEnd={<ArrowRight aria-hidden className="rtl-flip size-5" />}>
          {persona === "returning" ? t.common.saveChanges : t.delivery.continue}
        </Button>
      </StepFooter>
    </form>
  );
}
