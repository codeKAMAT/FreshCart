// Captures the 12 case-study screenshots from the V5 web export at phone size.
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";

const BASE = process.argv[2] ?? "http://127.0.0.1:4189/";
const OUT = "/Users/sachinkamat/Developer/FreshCart/design/.out/docs-shots";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 867 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => {
  await page.mouse.move(1, 1);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}/${name}.png` });
};
const tap = async (text, exact = false) => {
  await page.getByText(text, { exact }).first().click();
  await wait(900);
};
const home = async () => {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await wait(900);
};
const scroll = async (dy) => {
  await page.mouse.move(195, 420);
  await page.mouse.wheel(0, dy);
  await wait(700);
};

await home();
await shot("01-scenarios");

await tap("Sara · returning shopper");
await shot("02-basket");
await scroll(3000);
await shot("03-bill");
await tap("Checkout", true);
await shot("04-review-pay");
await tap("Pay AED");
await wait(3200);
await shot("05-order-placed");

await home();
await tap("New guest");
await tap("Checkout", true);
await page.getByLabel("Full name", { exact: true }).fill("Omar Khalil");
await page.getByLabel("Mobile number", { exact: true }).fill("050 123");
await page.getByLabel("Email", { exact: true }).fill("omar@example.com");
await page.getByLabel("Area or community", { exact: true }).fill("Dubai Marina");
await tap("Choose a time");
await wait(500);
await scroll(-3000);
await shot("06-guest-validation");

await home();
await tap("Slot sells out");
await tap("Checkout", true);
await tap("Pay AED");
await wait(1800);
await shot("07-slot-sold-out");

await home();
await tap("Card declined");
await tap("Checkout", true);
await tap("Pay AED");
await wait(2500);
await shot("08-card-declined");

await home();
await tap("Offline");
await tap("Checkout", true);
await shot("09-offline");

await home();
await tap("Slow network");
await tap("Checkout", true);
await page.getByText("Pay AED").first().click();
await wait(3300);
await shot("10-slow-network");

await home();
await tap("Empty basket");
await shot("11-empty-basket");

await home();
await page.getByRole("radio", { name: "عربي" }).click();
await wait(900);
await wait(600);
await tap("سارة · متسوّقة عائدة");
await shot("12-arabic-rtl");
// Leave the stored locale on English for the next run.
await page.getByRole("button", { name: /السيناريوهات|Scenarios/ }).first().click();
await wait(600);
await page.getByRole("radio", { name: "English" }).click();
await wait(600);

console.log(errors.length ? errors.slice(0, 10).join("\n") : "no errors");
await browser.close();
