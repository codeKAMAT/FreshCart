import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
} from "@expo-google-fonts/ibm-plex-sans-arabic";
import { Caveat_700Bold } from "@expo-google-fonts/caveat";
import { Fraunces_600SemiBold, Fraunces_700Bold } from "@expo-google-fonts/fraunces";
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold } from "@expo-google-fonts/geist";
import { GeistMono_400Regular, GeistMono_600SemiBold } from "@expo-google-fonts/geist-mono";
import { Feather } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppShell } from "./src/flow";
import { C, ThemeProvider, useTheme } from "./src/theme";

void SplashScreen.preventAutoHideAsync();

/**
 * Status bar and, on the web, the keyboard focus ring. Both follow the colour
 * mode. react-native-web pressables keep a focus ring after a mouse or touch
 * press, so the ring only shows for keyboard users (:focus-visible), drawn as
 * a 2 px ink outline like the rest of V5.
 */
function Chrome() {
  const { dark } = useTheme();
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    let style = document.getElementById("fc-focus");
    if (!style) {
      style = document.createElement("style");
      style.id = "fc-focus";
      document.head.appendChild(style);
    }
    style.textContent = `[tabindex]:focus:not(:focus-visible){outline:none !important}[tabindex]:focus-visible{outline:2px solid ${C.ink} !important;outline-offset:2px}`;
  }, [dark]);
  return <StatusBar style={dark ? "light" : "dark"} />;
}

export default function App() {
  const [loaded, error] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
    GeistMono_400Regular,
    GeistMono_600SemiBold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    Caveat_700Bold,
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
    ...Feather.font,
  });

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Chrome />
        <AppShell />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
