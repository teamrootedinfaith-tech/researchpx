import type { Metadata } from "next";
import { CheckoutShell } from "@/components/checkout-chrome";
import { OrderConfirmation } from "@/components/order-confirmation";
import { zelleRecipientName, zelleRecipientPhone } from "@/lib/zelle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order placed · Pay with Zelle",
  description: "Your ResearchPX order is placed. Pay with Zelle using the exact total and order number.",
  robots: { index: false, follow: false },
};

export default async function CheckoutConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const params = await searchParams;
  return (
    <CheckoutShell>
      <OrderConfirmation
        orderNumber={params.order?.trim() ?? ""}
        recipientName={zelleRecipientName()}
        recipientPhone={zelleRecipientPhone()}
      />
    </CheckoutShell>
  );
}
