import { Feather } from "@expo/vector-icons";
import { formatMoney, type Product, type Totals } from "@freshcart/core";
import * as Haptics from "expo-haptics";
import { createContext, forwardRef, useContext, useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { portal } from "./portal";
import { IMAGES } from "./products";
import { useT } from "./store";
import { C, useTheme, type Face, type Weight } from "./theme";

export type IconName = ComponentProps<typeof Feather>["name"];


const SQUIGGLE = require("../assets/squiggle.png");

/* ---------- Motion ---------- */

/**
 * The OS "reduce motion" setting, read once for the whole app. A per-component
 * native call and listener added real cost when a screen mounts dozens of
 * animated quantities and totals.
 */
let reduceMotion = false;
const motionListeners = new Set<() => void>();
const setReduceMotion = (r: boolean) => {
  reduceMotion = r;
  motionListeners.forEach((l) => l());
};
void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);

export function useReduceMotion() {
  return useSyncExternalStore(
    (l) => {
      motionListeners.add(l);
      return () => motionListeners.delete(l);
    },
    () => reduceMotion,
  );
}

/** Scales its child up and back whenever `value` changes (quantity, totals). */
export function Bump({ value, children }: { value: unknown; children: ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  const reduce = useReduceMotion();
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce) return;
    scale.setValue(1);
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.12, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
    ]).start();
  }, [value, reduce, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

/* ---------- Text and icons ---------- */

export function Txt({
  children,
  size = 14,
  weight = "regular",
  face = "sans",
  color,
  muted,
  style,
  ...rest
}: {
  children: ReactNode;
  size?: number;
  weight?: Weight;
  /** sans = Geist, display = Fraunces, mono = Geist Mono, hand = Caveat. */
  face?: Face;
  color?: string;
  muted?: boolean;
  style?: StyleProp<TextStyle>;
} & Omit<ComponentProps<typeof Text>, "style">) {
  const { fonts, rtl } = useTheme();
  const strong = weight === "bold" || weight === "heavy";
  const family =
    face === "display" ? (strong ? fonts.displayBold : fonts.display) : face === "mono" ? (strong || weight === "semibold" ? fonts.monoBold : fonts.mono) : face === "hand" ? fonts.hand : fonts[weight];
  // Caveat draws small for its em size; the Arabic fallback is a regular sans, so it is scaled down.
  const px = rtl && face === "hand" ? Math.round(size * 0.78) : size;
  const lh = rtl ? 1.5 : face === "display" ? 1.18 : face === "hand" ? 1.1 : 1.42;
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: family,
          fontSize: px,
          lineHeight: Math.round(px * lh),
          letterSpacing: face === "display" ? -0.025 * size : undefined,
          color: color ?? (muted ? C.muted : C.ink),
          // Inside an RTL container RN mirrors "left"/"right"; "auto" keeps
          // natural alignment in both directions.
          textAlign: "auto",
          writingDirection: rtl ? "rtl" : "ltr",
        },
        style,
        // Arabic is a joined script: tracking breaks the letterforms.
        rtl ? { letterSpacing: 0 } : null,
      ]}
    >
      {children}
    </Text>
  );
}

/** A handwritten margin note in red pen (Caveat), slightly tilted. */
export function Hand({ children, color = C.red, size = 19, rotate = -2, style, ...rest }: { children: ReactNode; color?: string; size?: number; rotate?: number; style?: StyleProp<TextStyle> } & Omit<ComponentProps<typeof Text>, "style">) {
  return (
    <Txt {...rest} face="hand" size={size} color={color} style={[{ alignSelf: "flex-start", transform: [{ rotate: `${rotate}deg` }] }, style]}>
      {children}
    </Txt>
  );
}

/** Highlighter stroke behind the lower half of its text. */
export function Marked({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ alignSelf: "flex-start", paddingHorizontal: 4 }, style]}>
      <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, bottom: "8%", height: "42%", backgroundColor: C.highlight }} />
      {children}
    </View>
  );
}

/** The red-pen underline stroke from the portfolio. */
export function Squiggle({ width = 150 }: { width?: number }) {
  return <Image source={SQUIGGLE} resizeMode="stretch" accessibilityIgnoresInvertColors importantForAccessibility="no" style={{ width, height: width * 0.08, alignSelf: "flex-start" }} />;
}

/** Page heading: Fraunces display, optional red squiggle and a sub line. */
export function Hero({ title, sub, squiggle, size = 32, children }: { title?: string; sub?: ReactNode; squiggle?: boolean; size?: number; children?: ReactNode }) {
  return (
    <View style={{ paddingHorizontal: 2, paddingTop: 2, gap: 6 }}>
      {children ?? (
        <Txt face="display" size={size} accessibilityRole="header">
          {title}
        </Txt>
      )}
      {squiggle ? (
        <View style={{ marginTop: -4 }}>
          <Squiggle />
        </View>
      ) : null}
      {typeof sub === "string" ? (
        <Txt size={14} color={C.ink600} style={{ lineHeight: 21 }}>
          {sub}
        </Txt>
      ) : (
        sub
      )}
    </View>
  );
}

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: string }) {
  const { rtl } = useTheme();
  const flip = rtl && (name === "chevron-left" || name === "chevron-right" || name === "arrow-left" || name === "arrow-right");
  return (
    <View style={flip ? { transform: [{ scaleX: -1 }] } : undefined} importantForAccessibility="no" accessibilityElementsHidden>
      <Feather name={name} size={size} color={color ?? C.ink} />
    </View>
  );
}

export function IconButton({ icon, label, onPress, size = 22 }: { icon: IconName; label: string; onPress: () => void; size?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} android_ripple={{ color: C.rippleInk, borderless: true, radius: 22 }} style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" }}>
      <Icon name={icon} size={size} />
    </Pressable>
  );
}

/** Ink square with a Fraunces "F", tilted like a sticker. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <View importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: size / 4, backgroundColor: C.ink, alignItems: "center", justifyContent: "center", transform: [{ rotate: "-5deg" }] }}>
      <Text style={{ fontFamily: "Fraunces_700Bold", fontSize: Math.round(size * 0.53), lineHeight: Math.round(size * 0.72), color: C.surface }}>F</Text>
    </View>
  );
}

export function Brand({ name }: { name?: string }) {
  const t = useT();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <LogoMark />
      <Txt face="display" size={20}>
        {name ?? t.common.appName}
      </Txt>
    </View>
  );
}

/** Small uppercase label above a group ("YOU", "ADDRESS"). */
export function SectionLabel({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const { rtl } = useTheme();
  return (
    <Txt size={12} weight="bold" color={C.muted} style={[{ letterSpacing: 0.9, textTransform: rtl ? "none" : "uppercase" }, style]}>
      {children}
    </Txt>
  );
}

type TagTone = "green" | "paper" | "sage" | "sky" | "butter";

export function Tag({ label, tone = "paper", dot }: { label: string; tone?: TagTone; dot?: boolean }) {
  const map: Record<TagTone, { bg: string; border: string; fg: string }> = {
    green: { bg: C.greenTint, border: C.greenBorder, fg: C.greenText },
    paper: { bg: C.paper2, border: C.rule, fg: C.ink600 },
    sage: { bg: C.sage, border: C.sage, fg: C.greenText },
    sky: { bg: C.sky, border: C.sky, fg: C.ink },
    butter: { bg: C.butter, border: C.butter, fg: C.gold },
  };
  const m = map[tone];
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 999, borderWidth: 1, borderColor: m.border, backgroundColor: m.bg }}>
      {dot ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.green }} /> : null}
      <Txt size={12} weight="semibold" color={m.fg}>
        {label}
      </Txt>
    </View>
  );
}

/* ---------- Buttons ---------- */

type Variant = "primary" | "secondary" | "wallet" | "ghost";

export function Button({
  label,
  amount,
  onPress,
  variant = "primary",
  icon,
  iconEnd,
  loading,
  loadingLabel,
  disabled,
  small,
  style,
  accessibilityLabel,
}: {
  label: string;
  /** Part of the label to set in Geist Mono (the money). */
  amount?: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  iconEnd?: IconName;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const palette: Record<Variant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: C.ink, fg: C.surface },
    secondary: { bg: "transparent", fg: C.ink, border: C.ink },
    wallet: { bg: C.black, fg: "#FFFFFF", border: C.walletBorder },
    ghost: { bg: "transparent", fg: C.ink },
  };
  const p = disabled ? { bg: C.paper2, fg: C.ink600 } : palette[variant];
  const ghost = variant === "ghost";
  const size = small || ghost ? 14 : 16;
  const text = loading ? (loadingLabel ?? label) : label;
  const cut = !loading && amount ? text.indexOf(amount) : -1;
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (loading) return;
        void Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? text}
      accessibilityState={{ busy: !!loading, disabled: !!disabled }}
      aria-busy={!!loading}
      aria-disabled={!!disabled}
      android_ripple={{ color: variant === "primary" || variant === "wallet" ? C.rippleLight : C.rippleInk, foreground: true }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        {
          overflow: "hidden",
          minHeight: small || ghost ? 44 : 56,
          borderRadius: 999,
          paddingHorizontal: small || ghost ? 14 : 22,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          backgroundColor: hovered && !disabled && !loading ? (variant === "primary" ? C.inkHover : variant === "wallet" ? "#26231D" : C.hoverTint) : p.bg,
          borderWidth: "border" in p && p.border ? (variant === "wallet" ? 1 : 1.5) : 0,
          borderColor: "border" in p ? p.border : undefined,
          transform: [{ scale: pressed && !loading && !disabled ? 0.98 : 1 }],
        },
        ghost ? { alignSelf: "center" } : null,
        style,
      ]}
    >
      {loading ? <ActivityIndicator aria-hidden importantForAccessibility="no-hide-descendants" color={p.fg} /> : icon ? <Icon name={icon} size={17} color={p.fg} /> : null}
      <Txt weight="semibold" size={size} color={p.fg} style={ghost ? { textDecorationLine: "underline", textDecorationColor: C.rule } : null}>
        {cut >= 0 ? (
          <>
            {text.slice(0, cut)}
            <Txt face="mono" weight="semibold" size={size - 1} color={p.fg}>
              {amount}
            </Txt>
            {text.slice(cut + (amount?.length ?? 0))}
          </>
        ) : (
          text
        )}
      </Txt>
      {!loading && iconEnd ? <Icon name={iconEnd} size={18} color={p.fg} /> : null}
    </Pressable>
  );
}

/** Ink pill: the action on the start side, the amount (Geist Mono) and an arrow on the end side. */
export function TotalButton({
  amount,
  label,
  onPress,
  loading,
  loadingLabel,
  disabled,
  disabledLabel,
}: {
  amount: string;
  label: string;
  onPress: () => void;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  disabledLabel?: string;
}) {
  if (disabled) {
    return (
      <View accessibilityRole="button" accessibilityState={{ disabled: true }} aria-disabled accessibilityLabel={disabledLabel ?? label} style={{ minHeight: 56, borderRadius: 999, backgroundColor: C.paper2, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <Icon name="wifi-off" size={18} color={C.ink600} />
        <Txt weight="semibold" size={16} color={C.ink600}>
          {disabledLabel ?? label}
        </Txt>
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => {
        if (loading) return;
        void Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={loading ? loadingLabel : undefined}
      accessibilityState={{ busy: !!loading }}
      aria-busy={!!loading}
      android_ripple={{ color: C.rippleLight, foreground: true }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({
        overflow: "hidden",
        minHeight: 56,
        borderRadius: 999,
        backgroundColor: hovered && !loading ? C.inkHover : C.ink,
        paddingHorizontal: 22,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: loading ? "center" : "space-between",
        gap: 10,
        transform: [{ scale: pressed && !loading ? 0.985 : 1 }],
      })}
    >
      {loading ? (
        <>
          <ActivityIndicator aria-hidden importantForAccessibility="no-hide-descendants" color={C.surface} />
          <Txt weight="semibold" size={16} color={C.surface}>
            {loadingLabel}
          </Txt>
        </>
      ) : (
        <>
          <Txt weight="semibold" size={16} color={C.surface} numberOfLines={1} style={{ flexShrink: 1 }}>
            {label}
          </Txt>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Bump value={amount}>
              <Txt face="mono" weight="semibold" size={15} color={C.surface}>
                {amount}
              </Txt>
            </Bump>
            <Icon name="arrow-right" size={18} color={C.surface} />
          </View>
        </>
      )}
    </Pressable>
  );
}

/** Bordered pill used for "Change" on review rows. */
export function ChangeButton({ onPress, label, accessibilityLabel }: { onPress: () => void; label: string; accessibilityLabel?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      android_ripple={{ color: C.rippleInk, foreground: true }}
      style={({ hovered }: { pressed: boolean; hovered?: boolean }) => ({ overflow: "hidden", minHeight: 44, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: hovered ? C.ink600 : C.rule, backgroundColor: hovered ? C.hoverTint : "transparent", alignItems: "center", justifyContent: "center" })}
    >
      <Txt size={13} weight="semibold">
        {label}
      </Txt>
    </Pressable>
  );
}

/** Underlined text action. */
export function LinkText({ label, onPress, accessibilityLabel, pen, size = 14, dense }: { label: string; onPress: () => void; accessibilityLabel?: string; pen?: boolean; size?: number; dense?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} hitSlop={dense ? 12 : 6} style={{ minHeight: 44, justifyContent: "center" }}>
      <Txt size={size} weight="semibold" style={{ textDecorationLine: "underline", textDecorationColor: pen ? C.redStroke : C.rule }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/* ---------- Layout ---------- */

export function StepBar({ step, total = 3 }: { step: number; total?: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 6, paddingHorizontal: 16 }} importantForAccessibility="no-hide-descendants">
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i < step ? C.ink : C.rule }} />
      ))}
    </View>
  );
}

export function Header({ title, onBack, backLabel, right, step, brand }: { title?: string; onBack?: () => void; backLabel?: string; right?: ReactNode; step?: number; brand?: boolean }) {
  return (
    <View style={{ backgroundColor: C.bg, paddingBottom: step ? 6 : 0 }}>
      <View style={{ height: 56, flexDirection: "row", alignItems: "center", gap: 6, paddingStart: onBack ? 6 : 18, paddingEnd: 16 }}>
        {onBack ? <IconButton icon="chevron-left" label={backLabel ?? "Back"} onPress={onBack} size={24} /> : null}
        {brand ? (
          <Brand />
        ) : (
          <Txt weight="semibold" size={15} color={C.ink600} numberOfLines={1} style={{ flexShrink: 1 }}>
            {title}
          </Txt>
        )}
        <View style={{ flex: 1 }} />
        {right}
      </View>
      {step ? <StepBar step={step} /> : null}
    </View>
  );
}

export function Screen({ header, footer, children, banner }: { header: ReactNode; footer?: ReactNode; children: ReactNode; banner?: ReactNode }) {
  const { rtl } = useTheme();
  return (
    // Android already resizes the window for the keyboard; padding on top of
    // that made the layout jump twice.
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.bg, direction: rtl ? "rtl" : "ltr" }}>
      {header}
      {banner}
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 28, gap: 16 }} keyboardShouldPersistTaps="handled" tabIndex={Platform.OS === "web" ? 0 : undefined}>
        {children}
      </ScrollView>
      {footer}
    </KeyboardAvoidingView>
  );
}

export function Footer({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 16, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 8) + 12, gap: 10 }}>
      {children}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: C.surface, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 16 }, style]}>{children}</View>;
}

/** A tilted sticky note with a strip of tape: used for the one thing on a screen worth noticing. */
export function StickyNote({ color = C.sage, rotate = -1.2, tape = true, children, style }: { color?: string; rotate?: number; tape?: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          backgroundColor: color,
          borderRadius: 3,
          paddingVertical: 12,
          paddingHorizontal: 16,
          transform: [{ rotate: `${rotate}deg` }],
          shadowColor: C.ink,
          shadowOpacity: 0.2,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        },
        style,
      ]}
    >
      {tape ? <View importantForAccessibility="no" style={{ position: "absolute", top: -8, left: "50%", marginLeft: -27, width: 54, height: 16, backgroundColor: C.tape, transform: [{ rotate: "2deg" }] }} /> : null}
      {children}
    </View>
  );
}

export function Tile({ icon, tint = C.paper2, color = C.ink, size = 40 }: { icon: IconName; tint?: string; color?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: tint, alignItems: "center", justifyContent: "center" }}>
      <Icon name={icon} size={size * 0.48} color={color} />
    </View>
  );
}

/**
 * Hairline rules. Android only draws dashed and dotted borders on a full box,
 * so the dashed ones are a clipped box: only its top edge shows.
 */
export function Rule({ kind = "dashed", color }: { kind?: "dashed" | "solid" | "ink"; color?: string }) {
  if (kind !== "dashed") return <View importantForAccessibility="no" style={{ height: kind === "ink" ? 1.5 : 1, backgroundColor: kind === "ink" ? C.ink : (color ?? C.line) }} />;
  return (
    <View importantForAccessibility="no" style={{ height: 1, overflow: "hidden" }}>
      <View style={{ height: 3, borderWidth: 1, borderStyle: "dashed", borderColor: color ?? C.rule }} />
    </View>
  );
}

/** Dotted leader that runs from a label to its price, like a receipt. */
export function Leader({ color = C.dots }: { color?: string }) {
  return (
    <View importantForAccessibility="no" style={{ flex: 1, minWidth: 12, height: 2, marginHorizontal: 6, marginBottom: 5, overflow: "hidden" }}>
      <View style={{ height: 6, borderWidth: 2, borderStyle: "dotted", borderColor: color }} />
    </View>
  );
}

/** Receipt edge: a row of paper-coloured circles bites into the top or bottom of the slip. */
export function Scallops({ edge, color = C.bg }: { edge: "top" | "bottom"; color?: string }) {
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={{ position: "absolute", left: 0, right: 0, [edge]: -6, height: 12, flexDirection: "row", overflow: "hidden" }}>
      {Array.from({ length: 48 }, (_, i) => (
        <View key={i} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
      ))}
    </View>
  );
}

export function Photo({ product, size = 60, round }: { product: Product; size?: number; round?: boolean }) {
  return (
    <Image
      source={IMAGES[product.image]}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: round ? size / 2 : size > 40 ? 10 : 8, borderWidth: 1, borderColor: C.line }}
    />
  );
}

/* ---------- Feedback ---------- */

type Tone = "info" | "hold" | "warning" | "danger" | "offline";

export function Banner({ tone, title, body, shake }: { tone: Tone; title?: string; body?: string; shake?: boolean }) {
  const map: Record<Tone, { bg: string; border?: string; icon: IconName; ic: string; title: string; body: string }> = {
    info: { bg: C.sky, icon: "info", ic: C.ink600, title: C.ink, body: C.ink600 },
    hold: { bg: C.sage, icon: "lock", ic: C.greenText, title: C.greenText, body: C.ink600 },
    warning: { bg: C.butter, icon: "clock", ic: C.gold, title: C.ink, body: C.ink600 },
    danger: { bg: C.blushSoft, border: C.blushBorder, icon: "alert-circle", ic: C.red, title: C.ink, body: C.ink600 },
    offline: { bg: C.night, icon: "wifi-off", ic: C.onNight, title: C.onNight, body: C.nightText },
  };
  const m = map[tone];
  const x = useRef(new Animated.Value(0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (!shake || reduce) return;
    Animated.sequence([-6, 6, -4, 4, 0].map((v) => Animated.timing(x, { toValue: v, duration: 70, useNativeDriver: true }))).start();
  }, [shake, reduce, x]);
  return (
    <Animated.View
      accessibilityRole={tone === "danger" ? "alert" : "summary"}
      accessibilityLiveRegion={tone === "danger" ? "assertive" : "polite"}
      style={{ transform: [{ translateX: x }], backgroundColor: m.bg, borderWidth: m.border ? 1 : 0, borderColor: m.border, borderRadius: tone === "offline" ? 0 : 12, paddingVertical: 12, paddingHorizontal: 14, flexDirection: "row", gap: 10 }}
    >
      <View style={{ marginTop: 2 }}>
        <Icon name={m.icon} size={16} color={m.ic} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        {title ? (
          <Txt weight="semibold" size={14} color={m.title}>
            {title}
          </Txt>
        ) : null}
        {body ? (
          <Txt size={13} color={m.body} style={{ lineHeight: 19 }}>
            {body}
          </Txt>
        ) : null}
      </View>
    </Animated.View>
  );
}

/* ---------- Inputs ---------- */

export const Field = forwardRef<
  TextInputInstance,
  TextInputProps & { label: string; error?: string; hint?: string; valid?: boolean; prefix?: string; trailing?: ReactNode }
>(function Field({ label, error, hint, valid, prefix, trailing, onFocus, onBlur, style, ...props }, ref) {
  const { fonts, rtl } = useTheme();
  const [focus, setFocus] = useState(false);
  const [hover, setHover] = useState(false);
  const inner = useRef<TextInputInstance | null>(null);
  const disabled = props.editable === false;
  const bw = error || focus ? 2 : 1;
  const setRef = (el: TextInputInstance | null) => {
    inner.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };
  return (
    <View style={{ gap: 6 }}>
      <Txt size={13} weight="semibold" importantForAccessibility="no">
        {label}
      </Txt>
      <View>
        {/* Highlighter glow around the field being typed in. */}
        {focus && !error ? <View pointerEvents="none" style={{ position: "absolute", top: -4, left: -4, right: -4, bottom: -4, borderRadius: 16, backgroundColor: C.focusGlow }} /> : null}
        <Pressable
          accessible={false}
          focusable={false}
          disabled={disabled}
          onPress={() => inner.current?.focus()}
          onHoverIn={() => setHover(true)}
          onHoverOut={() => setHover(false)}
          style={{
            minHeight: 50,
            borderWidth: bw,
            borderColor: error ? C.red : focus ? C.ink : disabled ? C.rule : hover ? C.ink600 : C.inputBorder,
            borderRadius: 12,
            backgroundColor: disabled ? C.paper2 : C.white,
            paddingHorizontal: 14 - bw,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          {prefix ? (
            <Txt size={16} weight="medium" color={C.muted}>
              {prefix}
            </Txt>
          ) : null}
          <TextInput
            ref={setRef}
            accessibilityLabel={label}
            accessibilityHint={error ?? hint}
            placeholderTextColor={C.muted}
            selectionColor={C.ink}
            onFocus={(e) => {
              setFocus(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocus(false);
              onBlur?.(e);
            }}
            {...props}
            style={[
              { flex: 1, minHeight: 46, paddingVertical: 0, fontSize: 16, fontFamily: fonts.regular, color: disabled ? C.muted : C.ink, writingDirection: rtl ? "rtl" : "ltr", textAlign: rtl ? "right" : "left" },
              // The field draws its own focus (ink border + highlighter glow), so drop the browser ring.
              // Chrome ignores a zero width while outline-style is "auto"; RN's types don't list "none".
              Platform.OS === "web" ? ({ outlineStyle: "none" } as unknown as TextStyle) : null,
              style,
            ]}
          />
          {valid && !error ? <Icon name="check" size={16} color={C.greenText} /> : trailing}
        </Pressable>
      </View>
      {error ? (
        <Txt size={13} weight="semibold" color={C.red} accessibilityLiveRegion="polite" style={{ lineHeight: 18 }}>
          {error}
        </Txt>
      ) : hint ? (
        <Txt size={12} muted>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
});

export function Chip({ label, selected, onPress, icon, pill }: { label: string; selected?: boolean; onPress: () => void; icon?: IconName; pill?: boolean }) {
  const fg = selected ? C.surface : pill ? C.ink600 : C.ink;
  // Choices (Home/Work, emirates) are radios; one-off actions (suggestions, "Fill test card") are buttons.
  const choice = selected !== undefined;
  return (
    <Pressable
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      accessibilityRole={choice ? "radio" : "button"}
      accessibilityState={choice ? { checked: !!selected } : undefined}
      aria-checked={choice ? !!selected : undefined}
      // The pressable is 44 px tall; the drawn chip inside stays compact.
      style={{ minHeight: 44, justifyContent: "center" }}
    >
      {({ hovered }: { pressed: boolean; hovered?: boolean }) => (
        <View
          style={{
            overflow: "hidden",
            minHeight: pill ? 36 : 40,
            paddingHorizontal: pill ? 12 : 16,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: selected ? C.ink : hovered ? C.ink600 : C.rule,
            backgroundColor: selected ? C.ink : hovered ? C.hoverTint : pill ? C.surface : "transparent",
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
          }}
        >
          {icon ? <Icon name={icon} size={14} color={fg} /> : null}
          <Txt size={pill ? 12 : 13} weight="semibold" color={fg}>
            {label}
          </Txt>
        </View>
      )}
    </Pressable>
  );
}

export function Radio({ checked }: { checked: boolean }) {
  return <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: checked ? 6 : 2, borderColor: checked ? C.ink : C.inputBorder, backgroundColor: C.surface }} />;
}

export function SwitchVisual({ on }: { on: boolean }) {
  return (
    <View style={{ width: 46, height: 28, borderRadius: 14, backgroundColor: on ? C.ink : C.rule, padding: 3, alignItems: on ? "flex-end" : "flex-start" }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.surface }} />
    </View>
  );
}

/* ---------- Bottom sheet ---------- */

/** Web only: the element sheets render into (the app column, or the phone frame's screen). */
export const PortalHost = createContext<unknown>(null);

type SheetProps = { open: boolean; onClose: () => void; children: ReactNode; closeLabel: string };

export function Sheet(props: SheetProps) {
  const host = useContext(PortalHost);
  if (Platform.OS === "web" && host) return props.open ? <>{portal(<InlineSheet {...props} />, host)}</> : null;
  return (
    <Modal visible={props.open} transparent animationType="slide" onRequestClose={props.onClose} statusBarTranslucent>
      <Pressable style={{ flex: 1, backgroundColor: C.scrim }} onPress={props.onClose} accessibilityRole="button" accessibilityLabel={props.closeLabel} />
      <SheetPanel>{props.children}</SheetPanel>
    </Modal>
  );
}

/** The web version: an overlay inside the host that fades the scrim in and slides the panel up. */
function InlineSheet({ onClose, children, closeLabel }: SheetProps) {
  const reduce = useReduceMotion();
  const a = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  useEffect(() => {
    if (reduce) return;
    Animated.timing(a, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [a, reduce]);
  return (
    <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}>
      <Animated.View style={{ flex: 1, opacity: a }}>
        <Pressable style={{ flex: 1, backgroundColor: C.scrim }} onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel} />
      </Animated.View>
      <Animated.View style={{ transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }] }}>
        <SheetPanel>{children}</SheetPanel>
      </Animated.View>
    </View>
  );
}

function SheetPanel({ children }: { children: ReactNode }) {
  const { rtl } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: C.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingTop: 10, paddingBottom: Math.max(insets.bottom, 12) + 12, gap: 16, direction: rtl ? "rtl" : "ltr" }} accessibilityViewIsModal>
      <View style={{ alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: C.rule }} />
      {children}
    </View>
  );
}

/* ---------- Money ---------- */

/** Label, dotted leader, price in Geist Mono. */
export function BillRow({ label, sub, value }: { label: string; sub?: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
      <Txt size={14} style={{ flexShrink: 1 }}>
        {label}
        {sub ? <Txt size={14} color={C.muted}>{` · ${sub}`}</Txt> : null}
      </Txt>
      <Leader />
      <Txt size={14} face="mono" weight="semibold">
        {value}
      </Txt>
    </View>
  );
}

/** "Total" with the amount in Fraunces under a highlighter stroke. */
export function TotalRow({ label, amount, size = 26 }: { label: string; amount: string; size?: number }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", gap: 12 }}>
      <Txt size={15} weight="bold" style={{ marginBottom: 4 }}>
        {label}
      </Txt>
      <Bump value={amount}>
        <Marked>
          <Txt face="display" size={size}>
            {amount}
          </Txt>
        </Marked>
      </Bump>
    </View>
  );
}

/**
 * "The bill". `detailed` lists delivery and service separately (basket);
 * otherwise they share one line (review and payment).
 */
export function BillSummary({ totals, promoCode, detailed, note, footnote }: { totals: Totals; promoCode?: string | null; detailed?: boolean; note?: string; footnote?: string }) {
  const t = useT();
  const { locale } = useTheme();
  const m = (v: number) => formatMoney(v, locale);
  return (
    <Card style={{ gap: 10, paddingVertical: 18 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 2 }}>
        <Txt face="display" size={20} accessibilityRole="header">
          {t.v5.billTitle}
        </Txt>
        {note ? (
          <Hand rotate={-3} style={{ alignSelf: "auto" }}>
            {note}
          </Hand>
        ) : null}
      </View>
      <BillRow label={t.summary.subtotal(totals.itemCount)} value={m(totals.subtotal)} />
      {totals.discount > 0 ? <BillRow label={t.summary.discount(promoCode ?? "")} value={`−${m(totals.discount)}`} /> : null}
      {detailed ? (
        <>
          <BillRow label={t.summary.delivery} sub={t.v5.anySlot} value={m(totals.delivery)} />
          <BillRow label={t.summary.service} sub={t.v5.picking} value={m(totals.service)} />
        </>
      ) : (
        <BillRow label={t.v4.feesLine} value={m(totals.delivery + totals.service)} />
      )}
      <View style={{ marginTop: 4 }}>
        <Rule kind="ink" />
      </View>
      <TotalRow label={t.summary.total} amount={m(totals.total)} size={detailed ? 28 : 26} />
      {footnote ? (
        <Txt size={12} muted style={{ marginTop: -4, lineHeight: 17 }}>
          {footnote}
        </Txt>
      ) : null}
    </Card>
  );
}
