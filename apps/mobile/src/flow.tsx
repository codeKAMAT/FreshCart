import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Animated, BackHandler, Easing, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NavContext, nextStep, prevStep, type Nav } from "./nav";
import { Onboarding } from "./onboarding";
import { CartScreen, DeliveryScreen, SlotScreen } from "./screens";
import { ConfirmationScreen, PaymentScreen, ReviewScreen } from "./screens-pay";
import { analytics } from "./services";
import { useCheckout, useDemo, type Step } from "./store";
import { C, useTheme } from "./theme";
import { useReduceMotion } from "./ui";

/** Guards mirror the web app: you can only land on steps you've unlocked. */
function guard(s: Step): Step {
  const st = useCheckout.getState();
  if (st.order) return "confirmation";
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

const ORDER: Step[] = ["cart", "delivery", "slot", "payment", "review", "confirmation"];

export function AppShell() {
  const insets = useSafeAreaInsets();
  const screen = useDemo((s) => s.screen);
  const exit = useDemo((s) => s.exit);
  const app = (
    <View style={{ flex: 1, width: "100%", backgroundColor: C.bg, paddingTop: insets.top }}>
      {screen === "onboarding" ? <Onboarding /> : <CheckoutFlow onExit={exit} />}
    </View>
  );
  // On the web build, keep a phone-width column on big screens.
  if (Platform.OS !== "web") return app;
  return (
    <View style={{ flex: 1, alignItems: "center", backgroundColor: C.paper2 }}>
      <View style={{ flex: 1, width: "100%", maxWidth: 480, overflow: "hidden", boxShadow: "0 0 40px rgba(28, 26, 22, 0.14)" }}>{app}</View>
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
      analytics.track({ name: "checkout_viewed", step: to, persona: useCheckout.getState().persona });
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

  const Screen = { cart: CartScreen, delivery: DeliveryScreen, slot: SlotScreen, payment: PaymentScreen, review: ReviewScreen, confirmation: ConfirmationScreen }[step];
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
