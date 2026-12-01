import type { Metadata } from "next";
import { CheckoutApp } from "@/features/checkout/checkout-app";

export const metadata: Metadata = {
  title: "Checkout prototype",
  description: "Working, mobile-first FreshCart checkout prototype with mock data and fake payment.",
};

export default function CheckoutPage() {
  return <CheckoutApp />;
}
