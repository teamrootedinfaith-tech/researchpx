import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { researchPurposes } from "@/lib/commerce";
import { prisma } from "@/lib/db";
import { getCardProcessor, manualPaymentInstructions } from "@/lib/payments";
import { cents, quoteCart, type PaymentChoice } from "@/lib/quote";
import { isMembershipTier } from "@/lib/membership";
import { cadenceMonths, type Cadence } from "@/lib/subscribe";

function orderNumber() {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RPX-${day}-${suffix}`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { lines: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  const body = (await request.json().catch(() => null)) as
    | {
        lines?: { sku: string; quantity: number; cadence?: Cadence | null }[];
        shippingMethod?: string;
        promoCode?: string;
        paymentMethod?: PaymentChoice;
        researchPurpose?: string;
        terms?: boolean;
        email?: string;
        phone?: string;
        shipName?: string;
        organization?: string;
        address1?: string;
        address2?: string;
        city?: string;
        region?: string;
        postalCode?: string;
        country?: string;
      }
    | null;

  if (!body?.terms) {
    return NextResponse.json({ error: "Accept the research-use terms to place an order." }, { status: 400 });
  }
  if (!body.researchPurpose || !researchPurposes.includes(body.researchPurpose as (typeof researchPurposes)[number])) {
    return NextResponse.json({ error: "Choose a laboratory research purpose." }, { status: 400 });
  }
  const paymentMethod = body.paymentMethod;
  if (paymentMethod !== "card" && paymentMethod !== "bank" && paymentMethod !== "crypto") {
    return NextResponse.json({ error: "Choose a payment method." }, { status: 400 });
  }
  const required = ["email", "shipName", "address1", "city", "region", "postalCode", "country"] as const;
  for (const field of required) {
    if (!body[field]?.trim()) return NextResponse.json({ error: "Complete the contact and shipping fields." }, { status: 400 });
  }

  const membershipTier = isMembershipTier(user?.membershipTier) ? user.membershipTier : "none";
  const quote = quoteCart({
    lines: body.lines ?? [],
    shippingMethod: body.shippingMethod ?? "two-day",
    promoCode: body.promoCode ?? "",
    paymentMethod,
    membershipTier,
  });
  if (!quote.ok) return NextResponse.json({ error: quote.error }, { status: 400 });

  const subscriptionLines = quote.lines.filter((line) => line.cadence);
  if (subscriptionLines.length && !user) {
    return NextResponse.json({ error: "Sign in to check out with a subscription." }, { status: 401 });
  }
  if (subscriptionLines.length && paymentMethod !== "card") {
    return NextResponse.json({ error: "Recurring subscriptions require card payment via Stripe." }, { status: 400 });
  }

  if (paymentMethod === "card" && !subscriptionLines.length && !getCardProcessor()) {
    return NextResponse.json(
      { error: "Card payments need Stripe test keys. Bank transfer and crypto can still be placed as pending." },
      { status: 503 },
    );
  }

  const number = orderNumber();
  const status = paymentMethod === "card" ? "pending_card" : paymentMethod === "bank" ? "pending_bank" : "pending_crypto";
  const order = await prisma.order.create({
    data: {
      number,
      userId: user?.id ?? null,
      status,
      email: body.email!.trim(),
      phone: body.phone?.trim() ?? user?.phone ?? "",
      shipName: body.shipName!.trim(),
      organization: body.organization?.trim() ?? "",
      address1: body.address1!.trim(),
      address2: body.address2?.trim() ?? "",
      city: body.city!.trim(),
      region: body.region!.trim(),
      postalCode: body.postalCode!.trim(),
      country: body.country!.trim(),
      researchPurpose: body.researchPurpose,
      shippingMethod: quote.shippingMethod,
      merchandiseCents: cents(quote.merchandise),
      promoCode: quote.promoCode,
      promoCents: cents(quote.promo),
      shippingCents: cents(quote.shipping),
      paymentMethod,
      paymentDiscountCents: cents(quote.paymentDiscount),
      subscribeCents: cents(quote.subscribeSavings),
      membershipCents: cents(quote.membershipSavings),
      pointsEarned: quote.pointsEstimate,
      totalCents: cents(quote.total),
      lines: {
        create: quote.lines.map((line) => ({
          sku: line.sku,
          name: line.name,
          size: line.size,
          pack: line.pack,
          quantity: line.quantity,
          unitCents: cents(line.unitPrice),
          cadence: line.cadence ?? "",
        })),
      },
    },
    include: { lines: true },
  });

  if (user && quote.pointsEstimate > 0) {
    await prisma.user.update({
      where: { id: user.id },
      data: { pointsBalance: { increment: quote.pointsEstimate } },
    });
  }

  if (subscriptionLines.length && user) {
    const processor = getCardProcessor();
    const grouped = new Map<string, typeof subscriptionLines>();
    for (const line of subscriptionLines) {
      const key = line.cadence ?? "month";
      grouped.set(key, [...(grouped.get(key) ?? []), line]);
    }
    for (const [cadence, lines] of grouped) {
      let stripeSubscriptionId: string | null = null;
      if (processor) {
        const created = await processor.createSubscription({
          orderNumber: order.number,
          email: order.email,
          cadence: cadence as Cadence,
          items: lines.map((line) => ({
            sku: line.sku,
            name: `${line.name} ${line.size}`,
            quantity: line.quantity,
            unitAmountCents: cents(line.unitPrice),
          })),
        });
        stripeSubscriptionId = created.subscriptionId;
      }
      const months = cadenceMonths(cadence as Cadence);
      const nextDelivery = new Date();
      nextDelivery.setMonth(nextDelivery.getMonth() + months);
      await prisma.subscription.createMany({
        data: lines.map((line) => ({
          userId: user.id,
          sku: line.sku,
          name: line.name,
          size: line.size,
          pack: line.pack,
          quantity: line.quantity,
          cadence,
          unitCents: cents(line.unitPrice),
          stripeSubscriptionId,
          nextDeliveryAt: nextDelivery,
        })),
      });
    }
  }

  if (paymentMethod === "card" && getCardProcessor()) {
    const processor = getCardProcessor();
    if (!processor) return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
    const payment = await processor.createPayment({
      orderNumber: order.number,
      amountCents: order.totalCents,
      email: order.email,
    });
    await prisma.order.update({
      where: { id: order.id },
      data: { stripePaymentIntentId: payment.paymentIntentId },
    });
    return NextResponse.json({
      orderNumber: order.number,
      status: order.status,
      clientSecret: payment.clientSecret,
      publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    });
  }

  return NextResponse.json({
    orderNumber: order.number,
    status: order.status,
    instructions:
      subscriptionLines.length && !getCardProcessor()
        ? "The subscription is saved on the account. Card billing starts when Stripe keys are connected. The first delivery stays pending until then."
        : paymentMethod === "card"
          ? "Card payment is confirmed in Stripe."
          : manualPaymentInstructions(paymentMethod),
    total: quote.total,
    paymentDiscount: quote.paymentDiscount,
  });
}
