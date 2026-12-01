# Analytics plan — proving the redesign worked

Every event below is already emitted by the prototype. It's typed in `packages/core/src/analytics.ts`, and you can watch it fire live in the demo panel.

## Goal and north star

| | Baseline | Target (4–6 weeks) |
|---|---|---|
| **Mobile checkout completion** (`checkout_started` → `order_placed`) | 32% (68% drop-off) | **≥ 55%** |

## Rollout

- 50/50 feature flag on mobile web for **2 weeks**, or until each arm has ~4,000 checkout starts, whichever is later. That's enough to detect a 5-point lift at 95% confidence.
- Split by **customer**, not by session, so returning shoppers always see the same version.
- **Guardrails** (must not get worse): average order value, basket → checkout start rate, cancellations within 1 hour, refund rate.

## Funnel metrics

| Question | Metric | Event(s) | Target / signal |
|---|---|---|---|
| Do more people finish? | Completion rate | `checkout_started`, `order_placed` | ≥ 55% |
| Where do they still drop? | Step-to-step conversion | `checkout_viewed{step}`, `step_completed{step}` | No step loses > 10% |
| Is it fast for Sara? | Median time to order, returning | `order_placed{msFromStart, persona, express}` | < 120s returning, < 4 min guest |
| Is express trusted? | Express usage without edits | `order_placed{express}` vs `checkout_viewed{step:delivery|slot}` from review | > 70% of returning orders |
| Which fields still hurt? | Error rate per field | `field_error_shown{field, error}` | < 10% of sessions per field |
| Do declines recover? | Payment recovery | `payment_failed{attempt}` → `order_placed` same session | > 60% |
| Do slot conflicts recover? | Conflict recovery | `slot_conflict` → `order_placed` | > 80% |
| Are fees understood? | Explainer opens | `fee_explainer_opened{step}` ÷ `checkout_started` | Watch; a rising rate means the copy needs work |
| Do interruptions still kill orders? | Resume rate | `checkout_backgrounded` → `checkout_resumed` → `order_placed` | Completion after resume ≥ 80% of overall |
| Does post-purchase sign-up work? | Account creation | `account_created_post_purchase` ÷ guest orders | > 25% |
| Does tracking answer "where is my order?" | Tracking views per order | `tracking_viewed{orderId}` ÷ `order_placed` | Watch alongside "where is my order" tickets |

## Business outcomes (lagging, 8 weeks)

- Support tickets tagged *slots*, *fees* and *form errors* per 1,000 orders: **−50%**.
- Repeat purchase rate of guests who saved details vs those who didn't.

## Qualitative

- 5-person moderated usability test (script in [usability-test.md](usability-test.md)), with an SEQ score per task.
- Session recordings sampled from the 10% of sessions with the most `field_error_shown` events.

## Event dictionary

| Event | Properties | Fired when |
|---|---|---|
| `checkout_viewed` | step, persona | A checkout step renders |
| `checkout_started` | persona, itemCount, total | "Checkout" tapped on the basket |
| `step_completed` | step, ms | A step's CTA succeeds (time on step) |
| `cart_qty_changed` | productId, qty | Stepper used |
| `cart_item_removed` / `cart_item_restored` | productId | Remove / Undo |
| `cart_reordered` | itemCount | "Reorder last week's shop" from the empty basket |
| `promo_attempted` | ok, reason | Promo applied or rejected |
| `fee_explainer_opened` | step | "What are these fees?" |
| `field_error_shown` | step, field, error | An inline error is first shown for that field/error |
| `slot_selected` | dayOffset, startHour, status | A slot card is chosen |
| `slot_conflict` | slotId | Reserve fails because the slot just sold out |
| `payment_submitted` | method, attempt | Pay tapped with a valid form |
| `payment_failed` | reason, attempt | Decline, insufficient funds, network or offline |
| `order_placed` | orderId, total, msFromStart, persona, express | Payment succeeded |
| `checkout_backgrounded` / `checkout_resumed` | step, awayMs | Tab hidden / visible again |
| `account_created_post_purchase` | — | A guest saves their details on confirmation |

**Privacy:** no PII in events (no names, addresses or card data). IDs only.
