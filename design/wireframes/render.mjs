// Renders the low-fi wireframe sheet to design/.out/wireframes.png.
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";
const DIR = new URL(".", import.meta.url).pathname.replace(/\/$/, "");
const OUT_DIR = `${DIR}/../.out`;
mkdirSync(OUT_DIR, { recursive: true });
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1.5 });
await page.goto(`file://${DIR}/wireframes.html`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.locator(".sheet").screenshot({ path: `${OUT_DIR}/wireframes.png` });
await browser.close();
console.log(`wrote ${OUT_DIR}/wireframes.png`);
