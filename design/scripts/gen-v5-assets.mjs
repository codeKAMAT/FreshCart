// Renders the V5 "paper and pen" app icons and the red-pen squiggle with the local Chrome.
import { readFileSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";

const OUT = "/Users/sachinkamat/Developer/FreshCart/apps/mobile/assets";
const FONT = readFileSync("/Users/sachinkamat/Developer/FreshCart/node_modules/@expo-google-fonts/fraunces/700Bold/Fraunces_700Bold.ttf").toString("base64");
const INK = "#1C1A16";
const PAPER = "#F3EEE4";
const CARD = "#FBF8F1";

// The brand mark: an ink square with a Fraunces "F", tilted -5deg (same as the header logo).
// k = side of the square as a percentage of the canvas.
const mark = ({ k, fill = INK, letter = CARD, knockout = false }) => {
  const x = 50 - k / 2;
  const r = k * 0.25;
  const fs = k * 0.62;
  const text = `<text x="50" y="50" dy="${fs * 0.35}" text-anchor="middle" font-family="F5" font-weight="700" font-size="${fs}"`;
  if (knockout) {
    return `<defs><mask id="m"><rect width="100" height="100" fill="white"/>${text} fill="black" transform="rotate(-5 50 50)">F</text></mask></defs>
      <rect x="${x}" y="${x}" width="${k}" height="${k}" rx="${r}" fill="${fill}" transform="rotate(-5 50 50)" mask="url(#m)"/>`;
  }
  return `<g transform="rotate(-5 50 50)"><rect x="${x}" y="${x}" width="${k}" height="${k}" rx="${r}" fill="${fill}"/>${text} fill="${letter}">F</text></g>`;
};

const svg = (body, bg, rounded) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${bg ? `<rect width="100" height="100" rx="${rounded ? 22 : 0}" fill="${bg}"/>` : ""}${body}</svg>`;

const items = [
  { file: "icon.png", w: 1024, h: 1024, html: svg(mark({ k: 56 }), PAPER) },
  { file: "android-icon-foreground.png", w: 1024, h: 1024, transparent: true, html: svg(mark({ k: 40 })) },
  { file: "android-icon-monochrome.png", w: 1024, h: 1024, transparent: true, html: svg(mark({ k: 40, fill: "#FFFFFF", knockout: true })) },
  { file: "splash-icon.png", w: 512, h: 512, transparent: true, html: svg(mark({ k: 78 })) },
  { file: "favicon.png", w: 64, h: 64, html: svg(mark({ k: 80 }), PAPER) },
  {
    file: "squiggle.png",
    w: 450,
    h: 36,
    transparent: true,
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 12" width="450" height="36" fill="none"><path d="M2 8 C 30 2, 55 11, 80 6 S 125 3, 148 7" stroke="#E4472B" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
];

const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage();
for (const i of items) {
  await page.setViewportSize({ width: i.w, height: i.h });
  await page.setContent(
    `<html><head><style>@font-face{font-family:F5;font-weight:700;src:url(data:font/ttf;base64,${FONT}) format("truetype")}html,body{margin:0;background:transparent}</style></head><body><div style="width:${i.w}px;height:${i.h}px">${i.html}</div></body></html>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/${i.file}`, omitBackground: !!i.transparent, clip: { x: 0, y: 0, width: i.w, height: i.h } });
  console.log("wrote", i.file);
}
await browser.close();
