import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { CheckoutShell } from "@/components/checkout-chrome";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Place a ResearchPX laboratory order and pay with Zelle.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <CheckoutShell backToCart>
      <CheckoutForm />
    </CheckoutShell>
  );
}
