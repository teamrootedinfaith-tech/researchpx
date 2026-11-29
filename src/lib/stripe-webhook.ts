import Stripe from "stripe";

/** Production endpoint. trailingSlash is true, and Stripe does not follow the redirect from the slash-less path. */
export const STRIPE_WEBHOOK_ENDPOINT = "https://researchpx.vercel.app/api/stripe/webhook/";

export const STRIPE_WEBHOOK_EVENTS = [
  "payment_intent.succeeded",
  "payment_intent.payment_failed",
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
  "invoice.payment_failed",
] as const;

export type StripeWebhookEvent = (typeof STRIPE_WEBHOOK_EVENTS)[number];

/** Founder perk: +2,500 points each month. Not awarded until a renewal-points function exists. */
export const FOUNDER_MONTHLY_POINTS = 2500;

export type OrderTouch = {
  paymentIntentId: string | null;
  orderNumber: string | null;
};

export type SubscriptionPlan = {
  subscriptionId: string;
  status: string;
  deleted: boolean;
  customerId: string | null;
  userId: string | null;
  membershipTier: "vip" | "founder" | null;
  cycle: "monthly" | "annual" | "";
  orderNumber: string | null;
  cadence: string | null;
};

export type InvoicePlan = {
  invoiceId: string;
  paid: boolean;
  subscriptionId: string | null;
  amountPaid: number;
  billingReason: string | null;
  userId: string | null;
  membershipTier: "vip" | "founder" | null;
  cycle: "monthly" | "annual" | "";
  orderNumber: string | null;
  failureReason: string;
};

export type StripePlan =
  | { kind: "ignored" }
  | ({ kind: "order_paid" } & OrderTouch)
  | ({ kind: "order_failed"; reason: string } & OrderTouch)
  | ({ kind: "subscription" } & SubscriptionPlan)
  | ({ kind: "invoice" } & InvoicePlan);

export type MembershipEffect = "active" | "past_due" | "downgrade" | "pending";

let webhookStripe: Stripe | null = null;

function webhookClient() {
  if (!webhookStripe) {
    webhookStripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_webhook_parser");
  }
  return webhookStripe;
}

export function verifyStripeEvent(rawBody: string, signature: string, secret = process.env.STRIPE_WEBHOOK_SECRET) {
  if (!secret) throw new Error("Stripe webhook is not configured.");
  return webhookClient().webhooks.constructEvent(rawBody, signature, secret);
}

export function orderStatusAfter(current: string, action: "paid" | "payment_failed") {
  if (action === "payment_failed" && current === "paid") return current;
  return action === "paid" ? "paid" : "payment_failed";
}

/** Card orders wait for the first transition into paid. Bank and crypto already emailed at create. */
export function shouldEmailPaidOrder(previousStatus: string) {
  return previousStatus === "pending_card";
}

export function membershipEffect(status: string, deleted: boolean): MembershipEffect {
  if (deleted || status === "canceled" || status === "incomplete_expired") return "downgrade";
  if (status === "active" || status === "trialing") return "active";
  if (status === "past_due" || status === "unpaid") return "past_due";
  return "pending";
}

/** Account → Subscriptions uses the British spelling already stored on local cancels. */
export function subscribeSaveStatus(status: string, deleted: boolean) {
  if (deleted || status === "canceled" || status === "incomplete_expired") return "cancelled";
  return status;
}

/**
 * TODO: Award Founder +2,500 monthly points on a paid membership invoice.
 * The Founder perk lists the bonus, and no renewal-points award exists yet.
 * FOUNDER_MONTHLY_POINTS stays unused on purpose so a later award can call it
 * without changing the invoice recording shape.
 */
export function pointsForPaidMembershipInvoice(input: { paid: boolean; membershipTier: string | null; billingReason: string | null }) {
  if (!input.paid || input.membershipTier !== "founder") return 0;
  if (input.billingReason !== "subscription_cycle" && input.billingReason !== "subscription_create") return 0;
  return 0;
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function metadataOf(value: unknown) {
  const out: Record<string, string> = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (typeof item === "string") out[key] = item;
  }
  return out;
}

function idOf(value: unknown) {
  if (typeof value === "string" && value) return value;
  if (value && typeof value === "object" && "id" in value && typeof (value as { id: unknown }).id === "string") {
    return (value as { id: string }).id;
  }
  return null;
}

function paidTier(value: string | undefined): "vip" | "founder" | null {
  if (value === "vip" || value === "founder") return value;
  return null;
}

function cycleOf(value: string | undefined): "monthly" | "annual" | "" {
  if (value === "monthly" || value === "annual") return value;
  return "";
}

function clip(value: string) {
  return value.slice(0, 500);
}

export function planStripeEvent(event: Stripe.Event): StripePlan {
  if (event.type === "payment_intent.succeeded" || event.type === "payment_intent.payment_failed") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const orderNumber = text(intent.metadata?.orderNumber) || null;
    if (event.type === "payment_intent.succeeded") {
      return { kind: "order_paid", paymentIntentId: intent.id, orderNumber };
    }
    return {
      kind: "order_failed",
      paymentIntentId: intent.id,
      orderNumber,
      reason: clip(intent.last_payment_error?.message || "Payment failed"),
    };
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderNumber = text(session.metadata?.orderNumber) || null;
    if (!orderNumber || session.payment_status !== "paid") return { kind: "ignored" };
    return { kind: "order_paid", paymentIntentId: idOf(session.payment_intent), orderNumber };
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const subscription = event.data.object as Stripe.Subscription;
    const metadata = metadataOf(subscription.metadata);
    return {
      kind: "subscription",
      subscriptionId: subscription.id,
      status: subscription.status,
      deleted: event.type === "customer.subscription.deleted",
      customerId: idOf(subscription.customer),
      userId: metadata.userId || null,
      membershipTier: paidTier(metadata.membershipTier),
      cycle: cycleOf(metadata.cycle),
      orderNumber: metadata.orderNumber || null,
      cadence: metadata.cadence || null,
    };
  }

  if (event.type === "invoice.paid" || event.type === "invoice.payment_failed") {
    const invoice = event.data.object as Stripe.Invoice;
    const details = invoice.parent?.subscription_details;
    const metadata = { ...metadataOf(invoice.metadata), ...metadataOf(details?.metadata) };
    return {
      kind: "invoice",
      invoiceId: invoice.id,
      paid: event.type === "invoice.paid",
      subscriptionId: idOf(details?.subscription),
      amountPaid: invoice.amount_paid ?? 0,
      billingReason: invoice.billing_reason,
      userId: metadata.userId || null,
      membershipTier: paidTier(metadata.membershipTier),
      cycle: cycleOf(metadata.cycle),
      orderNumber: metadata.orderNumber || null,
      failureReason: clip(invoice.last_finalization_error?.message || (event.type === "invoice.payment_failed" ? "Invoice payment failed" : "")),
    };
  }

  return { kind: "ignored" };
}

type InvoiceSecret = {
  confirmation_secret?: { client_secret?: string | null } | null;
  payment_intent?: string | { client_secret?: string | null } | null;
  payments?: {
    data?: Array<{ payment?: { type?: string; payment_intent?: string | { client_secret?: string | null } | null } | null } | null> | null;
  } | null;
};

/** PaymentIntent client_secret for an incomplete subscription invoice. */
export function membershipClientSecret(invoice: InvoiceSecret | string | null | undefined) {
  if (!invoice || typeof invoice === "string") return null;
  const legacy = invoice.payment_intent;
  if (legacy && typeof legacy !== "string" && legacy.client_secret) return legacy.client_secret;
  if (invoice.confirmation_secret?.client_secret) return invoice.confirmation_secret.client_secret;
  for (const payment of invoice.payments?.data ?? []) {
    const intent = payment?.payment?.payment_intent;
    if (intent && typeof intent !== "string" && intent.client_secret) return intent.client_secret;
  }
  return null;
}

export type StripeWriter = {
  markPaid(input: OrderTouch): Promise<void>;
  markFailed(input: OrderTouch & { reason: string }): Promise<void>;
  syncSubscription(input: SubscriptionPlan): Promise<void>;
  recordInvoice(input: InvoicePlan & { pointsAwarded: number }): Promise<void>;
};

export async function runPlan(writer: StripeWriter, plan: StripePlan) {
  if (plan.kind === "order_paid") await writer.markPaid(plan);
  if (plan.kind === "order_failed") await writer.markFailed(plan);
  if (plan.kind === "subscription") await writer.syncSubscription(plan);
  if (plan.kind === "invoice") {
    await writer.recordInvoice({ ...plan, pointsAwarded: pointsForPaidMembershipInvoice(plan) });
  }
}

export async function dispatchStripeEvent(event: Stripe.Event, writer: StripeWriter & { claim(id: string, type: string): Promise<boolean> }) {
  const plan = planStripeEvent(event);
  const claimed = await writer.claim(event.id, event.type);
  if (!claimed) return { duplicate: true as const, plan };
  await runPlan(writer, plan);
  return { duplicate: false as const, plan };
}
