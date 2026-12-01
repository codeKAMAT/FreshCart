# Usability test kit

> **Status: not yet run.** This is the script and the results template. The findings table is deliberately empty; fill it in after real sessions.

## Set-up

- **Participants:** 3 (ideally 5), people who order groceries online at least twice a month. At least one parent, and at least one Arabic-preferring participant if possible.
- **Device:** their own phone, on the deployed link. Ask them to hold the phone **in one hand** throughout.
- **Length:** 15 minutes each. Think-aloud. Record the screen with consent.
- **Moderator rule:** don't help. If they're stuck for 30 seconds, note it and move on.

## Tasks

| # | Task (read aloud) | Start link | Success = |
|---|---|---|---|
| 1 | "You're Sara. Place your usual weekly order for your usual delivery time." | `/checkout/?demo=returning` | Order placed without changing anything; time it |
| 2 | "Now order as a new customer to this address: Marina Heights Tower, Apt 1204, Dubai Marina. Pick tomorrow evening." | `/checkout/?demo=guest` | Order placed. Count errors and corrections |
| 3 | **Interruption:** during task 2, at the payment step, ask them to open WhatsApp and reply to a message, then come back and finish. | — | They resume at payment with their data intact |
| 4 | "What is the service fee for?" | basket | Finds and explains the fee explainer |
| 5 | "Pay with this card: 4000 0000 0000 0002." Then: "What happened, and what would you do now?" | `/checkout/?demo=returning` → Use a different card | Understands they weren't charged; knows to try another card |
| 6 | "Your 6–8 pm slot just sold out — get the closest one." | `/checkout/?demo=soldout` | Picks an alternative and continues |

After each task: **SEQ** — "Overall, how easy or difficult was that?" (1 = very difficult, 7 = very easy).

## What to watch for

- Hesitation before tapping Checkout or Pay (trust in the total).
- Mis-taps on steppers and the size of slot cards (one-handed reach).
- Whether they notice "Only 2 left" and "Your usual".
- Whether error messages tell them what to do, unprompted.
- Arabic participants: is the reading order natural? Do numbers, dates and prices read correctly in RTL?

## Results template

| Participant | Task | Success | Time | SEQ | Observation | Severity |
|---|---|---|---|---|---|---|
| P1 | 1 | | | | | |
| P1 | 2 | | | | | |
| … | | | | | | |

## Findings → changes

| Finding | Evidence (P#, quote) | Change made | Commit |
|---|---|---|---|
| | | | |
