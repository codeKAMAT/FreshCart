import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, BackHandler, Easing, Platform, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NavContext, nextStep, prevStep, type Nav } from "./nav";
import { Onboarding } from "./onboarding";
import { CartScreen, DeliveryScreen, SlotScreen } from "./screens";
import { ConfirmationScreen, PaymentScreen, ReviewScreen } from "./screens-pay";
import { TrackingScreen } from "./screens-track";
import { analytics } from "./services";
import { useCheckout, useDemo, type Step } from "./store";
import { C, useTheme } from "./theme";
import { PortalHost, useReduceMotion } from "./ui";

/** Guards mirror the web app: you can only land on steps you've unlocked. */
function guard(s: Step): Step {
  const st = useCheckout.getState();
  if (st.order) return s === "tracking" ? "tracking" : "confirmation";
  if (s === "tracking") return "cart";
  if (s === "confirmation" || st.lines.length === 0) return "cart";
  if (s === "review") return st.persona === "returning" ? "review" : "delivery";
  if (s === "slot" && !st.addressDone) return "delivery";
  if (s === "payment") {
    if (st.persona === "returning") return "review";
    if (!st.addressDone) return "delivery";
    if (!st.slotId) return "slot";
  }
  return s;
}

const ORDER: Step[] = ["cart", "delivery", "slot", "payment", "review", "confirmation", "tracking"];

export function AppShell() {
  const insets = useSafeAreaInsets();
  const screen = useDemo((s) => s.screen);
  const exit = useDemo((s) => s.exit);
  const { width, height } = useWindowDimensions();
  const [host, setHost] = useState<unknown>(null);
  const hostRef = useCallback((el: unknown) => {
    if (el) setHost(el);
  }, []);
  const app = (
    <View style={{ flex: 1, width: "100%", backgroundColor: C.bg, paddingTop: insets.top }}>
      {screen === "onboarding" ? <Onboarding /> : <CheckoutFlow onExit={exit} />}
    </View>
  );
  if (Platform.OS !== "web") return app;
  const content = <PortalHost.Provider value={host}>{app}</PortalHost.Provider>;
  // On a phone the web build fills the screen; on wider screens it sits inside a phone frame.
  if (width < 640) {
    return (
      <View style={{ flex: 1, alignItems: "center", backgroundColor: C.paper2 }}>
        <View ref={hostRef} style={{ flex: 1, width: "100%", maxWidth: 480, overflow: "hidden", boxShadow: "0 0 40px rgba(28, 26, 22, 0.14)" }}>
          {content}
        </View>
      </View>
    );
  }
  return (
    <PhoneFrame width={width} height={height} screenRef={hostRef}>
      {content}
    </PhoneFrame>
  );
}

/* ---------- Desktop phone frame (web only) ---------- */

const SCREEN_W = 390;
const SCREEN_H = 844;
const BEZEL = 12;
const FRAME_W = SCREEN_W + BEZEL * 2;
const FRAME_H = SCREEN_H + BEZEL * 2;
const EDGE = "#2E2A24";

/** An iPhone-sized frame with side buttons, a status bar, the dynamic island and a home indicator. */
function PhoneFrame({ width, height, screenRef, children }: { width: number; height: number; screenRef: (el: unknown) => void; children: ReactNode }) {
  // Shrink to fit short windows; never enlarge.
  const scale = Math.min(1, (height - 48) / FRAME_H, (width - 48) / FRAME_W);
  const side = (pos: "left" | "right", top: number, h: number) => (
    <View style={{ position: "absolute", [pos]: -3, top, width: 4, height: h, borderRadius: 2, backgroundColor: EDGE }} />
  );
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", overflow: "hidden", backgroundColor: C.paper2 }}>
      <View style={{ width: FRAME_W, height: FRAME_H, transform: [{ scale }] }}>
        {side("left", 168, 30)}
        {side("left", 220, 60)}
        {side("left", 292, 60)}
        {side("right", 250, 96)}
        <View style={{ flex: 1, padding: BEZEL, borderRadius: 64, backgroundColor: C.ink, boxShadow: `0 0 0 2px ${EDGE}, 0 40px 80px -30px rgba(28, 26, 22, 0.55)` }}>
          <View ref={screenRef} style={{ flex: 1, borderRadius: 52, overflow: "hidden", backgroundColor: C.bg }}>
            <StatusBarMock />
            <View style={{ flex: 1 }}>{children}</View>
            <View pointerEvents="none" style={{ position: "absolute", bottom: 8, left: "50%", marginLeft: -67, width: 134, height: 5, borderRadius: 3, backgroundColor: C.ink }} />
          </View>
        </View>
      </View>
    </View>
  );
}

function StatusBarMock() {
  const dim = "rgba(28, 26, 22, 0.4)";
  return (
    <View importantForAccessibility="no-hide-descendants" style={{ height: 50, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 34, backgroundColor: C.bg }}>
      <Text style={{ fontFamily: "Geist_600SemiBold", fontSize: 15, color: C.ink }}>9:41</Text>
      <View style={{ position: "absolute", top: 11, left: "50%", marginLeft: -61, width: 122, height: 35, borderRadius: 20, backgroundColor: C.black }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 2 }}>
          {[4, 6, 8, 10].map((h) => (
            <View key={h} style={{ width: 3, height: h, borderRadius: 1, backgroundColor: C.ink }} />
          ))}
        </View>
        <Feather name="wifi" size={14} color={C.ink} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 1 }}>
          <View style={{ width: 24, height: 12, borderRadius: 4, borderWidth: 1, borderColor: dim, padding: 1.5 }}>
            <View style={{ width: "80%", height: "100%", borderRadius: 2, backgroundColor: C.ink }} />
          </View>
          <View style={{ width: 2, height: 4, borderRadius: 1, backgroundColor: dim }} />
        </View>
      </View>
    </View>
  );
}

function CheckoutFlow({ onExit }: { onExit: () => void }) {
  const { rtl } = useTheme();
  const stored = useCheckout((s) => s.step);
  const setStored = useCheckout((s) => s.setStep);
  const step = guard(stored);
  const anim = useRef(new Animated.Value(1)).current;
  const dir = useRef(1);
  const reduce = useReduceMotion();
  const first = useRef(true);

  // The incoming screen paints its first frame invisible, and the transition
  // starts on the next frame. Mounting a screen and animating in the same
  // frames was what made step changes stutter.
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce) return;
    anim.setValue(0);
    const id = requestAnimationFrame(() => {
      Animated.timing(anim, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
    return () => cancelAnimationFrame(id);
  }, [step, reduce, anim]);

  const nav = useMemo<Nav>(() => {
    const go = (s: Step) => {
      const to = guard(s);
      dir.current = ORDER.indexOf(to) >= ORDER.indexOf(step) ? 1 : -1;
      setStored(to);
      const st = useCheckout.getState();
      if (to === "tracking") analytics.track({ name: "tracking_viewed", orderId: st.order?.id ?? "" });
      else analytics.track({ name: "checkout_viewed", step: to, persona: st.persona });
    };
    return {
      step,
      go,
      next: () => go(nextStep(step, useCheckout.getState().persona)),
      back: () => {
        const p = prevStep(step, useCheckout.getState().persona);
        if (p) go(p);
        else onExit();
      },
      exit: onExit,
    };
  }, [step, anim, setStored, onExit]);

  // Android back steps back through checkout, then returns to the scenario picker.
  useEffect(() => {
    if (Platform.OS === "web") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      nav.back();
      return true;
    });
    return () => sub.remove();
  }, [nav]);

  const Screen = { cart: CartScreen, delivery: DeliveryScreen, slot: SlotScreen, payment: PaymentScreen, review: ReviewScreen, confirmation: ConfirmationScreen, tracking: TrackingScreen }[step];
  const shift = 28 * dir.current * (rtl ? -1 : 1);

  return (
    <NavContext.Provider value={nav}>
      <View style={{ flex: 1, backgroundColor: C.bg, direction: rtl ? "rtl" : "ltr" }}>
        <Animated.View
          key={step}
          style={{ flex: 1, opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [shift, 0] }) }] }}
        >
          <Screen />
        </Animated.View>
      </View>
    </NavContext.Provider>
  );
}
