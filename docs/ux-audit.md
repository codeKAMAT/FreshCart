# UX audit — FreshCart mobile checkout

_Generated from `apps/web/src/features/case-study/content.ts` (the same content the case-study page renders)._

**Persona:** Sara, 34 — working parent, weekly shop on her phone, often one-handed and interrupted, repeat customer, wants it done in under two minutes.

**Ranking method:** how many shoppers hit the problem × how close to paying it hurts. The top three line up with the support-ticket themes (slots, surprise fees, form errors).

## 1. AED 20 of fees appear for the first time at payment

**Where:** Payment · **Severity:** critical

**Why it hurts:** Hits every shopper at the very last step, after they've invested the most effort. Unexpected extra costs are the most-cited reason people abandon checkout, and it's named in FreshCart's support tickets.

**Principles broken:** Nielsen #1 Visibility of system status; Trust / drip pricing; Peak–end rule

**What I changed:** Delivery and service fees plus the full total are shown from the basket onwards and ride along in the sticky footer on every step. One tap explains each fee in plain words. The Pay button repeats exactly the same number.

**See it:** `/checkout/?demo=returning`

## 2. Forced sign-up before delivery options — and no sign-in for returning users

**Where:** Account · **Severity:** critical

**Why it hurts:** A 4-field wall for 100% of shoppers before they see any value. Worse for Sara: she already has an account, but 'sign in' isn't above the fold, so she risks a duplicate account or a password reset mid-shop.

**Principles broken:** Nielsen #7 Flexibility & efficiency; Nielsen #6 Recognition over recall; Nielsen #3 User control & freedom

**What I changed:** Guest checkout by default; 'Ordered before? Sign in' is the first thing on the delivery step. Recognised shoppers skip straight to a one-screen review (Checkout → Pay). Account creation moves after payment and is one optional field.

**See it:** `/checkout/?demo=guest`

## 3. 42 delivery slots in one dropdown; sold-out slots fail after you pick them

**Where:** Delivery slot · **Severity:** high

**Why it hurts:** Everyone scrolls a long list on a small screen, and a share of them choose a slot only to be told it's gone — a dead end that sends them back. 'Confusing delivery slots' is a top ticket theme.

**Principles broken:** Hick's law; Nielsen #5 Error prevention; Nielsen #1 Visibility of system status

**What I changed:** 7 day tabs × up to 6 slot cards. Full slots are visibly unavailable (struck through, not selectable), 'Only 2 left' is shown up front, same-day slots inside the 2h lead time are hidden. The chosen slot is reserved and held for 15 minutes; if it sells out at that moment, the 3 nearest free times are offered in place. Returning shoppers get their usual slot pre-selected.

**See it:** `/checkout/?demo=soldout`

## 4. 11-field address form with placeholder-labels, no autofill and 'Invalid input'

**Where:** Address · **Severity:** high

**Why it hurts:** Long, one-handed typing for every new shopper; labels vanish as you type, the browser can't help, and errors arrive only on submit with no clue what's wrong. And UAE homes don't have postcodes — that field could only produce errors.

**Principles broken:** Nielsen #9 Help users recover from errors; Nielsen #6 Recognition over recall; WCAG 3.3.2 Labels · 1.3.5 Input purpose · 3.3.3 Error suggestion

**What I changed:** 8 fields including contact (0 for returning shoppers), shaped like a UAE address: emirate, area, building, apartment. Persistent labels, autocomplete tokens, the right keyboard per field (tel, email, numeric), 16px text so iOS doesn't zoom, validation on blur with specific, human messages.

**See it:** `/checkout/?demo=guest`

## 5. Grey 'Pay' button with no hint of what's missing

**Where:** Payment · **Severity:** high

**Why it hurts:** At the money moment, a shopper with one typo sees a dead button and has to hunt. Many give up here; it also hides the problem from screen-reader users entirely.

**Principles broken:** Nielsen #9 Diagnose & recover from errors; Nielsen #1 Visibility of system status; WCAG 3.3.1 Error identification

**What I changed:** Pay is never disabled. Tapping it with gaps moves focus to the first problem, shows the message under the field and announces how many fields need attention. While paying it shows a spinner and 'Processing…', blocks double-taps, and explains slow networks.

**See it:** `/checkout/?demo=guest`

## 6. 'Continue shopping' is styled louder than 'Checkout'

**Where:** Cart · **Severity:** high

**Why it hurts:** The visual hierarchy steers people away from the goal on the very first screen.

**Principles broken:** Visual hierarchy / Von Restorff; Fitts's law

**What I changed:** One primary action per screen: full-width, 56px, in the thumb zone, carrying the total. 'Continue shopping' becomes a quiet text link.


## 7. Card number is one unformatted field

**Where:** Payment · **Severity:** medium

**Why it hurts:** Sixteen unbroken digits are hard to check, so typos slip through to a decline.

**Principles broken:** Chunking (Miller); Nielsen #5 Error prevention

**What I changed:** 4-4-4-4 grouping as you type (Amex 4-6-5), brand detection, Luhn check on blur, numeric keypad, cc-* autocomplete so the phone can offer a saved card, plus Apple Pay and the saved card for returning shoppers.


## 8. Promo-code field above the total pulls attention

**Where:** Cart · **Severity:** medium

**Why it hurts:** An empty code box tells shoppers they're overpaying, and some leave to hunt for codes.

**Principles broken:** Nielsen #8 Aesthetic & minimalist design

**What I changed:** Collapsed behind 'Have a promo code?' below the items, with distinct messages for unknown vs expired codes.


## 9. 24px quantity buttons

**Where:** Cart · **Severity:** medium

**Why it hurts:** One-handed thumbs mis-tap, adding or removing the wrong item.

**Principles broken:** Fitts's law; WCAG 2.5.5 Target size; Apple HIG 44pt

**What I changed:** 44×44 targets. At quantity 1 the minus becomes a bin, and removal is undoable from a toast rather than guarded by an 'Are you sure?' dialog.


## 10. Confirmation says only 'Order received'

**Where:** Confirmation · **Severity:** medium

**Why it hurts:** No time, no summary, no next steps — so 'when is it coming?' becomes a support ticket, and the experience ends flat.

**Principles broken:** Nielsen #1 Visibility of system status; Peak–end rule

**What I changed:** Arrival window as the hero, address, order number, receipt, what happens next, the edit cut-off, add-to-calendar, the full item list and total paid.


## 11. Nothing survives an interruption

**Where:** Whole flow · **Severity:** medium

**Why it hurts:** Sara is 'often interrupted'. Losing progress to a phone call means starting again — or not.

**Principles broken:** Nielsen #3 User control & freedom; Persona fit

**What I changed:** Progress, basket, address and slot persist on the device (card details never do). The slot is held, the back button works step by step, and leaving/returning is measured.

**See it:** `/checkout/?demo=offline`

## Assumptions and how I'd test them

### A1. Most drop-off happens at the sign-up wall and the fee reveal

They're the two points where effort spikes or trust breaks; the brief's tickets point the same way.

**Test:** Instrument step-to-step conversion on the current flow (checkout_viewed per step) and review 20–30 session recordings of payment-page exits. Expect the two largest drops at sign-up and payment.

### A2. Returning shoppers want the same address, slot and card as last time

Sara's weekly shop is routine; that's what makes a 2-tap express path safe.

**Test:** From order history: % of repeat orders using the previous address (expect >85%) and the same weekday/time window. After launch, track how often 'Change' is tapped on the express review — low is good.

### A3. Showing fees early won't reduce checkout starts

The worry with transparent pricing is fewer people tapping Checkout.

**Test:** A/B test fees-in-basket vs control. Primary metric: checkout completion; guardrail: basket → checkout start rate and average order value.

## What I chose not to do

| Not done | Why |
|---|---|
| Map pin / 'use my location' | Valuable for UAE addresses, but needs a maps provider and permission UX; next on the list. |
| Per-item substitution preferences | Would cut 'missing item' tickets, but it's a separate flow from paying. |
| Free-delivery threshold nudge | A business rule the brief didn't give me; it needs its own experiment. |
| Cash on delivery | Common in the UAE — a payments/business decision, easy to add as a method. |
| A countdown timer on the held slot | Ticking clocks create anxiety; a quiet 'held until 6:45 pm' does the job. |
| Custom dropdowns | Native select and datalist open the phone's own picker — better one-handed and for assistive tech. |
| Real payments, 3-D Secure, OTP sign-in | Out of scope for a prototype; the states are designed so they slot in. |
