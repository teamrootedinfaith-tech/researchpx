import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Prepare an unpaid ResearchPX order request. Card payments are not connected.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 py-10 md:px-10">
      <CheckoutForm />
    </div>
  );
}
