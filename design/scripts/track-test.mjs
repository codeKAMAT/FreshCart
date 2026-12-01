import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";
const S = "/Users/sachinkamat/Developer/FreshCart/design/.out/track-shots";
const URL = process.argv[2] ?? "http://127.0.0.1:4184/";
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 1100 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
const wait = (ms) => page.waitForTimeout(ms);
const flow = async (sara, checkout, pay, track, next, prefix) => {
  await page.getByText(sara).first().click(); await wait(900);
  await page.getByRole("button", { name: checkout }).last().click(); await wait(900);
  await page.getByRole("button", { name: pay }).last().click(); await page.getByRole("button", { name: track }).first().waitFor(); await wait(1500);
  await page.getByRole("button", { name: track }).first().click(); await wait(1000);
  for (let i = 0; i < 4; i++) {
    await page.screenshot({ path: `${S}/${prefix}-${i}.png` });
    if (i < 3) { await page.getByRole("button", { name: next }).first().click(); await wait(i === 1 ? 2600 : 1100); }
  }
};
await page.goto(URL, { waitUntil: "networkidle" }); await wait(800);
await flow("Sara · returning shopper", /Checkout/, /Pay AED/, /Track my order/, /next stage/, "en");
// Star rating on the delivered stage, then back to the confirmation.
await page.getByRole("radio", { name: "4 out of 5" }).click(); await wait(400);
await page.screenshot({ path: `${S}/en-4-rated.png` });
await page.getByRole("button", { name: "Back" }).first().click(); await wait(900);
await page.screenshot({ path: `${S}/en-5-back.png` });
// Arabic run.
await page.goto(URL, { waitUntil: "networkidle" }); await wait(800);
await page.getByText("English · عربي").click(); await wait(600);
await flow("Sara · returning shopper", /إتمام/, /ادفع/, /تتبّع طلبي/, /المرحلة التالية/, "ar");
await page.getByText("عربي · English").count().then(() => {});
console.log(errors.length ? errors.join("\n") : "no errors");
await browser.close();
