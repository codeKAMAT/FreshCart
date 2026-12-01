import { PRODUCT_BY_ID, SAMPLE_CART, generateSlots, type Locale } from "@freshcart/core";
import * as Haptics from "expo-haptics";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { analytics, api, scenarioStore } from "./services";
import { useCheckout, useDemo, usePrefs, useSlots, useT, type ScenarioId } from "./store";
import { C, useTheme } from "./theme";
import { Brand, Hand, Hero, Icon, Photo, SectionLabel, StickyNote, Txt, useReduceMotion, type IconName } from "./ui";

/** Tints are palette keys, resolved while rendering so they follow light and dark mode. */
type Item = { id: ScenarioId; icon: IconName; tint: "sage" | "sky" | "paper2" | "butter" | "blush" };

const HAPPY: Item[] = [
  { id: "express", icon: "zap", tint: "sage" },
  { id: "guest", icon: "user-plus", tint: "sky" },
];

const EDGES: Item[] = [
  { id: "empty", icon: "shopping-bag", tint: "paper2" },
  { id: "soldout", icon: "alert-triangle", tint: "butter" },
  { id: "declined", icon: "x-octagon", tint: "blush" },
  { id: "offline", icon: "wifi-off", tint: "paper2" },
  { id: "slow", icon: "clock", tint: "butter" },
];

export function startScenario(id: ScenarioId) {
  scenarioStore.reset();
  api.resetRaces();
  analytics.clear();
  const checkout = useCheckout.getState();
  checkout.reset(id === "guest" ? "guest" : "returning");
  if (id === "empty") checkout.emptyCart();
  if (id === "soldout") scenarioStore.set({ slotRace: true });
  if (id === "declined") scenarioStore.set({ payment: "decline" });
  if (id === "slow") scenarioStore.set({ network: "slow" });
  // Slots are generated locally so every scenario opens instantly; the
  // offline scenario then cuts the network for everything after this.
  useSlots.getState().set({ days: generateSlots(new Date()), status: "ready", error: null });
  if (id === "offline") scenarioStore.set({ network: "offline" });
  useDemo.getState().enter(id);
}

/**
 * English | عربي switch. An ink thumb springs between the two options and the
 * labels swap colour, so the change is felt as well as seen. It always reads
 * left to right, so the option you tapped stays under your finger.
 */
function LanguageSwitch() {
  const t = useT();
  const locale = usePrefs((s) => s.locale);
  const setLocale = usePrefs((s) => s.setLocale);
  const reduce = useReduceMotion();
  const [box, setBox] = useState<Partial<Record<Locale, { x: number; w: number }>>>({});
  const pos = useRef(new Animated.Value(locale === "ar" ? 1 : 0)).current;
  const options: { value: Locale; label: string; font: string }[] = [
    { value: "en", label: "English", font: "Geist_600SemiBold" },
    { value: "ar", label: "عربي", font: "IBMPlexSansArabic_600SemiBold" },
  ];

  useEffect(() => {
    const to = locale === "ar" ? 1 : 0;
    if (reduce) {
      pos.setValue(to);
      return;
    }
    // Width and position can't run on the native driver; it's one small view.
    Animated.spring(pos, { toValue: to, friction: 8, tension: 110, useNativeDriver: false }).start();
  }, [locale, reduce, pos]);

  const en = box.en;
  const ar = box.ar;
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.picker.language} style={{ direction: "ltr", flexDirection: "row", borderRadius: 999, borderWidth: 1, borderColor: C.rule, backgroundColor: C.surface }}>
      {en && ar ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 3,
            bottom: 3,
            left: pos.interpolate({ inputRange: [0, 1], outputRange: [en.x + 3, ar.x + 3] }),
            width: pos.interpolate({ inputRange: [0, 1], outputRange: [en.w - 6, ar.w - 6] }),
            borderRadius: 999,
            backgroundColor: C.ink,
          }}
        />
      ) : null}
      {options.map((o, i) => {
        const on = locale === o.value;
        // Ink label on paper when idle, paper label on the ink thumb when chosen.
        const color = pos.interpolate({ inputRange: [0, 1], outputRange: i === 0 ? [C.surface, C.ink600] : [C.ink600, C.surface] });
        return (
          <Pressable
            key={o.value}
            onLayout={(e) => {
              const { x, width } = e.nativeEvent.layout;
              setBox((b) => (b[o.value]?.x === x && b[o.value]?.w === width ? b : { ...b, [o.value]: { x, w: width } }));
            }}
            onPress={() => {
              if (on) return;
              void Haptics.selectionAsync();
              setLocale(o.value);
            }}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            aria-checked={on}
            accessibilityLabel={o.label}
            // Until the options are measured, the chosen one carries its own ink fill.
            style={{ minHeight: 44, paddingHorizontal: 17, borderRadius: 999, justifyContent: "center", backgroundColor: en && ar ? "transparent" : on ? C.ink : "transparent" }}
          >
            <Animated.Text style={{ fontFamily: o.font, fontSize: 13, color: en && ar ? color : on ? C.surface : C.ink600 }}>{o.label}</Animated.Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Light / dark toggle. It overrides the system setting; the choice is remembered. */
function ThemeToggle() {
  const t = useT();
  const { dark } = useTheme();
  const setTheme = usePrefs((s) => s.setTheme);
  return (
    <Pressable
      onPress={() => {
        void Haptics.selectionAsync();
        setTheme(dark ? "light" : "dark");
      }}
      accessibilityRole="button"
      accessibilityLabel={dark ? t.picker.toLight : t.picker.toDark}
      android_ripple={{ color: C.rippleInk, borderless: true, radius: 22 }}
      style={({ hovered }: { pressed: boolean; hovered?: boolean }) => ({ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.rule, backgroundColor: hovered ? C.hoverTint : C.surface, alignItems: "center", justifyContent: "center" })}
    >
      <Icon name={dark ? "sun" : "moon"} size={17} color={C.ink600} />
    </Pressable>
  );
}

/** Reviewer-facing scenario picker. It follows the chosen language, so switching to Arabic shows right away. */
export function Onboarding() {
  const insets = useSafeAreaInsets();
  const t = useT();
  const p = t.picker;
  const { rtl, locale } = useTheme();
  const reduce = useReduceMotion();
  const swap = useRef(new Animated.Value(1)).current;
  const prev = useRef(locale);
  // Arabic arrives from the left, English from the right.
  const from = locale === "ar" ? -24 : 24;

  // When the language changes, the new copy paints hidden and then cascades in,
  // top to bottom.
  useLayoutEffect(() => {
    if (prev.current === locale) return;
    prev.current = locale;
    if (reduce) return;
    swap.setValue(0);
    const id = requestAnimationFrame(() => {
      Animated.timing(swap, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
    return () => cancelAnimationFrame(id);
  }, [locale, reduce, swap]);

  /** Style for the k-th block of the cascade. */
  const enter = (k: number) => {
    const a = Math.min(k * 0.05, 0.55);
    const range = { inputRange: [0, a, a + 0.45], extrapolate: "clamp" as const };
    return {
      opacity: swap.interpolate({ ...range, outputRange: [0, 0, 1] }),
      transform: [{ translateX: swap.interpolate({ ...range, outputRange: [from, from, 0] }) }],
    };
  };

  const Row = ({ item, k }: { item: Item; k: number }) => {
    const s = p.scenarios[item.id];
    const happy = "tag" in s;
    const tag = "tag" in s ? s.tag : p.edgeTag;
    return (
      <Animated.View style={enter(k)}>
      <Pressable
        onPress={() => {
          void Haptics.selectionAsync();
          startScenario(item.id);
        }}
        accessibilityRole="button"
        android_ripple={{ color: C.rippleInk, foreground: true }}
        style={({ pressed }) => ({ overflow: "hidden", flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, transform: [{ scale: pressed ? 0.985 : 1 }] })}
      >
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C[item.tint], alignItems: "center", justifyContent: "center" }}>
          <Icon name={item.icon} size={19} color={C.ink} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Txt weight="semibold" size={15} style={{ flexShrink: 1 }}>
              {s.title}
            </Txt>
            <View style={{ paddingHorizontal: 8, paddingVertical: 1, borderRadius: 999, borderWidth: 1, borderColor: happy ? C.ink : C.rule, backgroundColor: happy ? C.ink : C.paper2 }}>
              <Txt size={11} weight="semibold" color={happy ? C.surface : C.ink600}>
                {tag}
              </Txt>
            </View>
          </View>
          <Txt size={12} muted style={{ lineHeight: 17 }}>
            {s.body}
          </Txt>
        </View>
        <Icon name="chevron-right" size={18} color={C.muted} />
      </Pressable>
      </Animated.View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, direction: rtl ? "rtl" : "ltr" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom, 16) + 8, gap: 12 }}>
        {/* The header stays put, so the switch doesn't jump away from your finger. */}
        <View style={{ direction: "ltr", flexDirection: "row", alignItems: "center", gap: 8, height: 48 }}>
          <Animated.View style={enter(0)}>
            <Brand />
          </Animated.View>
          <View style={{ flex: 1 }} />
          <ThemeToggle />
          <LanguageSwitch />
        </View>

        <Animated.View style={[{ marginTop: 10 }, enter(1)]}>
          <Hero title={p.title} size={34} squiggle sub={p.sub} />
        </Animated.View>
        <Animated.View style={[{ flexDirection: "row", gap: 8, marginVertical: 4 }, enter(2)]} importantForAccessibility="no-hide-descendants">
          {SAMPLE_CART.slice(0, 6).map((l) => {
            const pr = PRODUCT_BY_ID[l.productId];
            return pr ? <Photo key={l.productId} product={pr} size={46} /> : null;
          })}
        </Animated.View>

        <Animated.View style={[{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }, enter(3)]}>
          <SectionLabel>{p.happy}</SectionLabel>
          <Hand size={19} rotate={-3}>
            {p.startHere}
          </Hand>
        </Animated.View>
        {HAPPY.map((i, n) => (
          <Row key={i.id} item={i} k={4 + n} />
        ))}
        <Animated.View style={enter(6)}>
          <SectionLabel style={{ marginTop: 10 }}>{p.edges}</SectionLabel>
        </Animated.View>
        {EDGES.map((i, n) => (
          <Row key={i.id} item={i} k={7 + n} />
        ))}
        <Animated.View style={enter(12)}>
        <StickyNote color={C.sky} rotate={0.8} style={{ alignSelf: "stretch", marginTop: 14, marginHorizontal: 4 }}>
          <Hand color={C.ink600} rotate={0} size={19}>
            {p.testCards}
          </Hand>
          <Txt face="mono" size={12} style={{ marginTop: 4, lineHeight: 19 }}>
            {p.testCardLines}
          </Txt>
          <Txt size={12} color={C.ink600} style={{ marginTop: 2 }}>
            {p.anyExpiry}
          </Txt>
        </StickyNote>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
