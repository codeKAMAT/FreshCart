import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Image, View } from "react-native";
import { useT } from "./store";
import { C } from "./theme";
import { Hand, Icon, Tag, useReduceMotion } from "./ui";

const SCOOTER = require("../assets/scooter.png");

/** Map height in px; x positions scale with the card width. */
const H = 210;
const ROAD = 14;
/** The rider's route, store (top left) to home (bottom right), in 0–1 map coordinates. */
const ROUTE: [number, number][] = [
  [0.12, 0.24],
  [0.44, 0.24],
  [0.44, 0.56],
  [0.74, 0.56],
  [0.74, 0.8],
  [0.88, 0.8],
];
/** Streets as [x1, y1, x2, y2] in 0–1 coordinates. The bottom left is the marina, so no streets there. */
const STREETS: [number, number, number, number][] = [
  [0, 0.24, 1, 0.24],
  [0, 0.56, 1, 0.56],
  [0.44, 0.8, 1, 0.8],
  [0.12, 0, 0.12, 0.56],
  [0.44, 0, 0.44, 1],
  [0.74, 0, 0.74, 1],
];
/** A few buildings for texture, as [x, y, w, h] in 0–1 coordinates. */
const BUILDINGS: [number, number, number, number][] = [
  [0.17, 0.06, 0.1, 0.11],
  [0.3, 0.06, 0.08, 0.11],
  [0.17, 0.33, 0.21, 0.15],
  [0.79, 0.06, 0.16, 0.11],
  [0.5, 0.33, 0.18, 0.15],
  [0.79, 0.33, 0.07, 0.15],
  [0.89, 0.33, 0.07, 0.15],
  [0.5, 0.65, 0.18, 0.1],
  [0.5, 0.88, 0.18, 0.1],
  [0.79, 0.65, 0.16, 0.09],
];
/** Rider progress along the route for each tracking stage. */
const TARGET = [0, 0, 0.62, 1];

/**
 * A hand-drawn "paper map" of the delivery, in the V5 style: store and home
 * pins, the route, and a scooter that rides it while the order is on the way.
 * Drawn with plain views, so it needs no map SDK or API key on any platform.
 */
export function TrackMap({ stage, label }: { stage: number; label: string }) {
  const t = useT();
  const tr = t.v5.track;
  const reduce = useReduceMotion();
  const [w, setW] = useState(0);
  const p = useRef(new Animated.Value(TARGET[stage] ?? 0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const riding = stage === 2;
  const delivered = stage >= 3;

  useEffect(() => {
    const target = TARGET[stage] ?? 0;
    if (reduce) {
      p.setValue(riding ? 0.7 : target);
      return;
    }
    // On the way: ride most of the route, then creep on slowly like a live position.
    const anim = riding
      ? Animated.sequence([
          Animated.timing(p, { toValue: target, duration: 2200, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
          Animated.timing(p, { toValue: 0.82, duration: 30000, easing: Easing.linear, useNativeDriver: false }),
        ])
      : Animated.timing(p, { toValue: target, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: false });
    anim.start();
    return () => anim.stop();
  }, [stage, riding, reduce, p]);

  useEffect(() => {
    if (!riding || reduce) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [riding, reduce, pulse]);

  const pts = ROUTE.map(([x, y]) => [x * w, y * H] as const);
  const lens = pts.slice(1).map((b, i) => Math.abs(b[0] - pts[i]![0]) + Math.abs(b[1] - pts[i]![1]));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  const cum = lens.reduce<number[]>((acc, l) => [...acc, acc[acc.length - 1]! + l], [0]).map((c) => c / total);
  const start = pts[0]!;
  const end = pts[pts.length - 1]!;

  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      style={{ height: H, backgroundColor: C.paper2, overflow: "hidden", direction: "ltr" }}
    >
      {w ? (
        <>
          {/* The marina (bottom left) and a park (top middle). */}
          <View style={{ position: "absolute", left: 0, top: 0.56 * H + ROAD / 2, width: 0.44 * w - ROAD / 2, bottom: 0, backgroundColor: C.sky }} />
          <Hand color={C.ink600} size={16} rotate={-6} style={{ position: "absolute", left: 18, top: 0.72 * H }}>
            {tr.marina}
          </Hand>
          <View style={{ position: "absolute", left: 0.44 * w + ROAD / 2, top: 0, width: 0.3 * w - ROAD, height: 0.24 * H - ROAD / 2, backgroundColor: C.sage }} />
          {[0.52, 0.6, 0.67].map((x, i) => (
            <View key={x} style={{ position: "absolute", left: x * w, top: (i % 2 ? 0.1 : 0.05) * H, width: 12, height: 12, borderRadius: 6, backgroundColor: C.mapTree }} />
          ))}
          {BUILDINGS.map(([x, y, bw, bh]) => (
            <View key={`${x}-${y}`} style={{ position: "absolute", left: x * w, top: y * H, width: bw * w, height: bh * H, borderRadius: 4, backgroundColor: C.mapBuilding }} />
          ))}
          {STREETS.map(([x1, y1, x2, y2]) => (
            <View
              key={`${x1}-${y1}-${x2}-${y2}`}
              style={
                y1 === y2
                  ? { position: "absolute", left: x1 * w, top: y1 * H - ROAD / 2, width: (x2 - x1) * w, height: ROAD, backgroundColor: C.surface }
                  : { position: "absolute", left: x1 * w - ROAD / 2, top: y1 * H, width: ROAD, height: (y2 - y1) * H, backgroundColor: C.surface }
              }
            />
          ))}

          {/* The route: a faint line for the whole way, ink for the part already ridden. */}
          {pts.slice(1).map((b, i) => {
            const a = pts[i]!;
            const flat = a[1] === b[1];
            const len = lens[i]!;
            const grow = p.interpolate({ inputRange: [cum[i]!, cum[i + 1]!], outputRange: [0, len + 4], extrapolate: "clamp" });
            const base = flat ? { left: a[0] - 2, top: a[1] - 2, height: 4 } : { left: a[0] - 2, top: a[1] - 2, width: 4 };
            return (
              <View key={i} importantForAccessibility="no-hide-descendants">
                <View style={[{ position: "absolute", borderRadius: 2, backgroundColor: C.routeFaint }, base, flat ? { width: len + 4 } : { height: len + 4 }]} />
                <Animated.View style={[{ position: "absolute", borderRadius: 2, backgroundColor: C.ink }, base, flat ? { width: grow } : { height: grow }]} />
              </View>
            );
          })}

          {/* Store pin. */}
          <View style={{ position: "absolute", left: start[0] - 15, top: start[1] - 15, width: 30, height: 30, borderRadius: 15, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }}>
            <Icon name="shopping-bag" size={14} color={C.surface} />
          </View>
          <Hand color={C.ink600} size={16} rotate={-4} style={{ position: "absolute", left: start[0] - 18, top: start[1] + 16 }}>
            {tr.store.toLowerCase()}
          </Hand>

          {/* Home pin: turns green with a tick once delivered. */}
          <View style={{ position: "absolute", left: end[0] - 15, top: end[1] - 15, width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: delivered ? C.greenText : C.ink, backgroundColor: delivered ? C.greenText : C.surface, alignItems: "center", justifyContent: "center" }}>
            <Icon name={delivered ? "check" : "home"} size={14} color={delivered ? C.surface : C.ink} />
          </View>
          <Hand size={16} rotate={-4} style={{ position: "absolute", left: end[0] - 22, top: end[1] - 40 }}>
            {tr.home.toLowerCase()}
          </Hand>

          {riding ? (
            <>
              <Animated.View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  transform: [
                    { translateX: p.interpolate({ inputRange: cum, outputRange: pts.map((q) => q[0] - 18) }) },
                    { translateY: p.interpolate({ inputRange: cum, outputRange: pts.map((q) => q[1] - 18) }) },
                  ],
                }}
              >
                <Animated.View style={{ position: "absolute", width: 36, height: 36, borderRadius: 18, backgroundColor: C.marker, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2] }) }] }} />
                <View style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: "#1C1A16", backgroundColor: C.marker, alignItems: "center", justifyContent: "center" }}>
                  <Image source={SCOOTER} style={{ width: 22, height: 22 }} accessibilityIgnoresInvertColors />
                </View>
              </Animated.View>
              <View style={{ position: "absolute", top: 10, right: 10, borderRadius: 999, backgroundColor: C.surface }}>
                <Tag tone="green" dot label={tr.live} />
              </View>
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
