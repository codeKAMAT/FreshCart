// QA for the V5 web build: axe (WCAG 2.1 A/AA), 44 px touch targets and screenshots,
// on every key screen, in light and dark mode.
// Serve apps/mobile/dist first: `cd apps/mobile/dist && python3 -m http.server 4189`.
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";

const BASE = process.argv[2] ?? "http://127.0.0.1:4189/";
const OUT = new URL("../.out/qa", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const AXE = readFileSync("/Users/sachinkamat/Developer/FreshCart/node_modules/axe-core/axe.min.js", "utf8");
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const report = [];

async function run(mode) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: mode });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const wait = (ms) => page.waitForTimeout(ms);
  const home = async () => {
    await page.goto(BASE, { waitUntil: "networkidle" });
    await wait(700);
  };
  const tap = async (name) => {
    await page.getByRole("button", { name }).last().click();
    await wait(900);
  };
  const check = async (name) => {
    await page.screenshot({ path: `${OUT}/${mode}-${name}.png` });
    await page.addScriptTag({ content: AXE });
    const axe = await page.evaluate(async () =>
      (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })).violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length}) e.g. ${v.nodes[0]?.target?.join(" ")}`),
    );
    // Interactive elements smaller than 44 x 44 (inputs are judged by height only).
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('[role="button"],[role="radio"],[role="tab"],[role="switch"],[role="link"],a,button,input')]
        .filter((el) => el.getAttribute("aria-hidden") !== "true" && el.offsetParent !== null)
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ el, r }) => r.width > 0 && (r.height < 43.5 || (el.tagName !== "INPUT" && r.width < 43.5)))
        .map(({ el, r }) => `${(el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    report.push({ mode, name, axe, small });
  };

  await home();
  // Dark runs use the in-app toggle too, so the remembered preference is exercised.
  if (mode === "dark") {
    const toggle = page.getByRole("button", { name: /Switch to dark mode/ });
    if (await toggle.count()) await toggle.click();
    await wait(600);
  }
  await check("picker");
  await page.getByText("Sara · returning shopper").first().click();
  await wait(900);
  await check("basket");
  await tap(/Checkout/);
  await check("review");
  await page.getByRole("button", { name: /Pay AED/ }).last().click();
  await page.getByRole("button", { name: /Track my order/ }).first().waitFor();
  await wait(1500);
  await check("placed");
  await tap(/Track my order/);
  await tap(/next stage/);
  await tap(/next stage/);
  await wait(1800);
  await check("tracking");

  await home();
  await page.getByText("New guest").first().click();
  await wait(900);
  await tap(/Checkout/);
  await page.getByText("Choose a time").first().click();
  await wait(600);
  await check("details-errors");
  await page.getByLabel("Full name", { exact: true }).fill("Omar Khalil");
  await page.getByLabel("Mobile number", { exact: true }).fill("0501234567");
  await page.getByLabel("Email", { exact: true }).fill("omar@example.com");
  await page.getByLabel("Area or community", { exact: true }).fill("Dubai Marina");
  await page.getByLabel("Building or villa name", { exact: true }).fill("Marina Heights Tower");
  await page.getByLabel("Apartment or villa number", { exact: true }).fill("Apt 1204");
  await page.getByText("Choose a time").first().click();
  await wait(900);
  await page.getByRole("radio", { disabled: false }).first().click();
  await wait(400);
  await check("slot");
  await page.getByText("Go to payment").first().click();
  await wait(1200);
  await check("payment");

  await home();
  await page.getByText("Slot sells out").first().click();
  await wait(900);
  await tap(/Checkout/);
  await page.getByRole("button", { name: /Pay AED/ }).last().click();
  await wait(1800);
  await check("soldout");

  await home();
  await page.getByText("Card declined").first().click();
  await wait(900);
  await tap(/Checkout/);
  await page.getByRole("button", { name: /Pay AED/ }).last().click();
  await wait(2500);
  await check("declined");

  await home();
  await page.getByText("Offline").first().click();
  await wait(900);
  await tap(/Checkout/);
  await check("offline");

  await home();
  await page.getByText("Empty basket").first().click();
  await wait(900);
  await check("empty");

  await home();
  await page.getByRole("radio", { name: "عربي" }).click();
  await wait(900);
  await check("ar-picker");
  await page.getByText("سارة · متسوّقة عائدة").first().click();
  await wait(900);
  await check("ar-basket");
  await page.getByRole("button", { name: "السيناريوهات" }).first().click();
  await wait(600);
  await page.getByRole("radio", { name: "English" }).click();
  await wait(600);
  if (mode === "dark") {
    await page.getByRole("button", { name: /Switch to light mode/ }).click();
    await wait(600);
  }
  if (errors.length) report.push({ mode, name: "page errors", axe: errors, small: [] });
  await page.close();
}

await run("light");
await run("dark");
await browser.close();
let issues = 0;
for (const r of report) {
  const bad = r.axe.length + r.small.length;
  issues += bad;
  console.log(`${r.mode.padEnd(5)} ${r.name.padEnd(15)} ${bad ? `axe: ${r.axe.join("; ") || "0"} | small: ${r.small.join(", ") || "0"}` : "ok"}`);
}
console.log(issues ? `${issues} issue(s)` : "all screens clean");
