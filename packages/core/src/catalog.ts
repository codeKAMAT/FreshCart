import { aed } from "./money";
import type { CartLine, Customer, FeeSchedule, Product, Promo } from "./types";

/** Fees from the brief. Shown from the cart onwards — never a surprise. */
export const FEES: FeeSchedule = {
  delivery: aed(15),
  service: aed(5),
};

export const UAE_VAT_RATE = 0.05;

export const PRODUCTS: Product[] = [
  { id: "avocado", name: { en: "Hass avocados", ar: "أفوكادو هاس" }, unit: { en: "Pack of 2", ar: "عبوة 2 حبة" }, price: aed(12.5), image: "avocado", tint: "#E6F2D4" },
  { id: "banana", name: { en: "Bananas", ar: "موز" }, unit: { en: "1 kg", ar: "1 كغ" }, price: aed(6.95), image: "banana", tint: "#FFF4C7" },
  { id: "milk", name: { en: "Fresh full-fat milk", ar: "حليب طازج كامل الدسم" }, unit: { en: "2 L", ar: "2 لتر" }, price: aed(11.5), image: "milk", tint: "#EAF0F7" },
  { id: "eggs", name: { en: "Free-range eggs", ar: "بيض مزارع حرة" }, unit: { en: "12 pack", ar: "12 بيضة" }, price: aed(16.75), image: "egg", tint: "#FBEEDB" },
  { id: "bread", name: { en: "Sourdough loaf", ar: "خبز العجين المخمّر" }, unit: { en: "600 g", ar: "600 غ" }, price: aed(14), image: "bread", tint: "#F6E6D3" },
  { id: "tomato", name: { en: "Cherry tomatoes", ar: "طماطم كرزية" }, unit: { en: "250 g", ar: "250 غ" }, price: aed(7.25), image: "tomato", tint: "#FBE1DC" },
  { id: "strawberry", name: { en: "Strawberries", ar: "فراولة" }, unit: { en: "250 g", ar: "250 غ" }, price: aed(15), image: "strawberry", tint: "#FCE0E4" },
  { id: "chicken", name: { en: "Chicken drumsticks", ar: "أفخاذ دجاج" }, unit: { en: "1 kg", ar: "1 كغ" }, price: aed(24.5), image: "chicken", tint: "#F7E7D8" },
  { id: "cheese", name: { en: "Mature cheddar", ar: "جبنة شيدر معتّقة" }, unit: { en: "400 g", ar: "400 غ" }, price: aed(21), image: "cheese", tint: "#FFF0C2" },
  { id: "greens", name: { en: "Baby spinach", ar: "سبانخ صغيرة" }, unit: { en: "200 g", ar: "200 غ" }, price: aed(9.5), image: "greens", tint: "#DFF1D8" },
  { id: "lemon", name: { en: "Lemons", ar: "ليمون" }, unit: { en: "500 g", ar: "500 غ" }, price: aed(5.75), image: "lemon", tint: "#FFF7C9" },
  { id: "croissant", name: { en: "Butter croissants", ar: "كرواسون بالزبدة" }, unit: { en: "Pack of 4", ar: "عبوة 4 حبات" }, price: aed(13.5), image: "croissant", tint: "#F8E8CF" },
];

export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p]),
);

/** Sara's typical weekly shop — what the prototype opens with. */
export const SAMPLE_CART: CartLine[] = [
  { productId: "avocado", qty: 1 },
  { productId: "banana", qty: 2 },
  { productId: "milk", qty: 2 },
  { productId: "eggs", qty: 1 },
  { productId: "bread", qty: 1 },
  { productId: "tomato", qty: 2 },
  { productId: "strawberry", qty: 1 },
  { productId: "chicken", qty: 1 },
];

export const PROMOS: Promo[] = [
  { code: "FRESH10", kind: "percent", value: 10, max: aed(30) },
  { code: "WELCOME20", kind: "percent", value: 20, max: aed(40), expired: true },
];

export const RETURNING_CUSTOMER: Customer = {
  id: "cus_sara",
  firstName: "Sara",
  address: {
    fullName: "Sara Haddad",
    phone: "050 123 4567",
    email: "sara.h@example.com",
    emirate: "dubai",
    area: "Dubai Marina",
    building: "Marina Heights Tower",
    unit: "Apt 1204",
    notes: "Leave with concierge if no answer",
  },
  savedCard: {
    id: "card_visa_4242",
    brand: "visa",
    last4: "4242",
    expiry: "09/28",
    holder: "SARA HADDAD",
  },
  // Thursday evening, 18:00–20:00
  usualSlot: { weekday: 4, startHour: 18 },
  lastOrderLines: SAMPLE_CART,
};

export const EMIRATES = [
  "dubai",
  "abu-dhabi",
  "sharjah",
  "ajman",
  "umm-al-quwain",
  "ras-al-khaimah",
  "fujairah",
] as const;

/** A short list for the area autocomplete (Dubai only for the prototype). */
export const DUBAI_AREAS = [
  "Al Barsha",
  "Arabian Ranches",
  "Business Bay",
  "Deira",
  "Downtown Dubai",
  "Dubai Hills Estate",
  "Dubai Marina",
  "Jumeirah",
  "Jumeirah Lake Towers (JLT)",
  "Jumeirah Village Circle (JVC)",
  "Mirdif",
  "Palm Jumeirah",
];
