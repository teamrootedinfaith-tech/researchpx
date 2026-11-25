import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { researchPurposes } from "@/lib/commerce";
import { prisma } from "@/lib/db";
import { getCardProcessor, manualPaymentInstructions } from "@/lib/payments";
import { cents, quoteCart, type PaymentChoice } from "@/lib/quote";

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
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as
    | {
        lines?: { sku: string; quantity: number }[];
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

  const quote = quoteCart({
    lines: body.lines ?? [],
    shippingMethod: body.shippingMethod ?? "ground",
    promoCode: body.promoCode ?? "",
    paymentMethod,
  });
  if (!quote.ok) return NextResponse.json({ error: quote.error }, { status: 400 });

  if (paymentMethod === "card" && !getCardProcessor()) {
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
      userId: user.id,
      status,
      email: body.email!.trim(),
      phone: body.phone?.trim() ?? user.phone ?? "",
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
      totalCents: cents(quote.total),
      lines: {
        create: quote.lines.map((line) => ({
          sku: line.sku,
          name: line.name,
          size: line.size,
          pack: line.pack,
          quantity: line.quantity,
          unitCents: cents(line.unitPrice),
        })),
      },
    },
    include: { lines: true },
  });

  if (paymentMethod === "card") {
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
    instructions: manualPaymentInstructions(paymentMethod),
    total: quote.total,
    paymentDiscount: quote.paymentDiscount,
  });
}
