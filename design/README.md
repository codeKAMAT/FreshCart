# design/

Working files behind the FreshCart redesign. None of this is needed to run the app; it is here so the design, the case study and the generated assets can be rebuilt.

| Folder | What it holds |
|---|---|
| `canvas/` | Every board from the design canvas: directions V1–V6, with **V5 (paper and pen)** as the final, plus its foundations, components, type-and-spacing and states boards, and the low-fi wireframes. Each board is a `.dc.html` file; `canvas.json` holds the layout. Product images on the boards point at the canvas's own asset store; local copies are in `photos/`. |
| `case-study-pdf/` | Source of `docs/FreshCart-Case-Study.pdf`: `case-study.html`, the bundled fonts (OFL), the QR code and `render.mjs`. |
| `photos/` | Product photos from [Unsplash](https://unsplash.com) (Unsplash License). They are the sources of `apps/mobile/assets/products/photo-*.jpg`. |
| `screenshots/` | Full-size (2×) screenshots of the app. `docs/screens/` has the compressed 540 px JPEG copies. |
| `scripts/` | Playwright helpers that drive the system Chrome (listed below). |
| `wireframes/` | Source of `docs/wireframes.png`: `wireframes.html` and `render.mjs`. |
| `deploy/vercel.json` | Vercel headers that make `/downloads/FreshCart.apk` download as an Android package. |

Anything a script generates goes to `design/.out/`, which git ignores.

## Rebuild the case study PDF

1. Edit `case-study-pdf/case-study.html`. The screenshots load from `docs/screens/`.
2. Run `node design/case-study-pdf/render.mjs`. This writes `design/.out/FreshCart-Case-Study.pdf` and a PNG preview of each page.
3. When you are happy with it, copy the PDF into `docs/FreshCart-Case-Study.pdf`.

## Scripts

These scripts use absolute paths for this machine (the repo at `/Users/sachinkamat/Developer/FreshCart`, Chrome in `/Applications`).

The walkthrough scripts expect the web export to be served locally. Build and serve it with:

```bash
cd apps/mobile && npx expo export --platform web
cd dist && python3 -m http.server <port>
```

Use the port in the script's URL at the top (between 4181 and 4188); most also accept a URL as the first argument.

| Script | Does |
|---|---|
| `gen-v5-assets.mjs` | App icon, Android adaptive and monochrome icons, splash, favicon and the red-pen squiggle → `apps/mobile/assets/` |
| `gen-scooter.mjs` | The scooter on the tracking map → `apps/mobile/assets/scooter.png` |
| `qa-v5.mjs` | The main QA pass: axe (WCAG 2.1 AA) and a 44 px tap-target check on 14 screens, in light and dark. Serve `dist` on port 4189, or pass the live URL. |
| `docs-shots.mjs`, `shot-track.mjs`, `shot-dark.mjs` | Screenshots for `docs/screens/` (convert with `sips -s format jpeg --resampleWidth 540`) |
| `v5-smoke.mjs`, `track-test.mjs`, `frame-test.mjs`, `lang-test.mjs`, `anim-test.mjs` | Walk every scenario, the tracking stages, the desktop phone frame and the language switch, saving screenshots |
| `axe-check.mjs`, `axe-placed.mjs` | Earlier single-mode axe scans, replaced by `qa-v5.mjs` |
| `rm-check.mjs` | Checks that animations switch off under `prefers-reduced-motion` |
| `sheet.mjs`, `sheet3.mjs` | Contact sheets of a folder of screenshots |
| `gen-mobile-icons.mjs`, `mobile-icons.mjs`, `web-smoke.mjs`, `overflow.mjs`, `outline-debug.mjs`, `root-test.mjs` | Older helpers from earlier design rounds, kept for reference |

## Deploy the web prototype to Vercel

1. Export the web build (see above).
2. Copy `apps/mobile/dist` into a folder named `freshcart-checkout`. The folder name keeps the same Vercel project.
3. Add `downloads/FreshCart.apk` (from `apps/mobile/android/app/build/outputs/apk/release/app-release.apk`) and `deploy/vercel.json`.
4. From that folder, run `vercel deploy --prod --yes`.
