# Live-tweak guide — where to change things fast

For the 25-minute "critique and live tweak" part of the review. Every common change is a single, obvious edit.

| Change request | File | What to edit |
|---|---|---|
| Brand colour, any token | `packages/core/src/tokens.ts` | Edit `palette` / `color.light` / `color.dark`, then run `npm run tokens -w web`. Contrast tests will fail if a pair drops below AA (`npm test`) |
| Copy / microcopy (EN or AR) | `packages/core/src/i18n/en.ts`, `ar.ts` | Arabic must match the English shape, so a missing key is a type error |
| Fees (delivery, service) | `packages/core/src/catalog.ts` → `FEES` | Every screen updates, because all totals come from `computeTotals()` |
| Products / sample basket | `packages/core/src/catalog.ts` → `PRODUCTS`, `SAMPLE_CART` | |
| Promo codes | `packages/core/src/catalog.ts` → `PROMOS` | |
| Slot windows, lead time, days ahead | `packages/core/src/slots.ts` → `SLOT_WINDOWS`, `SAME_DAY_LEAD_HOURS`, `DAYS_AHEAD` | |
| Which slots are full (demo story) | `packages/core/src/slots.ts` → `generateSlots()` forced rules | |
| Slot hold duration | `packages/core/src/mockApi.ts` → `HOLD_MINUTES` | |
| Fake latency, decline rules | `packages/core/src/mockApi.ts` → `createMockApi()` | |
| Validation rules / messages | `packages/core/src/validation.ts` + `errors` in i18n | |
| Step order / which steps exist | `apps/web/src/features/checkout/nav.tsx` → `SEQUENCES` | |
| Button look, sizes, states | `apps/web/src/components/ui/button.tsx` (cva variants) | |
| Input look, error style | `apps/web/src/components/ui/field.tsx` → `controlStyles` | |
| Sticky footer / CTA area | `apps/web/src/features/checkout/parts/chrome.tsx` → `StepFooter` | |
| Order summary rows | `apps/web/src/features/checkout/parts/order-summary.tsx` | |
| Step transition | `apps/web/src/features/checkout/checkout-app.tsx` → `motion.div` in `CheckoutShell` | |
| Case-study text | `apps/web/src/features/case-study/content.ts`, then `npm run docs -w web` to regenerate `docs/ux-audit.md` | |

## Likely critique, and quick answers

- **"Why not a single-page checkout?"** On a phone it becomes one wall of fields, it's harder to resume after an interruption, and errors end up far from the button. Three steps map to *where / when / pay*. Returning users already get a single page (review).
- **"Pre-select a slot for guests?"** Deliberately no. A silently pre-picked time causes wrong-time deliveries, which become support tickets. Returning users *do* get their usual slot.
- **"Why isn't Pay disabled until the form is valid?"** A disabled button explains nothing and can't be focused. Ours points to the problem.
- **"Why native select / datalist?"** The OS picker is better one-handed, supports assistive tech, and is familiar.
- **"Why hash routing, not Next routes per step?"** One client state machine with guards, real history entries for the back button, and step transitions that animate between steps. With a static export, it works on any host.

## Quick commands

```bash
npm run dev                 # localhost:3000
npm test                    # unit tests incl. contrast
npm run tokens -w web       # regenerate CSS vars from tokens.ts
npm run build               # static export → apps/web/out
```
