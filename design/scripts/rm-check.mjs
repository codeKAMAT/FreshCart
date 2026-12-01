import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
for (const mode of ["no-preference", "reduce"]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: mode });
  await page.goto("http://127.0.0.1:4188/", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  await page.getByRole("radio", { name: "عربي" }).click();
  await page.waitForTimeout(60);
  // Opacity of the hero block right after switching: < 1 means it is still animating in.
  const op = await page.getByText("الدفع، بتصميم جديد").first().evaluate((el) => { let n = el, o = 1; while (n) { o *= Number(getComputedStyle(n).opacity); n = n.parentElement; } return o.toFixed(2); });
  console.log(`${mode}: hero opacity 60 ms after switching = ${op}`);
  await page.close();
}
await browser.close();
