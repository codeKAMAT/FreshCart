import {
  OfflineError,
  PRODUCT_BY_ID,
  RETURNING_CUSTOMER,
  TEST_CARDS,
  addressLines,
  computeTotals,
  detectCardBrand,
  errorMessage,
  findSlot,
  findUsualSlot,
  formatCardNumber,
  formatCvc,
  formatDateTime,
  formatDayMonth,
  formatExpiry,
  formatMoney,
  formatTime,
  nextAvailable,
  slotLabel,
  validateCard,
  type CardInput,
  type DeliverySlot,
  type Order,
  type PayFailure,
  type PaymentMethod,
} from "@freshcart/core";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, ScrollView, View } from "react-native";
import { useNav } from "./nav";
import { SoldOutSheet, StepCount, firstName } from "./screens";
import { analytics, api, loadSlots, scenarioStore, useScenario } from "./services";
import { useCheckout, useSlots, useT, useTotals } from "./store";
import { C, useTheme } from "./theme";
import {
  Banner,
  BillSummary,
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
  Leader,
  LinkText,
  Marked,
  Photo,
  Radio,
  Rule,
  Scallops,
  Screen,
  SectionLabel,
  StickyNote,
  SwitchVisual,
  Tag,
  Txt,
  useReduceMotion,
} from "./ui";

const WALLET = Platform.OS === "ios" ? "Apple Pay" : "Google Pay";
const EMPTY: CardInput = { number: "", expiry: "", cvc: "", name: "" };

/* ---------- Paying ---------- */

/** True once `active` has lasted longer than 2.5 s — drives the slow-network banner. */
function useSlow(active: boolean) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) return;
    const id = setTimeout(() => setSlow(true), 2500);
    return () => {
      clearTimeout(id);
      setSlow(false);
    };
  }, [active]);
  return slow;
}

function usePay() {
  const t = useT();
  const nav = useNav();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<PayFailure | "offline" | null>(null);
  const attempts = useRef(0);

  async function pay(method: PaymentMethod, label: string, cardNumber?: string, onFail?: () => void) {
    const s = useCheckout.getState();
    const slot = findSlot(useSlots.getState().days, s.slotId);
    if (!slot) return;
    const totals = computeTotals(s.lines, s.promo);
    attempts.current += 1;
    setBusy(true);
    setProblem(null);
    AccessibilityInfo.announceForAccessibility(t.payment.processing);
    analytics.track({ name: "payment_submitted", method, attempt: attempts.current });
    try {
      const r = await api.pay({ amount: totals.total, method, cardNumber });
      if (!r.ok) {
        setProblem(r.reason);
        onFail?.();
        // Demo: the bank declines once, so the retry shows recovery.
        if (scenarioStore.get().payment === "decline") scenarioStore.set({ payment: "approve" });
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        analytics.track({ name: "payment_failed", reason: r.reason, attempt: attempts.current });
        return;
      }
      const start = new Date(`${slot.date}T${String(slot.startHour).padStart(2, "0")}:00:00`);
      const nightBefore = new Date(start);
      nightBefore.setDate(start.getDate() - 1);
      nightBefore.setHours(22, 0, 0, 0);
      const cutoff = nightBefore.getTime() > Date.now() + 3_600_000 ? nightBefore.getTime() : start.getTime() - 7_200_000;
      const order: Order = {
        id: r.orderId,
        placedAt: new Date().toISOString(),
        lines: s.lines,
        totals,
        slot,
        address: s.address,
        paymentLabel: label,
        editableUntil: new Date(Math.max(cutoff, Date.now() + 1_800_000)).toISOString(),
      };
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      analytics.track({ name: "order_placed", orderId: order.id, total: totals.total, msFromStart: s.startedAt ? Date.now() - s.startedAt : 0, persona: s.persona, express: nav.step === "review" });
      s.placeOrder(order);
    } catch (e) {
      setProblem(e instanceof OfflineError ? "offline" : "network");
    } finally {
      setBusy(false);
    }
  }
  const message = problem ? (problem === "offline" ? t.payment.offline : t.payment[problem]) : null;
  const title = problem === "declined" || problem === "insufficient" ? t.v4.declinedTitle : t.payment.failedTitle;
  return { pay, busy, message, title, attempt: attempts.current };
}

/* ---------- Shared pieces ---------- */

function BrandBadge({ brand }: { brand: string }) {
  return (
    <View style={{ height: 20, paddingHorizontal: 5, borderRadius: 4, borderWidth: 1, borderColor: C.rule, backgroundColor: "#FFFFFF", justifyContent: "center" }}>
      <Txt size={10} weight="heavy" color="#1A1F71">
        {brand.toUpperCase()}
      </Txt>
    </View>
  );
}

function WalletBadge() {
  return (
    <View style={{ width: 34, height: 22, borderRadius: 5, backgroundColor: C.black, alignItems: "center", justifyContent: "center" }}>
      <Icon name="smartphone" size={13} color="#FFFFFF" />
    </View>
  );
}

function OrDivider({ label }: { label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Rule />
      </View>
      <Txt size={12} weight="semibold" muted>
        {label}
      </Txt>
      <View style={{ flex: 1 }}>
        <Rule />
      </View>
    </View>
  );
}

function CardForm({ v, setV, show, cleared }: { v: CardInput; setV: (f: (p: CardInput) => CardInput) => void; show: boolean; cleared?: boolean }) {
  const t = useT();
  const brand = detectCardBrand(v.number);
  const e = validateCard(v);
  const err = (f: keyof CardInput) => (show ? errorMessage(t, e[f], f, { amex: brand === "amex" }) : undefined);
  const fill = (n: string) => setV((p) => ({ number: formatCardNumber(n), expiry: "12 / 30", cvc: "123", name: p.name || "SARA HADDAD" }));
  return (
    <View style={{ gap: 14 }}>
      <Field
        label={t.payment.cardNumber}
        value={v.number}
        error={err("number")}
        onChangeText={(x) => setV((p) => ({ ...p, number: formatCardNumber(x) }))}
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="cc-number"
        textContentType="creditCardNumber"
        placeholder="1234 5678 9012 3456"
        trailing={brand !== "unknown" ? <BrandBadge brand={t.payment.brands[brand]} /> : null}
      />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Field label={t.payment.expiry} value={v.expiry} error={err("expiry")} onChangeText={(x) => setV((p) => ({ ...p, expiry: formatExpiry(x, p.expiry) }))} keyboardType="number-pad" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label={t.payment.cvc}
            hint={cleared ? t.v4.cvcCleared : brand === "amex" ? t.payment.cvcHintAmex : t.payment.cvcHint}
            value={v.cvc}
            error={err("cvc")}
            onChangeText={(x) => setV((p) => ({ ...p, cvc: formatCvc(x, brand) }))}
            keyboardType="number-pad"
            inputMode="numeric"
            autoComplete="cc-csc"
            secureTextEntry
            placeholder="123"
          />
        </View>
      </View>
      <Field label={t.payment.cardName} value={v.name} error={err("name")} onChangeText={(x) => setV((p) => ({ ...p, name: x }))} autoComplete="cc-name" autoCapitalize="characters" />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Chip pill label={t.v4.fillTest} onPress={() => fill(TEST_CARDS.success)} />
        <Chip pill label={t.v4.fillDeclined} onPress={() => fill(TEST_CARDS.declined)} />
      </View>
    </View>
  );
}

function PayFooter({ amount, busy, failed, offline, slow, loadingLabel, onPay }: { amount: string; busy: boolean; failed: boolean; offline: boolean; slow: boolean; loadingLabel: string; onPay: () => void }) {
  const t = useT();
  return (
    <Footer>
      {slow ? <Banner tone="warning" title={t.v4.slowTitle} body={t.v4.slowBody} /> : null}
      {offline ? (
        <>
          <Button disabled icon="wifi-off" label={t.v4.waiting} onPress={() => {}} />
          <Txt size={12} muted style={{ textAlign: "center" }}>
            {t.v4.waitingNote}
          </Txt>
        </>
      ) : (
        <Button icon={failed ? "rotate-ccw" : "lock"} label={failed ? t.v4.tryAgain(amount) : t.payment.pay(amount)} amount={amount} loading={busy} loadingLabel={loadingLabel} onPress={onPay} />
      )}
    </Footer>
  );
}

/** One row of the review list: a small label, the value, and a Change pill. */
function ReviewRow({ label, children, action, last }: { label: string; children: ReactNode; action?: ReactNode; last?: boolean }) {
  return (
    <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 16 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <SectionLabel>{label}</SectionLabel>
          {children}
        </View>
        {action}
      </View>
      {last ? null : <Rule />}
    </>
  );
}

/* ---------- Guest payment ---------- */

export function PaymentScreen() {
  const t = useT();
  const { locale } = useTheme();
  const nav = useNav();
  const totals = useTotals();
  const promo = useCheckout((s) => s.promo);
  const address = useCheckout((s) => s.address);
  const slotId = useCheckout((s) => s.slotId);
  const days = useSlots((s) => s.days);
  const scenario = useScenario();
  const offline = scenario.network === "offline";
  const { pay, busy, message, title, attempt } = usePay();
  const slow = useSlow(busy);
  const [v, setV] = useState<CardInput>({ ...EMPTY, name: address.fullName.toUpperCase() });
  const [submitted, setSubmitted] = useState(false);
  const [save, setSave] = useState(true);
  const slot = findSlot(days, slotId);
  const [l1] = addressLines(address, t);
  const amount = formatMoney(totals.total, locale);

  useEffect(() => {
    void loadSlots();
  }, []);

  const onPay = () => {
    setSubmitted(true);
    const n = Object.values(validateCard(v)).filter(Boolean).length;
    if (n) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      AccessibilityInfo.announceForAccessibility(t.delivery.errorSummary(n));
      return;
    }
    const digits = v.number.replace(/\D/g, "");
    void pay("card", `${t.payment.brands[detectCardBrand(digits)]} •••• ${digits.slice(-4)}`, digits, () => setV((p) => ({ ...p, cvc: "" })));
  };

  return (
    <Screen
      header={<Header title={t.v5.checkout} onBack={nav.back} backLabel={t.common.back} step={3} right={<StepCount n={3} />} />}
      banner={offline ? <Banner tone="offline" title={t.common.offlineTitle} body={t.common.offlineBody} /> : null}
      footer={<PayFooter amount={amount} busy={busy} failed={!!message} offline={offline} slow={slow} loadingLabel={t.v4.paying} onPay={onPay} />}
    >
      <Hero title={t.v5.payTitle} />
      {message ? <Banner key={attempt} tone="danger" title={title} body={message} shake /> : null}
      <Button variant="wallet" icon="smartphone" label={t.payment.payWith(WALLET)} disabled={offline} onPress={() => pay("apple-pay", WALLET)} />
      <OrDivider label={t.payment.or} />
      <Card style={{ gap: 14 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <SectionLabel>{t.v5.card}</SectionLabel>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Icon name="lock" size={12} color={C.muted} />
            <Txt size={12} weight="semibold" muted>
              {t.v4.encrypted}
            </Txt>
          </View>
        </View>
        <CardForm v={v} setV={setV} show={submitted} cleared={!!message} />
        <Rule />
        <Pressable onPress={() => setSave(!save)} accessibilityRole="switch" accessibilityState={{ checked: save }} aria-checked={save} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 }}>
          <View style={{ flex: 1 }}>
            <Txt weight="semibold" size={14}>
              {t.v4.saveCard}
            </Txt>
            <Txt size={12} muted>
              {t.v4.saveCardSub}
            </Txt>
          </View>
          <SwitchVisual on={save} />
        </Pressable>
      </Card>
      <Card style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14, paddingEnd: 10 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <SectionLabel>{t.v5.deliveryLabel}</SectionLabel>
          <Txt face="display" size={19}>
            {slot ? slotLabel(slot, locale, t) : "—"}
          </Txt>
          <Txt size={13} muted numberOfLines={1}>
            {l1}
          </Txt>
        </View>
        <ChangeButton label={t.common.change} accessibilityLabel={`${t.common.change} ${t.payment.deliveryTime}`} onPress={() => nav.go("slot")} />
      </Card>
      <BillSummary totals={totals} promoCode={promo?.code} />
    </Screen>
  );
}

/* ---------- Returning: review and pay ---------- */

export function ReviewScreen() {
  const t = useT();
  const { locale } = useTheme();
  const nav = useNav();
  const totals = useTotals();
  const promo = useCheckout((s) => s.promo);
  const lines = useCheckout((s) => s.lines);
  const address = useCheckout((s) => s.address);
  const slotId = useCheckout((s) => s.slotId);
  const hold = useCheckout((s) => s.slotHoldUntil);
  const setSlot = useCheckout((s) => s.setSlot);
  const method = useCheckout((s) => s.paymentMethod);
  const setMethod = useCheckout((s) => s.setPaymentMethod);
  const checkoutAsGuest = useCheckout((s) => s.checkoutAsGuest);
  const { days, status } = useSlots();
  const scenario = useScenario();
  const offline = scenario.network === "offline";
  const { pay, busy, message, title, attempt } = usePay();
  const [reserving, setReserving] = useState(false);
  const [conflict, setConflict] = useState<DeliverySlot | null>(null);
  const [card, setCard] = useState<CardInput>({ ...EMPTY, name: RETURNING_CUSTOMER.savedCard.holder });
  const [submitted, setSubmitted] = useState(false);
  const [methods, setMethods] = useState(false);
  const slow = useSlow(busy || reserving);
  const saved = RETURNING_CUSTOMER.savedCard;
  const slot = findSlot(days, slotId);
  const usual = findUsualSlot(days, RETURNING_CUSTOMER.usualSlot);
  const [l1, l2] = addressLines(address, t);
  const amount = formatMoney(totals.total, locale);
  const name = RETURNING_CUSTOMER.firstName;
  const savedLabel = t.payment.savedCard(t.payment.brands[saved.brand], saved.last4);

  useEffect(() => {
    void loadSlots();
  }, []);
  useEffect(() => {
    if (status !== "ready" || findSlot(days, slotId)) return;
    const pick = usual ?? nextAvailable(days);
    if (pick) setSlot(pick.id, null);
  }, [status, days, slotId, usual, setSlot]);

  const submit = async (id: string | null = slotId) => {
    if (!id) return;
    if (method === "card") {
      setSubmitted(true);
      if (Object.values(validateCard(card)).some(Boolean)) return;
    }
    const held = id === slotId && hold && new Date(hold).getTime() > Date.now();
    if (!held) {
      setReserving(true);
      try {
        const r = await api.reserveSlot(id, days);
        if (!r.ok) {
          // Demo: one race per scenario, so the alternative the shopper picks goes through.
          scenarioStore.set({ slotRace: false });
          useSlots.getState().set({ days: r.days });
          setConflict(findSlot(days, id) ?? null);
          analytics.track({ name: "slot_conflict", slotId: id });
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          return;
        }
        setSlot(id, r.holdUntil);
      } catch {
        return;
      } finally {
        setReserving(false);
      }
    }
    setConflict(null);
    const digits = card.number.replace(/\D/g, "");
    const labels: Record<PaymentMethod, string> = {
      "saved-card": `${t.payment.brands[saved.brand]} •••• ${saved.last4}`,
      "apple-pay": WALLET,
      card: `${t.payment.brands[detectCardBrand(digits)]} •••• ${digits.slice(-4)}`,
    };
    await pay(method, labels[method], method === "card" ? digits : undefined, () => setCard((p) => ({ ...p, cvc: "" })));
  };

  const Method = ({ value, title: label, sub, badge }: { value: PaymentMethod; title: string; sub?: string; badge: ReactNode }) => {
    const on = method === value;
    return (
      <Pressable
        onPress={() => {
          void Haptics.selectionAsync();
          setMethod(value);
          if (value !== "card") setMethods(false);
        }}
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        aria-checked={on}
        android_ripple={{ color: C.rippleInk }}
        style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12 }}
      >
        <View style={{ width: 40, alignItems: "center" }}>{badge}</View>
        <View style={{ flex: 1 }}>
          <Txt weight="semibold" size={14}>
            {label}
          </Txt>
          {sub ? (
            <Txt size={12} muted>
              {sub}
            </Txt>
          ) : null}
        </View>
        <Radio checked={on} />
      </Pressable>
    );
  };

  const note = !slot ? null : hold ? t.v5.heldNote(formatTime(hold, locale)) : usual?.id === slot.id ? t.v5.usualNote : null;

  return (
    <Screen
      header={<Header title={t.v5.checkout} onBack={nav.back} backLabel={t.common.back} right={<Tag tone="green" dot label={t.v4.express} />} />}
      banner={offline ? <Banner tone="offline" title={t.common.offlineTitle} body={t.common.offlineBody} /> : null}
      footer={
        <PayFooter
          amount={amount}
          busy={busy || reserving || status === "loading"}
          failed={!!message}
          offline={offline}
          slow={slow}
          loadingLabel={reserving ? t.slot.reserving : status === "loading" ? t.common.loading : t.v4.paying}
          onPay={() => void submit()}
        />
      }
    >
      <Hero sub={t.v5.sameAsLast}>
        <View accessible accessibilityRole="header" accessibilityLabel={t.express.greeting(name)} style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", columnGap: 4 }}>
          <Txt face="display" size={34}>
            {t.v5.welcomeBack.trim()}
          </Txt>
          <Marked>
            <Txt face="display" size={34}>
              {name}
            </Txt>
          </Marked>
        </View>
      </Hero>
      {message ? <Banner key={attempt} tone="danger" title={title} body={message} shake /> : null}

      <View style={{ backgroundColor: C.surface, borderRadius: 16, borderWidth: 1, borderColor: C.line, paddingStart: 16, paddingEnd: 10 }}>
        <ReviewRow label={t.v5.deliveryLabel} action={<ChangeButton label={t.common.change} accessibilityLabel={`${t.common.change} ${t.payment.deliveryTime}`} onPress={() => nav.go("slot")} />}>
          <Txt face="display" size={22}>
            {slot ? slotLabel(slot, locale, t) : "—"}
          </Txt>
          {note ? (
            <Hand style={{ marginTop: 2 }}>{note}</Hand>
          ) : (
            <Txt size={13} muted>
              {t.express.usualTime}
            </Txt>
          )}
        </ReviewRow>
        <ReviewRow label={t.payment.deliverTo} action={<ChangeButton label={t.common.change} accessibilityLabel={`${t.common.change} ${t.payment.deliverTo}`} onPress={() => nav.go("delivery")} />}>
          <Txt weight="semibold" size={15}>
            {l1}
          </Txt>
          <Txt size={13} muted>
            {address.notes ? `${l2} · ${address.notes}` : l2}
          </Txt>
        </ReviewRow>
        <ReviewRow
          label={t.v5.payWith}
          last={!(methods || method === "card")}
          action={
            <Pressable
              onPress={() => setMethods(!methods)}
              accessibilityRole="button"
              accessibilityState={{ expanded: methods }}
              aria-expanded={methods}
              accessibilityLabel={`${t.common.change} ${t.v5.payWith}`}
              android_ripple={{ color: C.rippleInk, foreground: true }}
              style={{ overflow: "hidden", minHeight: 44, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: methods ? C.ink : C.rule, alignItems: "center", justifyContent: "center" }}
            >
              <Txt size={13} weight="semibold">
                {methods ? t.common.close : t.common.change}
              </Txt>
            </Pressable>
          }
        >
          {method === "saved-card" ? (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }} accessible accessibilityLabel={savedLabel}>
                <BrandBadge brand={t.payment.brands[saved.brand]} />
                <Txt weight="semibold" size={15}>{`•••• ${saved.last4}`}</Txt>
              </View>
              <Txt size={13} muted>
                {t.payment.expires(saved.expiry)}
              </Txt>
            </>
          ) : method === "apple-pay" ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <WalletBadge />
              <Txt weight="semibold" size={15}>
                {WALLET}
              </Txt>
            </View>
          ) : (
            <Txt weight="semibold" size={15}>
              {t.v4.addCard}
            </Txt>
          )}
        </ReviewRow>
        {methods || method === "card" ? (
          <View style={{ paddingEnd: 6, paddingBottom: 12 }} accessibilityRole="radiogroup">
            <Method value="saved-card" title={savedLabel} sub={t.payment.expires(saved.expiry)} badge={<BrandBadge brand={t.payment.brands[saved.brand]} />} />
            <Method value="apple-pay" title={WALLET} badge={<WalletBadge />} />
            <Method value="card" title={t.v4.addCard} badge={<Icon name="plus" size={18} />} />
            {method === "card" ? (
              <View style={{ paddingTop: 10 }}>
                <CardForm v={card} setV={setCard} show={submitted} cleared={!!message} />
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 4 }}>
        <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants">
          {lines.slice(0, 5).map((l, i) => {
            const p = PRODUCT_BY_ID[l.productId];
            return p ? (
              <View key={l.productId} style={{ marginStart: i ? -10 : 0, borderRadius: 20, borderWidth: 2, borderColor: C.bg }}>
                <Photo product={p} size={34} round />
              </View>
            ) : null;
          })}
        </View>
        <Txt weight="semibold" size={14} style={{ flex: 1 }}>
          {t.cart.items(totals.itemCount)}
        </Txt>
        <LinkText label={t.v5.editBasket} onPress={() => nav.go("cart")} />
      </View>

      <BillSummary totals={totals} promoCode={promo?.code} />
      <Button variant="ghost" label={t.express.notYou} onPress={checkoutAsGuest} />

      <SoldOutSheet
        conflict={conflict}
        days={days}
        busy={reserving || busy}
        name={name}
        onClose={() => setConflict(null)}
        onSeeAll={() => {
          setConflict(null);
          nav.go("slot");
        }}
        onUse={(alt) => {
          setSlot(alt.id, null);
          void submit(alt.id);
        }}
      />
    </Screen>
  );
}

/* ---------- Order placed ---------- */

/** Receipt amounts: bare numbers with Western digits, the currency sits on the total. */
const bare = (fils: number) => (fils / 100).toFixed(2);

export function ConfirmationScreen() {
  const t = useT();
  const { locale, rtl } = useTheme();
  const nav = useNav();
  const order = useCheckout((s) => s.order);
  const persona = useCheckout((s) => s.persona);
  const reduce = useReduceMotion();
  const head = useRef(new Animated.Value(0)).current;
  const slip = useRef(new Animated.Value(0)).current;
  const note = useRef(new Animated.Value(0)).current;
  const stamp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduce) {
      [head, slip, note, stamp].forEach((v) => v.setValue(1));
      return;
    }
    const ease = Easing.bezier(0.22, 1, 0.36, 1);
    Animated.parallel([
      Animated.timing(head, { toValue: 1, duration: 500, easing: ease, useNativeDriver: true }),
      Animated.timing(slip, { toValue: 1, duration: 600, delay: 120, easing: ease, useNativeDriver: true }),
      Animated.timing(note, { toValue: 1, duration: 600, delay: 260, easing: ease, useNativeDriver: true }),
      Animated.timing(stamp, { toValue: 1, duration: 520, delay: 560, easing: ease, useNativeDriver: true }),
    ]).start();
  }, [reduce, head, slip, note, stamp]);

  if (!order) return null;
  const rise = (v: Animated.Value) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] });
  const name = firstName(persona, order.address.fullName);
  const shown = order.lines.slice(0, 3);
  const rest = order.lines.slice(3);
  const restSum = rest.reduce((sum, l) => sum + (PRODUCT_BY_ID[l.productId]?.price ?? 0) * l.qty, 0);
  const restCount = rest.reduce((n, l) => n + l.qty, 0);
  const Line = ({ label, value, dim }: { label: string; value: string; dim?: boolean }) => (
    <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
      <Txt face="mono" size={13} color={dim ? C.muted : C.ink} numberOfLines={1} style={{ flexShrink: 1 }}>
        {label}
      </Txt>
      <Leader color={C.receiptDots} />
      <Txt face="mono" size={13} color={dim ? C.muted : C.ink}>
        {value}
      </Txt>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, direction: rtl ? "rtl" : "ltr" }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 36, paddingBottom: 28, gap: 22 }}>
        <Animated.View style={rise(head)}>
          <Hand size={22}>{t.v5.done}</Hand>
          <Txt face="display" size={36} accessibilityRole="header" accessibilityLiveRegion="polite" style={{ marginTop: 4 }}>
            {name ? t.v5.thanks(name) : t.v4.placed}
          </Txt>
          <Txt size={15} color={C.ink600} style={{ marginTop: 8 }}>
            {t.v5.arrive}
          </Txt>
          <Marked style={{ marginTop: 2 }}>
            <Txt face="display" size={28}>
              {slotLabel(order.slot, locale, t)}
            </Txt>
          </Marked>
        </Animated.View>

        <Animated.View style={rise(slip)}>
          <View accessibilityLabel={t.confirmation.orderNumber(order.id)} style={{ backgroundColor: C.white, paddingHorizontal: 18, paddingTop: 24, paddingBottom: 22, overflow: "hidden", elevation: 2, shadowColor: C.ink, shadowOpacity: 0.16, shadowRadius: 14, shadowOffset: { width: 0, height: 10 } }}>
            <Scallops edge="top" />
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingBottom: 12 }}>
              <Txt face="display" size={19}>
                {t.common.appName}
              </Txt>
              <Txt face="mono" size={12} muted>
                {`${order.id} · ${formatDayMonth(order.placedAt.slice(0, 10), locale)}`}
              </Txt>
            </View>
            <Rule color={C.dots} />
            <View style={{ gap: 8, paddingVertical: 12 }}>
              {shown.map((l) => {
                const p = PRODUCT_BY_ID[l.productId];
                return p ? <Line key={l.productId} label={`${l.qty} × ${p.name[locale]}`} value={bare(p.price * l.qty)} /> : null;
              })}
              {rest.length ? <Line dim label={t.v5.moreItems(restCount)} value={bare(restSum)} /> : null}
              {order.totals.discount > 0 ? <Line label={t.summary.discount("")} value={`−${bare(order.totals.discount)}`} /> : null}
              <Line label={t.v5.deliveryService} value={bare(order.totals.delivery + order.totals.service)} />
            </View>
            <Rule kind="ink" />
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: 10, paddingTop: 12 }}>
              <Txt weight="bold" size={14} style={{ flexShrink: 1, marginBottom: 3 }}>
                {t.v5.paid(order.paymentLabel)}
              </Txt>
              <Txt face="display" size={24}>
                {formatMoney(order.totals.total, locale)}
              </Txt>
            </View>
            <Animated.View
              importantForAccessibility="no-hide-descendants"
              style={{
                position: "absolute",
                top: 60,
                end: 62,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderWidth: 3,
                borderColor: C.red,
                borderRadius: 8,
                opacity: stamp.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
                transform: [{ rotate: "-10deg" }, { scale: stamp.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1.8, 0.94, 1] }) }],
              }}
            >
              <Txt face="display" weight="bold" size={19} color={C.red} style={{ letterSpacing: 2.2 }}>
                {t.v5.stamp}
              </Txt>
            </Animated.View>
            <Scallops edge="bottom" />
          </View>
        </Animated.View>

        <Animated.View style={rise(note)}>
          <StickyNote color={C.sky} rotate={1.2} tape={false} style={{ marginStart: 6, maxWidth: 320 }}>
            <Txt size={13} style={{ lineHeight: 19 }}>
              {t.v4.textUpdate(order.address.phone, formatDateTime(order.editableUntil, locale))}
            </Txt>
          </StickyNote>
        </Animated.View>
      </ScrollView>
      <Footer>
        <Button label={t.v5.trackMy} onPress={() => nav.go("tracking")} />
        <View style={{ marginTop: -4 }}>
          <Button variant="ghost" label={t.v4.another} onPress={nav.exit} />
        </View>
      </Footer>
    </View>
  );
}
