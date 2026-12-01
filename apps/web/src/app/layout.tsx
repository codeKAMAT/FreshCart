import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Mona_Sans } from "next/font/google";
import { AppEffects } from "@/components/app-effects";
import { BOOT_SCRIPT } from "@/lib/prefs";
import "./globals.css";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const arabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: {
    default: "FreshCart — Checkout redesign case study",
    template: "%s · FreshCart",
  },
  description:
    "Audit, redesign and build of FreshCart's mobile grocery checkout: 3 steps for guests, 2 taps for returning shoppers, fees visible from the basket. AurelloAI case study by Sachin Kamat.",
  applicationName: "FreshCart",
  appleWebApp: { capable: true, title: "FreshCart", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png" }],
    apple: [{ url: `${base}/icons/apple-touch-icon.png`, sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F6EF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E100C" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${mona.variable} ${arabic.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies saved language/theme before paint — no flash of LTR or light mode. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <AppEffects />
        {children}
      </body>
    </html>
  );
}
