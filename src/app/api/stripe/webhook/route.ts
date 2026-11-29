import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { dispatchStripeEventPrisma } from "@/lib/stripe-sync";
import { verifyStripeEvent } from "@/lib/stripe-webhook";

async function webhook(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 400 });
  }
  const raw = await request.text();
  let event;
  try {
    event = verifyStripeEvent(raw, signature);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }
  const result = await dispatchStripeEventPrisma(event);
  return NextResponse.json({ received: true, duplicate: result.duplicate });
}

export const POST = withDb("checkout", webhook);
