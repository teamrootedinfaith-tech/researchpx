import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { site } from "@/config";
import { googleConfigured } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Sign in and place a ResearchPX laboratory order. Card payments use Stripe when configured.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <CheckoutForm
      googleReady={googleConfigured()}
      publishableKey={process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""}
      paymentsLive={site.paymentsLive}
    />
  );
}
