// Renders the case-study HTML to a PDF, plus a PNG preview of each A4 page.
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";
const DIR = new URL(".", import.meta.url).pathname.replace(/\/$/, "");
// Renders into design/.out by default; copy the PDF into docs/ yourself once you are happy with it.
const OUT_DIR = `${DIR}/../.out`;
mkdirSync(OUT_DIR, { recursive: true });
const OUT = process.argv[2] ?? `${OUT_DIR}/FreshCart-Case-Study.pdf`;
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1.5 });
const missing = [];
page.on("requestfailed", (r) => missing.push(r.url()));
await page.goto(`file://${DIR}/case-study.html`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const pages = await page.locator("section.page").all();
for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: `${OUT_DIR}/preview-${i + 1}.png` });
await page.pdf({ path: OUT, format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true });
console.log(`${pages.length} pages`, missing.length ? `missing: ${missing.join(", ")}` : "all assets loaded");
await browser.close();
