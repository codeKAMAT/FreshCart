import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Installable on iOS (Add to Home Screen) and Android — same codebase as the web app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${base}/checkout/`,
    name: "FreshCart — Groceries",
    short_name: "FreshCart",
    description: "Your weekly shop, checked out in under two minutes.",
    start_url: `${base}/checkout/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#F6F6EF",
    theme_color: "#11130F",
    categories: ["shopping", "food"],
    lang: "en",
    dir: "auto",
    icons: [
      { src: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${base}/icons/icon-512.png`, sizes: "512x512", type: "image/png" },
      { src: `${base}/icons/maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Reorder last week's shop",
        short_name: "Reorder",
        url: `${base}/checkout/?demo=returning`,
        icons: [{ src: `${base}/icons/icon-192.png`, sizes: "192x192" }],
      },
    ],
  };
}
