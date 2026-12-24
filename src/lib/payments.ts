import Stripe from "stripe";
import { checkoutPaymentMethodTypes } from "@/lib/checkout-payments";
import { membershipClientSecret, planStripeEvent, verifyStripeEvent } from "@/lib/stripe-webhook";

/**
 * Card payments go through this adapter. Bank transfer and crypto are manual
 * and do not call a processor. Swap Stripe by replacing getCardProcessor().
 */
export type CardCharge = {
  orderNumber: string;
  amountCents: number;
  email: string;
  twclid?: string;
};

export type RecurringItem = {
  sku: string;
  name: string;
  quantity: number;
  unitAmountCents: number;
};

/** First delivery is charged with the checkout payment. The subscription starts on the next cycle. */
export type RecurringPlan = {
  orderNumber: string;
  email: string;
  cadence: "month" | "2month" | "3month";
  items: RecurringItem[];
};

export type CardProcessor = {
  id: "stripe";
  createPayment: (charge: CardCharge) => Promise<{ clientSecret: string; paymentIntentId: string }>;
  createSubscription: (plan: RecurringPlan) => Promise<{ subscriptionId: string }>;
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
        allowed_payment_method_types: [...checkoutPaymentMethodTypes],
        metadata: {
          orderNumber: charge.orderNumber,
          ...(charge.twclid ? { twclid: charge.twclid } : {}),
        },
      });
      if (!intent.client_secret) throw new Error("Stripe did not return a client secret.");
      return { clientSecret: intent.client_secret, paymentIntentId: intent.id };
    },
    async createSubscription(plan) {
      const months = plan.cadence === "3month" ? 3 : plan.cadence === "2month" ? 2 : 1;
      const customer = await stripe.customers.create({
        email: plan.email,
        metadata: { orderNumber: plan.orderNumber },
      });
      const items = [];
      for (const item of plan.items) {
        const product = await stripe.products.create({ name: item.name, metadata: { sku: item.sku } });
        const price = await stripe.prices.create({
          currency: "usd",
          unit_amount: item.unitAmountCents,
          recurring: { interval: "month", interval_count: months },
          product: product.id,
        });
        items.push({ price: price.id, quantity: item.quantity });
      }
      const trialEnd = Math.floor(Date.now() / 1000) + months * 30 * 24 * 60 * 60;
      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items,
        trial_end: trialEnd,
        payment_settings: { save_default_payment_method: "on_subscription" },
        metadata: { orderNumber: plan.orderNumber, cadence: plan.cadence },
      });
      return { subscriptionId: subscription.id };
    },
    verifyWebhook(rawBody, signature) {
      const secret = process.env.STRIPE_WEBHOOK_SECRET;
      if (!secret) return null;
      const event = verifyStripeEvent(rawBody, signature, secret);
      const plan = planStripeEvent(event);
      if (plan.kind !== "order_paid" || !plan.paymentIntentId) return null;
      return { paymentIntentId: plan.paymentIntentId, paid: true };
    },
  };
}

/**
 * Paid tiers bill through Stripe Price IDs once Rob adds them:
 * STRIPE_PRICE_VIP_MONTHLY, STRIPE_PRICE_VIP_ANNUAL,
 * STRIPE_PRICE_FOUNDER_MONTHLY, STRIPE_PRICE_FOUNDER_ANNUAL.
 * Until those exist, the plan is saved on the account and nothing is charged.
 */
export function membershipPriceId(tier: "vip" | "founder", cycle: "monthly" | "annual") {
  const key = `STRIPE_PRICE_${tier.toUpperCase()}_${cycle.toUpperCase()}`;
  const value = process.env[key]?.trim();
  return value || null;
}

export async function startMembershipBilling(input: {
  email: string;
  tier: "vip" | "founder";
  cycle: "monthly" | "annual";
  userId: string;
}) {
  const priceId = membershipPriceId(input.tier, input.cycle);
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || !priceId) {
    return { ready: false as const };
  }
  const stripe = new Stripe(key);
  const customer = await stripe.customers.create({
    email: input.email,
    metadata: { userId: input.userId, membershipTier: input.tier },
  });
  const subscription = await stripe.subscriptions.create({
    customer: customer.id,
    items: [{ price: priceId }],
    payment_behavior: "default_incomplete",
    payment_settings: { save_default_payment_method: "on_subscription" },
    metadata: { userId: input.userId, membershipTier: input.tier, cycle: input.cycle },
    expand: ["latest_invoice.confirmation_secret"],
  });
  const clientSecret = await membershipInvoiceClientSecret(stripe, subscription.latest_invoice);
  return { ready: true as const, subscriptionId: subscription.id, customerId: customer.id, clientSecret };
}

async function membershipInvoiceClientSecret(stripe: Stripe, invoice: Stripe.Subscription["latest_invoice"]) {
  const inline = membershipClientSecret(invoice);
  if (inline) return inline;
  const invoiceId = typeof invoice === "string" ? invoice : invoice?.id;
  if (!invoiceId) return null;
  try {
    const loaded = await stripe.invoices.retrieve(invoiceId, {
      expand: ["confirmation_secret", "payments.data.payment.payment_intent"],
    });
    return membershipClientSecret(loaded);
  } catch (error) {
    console.error(error);
    return null;
  }
}

export function zellePaymentInstructions(orderNumber: string, totalLabel: string) {
  const name = process.env.ZELLE_RECIPIENT_NAME?.trim() || "Robert Krzak";
  const phone = process.env.ZELLE_RECIPIENT_PHONE?.trim() || "708-267-3394";
  return [
    `Pay with Zelle. Send the exact total ${totalLabel} to ${name} at ${phone}.`,
    `Put ONLY your order number ${orderNumber} in the memo/note. Do not write product names or anything else in the note — just the order number.`,
    "We verify your Zelle payment and ship within 24 hours. Unpaid orders expire after 7 days.",
  ].join(" ");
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
