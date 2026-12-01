# Live-tweak guide: where to change things fast

This guide is for the 25-minute "critique and live tweak" part of the review. Every common change is one obvious edit in the final app (`apps/mobile`, which is also the web prototype).

## Start it

```bash
npm install
npm run mobile        # Expo dev server; press w for the browser, or scan the QR code with Expo Go
npm test              # 127 unit tests, including contrast checks on every colour pair in light and dark
```

Saving a file hot-reloads the running app. The scenario picker is the start screen, so you can jump straight to any flow.

## Where things live

| Change request | File | What to edit |
|---|---|---|
| Any colour (light or dark) | `packages/core/src/tokens.ts` → `paperPen`, `paperPenDark` | Solid colours. `npm test` fails if a text pair drops below WCAG AA. |
| Highlighter, focus glow, hover wash, map colours | `apps/mobile/src/theme.ts` → `OVERLAY_LIGHT`, `OVERLAY_DARK` | Translucent and app-only colours |
| Fonts and type roles | `apps/mobile/src/theme.ts` → `FONTS`; load new fonts in `apps/mobile/App.tsx` | `Txt` takes `face` (sans, display, mono, hand) and `weight` |
| Buttons (ink pill, outline, wallet, ghost) | `apps/mobile/src/ui.tsx` → `Button`, `TotalButton`, `ChangeButton` | Includes hover, pressed, loading and disabled |
| Inputs | `apps/mobile/src/ui.tsx` → `Field` | Label, focus glow, error, hover and disabled states |
| Chips, radios, switch, tags | `apps/mobile/src/ui.tsx` → `Chip`, `Radio`, `SwitchVisual`, `Tag` | |
| Banners, sticky notes, margin notes | `apps/mobile/src/ui.tsx` → `Banner`, `StickyNote`, `Hand` | |
| The bill and the totals | `apps/mobile/src/ui.tsx` → `BillSummary`, `BillRow`, `TotalRow` | |
| Basket, delivery details, delivery time, sold-out sheet | `apps/mobile/src/screens.tsx` | |
| Payment, express review, order placed (receipt) | `apps/mobile/src/screens-pay.tsx` | |
| Order tracking and its map | `apps/mobile/src/screens-track.tsx`, `apps/mobile/src/track-map.tsx` | |
| Scenario picker, language switch, light/dark toggle | `apps/mobile/src/onboarding.tsx` | |
| Step order / which steps exist | `apps/mobile/src/nav.ts` → `SEQUENCES` | Guards are in `apps/mobile/src/flow.tsx` → `guard()` |
| Step transition | `apps/mobile/src/flow.tsx` → `CheckoutFlow` | 240 ms slide and fade; off under reduce motion |
| Desktop phone frame (web) | `apps/mobile/src/flow.tsx` → `PhoneFrame` | |
| Copy and microcopy (EN or AR) | `packages/core/src/i18n/en.ts`, `ar.ts` | V5 copy is under `v5` and `picker`. Arabic must match the English shape, so a missing key is a type error. |
| Fees (delivery, service) | `packages/core/src/catalog.ts` → `FEES` | Every screen updates, because all totals come from `computeTotals()` |
| Products / sample basket | `packages/core/src/catalog.ts` → `PRODUCTS`, `SAMPLE_CART` | Photos map in `apps/mobile/src/products.ts` |
| Promo codes | `packages/core/src/catalog.ts` → `PROMOS` | |
| Slot windows, lead time, days ahead | `packages/core/src/slots.ts` → `SLOT_WINDOWS`, `SAME_DAY_LEAD_HOURS`, `DAYS_AHEAD` | |
| Slot hold duration | `packages/core/src/mockApi.ts` → `HOLD_MINUTES` | |
| Fake latency, decline rules, slot races | `packages/core/src/mockApi.ts` → `createMockApi()` | Scenario flags are set in `onboarding.tsx` → `startScenario()` |
| Validation rules and messages | `packages/core/src/validation.ts` + `errors` in i18n | |

## Likely critique, and quick answers

- **"Why not a single-page checkout?"** On a phone it becomes one wall of fields. It's harder to resume after an interruption, and errors end up far from the button. Three steps map to *where / when / pay*. Returning users already get a single page (review).
- **"Pre-select a slot for guests?"** Deliberately no. A silently pre-picked time causes wrong-time deliveries, which become support tickets. Returning users *do* get their usual slot.
- **"Why isn't Pay disabled until the form is valid?"** A disabled button explains nothing and can't be focused. Ours jumps to the first problem and says how many there are.
- **"Isn't handwriting hard to read?"** It is never the only place a fact lives. Every error is also written under its field in plain type and announced to screen readers. Arabic drops the handwriting altogether.
- **"Why a hand-drawn map, not Google Maps?"** It needs no map SDK or API key on Android, works offline, and matches the design. A real map provider slots in behind the same screen.

## Quick commands

```bash
npm run mobile                                     # dev server (w = web)
npm test                                           # unit tests, incl. contrast in light and dark
cd apps/mobile && npx expo export --platform web   # static web build → apps/mobile/dist
node design/scripts/qa-v5.mjs                      # axe + 44 px target check, light and dark (serve dist on :4189 first)
```
