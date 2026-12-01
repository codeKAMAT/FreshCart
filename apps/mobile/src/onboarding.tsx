import { PRODUCT_BY_ID, SAMPLE_CART, generateSlots } from "@freshcart/core";
import * as Haptics from "expo-haptics";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { analytics, api, scenarioStore } from "./services";
import { useCheckout, useDemo, usePrefs, useSlots, type ScenarioId } from "./store";
import { C, LatinTheme } from "./theme";
import { Brand, Hand, Hero, Icon, Photo, RIPPLE_INK, SectionLabel, StickyNote, Txt, type IconName } from "./ui";

type Item = { id: ScenarioId; icon: IconName; title: string; body: string; tag: string; tint: string };

/** Reviewer-facing scenario picker (English, like the web demo panel). */
const HAPPY: Item[] = [
  { id: "express", icon: "zap", title: "Sara · returning shopper", body: "Saved address, usual slot and card. Basket → Pay.", tag: "2 taps", tint: C.sage },
  { id: "guest", icon: "user-plus", title: "New guest", body: "No account needed. Details → time → payment, with live validation.", tag: "3 steps", tint: C.sky },
];

const EDGES: Item[] = [
  { id: "empty", icon: "shopping-bag", title: "Empty basket", body: "Bring last week's shop back in one tap.", tag: "Edge", tint: C.paper2 },
  { id: "soldout", icon: "alert-triangle", title: "Slot sells out", body: "Someone takes the last spot while Sara pays. A sheet offers the nearest times.", tag: "Edge", tint: C.butter },
  { id: "declined", icon: "x-octagon", title: "Card declined", body: "The bank says no. Clear message, nothing charged, retry works.", tag: "Edge", tint: C.blush },
  { id: "offline", icon: "wifi-off", title: "Offline", body: "The connection drops. The basket stays safe and Pay waits for the network.", tag: "Edge", tint: C.paper2 },
  { id: "slow", icon: "clock", title: "Slow network", body: "Payment takes a while. Clear progress and a no-double-charge promise.", tag: "Edge", tint: C.butter },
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

export function Onboarding() {
  const insets = useSafeAreaInsets();
  // The picker itself stays English and left-to-right; the locale only applies to the checkout.
  const locale = usePrefs((s) => s.locale);
  const setLocale = usePrefs((s) => s.setLocale);

  const Row = ({ item }: { item: Item }) => {
    const happy = item.id === "express" || item.id === "guest";
    return (
      <Pressable
        onPress={() => {
          void Haptics.selectionAsync();
          startScenario(item.id);
        }}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}. ${item.body}`}
        android_ripple={{ color: RIPPLE_INK, foreground: true }}
        style={({ pressed }) => ({ overflow: "hidden", flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, transform: [{ scale: pressed ? 0.985 : 1 }] })}
      >
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: item.tint, alignItems: "center", justifyContent: "center" }}>
          <Icon name={item.icon} size={19} color={C.ink} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Txt weight="semibold" size={15} style={{ flexShrink: 1 }}>
              {item.title}
            </Txt>
            <View style={{ paddingHorizontal: 8, paddingVertical: 1, borderRadius: 999, borderWidth: 1, borderColor: happy ? C.ink : C.rule, backgroundColor: happy ? C.ink : C.paper2 }}>
              <Txt size={11} weight="semibold" color={happy ? C.surface : C.ink600}>
                {item.tag}
              </Txt>
            </View>
          </View>
          <Txt size={12} muted style={{ lineHeight: 17 }}>
            {item.body}
          </Txt>
        </View>
        <Icon name="chevron-right" size={18} color={C.muted} />
      </Pressable>
    );
  };

  return (
    <LatinTheme>
      <View style={{ flex: 1, backgroundColor: C.bg, direction: "ltr" }}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: Math.max(insets.bottom, 16) + 8, gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, height: 48 }}>
            <Brand name="FreshCart" />
            <View style={{ flex: 1 }} />
            <Pressable
              onPress={() => setLocale(locale === "en" ? "ar" : "en")}
              accessibilityRole="button"
              accessibilityLabel={locale === "en" ? "Switch the checkout to Arabic" : "Switch the checkout to English"}
              style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: C.rule, backgroundColor: C.surface, flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              <Icon name="globe" size={14} color={C.ink600} />
              <Txt size={13} weight="semibold">
                {locale === "en" ? "English · عربي" : "عربي · English"}
              </Txt>
            </Pressable>
          </View>

          <View style={{ marginTop: 10 }}>
            <Hero title="Checkout, redesigned" size={34} squiggle sub="Pick a scenario to walk through. Everything is live: tap, type and pay. The back arrow on the basket brings you here." />
          </View>
          <View style={{ flexDirection: "row", gap: 8, marginVertical: 4 }} importantForAccessibility="no-hide-descendants">
            {SAMPLE_CART.slice(0, 6).map((l) => {
              const p = PRODUCT_BY_ID[l.productId];
              return p ? <Photo key={l.productId} product={p} size={46} /> : null;
            })}
          </View>

          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
            <SectionLabel>Happy paths</SectionLabel>
            <Hand size={19} rotate={-3}>
              start here ↓
            </Hand>
          </View>
          {HAPPY.map((i) => (
            <Row key={i.id} item={i} />
          ))}
          <SectionLabel style={{ marginTop: 10 }}>Edge cases</SectionLabel>
          {EDGES.map((i) => (
            <Row key={i.id} item={i} />
          ))}
          <StickyNote color={C.sky} rotate={0.8} style={{ alignSelf: "stretch", marginTop: 14, marginHorizontal: 4 }}>
            <Hand color={C.ink600} rotate={0} size={19}>
              test cards
            </Hand>
            <Txt face="mono" size={12} style={{ marginTop: 4, lineHeight: 19 }}>
              {"4242 4242 4242 4242 → succeeds\n4000 0000 0000 0002 → declined"}
            </Txt>
            <Txt size={12} color={C.ink600} style={{ marginTop: 2 }}>
              Any future expiry and any CVC.
            </Txt>
          </StickyNote>
        </ScrollView>
      </View>
    </LatinTheme>
  );
}
