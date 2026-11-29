import assert from "node:assert/strict";
import { test } from "node:test";
import Stripe from "stripe";
import {
  FOUNDER_MONTHLY_POINTS,
  STRIPE_WEBHOOK_ENDPOINT,
  STRIPE_WEBHOOK_EVENTS,
  dispatchStripeEvent,
  membershipClientSecret,
  membershipEffect,
  orderStatusAfter,
  shouldEmailPaidOrder,
  planStripeEvent,
  pointsForPaidMembershipInvoice,
  subscribeSaveStatus,
  verifyStripeEvent,
  type StripeWriter,
} from "./stripe-webhook.ts";

const secret = "whsec_test_secret";
const stripe = new Stripe("sk_test_webhook_parser");

function signed(type: string, object: Record<string, unknown>, id = `evt_${type.replaceAll(".", "_")}`) {
  const payload = JSON.stringify({
    id,
    object: "event",
    type,
    api_version: "2026-11-18.endive",
    created: Math.floor(Date.now() / 1000),
    data: { object },
    livemode: false,
    pending_webhooks: 1,
    request: { id: null, idempotency_key: null },
  });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
  return { payload, header, event: verifyStripeEvent(payload, header, secret) };
}

test("webhook endpoint keeps the trailing slash and lists every handled event", () => {
  assert.equal(STRIPE_WEBHOOK_ENDPOINT, "https://researchpx.vercel.app/api/stripe/webhook/");
  assert.deepEqual(STRIPE_WEBHOOK_EVENTS, [
    "payment_intent.succeeded",
    "payment_intent.payment_failed",
    "checkout.session.completed",
    "customer.subscription.created",
    "customer.subscription.updated",
    "customer.subscription.deleted",
    "invoice.paid",
    "invoice.payment_failed",
  ]);
});

test("payment_intent.succeeded matches the intent and the order number", () => {
  const { event } = signed("payment_intent.succeeded", {
    id: "pi_paid",
    object: "payment_intent",
    metadata: { orderNumber: "RPX-1" },
  });
  assert.deepEqual(planStripeEvent(event), {
    kind: "order_paid",
    paymentIntentId: "pi_paid",
    orderNumber: "RPX-1",
  });
});

test("payment_intent.payment_failed never plans a paid order", () => {
  const { event } = signed("payment_intent.payment_failed", {
    id: "pi_fail",
    object: "payment_intent",
    metadata: { orderNumber: "RPX-2" },
    last_payment_error: { message: "Card declined" },
  });
  const plan = planStripeEvent(event);
  assert.equal(plan.kind, "order_failed");
  if (plan.kind !== "order_failed") return;
  assert.equal(plan.reason, "Card declined");
  assert.equal(plan.paymentIntentId, "pi_fail");
  assert.equal(orderStatusAfter("paid", "payment_failed"), "paid");
  assert.equal(orderStatusAfter("pending_card", "payment_failed"), "payment_failed");
  assert.equal(orderStatusAfter("payment_failed", "paid"), "paid");
  assert.equal(shouldEmailPaidOrder("pending_card"), true);
  assert.equal(shouldEmailPaidOrder("paid"), false);
  assert.equal(shouldEmailPaidOrder("pending_bank"), false);
  assert.equal(shouldEmailPaidOrder("pending_crypto"), false);
  assert.equal(shouldEmailPaidOrder("payment_failed"), false);
});

test("checkout.session.completed is a no-op unless the session is paid and names an order", () => {
  const unpaid = signed("checkout.session.completed", {
    id: "cs_open",
    object: "checkout.session",
    payment_status: "unpaid",
    metadata: { orderNumber: "RPX-3" },
  });
  assert.equal(planStripeEvent(unpaid.event).kind, "ignored");
  const nameless = signed(
    "checkout.session.completed",
    { id: "cs_blank", object: "checkout.session", payment_status: "paid", metadata: {} },
    "evt_checkout_blank",
  );
  assert.equal(planStripeEvent(nameless.event).kind, "ignored");
  const paid = signed(
    "checkout.session.completed",
    {
      id: "cs_paid",
      object: "checkout.session",
      payment_status: "paid",
      metadata: { orderNumber: "RPX-3" },
      payment_intent: "pi_cs",
    },
    "evt_checkout_paid",
  );
  assert.deepEqual(planStripeEvent(paid.event), {
    kind: "order_paid",
    paymentIntentId: "pi_cs",
    orderNumber: "RPX-3",
  });
});

test("subscription events sync membership and Subscribe & Save", () => {
  const created = signed("customer.subscription.created", {
    id: "sub_member",
    object: "subscription",
    status: "active",
    customer: "cus_1",
    metadata: { userId: "user_1", membershipTier: "founder", cycle: "monthly" },
  });
  const createdPlan = planStripeEvent(created.event);
  assert.equal(createdPlan.kind, "subscription");
  if (createdPlan.kind !== "subscription") return;
  assert.equal(membershipEffect(createdPlan.status, createdPlan.deleted), "active");
  assert.equal(createdPlan.membershipTier, "founder");
  assert.equal(createdPlan.customerId, "cus_1");

  const pastDue = signed(
    "customer.subscription.updated",
    {
      id: "sub_member",
      object: "subscription",
      status: "past_due",
      customer: "cus_1",
      metadata: { userId: "user_1", membershipTier: "vip", cycle: "annual" },
    },
    "evt_sub_past_due",
  );
  const pastDuePlan = planStripeEvent(pastDue.event);
  assert.equal(pastDuePlan.kind, "subscription");
  if (pastDuePlan.kind !== "subscription") return;
  assert.equal(membershipEffect(pastDuePlan.status, pastDuePlan.deleted), "past_due");

  const deleted = signed(
    "customer.subscription.deleted",
    {
      id: "sub_save",
      object: "subscription",
      status: "canceled",
      customer: "cus_2",
      metadata: { orderNumber: "RPX-9", cadence: "2month" },
    },
    "evt_sub_deleted",
  );
  const deletedPlan = planStripeEvent(deleted.event);
  assert.equal(deletedPlan.kind, "subscription");
  if (deletedPlan.kind !== "subscription") return;
  assert.equal(deletedPlan.deleted, true);
  assert.equal(deletedPlan.orderNumber, "RPX-9");
  assert.equal(subscribeSaveStatus(deletedPlan.status, deletedPlan.deleted), "cancelled");
  assert.equal(membershipEffect("canceled", true), "downgrade");
  assert.equal(subscribeSaveStatus("active", false), "active");
  assert.equal(membershipEffect("trialing", false), "active");
  assert.equal(membershipEffect("unpaid", false), "past_due");
});

test("invoice.paid and invoice.payment_failed are recorded, and Founder points stay unawarded", () => {
  const paid = signed("invoice.paid", {
    id: "in_paid",
    object: "invoice",
    amount_paid: 8999,
    billing_reason: "subscription_cycle",
    parent: {
      subscription_details: {
        subscription: "sub_founder",
        metadata: { userId: "user_9", membershipTier: "founder", cycle: "monthly" },
      },
    },
  });
  const paidPlan = planStripeEvent(paid.event);
  assert.equal(paidPlan.kind, "invoice");
  if (paidPlan.kind !== "invoice") return;
  assert.equal(paidPlan.paid, true);
  assert.equal(paidPlan.subscriptionId, "sub_founder");
  assert.equal(paidPlan.membershipTier, "founder");
  assert.equal(pointsForPaidMembershipInvoice(paidPlan), 0);
  assert.equal(FOUNDER_MONTHLY_POINTS, 2500);

  const failed = signed(
    "invoice.payment_failed",
    {
      id: "in_fail",
      object: "invoice",
      amount_paid: 0,
      billing_reason: "subscription_cycle",
      last_finalization_error: { message: "Insufficient funds" },
      parent: {
        subscription_details: {
          subscription: "sub_save",
          metadata: { orderNumber: "RPX-9", cadence: "month" },
        },
      },
    },
    "evt_invoice_failed",
  );
  const failedPlan = planStripeEvent(failed.event);
  assert.equal(failedPlan.kind, "invoice");
  if (failedPlan.kind !== "invoice") return;
  assert.equal(failedPlan.paid, false);
  assert.equal(failedPlan.failureReason, "Insufficient funds");
  assert.equal(failedPlan.orderNumber, "RPX-9");
});

test("a valid unhandled event verifies and is ignored", () => {
  const { event } = signed("charge.succeeded", { id: "ch_1", object: "charge" });
  assert.equal(event.type, "charge.succeeded");
  assert.equal(planStripeEvent(event).kind, "ignored");
});

test("a bad signature is rejected", () => {
  const payload = JSON.stringify({ id: "evt_bad", object: "event", type: "payment_intent.succeeded", data: { object: { id: "pi_x" } } });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_other" });
  assert.throws(() => verifyStripeEvent(payload, header, secret));
});

test("processed event ids are not applied twice", async () => {
  const { event } = signed("payment_intent.succeeded", {
    id: "pi_once",
    object: "payment_intent",
    metadata: { orderNumber: "RPX-1" },
  }, "evt_once");
  let paid = 0;
  const seen = new Set<string>();
  const writer: StripeWriter & { claim(id: string, type: string): Promise<boolean> } = {
    async claim(id) {
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    },
    async markPaid() {
      paid += 1;
    },
    async markFailed() {
      throw new Error("payment_failed must not run for a succeeded intent");
    },
    async syncSubscription() {},
    async recordInvoice() {},
  };
  const first = await dispatchStripeEvent(event, writer);
  const second = await dispatchStripeEvent(event, writer);
  assert.equal(first.duplicate, false);
  assert.equal(second.duplicate, true);
  assert.equal(paid, 1);
});

test("membership client secret prefers the invoice payment intent, then confirmation_secret", () => {
  assert.equal(membershipClientSecret("in_1"), null);
  assert.equal(
    membershipClientSecret({ payment_intent: { client_secret: "pi_secret_legacy" }, confirmation_secret: { client_secret: "cs_other" } }),
    "pi_secret_legacy",
  );
  assert.equal(membershipClientSecret({ confirmation_secret: { client_secret: "pi_secret_current" } }), "pi_secret_current");
  assert.equal(
    membershipClientSecret({
      payments: { data: [{ payment: { type: "payment_intent", payment_intent: { client_secret: "pi_from_payment" } } }] },
    }),
    "pi_from_payment",
  );
});
