import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";
const S = "/Users/sachinkamat/Developer/FreshCart/design/.out/anim";
const URL = process.argv[2] ?? "http://127.0.0.1:4187/";
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const t0 = Date.now();
await page.getByRole("radio", { name: "عربي" }).click();
for (const ms of [80, 250, 450, 1000]) {
  const wait = ms - (Date.now() - t0);
  if (wait > 0) await page.waitForTimeout(wait);
  await page.screenshot({ path: `${S}/to-ar-${String(ms).padStart(4, "0")}.png` });
}
await page.getByRole("radio", { name: "English" }).click();
await page.waitForTimeout(250);
await page.screenshot({ path: `${S}/to-en-0250.png` });
await page.waitForTimeout(800);
await page.screenshot({ path: `${S}/to-en-1050.png` });
const outline = await page.getByRole("radio", { name: "English" }).evaluate((el) => getComputedStyle(el).outlineStyle);
console.log("outline after click:", outline);
console.log(errors.length ? errors.join("\n") : "no errors");
await browser.close();
