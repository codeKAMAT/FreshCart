import { PRODUCT_BY_ID, addressLines, formatDateTime, formatMoney, formatTime, slotLabel, type Order } from "@freshcart/core";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Pressable, View } from "react-native";
import { useNav } from "./nav";
import { firstName } from "./screens";
import { useCheckout, useT } from "./store";
import { C, useTheme } from "./theme";
import { TrackMap } from "./track-map";
import { Button, Card, Footer, Hand, Header, Icon, Marked, Photo, Screen, SectionLabel, StickyNote, Tag, Txt, useReduceMotion } from "./ui";

const STAGES = ["placed", "packing", "onTheWay", "delivered"] as const;
const LAST = STAGES.length - 1;
/** Demo ETA once the driver has left. */
const ETA_MIN = 25;

/** Demo timestamps relative to the slot start: packed 30 min before, out 5 min after, delivered 42 min after. */
function atSlot(order: Order, minutes: number) {
  const d = new Date(`${order.slot.date}T${String(order.slot.startHour).padStart(2, "0")}:00:00`);
  d.setMinutes(d.getMinutes() + minutes);
  return d.toISOString();
}

/** Fades and lifts its children in whenever it mounts (keyed by stage). */
function Rise({ children }: { children: ReactNode }) {
  const reduce = useReduceMotion();
  const a = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) return;
    Animated.timing(a, { toValue: 1, duration: 360, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: true }).start();
  }, [a, reduce]);
  return <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>{children}</Animated.View>;
}

function Dot({ state }: { state: "done" | "current" | "next" }) {
  const reduce = useReduceMotion();
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (state !== "current" || reduce) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [state, reduce, pulse]);
  if (state === "done") {
    return (
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }}>
        <Icon name="check" size={13} color={C.surface} />
      </View>
    );
  }
  if (state === "next") return <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.rule, backgroundColor: C.surface }} />;
  return (
    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={{ position: "absolute", width: 24, height: 24, borderRadius: 12, backgroundColor: C.green, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }] }} />
      <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.ink, backgroundColor: C.surface, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: C.green }} />
      </View>
    </View>
  );
}

/** After "Track my order": where the order is, with a demo control to walk through every stage. */
export function TrackingScreen() {
  const t = useT();
  const tr = t.v5.track;
  const { locale } = useTheme();
  const nav = useNav();
  const order = useCheckout((s) => s.order);
  const persona = useCheckout((s) => s.persona);
  const [stage, setStage] = useState(0);
  const [rating, setRating] = useState(0);
  if (!order) return null;

  const name = firstName(persona, order.address.fullName);
  const time = (iso: string) => formatTime(iso, locale);
  const when = slotLabel(order.slot, locale, t);
  const [line1] = addressLines(order.address, t);
  const delivered = stage === LAST;

  const subFor = (i: number, s: number) => {
    switch (STAGES[i]) {
      case "placed":
        return tr.placedAt(time(order.placedAt));
      case "packing":
        return i < s ? tr.packedAt(time(atSlot(order, -30))) : i === s ? tr.packingNow : tr.packingLater;
      case "onTheWay":
        return i < s ? tr.wayDone(time(atSlot(order, 5))) : i === s ? tr.wayNow(tr.driverName) : tr.wayLater;
      default:
        return s === LAST ? tr.deliveredAt(time(atSlot(order, 42))) : tr.expected(when);
    }
  };

  const advance = () => {
    const next = Math.min(stage + 1, LAST);
    void Haptics.selectionAsync();
    setStage(next);
    AccessibilityInfo.announceForAccessibility(`${tr.stages[STAGES[next]!]}. ${subFor(next, next)}`);
  };

  const note = stage === 0 ? tr.noteEdit(formatDateTime(order.editableUntil, locale)) : stage === 1 ? tr.noteSwap : stage === 2 ? tr.noteCall(tr.driverName, order.address.phone) : null;

  return (
    <Screen
      header={
        <Header
          title={tr.title}
          onBack={nav.back}
          backLabel={t.common.back}
          right={
            <Txt face="mono" weight="semibold" size={12} color={C.muted}>
              {order.id}
            </Txt>
          }
        />
      }
      footer={
        <Footer>
          {delivered ? (
            <Button label={t.v4.another} onPress={nav.exit} />
          ) : (
            <>
              <Button variant="secondary" label={tr.demoNext} iconEnd="arrow-right" onPress={advance} />
              <View style={{ marginTop: -4 }}>
                <Button variant="ghost" label={t.v4.another} onPress={nav.exit} />
              </View>
            </>
          )}
        </Footer>
      }
    >
      <Rise key={`hero-${stage}`}>
        <View style={{ paddingHorizontal: 2, gap: 4 }}>
          {delivered ? (
            <>
              <Hand size={22}>{name ? tr.enjoy(name) : tr.enjoyGuest}</Hand>
              <Txt face="display" size={34} accessibilityRole="header">
                {tr.deliveredTitle}
              </Txt>
              <Txt size={14} color={C.ink600}>
                {subFor(LAST, stage)}
              </Txt>
            </>
          ) : (
            <>
              <SectionLabel>{stage === 2 ? tr.arrivingIn : tr.arriving}</SectionLabel>
              <Marked style={{ marginTop: 2 }}>
                <Txt face="display" size={stage === 2 ? 34 : 28} accessibilityRole="header">
                  {stage === 2 ? tr.minutes(ETA_MIN) : when}
                </Txt>
              </Marked>
              <Txt size={13} muted style={{ marginTop: 4 }}>
                {line1}
              </Txt>
            </>
          )}
        </View>
      </Rise>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        <TrackMap stage={stage} label={stage === 2 ? `${tr.wayNow(tr.driverName)}, ${tr.arrivingIn} ${tr.minutes(ETA_MIN)}` : tr.mapLabel} />
        {stage === 2 ? (
          <Rise key="driver">
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 16, borderTopWidth: 1, borderTopColor: C.line }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.sage, alignItems: "center", justifyContent: "center" }}>
                <Txt face="display" size={19}>
                  {tr.driverName.slice(0, 1)}
                </Txt>
              </View>
              <View style={{ flex: 1 }}>
                <Txt weight="semibold" size={15}>
                  {tr.driverName}
                </Txt>
                <Txt size={13} muted>
                  {tr.vehicle}
                </Txt>
              </View>
            </View>
          </Rise>
        ) : null}
      </Card>

      <Card style={{ paddingVertical: 18 }}>
        {STAGES.map((key, i) => {
          const done = i < stage || (i === LAST && delivered);
          const current = i === stage && !delivered;
          const last = i === LAST;
          return (
            <View key={key} style={{ flexDirection: "row", gap: 14 }} accessible accessibilityLabel={`${tr.stages[key]}. ${subFor(i, stage)}${current ? `. ${tr.now}` : ""}`}>
              <View style={{ width: 24, alignItems: "center" }}>
                <Dot state={done ? "done" : current ? "current" : "next"} />
                {last ? null : <View style={{ flex: 1, width: 2, minHeight: 20, marginVertical: 4, borderRadius: 1, backgroundColor: i < stage ? C.ink : C.rule }} />}
              </View>
              <View style={{ flex: 1, gap: 2, paddingBottom: last ? 0 : 18 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Txt weight="semibold" size={15} color={done || current ? C.ink : C.muted}>
                    {tr.stages[key]}
                  </Txt>
                  {current ? <Tag tone="green" dot label={tr.now} /> : null}
                </View>
                <Txt size={13} color={current ? C.ink600 : C.muted} style={{ lineHeight: 18 }}>
                  {subFor(i, stage)}
                </Txt>
              </View>
            </View>
          );
        })}
      </Card>

      {note ? (
        <Rise key={`note-${stage}`}>
          <StickyNote color={C.sky} rotate={stage % 2 ? -1 : 1.1} tape={false} style={{ marginHorizontal: 6, maxWidth: 330 }}>
            <Txt size={13} style={{ lineHeight: 19 }}>
              {note}
            </Txt>
          </StickyNote>
        </Rise>
      ) : null}

      {delivered ? (
        <Rise key="rate">
          <Card style={{ gap: 12 }}>
            <Txt face="display" size={19} accessibilityRole="header">
              {tr.rateTitle}
            </Txt>
            <View style={{ flexDirection: "row", gap: 8 }} accessibilityRole="radiogroup">
              {[1, 2, 3, 4, 5].map((n) => {
                const on = n <= rating;
                return (
                  <Pressable
                    key={n}
                    onPress={() => {
                      void Haptics.selectionAsync();
                      setRating(n);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: n === rating }}
                    aria-checked={n === rating}
                    accessibilityLabel={tr.rateLabel(n)}
                    style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: on ? C.butter : "transparent", borderWidth: on ? 0 : 1, borderColor: C.rule }}
                  >
                    <Icon name="star" size={18} color={on ? C.gold : C.muted} />
                  </Pressable>
                );
              })}
            </View>
            {rating ? (
              <Txt size={13} muted>
                {tr.rateThanks}
              </Txt>
            ) : null}
          </Card>
        </Rise>
      ) : null}

      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 4 }}>
        <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants">
          {order.lines.slice(0, 4).map((l, i) => {
            const p = PRODUCT_BY_ID[l.productId];
            return p ? (
              <View key={l.productId} style={{ marginStart: i ? -10 : 0, borderRadius: 20, borderWidth: 2, borderColor: C.bg }}>
                <Photo product={p} size={32} round />
              </View>
            ) : null;
          })}
        </View>
        <View style={{ flex: 1 }}>
          <Txt weight="semibold" size={14}>
            {`${t.cart.items(order.totals.itemCount)} · `}
            <Txt face="mono" weight="semibold" size={13}>
              {formatMoney(order.totals.total, locale)}
            </Txt>
          </Txt>
          <Txt size={12} muted>
            {t.v5.paid(order.paymentLabel)}
          </Txt>
        </View>
      </View>
    </Screen>
  );
}
