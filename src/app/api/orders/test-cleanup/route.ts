import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";
import { withDb } from "@/lib/db-error";

const number = "RPX-20261129-2QHL";

async function cleanup() {
  const order = await prisma.order.findUnique({
    where: { number },
    select: { id: true, number: true, status: true, stripePaymentIntentId: true },
  });
  if (!order) return NextResponse.json({ number, found: false, remaining: false });
  if (order.status === "paid") {
    return NextResponse.json({ number, found: true, deleted: false, reason: "paid" });
  }
  let paymentIntent: { id: string; status: string; amount: number; livemode: boolean } | null = null;
  const key = process.env.STRIPE_SECRET_KEY;
  if (order.stripePaymentIntentId && key?.startsWith("sk_")) {
    const stripe = new Stripe(key);
    const current = await stripe.paymentIntents.retrieve(order.stripePaymentIntentId);
    const cancelable = ["requires_payment_method", "requires_confirmation", "requires_action", "requires_capture"].includes(current.status);
    const next = cancelable ? await stripe.paymentIntents.cancel(current.id) : current;
    paymentIntent = { id: next.id, status: next.status, amount: next.amount, livemode: next.livemode };
  }
  const lines = await prisma.orderLine.deleteMany({ where: { orderId: order.id } });
  await prisma.order.delete({ where: { id: order.id } });
  const remaining = await prisma.order.findUnique({ where: { number }, select: { number: true } });
  return NextResponse.json({
    number,
    found: true,
    deleted: true,
    previousStatus: order.status,
    lines: lines.count,
    hadPaymentIntent: Boolean(order.stripePaymentIntentId),
    paymentIntent,
    remaining: Boolean(remaining),
  });
}

export const POST = withDb("checkout", cleanup);
