// Smoke-tests the exported V4 web app on a phone viewport.
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";

const BASE = process.argv[2] ?? "http://localhost:4180/FreshCart/";
const OUT = "/Users/sachinkamat/Developer/FreshCart/design/.out/shots";
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

const shot = async (name) => page.screenshot({ path: `${OUT}/web-${name}.png` });
const tap = async (text) => {
  await page.getByText(text, { exact: false }).first().click();
  await page.waitForTimeout(900);
};

await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(1200);
await shot("01-onboarding");
await tap("Sara · returning shopper");
await shot("02-basket");
await tap("Checkout");
await shot("03-review");
await tap("Pay AED");
await page.waitForTimeout(3000);
await shot("04-placed");
await tap("Try another scenario");
await tap("Slot sells out");
await tap("Checkout");
await tap("Pay AED");
await page.waitForTimeout(1500);
await shot("05-soldout");
await tap("New guest");
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await tap("New guest");
await tap("Checkout");
await shot("06-guest-details");
console.log(errors.length ? errors.slice(0, 10).join("\n") : "no errors");
await browser.close();
