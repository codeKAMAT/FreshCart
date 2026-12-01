/**
 * Case-study content: the audit, assumptions, decisions and validation plan.
 * Kept as data so the page, the README and the docs tell the same story.
 */

export type Severity = "critical" | "high" | "medium";

export interface AuditItem {
  rank: number;
  title: string;
  where: string;
  severity: Severity;
  /** Who it hits and when — the basis of the ranking. */
  impact: string;
  principles: string[];
  fix: string;
  /** Where to see the fix in the prototype. */
  demo?: string;
}

export const AUDIT: AuditItem[] = [
  {
    rank: 1,
    title: "AED 20 of fees appear for the first time at payment",
    where: "Payment",
    severity: "critical",
    impact:
      "Hits every shopper at the very last step, after they've invested the most effort. Unexpected extra costs are the most-cited reason people abandon checkout, and it's named in FreshCart's support tickets.",
    principles: ["Nielsen #1 Visibility of system status", "Trust / drip pricing", "Peak–end rule"],
    fix: "Delivery and service fees plus the full total are shown from the basket onwards and ride along in the sticky footer on every step. One tap explains each fee in plain words. The Pay button repeats exactly the same number.",
    demo: "?demo=returning",
  },
  {
    rank: 2,
    title: "Forced sign-up before delivery options — and no sign-in for returning users",
    where: "Account",
    severity: "critical",
    impact:
      "A 4-field wall for 100% of shoppers before they see any value. Worse for Sara: she already has an account, but 'sign in' isn't above the fold, so she risks a duplicate account or a password reset mid-shop.",
    principles: ["Nielsen #7 Flexibility & efficiency", "Nielsen #6 Recognition over recall", "Nielsen #3 User control & freedom"],
    fix: "Guest checkout by default; 'Ordered before? Sign in' is the first thing on the delivery step. Recognised shoppers skip straight to a one-screen review (Checkout → Pay). Account creation moves after payment and is one optional field.",
    demo: "?demo=guest",
  },
  {
    rank: 3,
    title: "42 delivery slots in one dropdown; sold-out slots fail after you pick them",
    where: "Delivery slot",
    severity: "high",
    impact:
      "Everyone scrolls a long list on a small screen, and a share of them choose a slot only to be told it's gone — a dead end that sends them back. 'Confusing delivery slots' is a top ticket theme.",
    principles: ["Hick's law", "Nielsen #5 Error prevention", "Nielsen #1 Visibility of system status"],
    fix: "7 day tabs × up to 6 slot cards. Full slots are visibly unavailable (struck through, not selectable), 'Only 2 left' is shown up front, same-day slots inside the 2h lead time are hidden. The chosen slot is reserved and held for 15 minutes; if it sells out at that moment, the 3 nearest free times are offered in place. Returning shoppers get their usual slot pre-selected.",
    demo: "?demo=soldout",
  },
  {
    rank: 4,
    title: "11-field address form with placeholder-labels, no autofill and 'Invalid input'",
    where: "Address",
    severity: "high",
    impact:
      "Long, one-handed typing for every new shopper; labels vanish as you type, the browser can't help, and errors arrive only on submit with no clue what's wrong. And UAE homes don't have postcodes — that field could only produce errors.",
    principles: [
      "Nielsen #9 Help users recover from errors",
      "Nielsen #6 Recognition over recall",
      "WCAG 3.3.2 Labels · 1.3.5 Input purpose · 3.3.3 Error suggestion",
    ],
    fix: "8 fields including contact (0 for returning shoppers), shaped like a UAE address: emirate, area, building, apartment. Persistent labels, autocomplete tokens, the right keyboard per field (tel, email, numeric), 16px text so iOS doesn't zoom, validation on blur with specific, human messages.",
    demo: "?demo=guest",
  },
  {
    rank: 5,
    title: "Grey 'Pay' button with no hint of what's missing",
    where: "Payment",
    severity: "high",
    impact:
      "At the money moment, a shopper with one typo sees a dead button and has to hunt. Many give up here; it also hides the problem from screen-reader users entirely.",
    principles: ["Nielsen #9 Diagnose & recover from errors", "Nielsen #1 Visibility of system status", "WCAG 3.3.1 Error identification"],
    fix: "Pay is never disabled. Tapping it with gaps moves focus to the first problem, shows the message under the field and announces how many fields need attention. While paying it shows a spinner and 'Processing…', blocks double-taps, and explains slow networks.",
    demo: "?demo=guest",
  },
  {
    rank: 6,
    title: "'Continue shopping' is styled louder than 'Checkout'",
    where: "Cart",
    severity: "high",
    impact: "The visual hierarchy steers people away from the goal on the very first screen.",
    principles: ["Visual hierarchy / Von Restorff", "Fitts's law"],
    fix: "One primary action per screen: full-width, 56px, in the thumb zone, carrying the total. 'Continue shopping' becomes a quiet text link.",
  },
  {
    rank: 7,
    title: "Card number is one unformatted field",
    where: "Payment",
    severity: "medium",
    impact: "Sixteen unbroken digits are hard to check, so typos slip through to a decline.",
    principles: ["Chunking (Miller)", "Nielsen #5 Error prevention"],
    fix: "4-4-4-4 grouping as you type (Amex 4-6-5), brand detection, Luhn check on blur, numeric keypad, cc-* autocomplete so the phone can offer a saved card, plus Apple Pay and the saved card for returning shoppers.",
  },
  {
    rank: 8,
    title: "Promo-code field above the total pulls attention",
    where: "Cart",
    severity: "medium",
    impact: "An empty code box tells shoppers they're overpaying, and some leave to hunt for codes.",
    principles: ["Nielsen #8 Aesthetic & minimalist design"],
    fix: "Collapsed behind 'Have a promo code?' below the items, with distinct messages for unknown vs expired codes.",
  },
  {
    rank: 9,
    title: "24px quantity buttons",
    where: "Cart",
    severity: "medium",
    impact: "One-handed thumbs mis-tap, adding or removing the wrong item.",
    principles: ["Fitts's law", "WCAG 2.5.5 Target size", "Apple HIG 44pt"],
    fix: "44×44 targets. At quantity 1 the minus becomes a bin, and removal is undoable from a toast rather than guarded by an 'Are you sure?' dialog.",
  },
  {
    rank: 10,
    title: "Confirmation says only 'Order received'",
    where: "Confirmation",
    severity: "medium",
    impact: "No time, no summary, no next steps — so 'when is it coming?' becomes a support ticket, and the experience ends flat.",
    principles: ["Nielsen #1 Visibility of system status", "Peak–end rule"],
    fix: "Arrival window as the hero, address, order number, receipt, what happens next, the edit cut-off, add-to-calendar, the full item list and total paid.",
  },
  {
    rank: 11,
    title: "Nothing survives an interruption",
    where: "Whole flow",
    severity: "medium",
    impact: "Sara is 'often interrupted'. Losing progress to a phone call means starting again — or not.",
    principles: ["Nielsen #3 User control & freedom", "Persona fit"],
    fix: "Progress, basket, address and slot persist on the device (card details never do). The slot is held, the back button works step by step, and leaving/returning is measured.",
    demo: "?demo=offline",
  },
];

export const ASSUMPTIONS = [
  {
    title: "Most drop-off happens at the sign-up wall and the fee reveal",
    why: "They're the two points where effort spikes or trust breaks; the brief's tickets point the same way.",
    test: "Instrument step-to-step conversion on the current flow (checkout_viewed per step) and review 20–30 session recordings of payment-page exits. Expect the two largest drops at sign-up and payment.",
  },
  {
    title: "Returning shoppers want the same address, slot and card as last time",
    why: "Sara's weekly shop is routine; that's what makes a 2-tap express path safe.",
    test: "From order history: % of repeat orders using the previous address (expect >85%) and the same weekday/time window. After launch, track how often 'Change' is tapped on the express review — low is good.",
  },
  {
    title: "Showing fees early won't reduce checkout starts",
    why: "The worry with transparent pricing is fewer people tapping Checkout.",
    test: "A/B test fees-in-basket vs control. Primary metric: checkout completion; guardrail: basket → checkout start rate and average order value.",
  },
];

export const NOT_DONE = [
  ["Map pin / 'use my location'", "Valuable for UAE addresses, but needs a maps provider and permission UX; next on the list."],
  ["Per-item substitution preferences", "Would cut 'missing item' tickets, but it's a separate flow from paying."],
  ["Free-delivery threshold nudge", "A business rule the brief didn't give me; it needs its own experiment."],
  ["Cash on delivery", "Common in the UAE — a payments/business decision, easy to add as a method."],
  ["A countdown timer on the held slot", "Ticking clocks create anxiety; a quiet 'held until 6:45 pm' does the job."],
  ["Custom dropdowns", "Native select and datalist open the phone's own picker — better one-handed and for assistive tech."],
  ["Real payments, 3-D Secure, OTP sign-in", "Out of scope for a prototype; the states are designed so they slot in."],
];

export const METRICS = [
  ["Checkout completion (mobile)", "checkout_started → order_placed", "32% today → ≥ 55%"],
  ["Time to order, returning", "median msFromStart, express", "< 2 minutes (Sara's goal)"],
  ["Step drop-off", "checkout_viewed by step", "No single step loses > 10%"],
  ["Field error rate", "field_error_shown per session, by field", "< 10% for every field"],
  ["Payment recovery", "payment_failed → order_placed in session", "> 60% recover"],
  ["Slot conflicts", "slot_conflict → order_placed", "> 80% pick an alternative"],
  ["Fee confusion", "fee_explainer_opened ÷ checkout_started", "Watch: rising = copy problem"],
  ["Support tickets", "slots / fees / forms per 1k orders", "−50% in 8 weeks"],
];

export const EDGE_CASES = [
  { title: "Empty basket", body: "Reorder last week's shop in one tap.", demo: "?demo=empty", image: "cart", hover: "bags" },
  { title: "Slot sells out", body: "Held slots, plus the 3 closest alternatives if you lose the race.", demo: "?demo=soldout", image: "clock", hover: "truck" },
  { title: "Payment declined", body: "Says you weren't charged, keeps your details, clears only the CVC.", demo: "?demo=declined", image: "card", hover: "party" },
  { title: "Offline", body: "Basket and details saved; picks up where you left off.", demo: "?demo=offline", image: "antenna", hover: "bags" },
  { title: "Slow network", body: "Skeletons, then 'still working' instead of a frozen screen.", demo: "?demo=slow", image: "clock", hover: "truck" },
  { title: "Guest, first time", body: "8 fields, no account, all the right keyboards.", demo: "?demo=guest", image: "bags", hover: "party" },
];
