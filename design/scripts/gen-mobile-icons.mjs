// Renders the V4 FreshCart app icons for the Expo app with the local Chrome.
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";

const OUT = "/Users/sachinkamat/Developer/FreshCart/apps/mobile/assets";
const bag = (color, sw) =>
  `<g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></g>`;

// scale = fraction of the canvas the 24-unit mark occupies
const svg = ({ bg, color, scale, rounded }) => {
  const s = (100 * scale) / 24;
  const off = (100 - 100 * scale) / 2;
  const back = bg ? `<rect width="100" height="100" rx="${rounded ? 22 : 0}" fill="${bg}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${back}<g transform="translate(${off} ${off}) scale(${s})">${bag(color, 2)}</g></svg>`;
};

const icons = [
  { file: "icon.png", size: 1024, bg: "#0C7C3B", color: "#FFFFFF", scale: 0.5, transparent: false },
  { file: "android-icon-foreground.png", size: 1024, bg: null, color: "#FFFFFF", scale: 0.34, transparent: true },
  { file: "android-icon-monochrome.png", size: 1024, bg: null, color: "#FFFFFF", scale: 0.34, transparent: true },
  { file: "splash-icon.png", size: 512, bg: "#0C7C3B", color: "#FFFFFF", scale: 0.5, transparent: true, rounded: true },
  { file: "favicon.png", size: 64, bg: "#0C7C3B", color: "#FFFFFF", scale: 0.56, transparent: false, rounded: true },
];

const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage();
for (const i of icons) {
  await page.setViewportSize({ width: i.size, height: i.size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg(i)}</body></html>`);
  await page.screenshot({ path: `${OUT}/${i.file}`, omitBackground: i.transparent, clip: { x: 0, y: 0, width: i.size, height: i.size } });
  console.log("wrote", i.file);
}
await browser.close();
