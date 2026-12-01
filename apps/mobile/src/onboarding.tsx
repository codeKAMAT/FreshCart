import { PRODUCT_BY_ID, SAMPLE_CART, generateSlots, type Locale } from "@freshcart/core";
import * as Haptics from "expo-haptics";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { analytics, api, scenarioStore } from "./services";
import { useCheckout, useDemo, usePrefs, useSlots, useT, type ScenarioId } from "./store";
import { C, useTheme } from "./theme";
import { Brand, Hand, Hero, Icon, Photo, RIPPLE_INK, SectionLabel, StickyNote, Txt, type IconName } from "./ui";

type Item = { id: ScenarioId; icon: IconName; tint: string };

const HAPPY: Item[] = [
  { id: "express", icon: "zap", tint: C.sage },
  { id: "guest", icon: "user-plus", tint: C.sky },
];

const EDGES: Item[] = [
  { id: "empty", icon: "shopping-bag", tint: C.paper2 },
  { id: "soldout", icon: "alert-triangle", tint: C.butter },
  { id: "declined", icon: "x-octagon", tint: C.blush },
  { id: "offline", icon: "wifi-off", tint: C.paper2 },
  { id: "slow", icon: "clock", tint: C.butter },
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
 * English | عربي switch. Each label is set in its own script's font, and the
 * chosen language is filled in ink, so the current state is always visible.
 */
function LanguageSwitch() {
  const t = useT();
  const locale = usePrefs((s) => s.locale);
  const setLocale = usePrefs((s) => s.setLocale);
  const options: { value: Locale; label: string; font: string }[] = [
    { value: "en", label: "English", font: "Geist_600SemiBold" },
    { value: "ar", label: "عربي", font: "IBMPlexSansArabic_600SemiBold" },
  ];
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.picker.language} style={{ flexDirection: "row", padding: 3, borderRadius: 999, borderWidth: 1, borderColor: C.rule, backgroundColor: C.surface }}>
      {options.map((o) => {
        const on = locale === o.value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              if (on) return;
              void Haptics.selectionAsync();
              setLocale(o.value);
            }}
            hitSlop={4}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.label}
            style={{ minHeight: 36, paddingHorizontal: 14, borderRadius: 999, justifyContent: "center", backgroundColor: on ? C.ink : "transparent" }}
          >
            <Text style={{ fontFamily: o.font, fontSize: 13, color: on ? C.surface : C.ink600 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Reviewer-facing scenario picker. It follows the chosen language, so switching to Arabic shows right away. */
export function Onboarding() {
  const insets = useSafeAreaInsets();
  const t = useT();
  const p = t.picker;
  const { rtl } = useTheme();

  const Row = ({ item }: { item: Item }) => {
    const s = p.scenarios[item.id];
    const happy = "tag" in s;
    const tag = "tag" in s ? s.tag : p.edgeTag;
    return (
      <Pressable
        onPress={() => {
          void Haptics.selectionAsync();
          startScenario(item.id);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${s.title}. ${s.body}`}
        android_ripple={{ color: RIPPLE_INK, foreground: true }}
        style={({ pressed }) => ({ overflow: "hidden", flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, transform: [{ scale: pressed ? 0.985 : 1 }] })}
      >
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: item.tint, alignItems: "center", justifyContent: "center" }}>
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
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, direction: rtl ? "rtl" : "ltr" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom, 16) + 8, gap: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, height: 48 }}>
          <Brand />
          <View style={{ flex: 1 }} />
          <LanguageSwitch />
        </View>

        <View style={{ marginTop: 10 }}>
          <Hero title={p.title} size={34} squiggle sub={p.sub} />
        </View>
        <View style={{ flexDirection: "row", gap: 8, marginVertical: 4 }} importantForAccessibility="no-hide-descendants">
          {SAMPLE_CART.slice(0, 6).map((l) => {
            const pr = PRODUCT_BY_ID[l.productId];
            return pr ? <Photo key={l.productId} product={pr} size={46} /> : null;
          })}
        </View>

        <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
          <SectionLabel>{p.happy}</SectionLabel>
          <Hand size={19} rotate={-3}>
            {p.startHere}
          </Hand>
        </View>
        {HAPPY.map((i) => (
          <Row key={i.id} item={i} />
        ))}
        <SectionLabel style={{ marginTop: 10 }}>{p.edges}</SectionLabel>
        {EDGES.map((i) => (
          <Row key={i.id} item={i} />
        ))}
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
      </ScrollView>
    </View>
  );
}
