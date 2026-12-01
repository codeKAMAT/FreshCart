// Walks the V5 web export through every scenario on a phone-width viewport and screenshots each screen.
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";

const BASE = process.argv[2] ?? "http://localhost:4181/FreshCart/";
const OUT = "/Users/sachinkamat/Developer/FreshCart/design/.out/shots-v5";
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
// Tall viewport so each screen's whole scroll area fits in one shot.
const page = await browser.newPage({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

const shot = async (name) => page.screenshot({ path: `${OUT}/${name}.png` });
const wait = (ms) => page.waitForTimeout(ms);
const tap = async (text, exact = false) => {
  await page.getByText(text, { exact }).first().click();
  await wait(900);
};
const home = async () => {
  await page.goto(BASE, { waitUntil: "networkidle" });
  await wait(900);
};

await home();
await shot("01-onboarding");

await tap("Sara · returning shopper");
await shot("02-basket");
await tap("Checkout", true);
await shot("03-review");
await page.getByRole("button", { name: /Change Pay with/ }).click();
await wait(600);
await shot("03b-review-methods");
await page.getByRole("button", { name: /Change Pay with/ }).click();
await wait(400);
await tap("Pay AED");
await wait(3200);
await shot("04-placed");

await home();
await tap("Slot sells out");
await tap("Checkout", true);
await tap("Pay AED");
await wait(1800);
await shot("05-soldout-sheet");

await home();
await tap("Card declined");
await tap("Checkout", true);
await tap("Pay AED");
await wait(2500);
await shot("06-declined");

await home();
await tap("Offline");
await tap("Checkout", true);
await shot("07-offline");

await home();
await tap("Empty basket");
await shot("08-empty");

await home();
await tap("New guest");
await tap("Checkout", true);
await shot("09-guest-details");
await tap("Choose a time");
await wait(600);
await shot("10-guest-errors");
await page.getByLabel("Full name", { exact: true }).fill("Omar Khalil");
await page.getByLabel("Mobile number", { exact: true }).fill("0501234567");
await page.getByLabel("Email", { exact: true }).fill("omar@example.com");
await page.getByLabel("Email", { exact: true }).focus();
await wait(300);
await shot("10b-guest-focus");
await page.getByLabel("Area or community", { exact: true }).fill("Dubai Marina");
await page.getByLabel("Building or villa name", { exact: true }).fill("Marina Heights Tower");
await page.getByLabel("Apartment or villa number", { exact: true }).fill("Apt 1204");
await tap("Choose a time");
await wait(800);
await page.getByRole("radio", { disabled: false }).first().click();
await wait(500);
await shot("11-guest-slot");
await tap("Go to payment");
await wait(1500);
await shot("12-guest-payment");
await tap("Fill test card");
await tap("Pay AED");
await wait(3500);
await shot("13-guest-placed");

await home();
await tap("English · عربي");
await wait(600);
await tap("Sara · returning shopper");
await shot("14-ar-basket");
await page.getByRole("button", { name: /إتمام/ }).last().click();
await wait(900);
await shot("15-ar-review");
await page.getByRole("button", { name: /ادفع/ }).last().click();
await wait(3200);
await shot("16-ar-placed");

console.log(errors.length ? errors.slice(0, 12).join("\n") : "no errors");
await browser.close();
