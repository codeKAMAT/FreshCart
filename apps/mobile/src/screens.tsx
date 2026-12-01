import {
  DUBAI_AREAS,
  EMIRATES,
  PRODUCT_BY_ID,
  RETURNING_CUSTOMER,
  addressLines,
  computeTotals,
  dayName,
  errorMessage,
  findSlot,
  findUsualSlot,
  formatDayMonth,
  formatMoney,
  formatSlotWindow,
  formatUaeMobile,
  generateSlots,
  isBookable,
  lookupPromo,
  nearestAlternatives,
  nextAvailable,
  slotLabel,
  validateAddress,
  type Address,
  type DeliverySlot,
} from "@freshcart/core";
import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Platform, Pressable, ScrollView, View, type TextInputInstance, type TextInputProps } from "react-native";
import { useNav } from "./nav";
import { analytics, api, loadSlots, scenarioStore } from "./services";
import { useCheckout, useSlots, useT, useTotals } from "./store";
import { C, useTheme } from "./theme";
import {
  Banner,
  BillSummary,
  Bump,
  Button,
  Card,
  ChangeButton,
  Chip,
  Field,
  Footer,
  Hand,
  Header,
  Hero,
  Icon,
  LinkText,
  Photo,
  Radio,
  Rule,
  Screen,
  SectionLabel,
  Sheet,
  StickyNote,
  Tag,
  TotalButton,
  Txt,
} from "./ui";

/** First name for the handwritten notes: Sara when returning, otherwise what the guest typed. */
export function firstName(persona: "guest" | "returning", fullName: string) {
  return persona === "returning" ? RETURNING_CUSTOMER.firstName : fullName.trim().split(/\s+/)[0] ?? "";
}

/** "01 / 03" in Geist Mono, read out as "Step 1 of 3". */
export function StepCount({ n }: { n: number }) {
  const t = useT();
  return (
    <Txt face="mono" weight="semibold" size={12} color={C.muted} accessibilityLabel={t.steps.stepOf(n, 3)}>
      {t.v5.stepCount(n, 3)}
    </Txt>
  );
}

/* ---------- Basket ---------- */

export function CartScreen() {
  const t = useT();
  const { locale } = useTheme();
  const nav = useNav();
  const lines = useCheckout((s) => s.lines);
  const promo = useCheckout((s) => s.promo);
  const persona = useCheckout((s) => s.persona);
  const address = useCheckout((s) => s.address);
  const setQty = useCheckout((s) => s.setQty);
  const startCheckout = useCheckout((s) => s.startCheckout);
  const totals = useTotals();
  const earliest = useMemo(() => nextAvailable(generateSlots(new Date())), []);
  const m = (v: number) => formatMoney(v, locale);

  if (lines.length === 0) return <EmptyCart />;

  return (
    <Screen
      header={<Header brand onBack={nav.exit} backLabel={t.v4.scenarios} right={<Tag label={t.cart.items(totals.itemCount)} />} />}
      footer={
        <Footer>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 2 }}>
            <Icon name="map-pin" size={13} color={C.muted} />
            {persona === "returning" ? (
              <Txt size={12} muted numberOfLines={1} style={{ flex: 1 }}>
                {`${t.v4.deliveringTo} `}
                <Txt size={12} weight="semibold">
                  {`${address.building}, ${address.unit}`}
                </Txt>
              </Txt>
            ) : (
              <Txt size={12} muted style={{ flex: 1 }}>
                {t.v4.addressNext}
              </Txt>
            )}
          </View>
          <TotalButton
            amount={m(totals.total)}
            label={t.cart.checkout}
            onPress={() => {
              startCheckout();
              analytics.track({ name: "checkout_started", persona, itemCount: totals.itemCount, total: totals.total });
              nav.next();
            }}
          />
        </Footer>
      }
    >
      <Hero title={t.cart.title} size={36} squiggle />

      {earliest ? (
        <StickyNote color={C.sage} rotate={-1.2} style={{ marginStart: 4, marginTop: 2 }}>
          <Hand color={C.greenText} rotate={0}>
            {t.v5.earliestNote}
          </Hand>
          <Txt face="display" size={22} style={{ marginTop: 2 }}>
            {slotLabel(earliest, locale, t)}
          </Txt>
        </StickyNote>
      ) : null}

      <View style={{ backgroundColor: C.surface, borderRadius: 16, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14 }}>
        {lines.map((l, i) => {
          const p = PRODUCT_BY_ID[l.productId];
          if (!p) return null;
          const name = p.name[locale];
          return (
            <View key={l.productId}>
              {i ? <Rule /> : null}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 }}>
                <Photo product={p} />
                <View style={{ flex: 1, gap: 1 }}>
                  <Txt weight="semibold" size={15}>
                    {name}
                  </Txt>
                  <Txt size={12} muted>
                    {l.qty > 1 ? `${p.unit[locale]} · ${m(p.price)}` : p.unit[locale]}
                  </Txt>
                  <Bump value={l.qty}>
                    <Txt face="mono" weight="semibold" size={13}>
                      {m(p.price * l.qty)}
                    </Txt>
                  </Bump>
                </View>
                <Stepper
                  qty={l.qty}
                  name={name}
                  onChange={(q) => {
                    setQty(l.productId, q);
                    AccessibilityInfo.announceForAccessibility(q === 0 ? t.cart.removed(name) : t.cart.qtyStatus(name, q));
                    analytics.track(q === 0 ? { name: "cart_item_removed", productId: l.productId } : { name: "cart_qty_changed", productId: l.productId, qty: q });
                  }}
                />
              </View>
            </View>
          );
        })}
      </View>

      <PromoCard />
      <BillSummary totals={totals} promoCode={promo?.code} detailed note={t.v5.noSurprises} footnote={t.v5.exactly(m(totals.vatIncluded))} />
      <Txt size={12} muted style={{ paddingHorizontal: 2, lineHeight: 17 }}>
        {`${t.v4.cancelTitle}. ${t.v4.cancelBody}`}
      </Txt>
    </Screen>
  );
}

/** Outlined pill stepper. Minus at 1 removes the line (its label says so). */
function Stepper({ qty, name, onChange }: { qty: number; name: string; onChange: (q: number) => void }) {
  const t = useT();
  const btn = { width: 44, height: 44, alignItems: "center" as const, justifyContent: "center" as const };
  const tap = (q: number) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(q);
  };
  return (
    <View style={{ flexDirection: "row", alignItems: "center", height: 47, borderRadius: 999, borderWidth: 1.5, borderColor: C.ink }}>
      <Pressable style={btn} android_ripple={{ color: C.rippleInk, borderless: true, radius: 20 }} accessibilityRole="button" accessibilityLabel={qty <= 1 ? t.cart.remove(name) : t.cart.decrease(name)} onPress={() => tap(qty - 1)}>
        <Icon name="minus" size={15} />
      </Pressable>
      <Bump value={qty}>
        <Txt weight="bold" size={15} style={{ minWidth: 16, textAlign: "center" }} importantForAccessibility="no">
          {qty}
        </Txt>
      </Bump>
      <Pressable style={btn} android_ripple={{ color: C.rippleInk, borderless: true, radius: 20 }} accessibilityRole="button" accessibilityLabel={t.cart.increase(name)} onPress={() => tap(Math.min(qty + 1, 10))}>
        <Icon name="plus" size={15} />
      </Pressable>
    </View>
  );
}

function PromoCard() {
  const t = useT();
  const { locale } = useTheme();
  const promo = useCheckout((s) => s.promo);
  const setPromo = useCheckout((s) => s.setPromo);
  const lines = useCheckout((s) => s.lines);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();

  if (promo) {
    return (
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.sage, borderRadius: 12, paddingStart: 14 }}>
        <Icon name="tag" size={16} color={C.greenText} />
        <Txt weight="semibold" size={13} color={C.greenText} style={{ flex: 1 }}>
          {`${t.cart.promoApplied(promo.code)} · −${formatMoney(computeTotals(lines, promo).discount, locale)}`}
        </Txt>
        <Pressable onPress={() => setPromo(null)} accessibilityRole="button" accessibilityLabel={t.cart.promoRemove} style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}>
          <Icon name="x" size={18} color={C.greenText} />
        </Pressable>
      </View>
    );
  }
  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityState={{ expanded: false }} aria-expanded={false} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44, paddingHorizontal: 4, alignSelf: "flex-start" }}>
        <Icon name="tag" size={17} color={C.red} />
        <Txt size={14} weight="semibold" color={C.ink600} style={{ textDecorationLine: "underline", textDecorationColor: C.rule }}>
          {t.cart.promoToggle}
        </Txt>
      </Pressable>
    );
  }
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Field
            label={t.cart.promoLabel}
            hint={error ? undefined : t.cart.promoTry}
            error={error}
            value={code}
            autoFocus
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="done"
            onChangeText={(v) => {
              setCode(v.toUpperCase());
              setError(undefined);
            }}
          />
        </View>
        <Button
          label={t.cart.promoApply}
          variant="secondary"
          small
          style={{ marginTop: 24, minHeight: 50 }}
          onPress={() => {
            const r = lookupPromo(code);
            analytics.track({ name: "promo_attempted", ok: r.ok, reason: r.ok ? undefined : r.reason });
            if (r.ok) setPromo(r.promo);
            else setError(t.cart.promoErrors[r.reason]);
          }}
        />
      </View>
    </Card>
  );
}

function EmptyCart() {
  const t = useT();
  const { locale } = useTheme();
  const nav = useNav();
  const reorder = useCheckout((s) => s.reorderLast);
  const lastLines = RETURNING_CUSTOMER.lastOrderLines;
  const last = computeTotals(lastLines);
  return (
    <Screen header={<Header brand onBack={nav.exit} backLabel={t.v4.scenarios} />}>
      <Hero title={t.cart.emptyTitle} squiggle sub={t.v4.emptyBody} />
      <StickyNote color={C.butter} rotate={-1} style={{ alignSelf: "stretch", marginHorizontal: 4, marginTop: 6, paddingVertical: 14 }}>
        <Hand rotate={0} color={C.redOnNote}>
          {t.v5.emptyNote}
        </Hand>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }} importantForAccessibility="no-hide-descendants">
          {lastLines.slice(0, 5).map((l) => {
            const p = PRODUCT_BY_ID[l.productId];
            return p ? <Photo key={l.productId} product={p} size={46} /> : null;
          })}
          {lastLines.length > 5 ? (
            <View style={{ width: 46, height: 46, borderRadius: 10, backgroundColor: C.surface, alignItems: "center", justifyContent: "center" }}>
              <Txt weight="bold" size={13} color={C.ink600}>{`+${lastLines.length - 5}`}</Txt>
            </View>
          ) : null}
        </View>
        <Txt weight="semibold" size={14} style={{ marginTop: 10 }}>
          {`${t.cart.items(last.itemCount)} · `}
          <Txt face="mono" weight="semibold" size={13}>
            {formatMoney(last.subtotal, locale)}
          </Txt>
        </Txt>
      </StickyNote>
      <Button
        label={t.v4.addAll(last.itemCount)}
        icon="rotate-ccw"
        onPress={() => {
          reorder();
          analytics.track({ name: "cart_reordered", itemCount: last.itemCount });
        }}
      />
      <Button variant="ghost" label={t.cart.browse} onPress={nav.exit} />
    </Screen>
  );
}

/* ---------- Delivery details ---------- */

const ORDER: (keyof Address)[] = ["fullName", "phone", "email", "area", "building", "unit"];
/** Area or community is a sub-locality: HTML calls it address-level3, Android autofill calls it dependent locality. */
const AREA_AUTOCOMPLETE = (Platform.OS === "web" ? "address-level3" : "postal-address-dependent-locality") as TextInputProps["autoComplete"];

export function DeliveryScreen() {
  const t = useT();
  const { locale } = useTheme();
  const nav = useNav();
  const persona = useCheckout((s) => s.persona);
  const saved = useCheckout((s) => s.address);
  const setAddress = useCheckout((s) => s.setAddress);
  const signIn = useCheckout((s) => s.signIn);
  const totals = useTotals();
  const [v, setV] = useState<Address>(saved);
  const [label, setLabel] = useState<"home" | "work" | "other">("home");
  const [touched, setTouched] = useState<Partial<Record<keyof Address, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [tries, setTries] = useState(0);
  const refs = useRef<Partial<Record<keyof Address, TextInputInstance | null>>>({});
  const errors = validateAddress(v, { requireContact: true });
  const err = (f: keyof Address) => (submitted || touched[f] ? errorMessage(t, errors[f], f) : undefined);
  const count = Object.values(errors).filter(Boolean).length;
  const guest = persona === "guest";

  const bind = (f: keyof Address) => ({
    ref: (el: TextInputInstance | null) => {
      refs.current[f] = el;
    },
    value: v[f],
    onChangeText: (x: string) => setV((p) => ({ ...p, [f]: f === "phone" ? formatUaeMobile(x) : x })),
    onBlur: () => setTouched((p) => ({ ...p, [f]: true })),
    error: err(f),
    valid: !errors[f] && !!touched[f],
  });

  const submit = () => {
    setSubmitted(true);
    const first = ORDER.find((f) => errors[f]);
    if (first) {
      setTries((n) => n + 1);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      AccessibilityInfo.announceForAccessibility(t.delivery.errorSummary(count));
      refs.current[first]?.focus();
      return;
    }
    setAddress(v);
    nav.next();
  };

  return (
    <Screen
      header={<Header title={t.v5.checkout} onBack={nav.back} backLabel={t.common.back} step={guest ? 1 : undefined} right={guest ? <StepCount n={1} /> : null} />}
      footer={
        <Footer>
          <TotalButton amount={formatMoney(totals.total, locale)} label={guest ? t.v5.chooseTime : t.common.saveChanges} onPress={submit} />
        </Footer>
      }
    >
      <Hero
        title={t.delivery.title}
        sub={
          guest ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 6 }}>
              <Txt size={14} color={C.ink600}>
                {t.v5.noAccount}
              </Txt>
              <LinkText dense pen label={t.v4.signIn} accessibilityLabel={`${t.v4.signIn}. ${t.v4.signInSub}`} onPress={signIn} />
            </View>
          ) : undefined
        }
      />
      {submitted && count > 0 ? (
        <Hand key={tries} size={21} rotate={-1.5} accessibilityRole="alert" accessibilityLiveRegion="assertive">
          {t.v5.toFix(count)}
        </Hand>
      ) : null}

      <Card style={{ gap: 14 }}>
        <SectionLabel>{t.v5.you}</SectionLabel>
        <Field label={t.delivery.fullName} {...bind("fullName")} placeholder={t.v4.nameHint} autoComplete="name" textContentType="name" autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => refs.current.phone?.focus()} />
        <Field label={t.delivery.phone} hint={t.delivery.phoneHint} {...bind("phone")} autoComplete="tel" textContentType="telephoneNumber" keyboardType="phone-pad" inputMode="tel" placeholder="050 123 4567" returnKeyType="next" onSubmitEditing={() => refs.current.email?.focus()} />
        <Field label={t.delivery.email} hint={t.delivery.emailHint} {...bind("email")} placeholder={t.v4.emailHint} autoComplete="email" textContentType="emailAddress" keyboardType="email-address" inputMode="email" autoCapitalize="none" autoCorrect={false} returnKeyType="next" onSubmitEditing={() => refs.current.area?.focus()} />
      </Card>

      <Card style={{ gap: 14 }}>
        <SectionLabel>{t.v5.address}</SectionLabel>
        <View style={{ flexDirection: "row", gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={t.v4.saveAs}>
          {(["home", "work", "other"] as const).map((k) => (
            <Chip key={k} label={t.v4.labels[k]} selected={label === k} onPress={() => setLabel(k)} />
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} accessibilityLabel={t.delivery.emirate}>
          {EMIRATES.map((em) => (
            <Chip key={em} pill label={t.delivery.emirates[em]} selected={v.emirate === em} onPress={() => setV((p) => ({ ...p, emirate: em }))} />
          ))}
        </ScrollView>
        <Field label={t.delivery.area} {...bind("area")} autoComplete={AREA_AUTOCOMPLETE} autoCapitalize="words" placeholder={t.delivery.areaHint} returnKeyType="next" onSubmitEditing={() => refs.current.building?.focus()} />
        {v.area.length > 1 && !DUBAI_AREAS.includes(v.area) ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {DUBAI_AREAS.filter((a) => a.toLowerCase().includes(v.area.toLowerCase()))
              .slice(0, 4)
              .map((a) => (
                <Chip key={a} pill label={a} onPress={() => setV((p) => ({ ...p, area: a }))} />
              ))}
          </ScrollView>
        ) : null}
        {/* One column: side-by-side fields broke when a label wrapped (long labels, Arabic, large text). */}
        <Field label={t.delivery.building} {...bind("building")} placeholder={t.v4.buildingHint} autoComplete="address-line1" textContentType="streetAddressLine1" autoCapitalize="words" returnKeyType="next" onSubmitEditing={() => refs.current.unit?.focus()} />
        <Field label={t.delivery.unit} {...bind("unit")} placeholder={t.v4.unitHint} autoComplete="address-line2" textContentType="streetAddressLine2" returnKeyType="next" onSubmitEditing={() => refs.current.notes?.focus()} />
        <Field
          ref={(el) => {
            refs.current.notes = el;
          }}
          label={t.v4.driverNote}
          value={v.notes}
          onChangeText={(x) => setV((p) => ({ ...p, notes: x }))}
          placeholder={t.delivery.notesHint}
          autoComplete="off"
          returnKeyType="done"
        />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {t.v4.noteChips.map((n) => (
            <Chip key={n} pill label={`+ ${n}`} onPress={() => setV((p) => ({ ...p, notes: p.notes ? `${p.notes}. ${n}` : n }))} />
          ))}
        </View>
      </Card>
    </Screen>
  );
}

/* ---------- Delivery time ---------- */

export function SlotScreen() {
  const t = useT();
  const { locale } = useTheme();
  const nav = useNav();
  const persona = useCheckout((s) => s.persona);
  const address = useCheckout((s) => s.address);
  const savedId = useCheckout((s) => s.slotId);
  const setSlot = useCheckout((s) => s.setSlot);
  const totals = useTotals();
  const { days, status, error } = useSlots();
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [day, setDay] = useState<string | null>(null);
  const [conflict, setConflict] = useState<DeliverySlot | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const guest = persona === "guest";

  useEffect(() => {
    void loadSlots();
  }, []);

  const usual = persona === "returning" ? findUsualSlot(days, RETURNING_CUSTOMER.usualSlot) : undefined;
  const initial = findSlot(days, savedId) ?? usual;
  const selected = picked === undefined ? (isBookable(initial) ? initial.id : null) : picked;
  const activeDay = day ?? initial?.date ?? nextAvailable(days)?.date ?? days[0]?.date;
  const current = days.find((d) => d.date === activeDay);
  const earliestId = nextAvailable(days)?.id;
  const chosen = findSlot(days, selected);
  const [l1, l2] = addressLines(address, t);

  const pick = (s: DeliverySlot) => {
    void Haptics.selectionAsync();
    setPicked(s.id);
    setDay(s.date);
    setProblem(null);
    analytics.track({ name: "slot_selected", dayOffset: s.dayOffset, startHour: s.startHour, status: s.status });
  };

  const reserve = async (id: string | null) => {
    if (!id) return setProblem(t.slot.chooseFirst);
    setBusy(true);
    try {
      const r = await api.reserveSlot(id, days);
      if (r.ok) {
        setConflict(null);
        setSlot(id, r.holdUntil);
        nav.next();
      } else {
        // Demo: one race per scenario, so the alternative the shopper picks goes through.
        scenarioStore.set({ slotRace: false });
        useSlots.getState().set({ days: r.days });
        setConflict(findSlot(days, id) ?? null);
        setPicked(null);
        analytics.track({ name: "slot_conflict", slotId: id });
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    } catch {
      setProblem(t.common.offlineBody);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      header={<Header title={t.v5.checkout} onBack={nav.back} backLabel={t.common.back} step={guest ? 2 : undefined} right={guest ? <StepCount n={2} /> : null} />}
      footer={
        <Footer>
          <TotalButton amount={formatMoney(totals.total, locale)} label={guest ? t.v5.goToPayment : t.v4.confirmTime} loading={busy} loadingLabel={t.slot.reserving} onPress={() => reserve(selected)} />
        </Footer>
      }
    >
      <Hero title={t.slot.title} />

      <Card style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingEnd: 10 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <SectionLabel>{t.payment.deliverTo}</SectionLabel>
          <Txt weight="semibold" size={15} numberOfLines={1}>
            {l1}
          </Txt>
          <Txt size={13} muted>
            {l2}
          </Txt>
        </View>
        <ChangeButton label={t.common.change} accessibilityLabel={`${t.common.change} ${t.payment.deliverTo}`} onPress={() => nav.go("delivery")} />
      </Card>

      {status === "error" ? (
        <View style={{ gap: 10 }}>
          <Banner tone={error === "offline" ? "offline" : "danger"} title={error === "offline" ? t.common.offlineTitle : t.slot.loadError} body={error === "offline" ? t.common.offlineBody : undefined} />
          <Button label={t.common.retry} variant="secondary" icon="refresh-cw" onPress={() => loadSlots(true)} />
        </View>
      ) : null}
      {status === "loading" || status === "idle" ? (
        <View style={{ gap: 10 }} accessibilityLabel={t.common.loading}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View key={i} style={{ width: 72, height: 64, borderRadius: 14, backgroundColor: C.paper2 }} />
            ))}
          </View>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ height: 76, borderRadius: 14, backgroundColor: C.paper2 }} />
          ))}
        </View>
      ) : null}

      {status === "ready" ? (
        <>
          <SectionLabel style={{ marginHorizontal: 2, marginBottom: -6 }}>{t.v4.chooseDay}</SectionLabel>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} style={{ marginHorizontal: -16 }} accessibilityRole="tablist">
            {days.map((d) => {
              const on = d.date === activeDay;
              const full = d.soldOut;
              return (
                <Pressable
                  key={d.date}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setDay(d.date);
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  aria-selected={on}
                  android_ripple={{ color: on ? C.rippleLight : C.rippleInk, foreground: true }}
                  style={{ overflow: "hidden", width: 72, height: 64, borderRadius: 14, alignItems: "center", justifyContent: "center", gap: 1, backgroundColor: on ? C.ink : full ? C.paper2 : C.surface, borderWidth: on || full ? 0 : 1, borderColor: C.line }}
                >
                  <Txt size={12} weight="semibold" color={on ? C.surface : C.muted}>
                    {dayName(d, locale, t)}
                  </Txt>
                  <Txt face={full ? "sans" : "display"} size={full ? 13 : 17} weight={full ? "semibold" : "regular"} color={on ? C.surface : full ? C.muted : C.ink}>
                    {full ? t.slot.full : formatDayMonth(d.date, locale)}
                  </Txt>
                </Pressable>
              );
            })}
          </ScrollView>

          {current?.soldOut ? (
            <Card style={{ alignItems: "center", gap: 10 }}>
              <Txt weight="semibold">{t.slot.dayFullBody}</Txt>
              {(() => {
                const next = nextAvailable(days.filter((x) => x.dayOffset > current.dayOffset));
                return next ? <Button small variant="secondary" label={t.slot.jumpToNext(slotLabel(next, locale, t))} onPress={() => pick(next)} /> : null;
              })()}
            </Card>
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }} accessibilityRole="radiogroup">
              {current?.slots.map((s) => (
                <SlotTile key={s.id} slot={s} selected={selected === s.id} earliest={s.id === earliestId} usual={usual?.id === s.id} onPress={() => pick(s)} />
              ))}
            </View>
          )}
          {chosen ? <Banner tone="hold" body={t.v4.holdNote(formatSlotWindow(chosen, locale))} /> : null}
        </>
      ) : null}
      {problem ? <Banner tone="danger" title={problem} shake /> : null}

      <SoldOutSheet
        conflict={conflict}
        days={days}
        busy={busy}
        name={firstName(persona, address.fullName)}
        onClose={() => setConflict(null)}
        onSeeAll={() => setConflict(null)}
        onUse={(alt) => {
          setPicked(alt.id);
          setDay(alt.date);
          void reserve(alt.id);
        }}
      />
    </Screen>
  );
}

function SlotTile({ slot, selected, earliest, usual, onPress }: { slot: DeliverySlot; selected: boolean; earliest: boolean; usual: boolean; onPress: () => void }) {
  const t = useT();
  const { locale } = useTheme();
  const full = slot.status === "full";
  const tag = full ? null : usual ? ({ text: t.slot.usual, tone: "sage" } as const) : earliest ? ({ text: t.v4.earliest, tone: "sky" } as const) : slot.status === "few" ? ({ text: t.slot.fewLeft(slot.remaining), tone: "butter" } as const) : null;
  const window = formatSlotWindow(slot, locale);
  return (
    <Pressable
      disabled={full}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled: full }}
      aria-checked={selected}
      aria-disabled={full}
      android_ripple={{ color: C.rippleInk, foreground: true }}
      style={{
        overflow: "hidden",
        flexBasis: "46%",
        flexGrow: 1,
        minHeight: 78,
        padding: selected ? 12 : 13,
        borderRadius: 14,
        gap: 6,
        backgroundColor: full ? C.paper2 : C.surface,
        borderWidth: selected ? 2 : full ? 0 : 1,
        borderColor: selected ? C.ink : C.rule,
      }}
    >
      <Txt weight="semibold" size={16} color={full ? C.muted : C.ink} style={{ paddingEnd: selected ? 24 : 0 }}>
        {window}
      </Txt>
      {selected ? (
        <Txt size={12} weight="semibold">
          {t.v4.selected}
        </Txt>
      ) : full ? (
        <Txt size={12} weight="semibold" muted>
          {t.slot.full}
        </Txt>
      ) : tag ? (
        <View style={{ flexDirection: "row" }}>
          <Tag label={tag.text} tone={tag.tone} />
        </View>
      ) : (
        <Txt size={12} muted>
          {t.v4.available}
        </Txt>
      )}
      {selected ? (
        <View style={{ position: "absolute", top: 11, end: 11, width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }} importantForAccessibility="no">
          <Icon name="check" size={13} color={C.surface} />
        </View>
      ) : null}
    </Pressable>
  );
}

/** Bottom sheet shown when the chosen slot is taken at the last second. */
export function SoldOutSheet({
  conflict,
  days,
  busy,
  name,
  onUse,
  onSeeAll,
  onClose,
}: {
  conflict: DeliverySlot | null;
  days: ReturnType<typeof useSlots.getState>["days"];
  busy: boolean;
  name?: string;
  onUse: (s: DeliverySlot) => void;
  onSeeAll: () => void;
  onClose: () => void;
}) {
  const t = useT();
  const { locale } = useTheme();
  const alts = conflict ? nearestAlternatives(days, conflict, 3) : [];
  const [choice, setChoice] = useState<string | null>(null);
  const chosen = alts.find((a) => a.id === choice) ?? alts[0];
  return (
    <Sheet open={!!conflict} onClose={onClose} closeLabel={t.common.close}>
      {conflict ? (
        <>
          <StickyNote color={C.butter} rotate={-1.4} style={{ alignSelf: "stretch", marginHorizontal: 6, marginTop: 6, paddingVertical: 14 }}>
            <Hand rotate={0} size={20} color={C.redOnNote}>
              {name ? t.v5.sorry(name) : t.v5.sorryGuest}
            </Hand>
            <Txt face="display" size={22} accessibilityRole="header" style={{ marginTop: 4 }}>
              {t.v4.soldOutTitle(formatSlotWindow(conflict, locale))}
            </Txt>
            <Txt size={14} color={C.ink600} style={{ marginTop: 2, lineHeight: 20 }}>
              {t.v4.soldOutBody}
            </Txt>
          </StickyNote>
          <View style={{ gap: 8 }} accessibilityRole="radiogroup">
            {alts.map((a, i) => {
              const on = chosen?.id === a.id;
              return (
                <Pressable
                  key={a.id}
                  onPress={() => {
                    void Haptics.selectionAsync();
                    setChoice(a.id);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  aria-checked={on}
                  android_ripple={{ color: C.rippleInk, foreground: true }}
                  style={{ overflow: "hidden", minHeight: 62, borderRadius: 14, paddingHorizontal: on ? 15 : 16, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: on ? 2 : 1, borderColor: on ? C.ink : C.rule, backgroundColor: C.surface }}
                >
                  <Radio checked={on} />
                  <View style={{ flex: 1 }}>
                    <Txt weight="bold" size={15}>
                      {slotLabel(a, locale, t)}
                    </Txt>
                    <Txt size={12} color={a.status === "few" ? C.gold : C.muted}>
                      {a.status === "few" ? t.slot.fewLeft(a.remaining) : i === 0 ? t.v4.closest : t.v4.available}
                    </Txt>
                  </View>
                  {i === 0 ? (
                    <Hand color={C.greenText} rotate={0} size={18} style={{ alignSelf: "auto" }}>
                      {t.v5.bestMatch}
                    </Hand>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
          {chosen ? <Button label={t.v4.useSlot(slotLabel(chosen, locale, t))} loading={busy} loadingLabel={t.slot.reserving} onPress={() => onUse(chosen)} /> : null}
          <View style={{ marginTop: -8 }}>
            <Button variant="ghost" label={t.v4.seeAll} onPress={onSeeAll} />
          </View>
        </>
      ) : null}
    </Sheet>
  );
}
