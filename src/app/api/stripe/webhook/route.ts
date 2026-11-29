import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withDb } from "@/lib/db-error";
import { getCardProcessor } from "@/lib/payments";

async function webhook(request: Request) {
  const processor = getCardProcessor();
  const signature = request.headers.get("stripe-signature");
  if (!processor || !signature) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 400 });
  }
  const raw = await request.text();
  let result: { paymentIntentId: string; paid: boolean } | null = null;
  try {
    result = processor.verifyWebhook(raw, signature);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }
  if (result?.paid) {
    await prisma.order.updateMany({
      where: { stripePaymentIntentId: result.paymentIntentId },
      data: { status: "paid" },
    });
  }
  return NextResponse.json({ received: true });
}

export const POST = withDb("checkout", webhook);
