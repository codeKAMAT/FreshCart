/**
 * Domain types shared by the web app and the React Native app.
 *
 * Money is always stored as integer minor units (fils; 100 fils = AED 1)
 * so totals never suffer from floating-point drift (0.1 + 0.2 problem).
 */

export type Locale = "en" | "ar";

/** Integer amount in fils. */
export type Fils = number;

export interface Localized {
  en: string;
  ar: string;
}

export interface Product {
  id: string;
  name: Localized;
  /** Pack size shown under the name, e.g. "1 kg" */
  unit: Localized;
  price: Fils;
  /** File name under /img (web) or a bundled asset key (native). */
  image: string;
  /** Tile background — gives each product a soft, recognisable colour. */
  tint: string;
}

export interface CartLine {
  productId: string;
  qty: number;
}

export interface FeeSchedule {
  delivery: Fils;
  service: Fils;
}

export interface Promo {
  code: string;
  kind: "percent";
  value: number;
  /** Cap on the discount, in fils. */
  max: Fils;
  expired?: boolean;
}

export interface Totals {
  itemCount: number;
  subtotal: Fils;
  discount: Fils;
  delivery: Fils;
  service: Fils;
  total: Fils;
  /** UAE prices are VAT-inclusive; this is the VAT portion of `total`. */
  vatIncluded: Fils;
}

export type SlotStatus = "available" | "few" | "full";

export interface DeliverySlot {
  id: string;
  /** ISO date (YYYY-MM-DD) of the delivery day. */
  date: string;
  /** 0 = today, 1 = tomorrow … */
  dayOffset: number;
  /** Hour of day the window starts, 24h. */
  startHour: number;
  endHour: number;
  status: SlotStatus;
  /** Remaining capacity, used for "Only 2 left". */
  remaining: number;
}

export interface DeliveryDay {
  date: string;
  dayOffset: number;
  slots: DeliverySlot[];
  /** True when every slot on that day is full. */
  soldOut: boolean;
}

export type Emirate =
  | "dubai"
  | "abu-dhabi"
  | "sharjah"
  | "ajman"
  | "umm-al-quwain"
  | "ras-al-khaimah"
  | "fujairah";

/**
 * UAE addresses do not use residential postcodes, so the old form's
 * "postcode" field was a guaranteed source of "Invalid input" errors.
 * This shape mirrors how people actually describe a UAE address.
 */
export interface Address {
  fullName: string;
  phone: string;
  email: string;
  emirate: Emirate;
  area: string;
  building: string;
  unit: string;
  notes: string;
}

export interface CardInput {
  number: string;
  expiry: string;
  cvc: string;
  name: string;
}

export interface SavedCard {
  id: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
  holder: string;
}

export type CardBrand = "visa" | "mastercard" | "amex" | "unknown";

export type PaymentMethod = "card" | "saved-card" | "apple-pay";

export interface Customer {
  id: string;
  firstName: string;
  address: Address;
  savedCard: SavedCard;
  /** The slot Sara books most often — used to pre-select "your usual". */
  usualSlot: { weekday: number; startHour: number };
  lastOrderLines: CartLine[];
}

export interface Order {
  id: string;
  placedAt: string;
  lines: CartLine[];
  totals: Totals;
  slot: DeliverySlot;
  address: Address;
  paymentLabel: string;
  /** Last moment the order can still be edited (ISO). */
  editableUntil: string;
}
