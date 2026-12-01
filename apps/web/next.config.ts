import path from "node:path";
import type { NextConfig } from "next";

/**
 * Static export: the prototype is all mock data, so it ships as plain
 * HTML/JS that any host (Vercel, Netlify, GitHub Pages) can serve, and the
 * service worker can cache it whole for offline use.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ["@freshcart/core"],
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  turbopack: {
    root: path.join(__dirname, "../.."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
