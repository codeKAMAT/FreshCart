/**
 * Renders the FreshCart mark to PNG app icons with the local Chrome.
 *   node scripts/gen-icons.mjs
 */
import { chromium } from "playwright-core";

const mark = (pad) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%">
  <rect width="40" height="40" fill="#11130F"/>
  <g transform="translate(${pad} ${pad}) scale(${(40 - pad * 2) / 40})">
    <rect width="40" height="40" rx="12" fill="#D4FF3A"/>
    <path d="M11 14h3.2l2.6 11.2a2 2 0 0 0 2 1.6h9a2 2 0 0 0 1.9-1.4L32 18H16.4" fill="none" stroke="#11130F" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="19" cy="31" r="1.9" fill="#11130F"/><circle cx="27.5" cy="31" r="1.9" fill="#11130F"/>
    <path d="M22.5 15.5c0-3.6 2.6-6.4 6.5-6.5.1 3.7-2.6 6.4-6.5 6.5Z" fill="#11130F"/>
  </g>
</svg>`;

const icons = [
  { file: "icon-192.png", size: 192, pad: 5 },
  { file: "icon-512.png", size: 512, pad: 5 },
  { file: "maskable-512.png", size: 512, pad: 9 }, // safe zone for Android masks
  { file: "apple-touch-icon.png", size: 180, pad: 5 },
];

const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage();
for (const { file, size, pad } of icons) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${mark(pad)}</body></html>`);
  await page.screenshot({ path: `public/icons/${file}`, clip: { x: 0, y: 0, width: size, height: size } });
  console.log("✓", file);
}
await browser.close();
