import Stripe from "stripe";

/**
 * Card payments go through this adapter. Bank transfer and crypto are manual
 * and do not call a processor. Swap Stripe by replacing getCardProcessor().
 */
export type CardCharge = {
  orderNumber: string;
  amountCents: number;
  email: string;
};

export type CardProcessor = {
  id: "stripe";
  createPayment: (charge: CardCharge) => Promise<{ clientSecret: string; paymentIntentId: string }>;
  verifyWebhook: (rawBody: string, signature: string) => { paymentIntentId: string; paid: boolean } | null;
};

export function stripeReady() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
}

export function getCardProcessor(): CardProcessor | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) return null;
  const stripe = new Stripe(key);
  return {
    id: "stripe",
    async createPayment(charge) {
      const intent = await stripe.paymentIntents.create({
        amount: charge.amountCents,
        currency: "usd",
        automatic_payment_methods: { enabled: true },
        receipt_email: charge.email,
        metadata: { orderNumber: charge.orderNumber },
      });
      if (!intent.client_secret) throw new Error("Stripe did not return a client secret.");
      return { clientSecret: intent.client_secret, paymentIntentId: intent.id };
    },
    verifyWebhook(rawBody, signature) {
      const secret = process.env.STRIPE_WEBHOOK_SECRET;
      if (!secret) return null;
      const event = stripe.webhooks.constructEvent(rawBody, signature, secret);
      if (event.type !== "payment_intent.succeeded") return null;
      const intent = event.data.object as Stripe.PaymentIntent;
      return { paymentIntentId: intent.id, paid: true };
    },
  };
}

export function manualPaymentInstructions(method: "bank" | "crypto") {
  if (method === "bank") {
    const text = process.env.BANK_INSTRUCTIONS?.trim();
    return (
      text ||
      "Bank details are not configured yet. The order is pending. The owner must set BANK_INSTRUCTIONS with the account name, bank, routing number, and account number."
    );
  }
  const text = process.env.CRYPTO_INSTRUCTIONS?.trim();
  return (
    text ||
    "Wallet addresses are not configured yet. The order is pending. The owner must set CRYPTO_INSTRUCTIONS with the asset, network, and address, or connect a crypto processor."
  );
}
