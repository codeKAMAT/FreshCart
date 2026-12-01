# FreshCart: mobile checkout redesign

**AurelloAI case study · Sachin Kamat · December 2026**

68% of FreshCart's mobile shoppers leave checkout before paying, even though most are repeat customers. This repo has the audit, the redesign and a working, mobile-first prototype.

| | |
|---|---|
| **Live prototype** | **[codekamat.github.io/FreshCart](https://codekamat.github.io/FreshCart/)**. Best on a phone. It opens on a scenario picker covering every flow. |
| **Case study** | **[docs/CASE-STUDY.md](docs/CASE-STUDY.md)**: problem, audit, flow, design decisions, edge cases, metrics, trade-offs |
| **Android app** | **[Download the APK](https://github.com/codeKAMAT/FreshCart/releases/latest)**. The same React Native app, native on Android. |
| **More docs** | [Full UX audit](docs/ux-audit.md) · [Analytics plan](docs/analytics-plan.md) · [Usability test kit](docs/usability-test.md) · [Live-tweak guide](docs/live-tweak-guide.md) |

<p>
  <img src="docs/screens/02-basket.jpg" width="200" alt="Basket">
  <img src="docs/screens/04-review-pay.jpg" width="200" alt="Review and pay">
  <img src="docs/screens/07-slot-sold-out.jpg" width="200" alt="Slot sold out">
  <img src="docs/screens/05-order-placed.jpg" width="200" alt="Order placed">
</p>

## TL;DR

- **Returning shoppers (Sara):** 2 taps, *Checkout* → *Pay*. Saved address, usual slot and saved card are filled in, and each one is a "Change" away.
- **Guests:** basket plus 3 steps (Delivery → Time → Payment). No forced account.
- **No surprise fees:** delivery and service fees and the full total are visible from the basket onwards, and the Pay button shows the same number.
- **Slots that can't fail late:** day chips and slot tiles instead of a 42-item dropdown, full slots disabled, a 15-minute hold, and a bottom sheet with the 3 nearest times if a slot sells out at the last second.
- **Forms that help:** UAE-shaped fields (no postcode), persistent labels, correct `autocomplete` and `inputmode`, and specific error messages shown when you leave a field.
- **Every edge case is designed:** empty basket, sold-out slot, declined card, offline and slow network.
- **Quality:**
  - WCAG 2.1 AA colours (contrast is unit-tested), 44 pt targets;
  - screen-reader announcements;
  - reduced motion respected;
  - **Arabic RTL**;
  - **96 unit tests**.

## Try these in the prototype

The prototype opens on a **scenario picker**:

| Scenario | What you'll see |
|---|---|
| Sara · returning shopper | Basket → Review and pay → Order placed |
| New guest | Delivery details (try Continue with the form empty) → Time → Payment |
| Empty basket | "Order again": last week's shop in one tap |
| Slot sells out | The slot is taken while paying, and a sheet offers the nearest times |
| Card declined | Clear failure, nothing charged, retry works |
| Offline / Slow network | Saved basket, Pay waits for the network / "won't be charged twice" |

Test cards: `4242 4242 4242 4242` succeeds · `4000 0000 0000 0002` is declined. Use any future expiry and any CVC. The button at the top of the picker switches the whole app to Arabic.

## Repo

```
packages/core/     framework-agnostic domain shared by every app
  pricing.ts       computeTotals(): the ONLY place totals are calculated (integer fils)
  slots.ts         slot calendar, lead time, nearest alternatives, usual-slot lookup
  validation.ts    validators return error keys; UAE mobile, Luhn, expiry, formatters
  i18n/            typed English and Arabic copy (a missing Arabic key is a type error)
  mockApi.ts       latency, offline, decline and slot-race simulation
  analytics.ts     typed event schema (= the analytics plan)
apps/mobile/       FINAL app: React Native (Expo SDK 58). Android APK and the web export behind the live link
apps/web/          earlier Next.js prototype and long-form case-study site (first design direction)
docs/              case study, audit, analytics plan, usability test kit, screenshots
```

## Run it

```bash
npm install
npm test                                   # 96 unit tests (pricing, slots, validation, WCAG contrast)

# Final app (apps/mobile)
npm run mobile                             # Expo dev server
cd apps/mobile && npx expo export --platform web   # static web build → apps/mobile/dist
# Android APK: see apps/mobile/README.md

# Earlier web prototype (apps/web)
npm run dev                                # http://localhost:3000
```

## How we'll know it worked

North star: **mobile checkout completion from 32% to at least 55%**. Also tracked:

- median time-to-order for returning shoppers under 2 minutes;
- error rate per field;
- payment recovery rate;
- slot-conflict recovery rate;
- slot, fee and form tickets per 1,000 orders.

Ship behind a 50/50 flag for two weeks. Details are in [docs/analytics-plan.md](docs/analytics-plan.md).

## Credits

- Product photos: [Unsplash](https://unsplash.com) (Unsplash License).
- Illustrations in the earlier prototype: [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (MIT).
- Fonts (OFL): Fraunces, Geist, Geist Mono, Caveat and IBM Plex Sans Arabic in the app; Mona Sans in the earlier web prototype. Icons: Feather/Lucide (MIT/ISC).
- FreshCart is fictional. The Arabic copy is a draft and would need a native copywriter's review before production.
