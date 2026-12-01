import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
for (const q of ["?demo=returning", "?demo=soldout"]) {
  await p.goto("http://localhost:4173/checkout/" + q, { waitUntil: "networkidle" });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const rc = el.getBoundingClientRect();
      if (rc.right > 391 && rc.width > 0) out.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 70)} → right ${Math.round(rc.right)} w ${Math.round(rc.width)}`);
    }
    return { sw: document.documentElement.scrollWidth, els: out.slice(0, 8) };
  });
  console.log(q, JSON.stringify(r, null, 1));
}
await b.close();
