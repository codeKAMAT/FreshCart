// Renders the MaterialCommunityIcons "moped" glyph to a small PNG for the tracking map.
import { readFileSync } from "node:fs";
import { chromium } from "/Users/sachinkamat/Developer/FreshCart/node_modules/playwright-core/index.mjs";
const FONT = readFileSync("/Users/sachinkamat/Developer/FreshCart/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.ttf").toString("base64");
const OUT = "/Users/sachinkamat/Developer/FreshCart/apps/mobile/assets/scooter.png";
const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 96, height: 96 } });
await page.setContent(`<style>@font-face{font-family:MCI;src:url(data:font/ttf;base64,${FONT})}html,body{margin:0;background:transparent}div{width:96px;height:96px;display:flex;align-items:center;justify-content:center;font:84px/1 MCI;color:#1C1A16}</style><div>&#${987270};</div>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: OUT, omitBackground: true, clip: { x: 0, y: 0, width: 96, height: 96 } });
await browser.close();
console.log("wrote", OUT);
