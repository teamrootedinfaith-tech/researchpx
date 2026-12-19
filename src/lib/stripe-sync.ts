import { Prisma } from "@prisma/client";
import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { decrementPaidStock } from "@/lib/stock-db";
import { prepareOrderConfirmation } from "@/lib/send-order-confirmation";
import { reportPurchase } from "@/lib/x-conversions-api";
import { site } from "@/config";
import {
  membershipEffect,
  planStripeEvent,
  runPlan,
  shouldEmailPaidOrder,
  subscribeSaveStatus,
  type InvoicePlan,
  type OrderTouch,
  type StripePlan,
  type StripeWriter,
  type SubscriptionPlan,
} from "@/lib/stripe-webhook";

function isUnique(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function missing(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";
}

type Tx = Prisma.TransactionClient;

function orderWhere(input: OrderTouch): Prisma.OrderWhereInput | null {
  const or: Prisma.OrderWhereInput[] = [];
  if (input.paymentIntentId) or.push({ stripePaymentIntentId: input.paymentIntentId });
  if (input.orderNumber) or.push({ number: input.orderNumber });
  if (!or.length) return null;
  return { OR: or };
}

async function updateUser(tx: Tx, id: string, data: Prisma.UserUpdateInput) {
  try {
    await tx.user.update({ where: { id }, data });
  } catch (error) {
    if (missing(error)) return;
    throw error;
  }
}

function writer(tx: Tx): StripeWriter {
  return {
    async markPaid(input) {
      const where = orderWhere(input);
      if (!where) return;
      const orders = await tx.order.findMany({ where, include: { lines: true } });
      const fresh = orders.filter((order) => order.status !== "paid");
      await tx.order.updateMany({
        where,
        data: {
          status: "paid",
          paymentFailureReason: "",
          ...(input.paymentIntentId ? { stripePaymentIntentId: input.paymentIntentId } : {}),
        },
      });
      for (const order of fresh) {
        await decrementPaidStock(tx, order.lines);
      }
    },
    async markFailed(input) {
      const where = orderWhere(input);
      if (!where) return;
      await tx.order.updateMany({
        where: { AND: [where, { status: { not: "paid" } }] },
        data: { status: "payment_failed", paymentFailureReason: input.reason },
      });
    },
    async syncSubscription(input) {
      await syncMembership(tx, input);
      await syncSubscribeSave(tx, input);
    },
    async recordInvoice(input) {
      await tx.stripeInvoice.upsert({
        where: { id: input.invoiceId },
        create: {
          id: input.invoiceId,
          paid: input.paid,
          subscriptionId: input.subscriptionId ?? "",
          amountPaid: input.amountPaid,
          billingReason: input.billingReason ?? "",
          userId: input.userId ?? "",
          membershipTier: input.membershipTier ?? "",
          orderNumber: input.orderNumber ?? "",
          failureReason: input.failureReason,
          pointsAwarded: input.pointsAwarded,
        },
        update: {
          paid: input.paid,
          subscriptionId: input.subscriptionId ?? "",
          amountPaid: input.amountPaid,
          billingReason: input.billingReason ?? "",
          userId: input.userId ?? "",
          membershipTier: input.membershipTier ?? "",
          orderNumber: input.orderNumber ?? "",
          failureReason: input.failureReason,
        },
      });
      if (!input.paid) await flagInvoiceFailure(tx, input);
    },
  };
}

async function syncMembership(tx: Tx, input: SubscriptionPlan) {
  if (!input.userId || !input.membershipTier) return;
  const effect = membershipEffect(input.status, input.deleted);
  const stripeSubscriptionId = input.subscriptionId;
  const stripeCustomerId = input.customerId || undefined;
  if (effect === "active") {
    await updateUser(tx, input.userId, {
      membershipTier: input.membershipTier,
      ...(input.cycle ? { membershipCycle: input.cycle } : {}),
      membershipStatus: input.status,
      stripeSubscriptionId,
      ...(stripeCustomerId ? { stripeCustomerId } : {}),
    });
    return;
  }
  if (effect === "downgrade") {
    await updateUser(tx, input.userId, {
      membershipTier: "member",
      membershipCycle: "",
      membershipStatus: "canceled",
      stripeSubscriptionId,
    });
    return;
  }
  await updateUser(tx, input.userId, {
    membershipStatus: input.status,
    stripeSubscriptionId,
  });
}

async function syncSubscribeSave(tx: Tx, input: SubscriptionPlan) {
  if (!input.orderNumber && !input.subscriptionId) return;
  const or: Prisma.SubscriptionWhereInput[] = [];
  if (input.subscriptionId) or.push({ stripeSubscriptionId: input.subscriptionId });
  if (input.orderNumber && input.cadence) or.push({ orderNumber: input.orderNumber, cadence: input.cadence });
  if (!or.length) return;
  await tx.subscription.updateMany({
    where: { OR: or },
    data: {
      stripeSubscriptionId: input.subscriptionId,
      status: subscribeSaveStatus(input.status, input.deleted),
    },
  });
}

async function flagInvoiceFailure(tx: Tx, input: InvoicePlan) {
  if (input.userId && input.membershipTier) {
    await updateUser(tx, input.userId, { membershipStatus: "payment_failed" });
  }
  const or: Prisma.SubscriptionWhereInput[] = [];
  if (input.subscriptionId) or.push({ stripeSubscriptionId: input.subscriptionId });
  if (input.orderNumber) or.push({ orderNumber: input.orderNumber });
  if (!or.length) return;
  await tx.subscription.updateMany({
    where: { AND: [{ OR: or }, { status: { not: "cancelled" } }] },
    data: { status: "payment_failed" },
  });
}

async function pendingCardOrders(plan: StripePlan) {
  if (plan.kind !== "order_paid") return [];
  const where = orderWhere(plan);
  if (!where) return [];
  return prisma.order.findMany({
    where: { AND: [where, { status: "pending_card" }] },
    include: { lines: true },
  });
}

export async function dispatchStripeEventPrisma(event: Stripe.Event) {
  const plan = planStripeEvent(event);
  const waiting = plan.kind === "order_paid" ? await pendingCardOrders(plan) : [];
  try {
    await prisma.$transaction(async (tx) => {
      await tx.stripeEvent.create({ data: { id: event.id, type: event.type } });
      await runPlan(writer(tx), plan);
    });
  } catch (error) {
    if (isUnique(error)) return { duplicate: true as const, plan };
    throw error;
  }
  for (const prior of waiting) {
    const current = await prisma.order.findUnique({ where: { id: prior.id }, include: { lines: true } });
    if (!current || current.status !== "paid") continue;
    if (shouldEmailPaidOrder(prior.status)) await prepareOrderConfirmation(current, { send: true });
    const intent = event.type === "payment_intent.succeeded" ? event.data.object : null;
    const twclid = intent && "metadata" in intent ? intent.metadata?.twclid?.trim() || "" : "";
    await reportPurchase({
      conversionId: current.number,
      eventSourceUrl: `${site.url}/checkout/`,
      identifiers: { twclid, email: current.email, phone: current.phone },
    });
  }
  return { duplicate: false as const, plan };
}
