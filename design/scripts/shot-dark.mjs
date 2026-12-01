// Captures dark-mode screenshots for the docs: the basket and the tracking map.
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";
const OUT = new URL("../.out/docs-shots", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 867 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark" });
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => {
  await page.mouse.move(1, 1);
  await wait(250);
  await page.screenshot({ path: `${OUT}/${name}.png` });
};
await page.goto(process.argv[2] ?? "http://127.0.0.1:4189/", { waitUntil: "networkidle" });
await wait(800);
await page.getByText("Sara · returning shopper").first().click();
await wait(900);
await shot("14-dark-basket");
await browser.close();
console.log("ok");
