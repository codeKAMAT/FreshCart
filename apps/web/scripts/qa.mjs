/**
 * Automated QA pass: drives every path and edge case on a phone-sized
 * viewport, saves screenshots, and runs axe-core (WCAG 2.1 A/AA) on each state.
 *
 *   node scripts/qa.mjs [baseUrl] [outDir]
 *
 * Uses the locally installed Chrome via playwright-core (no browser download).
 */
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BASE = (process.argv[2] ?? "http://localhost:4173").replace(/\/$/, "");
const OUT = process.argv[3] ?? "qa-output";
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ONLY = process.env.ONLY?.split(",");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const report = [];

async function phone({ dark = false, locale = "en", reducedMotion = "reduce" } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: dark ? "dark" : "light",
    reducedMotion,
  });
  await ctx.addInitScript(
    ([l]) => {
      if (!localStorage.getItem("freshcart-prefs"))
        localStorage.setItem("freshcart-prefs", JSON.stringify({ state: { locale: l, theme: "system" }, version: 0 }));
    },
    [locale],
  );
  return ctx.newPage();
}

async function shot(page, name, { full = true } = {}) {
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  await page.addScriptTag({ content: AXE });
  const res = await page.evaluate(async () =>
    axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
  );
  const violations = res.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")),
  }));
  report.push({ name, violations });
  console.log(`${violations.length ? "✗" : "✓"} ${name}${violations.length ? `  ${violations.map((v) => v.id).join(", ")}` : ""}`);
}

// Wait for the app's own "ready" signal (the step heading), not networkidle:
// the service worker precaches in the background and can delay idle.
async function go(page, q) {
  await page.goto(`${BASE}/checkout/${q}`, { waitUntil: "load" });
  await page.locator("#step-title").waitFor({ timeout: 15000 });
}
// Busy buttons (aria-busy) ignore taps by design, so wait until settled.
function btn(page, name) {
  const loc = page.getByRole("button", { name }).first();
  return {
    async click() {
      await loc.waitFor();
      await page.waitForFunction(() => !document.querySelector('button[aria-busy="true"]'), null, { timeout: 15000 });
      await loc.click();
    },
  };
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
}

const flows = {
  async pages() {
    const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const d = await desk.newPage();
    await d.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await d.waitForTimeout(1500);
    await shot(d, "21-case-study-hero-desktop", { full: false });
    await scrollThrough(d);
    await shot(d, "22-case-study-full-desktop");
    await d.goto(`${BASE}/system/`, { waitUntil: "networkidle" });
    await shot(d, "23-design-system-desktop");
    await d.goto(`${BASE}/checkout/?demo=guest`, { waitUntil: "networkidle" });
    await d.waitForTimeout(800);
    await shot(d, "24-checkout-desktop", { full: false });
    const m = await phone();
    await m.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await scrollThrough(m);
    await shot(m, "25-case-study-mobile");
  },

  async returning() {
    const p = await phone();
    await go(p, "?demo=returning");
    await shot(p, "01-cart");
    await btn(p, /^Checkout/).click();
    await p.getByText("Welcome back").waitFor();
    await p.waitForTimeout(900);
    await shot(p, "02-review-express");
    await btn(p, /^Pay AED/).click();
    await p.getByText("order is confirmed").waitFor({ timeout: 15000 });
    await shot(p, "03-confirmation");
  },
  async guest() {
    const p = await phone();
    await go(p, "?demo=guest");
    await btn(p, /^Checkout/).click();
    await p.getByRole("heading", { name: "Where should we deliver?" }).waitFor();
    await shot(p, "04-delivery-empty");
    await btn(p, "Continue to delivery time").click();
    await shot(p, "05-delivery-errors");
    await p.getByLabel("Full name").fill("Sara Haddad");
    await p.getByLabel("Email").fill("sara@example.ae");
    await p.getByLabel("Mobile number").fill("0501234567");
    await p.getByLabel("Area or community").fill("Dubai Marina");
    await p.getByLabel("Building or villa name").fill("Marina Heights Tower");
    await p.getByLabel("Apartment or villa number").fill("Apt 1204");
    await btn(p, "Continue to delivery time").click();
    await p.getByRole("heading", { name: "When should we deliver?" }).waitFor();
    await p.waitForTimeout(900);
    await shot(p, "06-slot-picker");
    await p.getByRole("tab").nth(1).click();
    await p.getByRole("radio").filter({ hasNot: p.locator("[disabled]") }).first().click();
    await shot(p, "07-slot-selected", { full: false });
    await btn(p, "Continue to payment").click();
    await p.getByRole("heading", { name: "Payment" }).waitFor();
    await btn(p, /^Pay AED/).click();
    await shot(p, "08-payment-errors");
    await btn(p, "Fill success card").click();
    await shot(p, "09-payment-filled");
    await btn(p, /^Pay AED/).click();
    await p.waitForTimeout(400);
    await shot(p, "10-paying", { full: false });
    await p.getByText("order is confirmed").waitFor({ timeout: 15000 });
    await shot(p, "11-confirmation-guest");
  },
  async edges() {
    // A fresh page per scenario keeps them independent of each other.
    let p = await phone();
    await go(p, "?demo=empty");
    await shot(p, "12-empty-cart");

    p = await phone();
    await go(p, "?demo=soldout");
    await p.waitForTimeout(900);
    await p.getByRole("radio").filter({ hasNot: p.locator("[disabled]") }).first().click();
    await btn(p, "Continue to payment").click();
    await p.getByText("That slot just filled up").waitFor({ timeout: 8000 });
    await shot(p, "13-slot-sold-out");

    p = await phone();
    await go(p, "?demo=declined");
    await p.waitForTimeout(900);
    await btn(p, /^Pay AED/).click();
    await p.getByText("Payment didn't go through").waitFor({ timeout: 30000 });
    await shot(p, "14-payment-declined");

    p = await phone();
    await go(p, "?demo=offline");
    await shot(p, "15-offline");

    p = await phone();
    await go(p, "?demo=slow");
    await p.waitForTimeout(3000);
    await shot(p, "16-slow-network", { full: false });
  },
  async themes() {
    const dark = await phone({ dark: true });
    await go(dark, "?demo=returning");
    await shot(dark, "17-dark-cart");
    await go(dark, "?demo=soldout");
    await dark.waitForTimeout(900);
    await shot(dark, "18-dark-slots");

    const ar = await phone({ locale: "ar" });
    await go(ar, "?demo=returning");
    await shot(ar, "19-arabic-cart");
    await btn(ar, /إتمام الطلب/).click();
    await ar.waitForTimeout(1200);
    await shot(ar, "20-arabic-review");
  },
};

for (const [name, run] of Object.entries(flows)) {
  if (ONLY && !ONLY.includes(name)) continue;
  try {
    await run();
  } catch (e) {
    console.error(`flow ${name} failed:`, e.message.split("\n")[0]);
    report.push({ name: `flow:${name}`, error: e.message.split("\n")[0] });
  }
}

writeFileSync(`${OUT}/axe-report.json`, JSON.stringify(report, null, 2));
const total = report.reduce((n, r) => n + (r.violations?.length ?? 0), 0);
console.log(`\n${report.length} states checked · ${total} axe violations · screenshots in ${OUT}`);
await browser.close();
