import { chromium } from "playwright-core";
const OUT = process.argv[2];
const glyph = (fg = "#11130F") => `<path d="M11 14h3.2l2.6 11.2a2 2 0 0 0 2 1.6h9a2 2 0 0 0 1.9-1.4L32 18H16.4" fill="none" stroke="${fg}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="31" r="1.9" fill="${fg}"/><circle cx="27.5" cy="31" r="1.9" fill="${fg}"/><path d="M22.5 15.5c0-3.6 2.6-6.4 6.5-6.5.1 3.7-2.6 6.4-6.5 6.5Z" fill="${fg}"/>`;
const tile = (pad, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%">${bg ? `<rect width="40" height="40" fill="${bg}"/>` : ""}<g transform="translate(${pad} ${pad}) scale(${(40 - pad * 2) / 40})"><rect width="40" height="40" rx="12" fill="#D4FF3A"/>${glyph()}</g></svg>`;
const mono = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="100%" height="100%"><g transform="translate(10 10) scale(0.5)">${glyph("#000")}</g></svg>`;
const jobs = [
  ["icon.png", 1024, tile(5, "#11130F"), false],
  ["android-icon-foreground.png", 1024, tile(11), true],
  ["android-icon-monochrome.png", 1024, mono, true],
  ["splash-icon.png", 512, tile(0), true],
  ["favicon.png", 64, tile(2, "#11130F"), false],
];
const b = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const p = await b.newPage();
for (const [f, s, svg, transparent] of jobs) {
  await p.setViewportSize({ width: s, height: s });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
  await p.screenshot({ path: `${OUT}/${f}`, omitBackground: transparent, clip: { x: 0, y: 0, width: s, height: s } });
  console.log("✓", f);
}
await b.close();
