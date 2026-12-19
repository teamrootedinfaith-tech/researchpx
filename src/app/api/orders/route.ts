import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cookies } from "next/headers";
import { promoExtras, resolvePartnerForOrder } from "@/lib/partner-store";
import { researchPurposes } from "@/lib/commerce";
import { prisma } from "@/lib/db";
import { getCardProcessor, manualPaymentInstructions } from "@/lib/payments";
import { cents, quoteCart, type PaymentChoice } from "@/lib/quote";
import { isMembershipTier } from "@/lib/membership";
import { isProfileComplete } from "@/lib/profile";
import { normalizePhone, phoneError } from "@/lib/phone";
import { isResearcherType } from "@/lib/researcher";
import { cadenceMonths, type Cadence } from "@/lib/subscribe";
import { lotForSku } from "@/lib/lots";
import path from "node:path";
import { createOrderNumber } from "@/lib/order-number";
import { prepareOrderConfirmation } from "@/lib/send-order-confirmation";
import { withDb } from "@/lib/db-error";
import { loadPriceOverrides, stockErrorFor } from "@/lib/stock-db";
import { dollarOverrides } from "@/lib/price";
import { stockLabel } from "@/lib/stock-label";
import { requestClick } from "@/lib/x-click";
import { reportPurchase } from "@/lib/x-conversions-api";

async function listOrders() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!isProfileComplete(user)) {
    return NextResponse.json({ error: "Finish your account before using order history.", code: "profile" }, { status: 403 });
  }
  if (!user.emailVerifiedAt) {
    return NextResponse.json({ error: "Verify your email to view order history and COAs.", code: "unverified" }, { status: 403 });
  }
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { lines: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ orders });
}

async function placeOrder(request: Request) {
  const user = await getCurrentUser();

  const body = (await request.json().catch(() => null)) as
    | {
        lines?: { sku: string; quantity: number; cadence?: Cadence | null }[];
        shippingMethod?: string;
        promoCode?: string;
        paymentMethod?: PaymentChoice;
        researchPurpose?: string;
        terms?: boolean;
        ruo?: boolean;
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
        researcherType?: string;
      }
    | null;

  if (body?.ruo !== true || body?.terms !== true) {
    return NextResponse.json({ error: "Confirm the research-use attestation and the terms before payment." }, { status: 400 });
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

  const attestedAt = new Date();
  if (user && !isProfileComplete(user)) {
    const message = phoneError(body.phone ?? "");
    const phone = normalizePhone(body.phone ?? "");
    if (!phone) return NextResponse.json({ error: message || "Enter a phone number." }, { status: 400 });
    const researcherType = body.researcherType?.trim() ?? "";
    if (!isResearcherType(researcherType)) return NextResponse.json({ error: "Choose a researcher type." }, { status: 400 });
    const taken = await prisma.user.findUnique({ where: { phone } });
    if (taken && taken.id !== user.id) {
      return NextResponse.json({ error: "An account with that phone number already exists." }, { status: 409 });
    }
    await prisma.user.update({
      where: { id: user.id },
      data: {
        phone,
        researcherType,
        ruoAttestedAt: user.ruoAttestedAt ?? attestedAt,
      },
    });
  }
  const membershipTier = isMembershipTier(user?.membershipTier) ? user.membershipTier : "none";
  const extraRates = await promoExtras(body.promoCode ?? "").catch(() => ({}));
  const prices = dollarOverrides(await loadPriceOverrides());
  const quote = quoteCart({
    lines: body.lines ?? [],
    shippingMethod: body.shippingMethod ?? "priority",
    promoCode: body.promoCode ?? "",
    paymentMethod,
    membershipTier,
    extraRates,
    prices,
  });
  if (!quote.ok) return NextResponse.json({ error: quote.error }, { status: 400 });
  const unavailable = await stockErrorFor(quote.lines.map((line) => ({ sku: line.sku, quantity: line.quantity, label: stockLabel(line.sku) })));
  if (unavailable) return NextResponse.json({ error: unavailable }, { status: 409 });

  const subscriptionLines = quote.lines.filter((line) => line.cadence);
  if (subscriptionLines.length && !user) {
    return NextResponse.json({ error: "Sign in to check out with a subscription." }, { status: 401 });
  }
  if (subscriptionLines.length && user && !user.emailVerifiedAt) {
    return NextResponse.json({ error: "Verify your email before starting a subscription." }, { status: 403 });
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

  const number = createOrderNumber();
  const status = paymentMethod === "card" ? "pending_card" : paymentMethod === "bank" ? "pending_bank" : "pending_crypto";
  const jar = await cookies();
  const attributed = await resolvePartnerForOrder({
    enteredCode: body.promoCode ?? "",
    cookieCode: jar.get("rpx_partner")?.value ?? "",
    buyerUserId: user?.id ?? null,
    buyerEmail: body.email!.trim(),
  }).catch(() => ({ partnerId: "", partnerCode: "" }));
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
      pointsApplied: Boolean(user?.emailVerifiedAt),
      ruoAttestedAt: attestedAt,
      termsAcceptedAt: attestedAt,
      totalCents: cents(quote.total),
      partnerCode: attributed.partnerCode,
      partnerId: attributed.partnerId,
      lines: {
        create: quote.lines.map((line) => {
          const lot = lotForSku(line.sku);
          return {
            sku: line.sku,
            name: line.name,
            size: line.size,
            pack: line.pack,
            quantity: line.quantity,
            unitCents: cents(line.unitPrice),
            cadence: line.cadence ?? "",
            lot: lot.lot,
            coaPath: lot.coaPath,
          };
        }),
      },
    },
    include: { lines: true },
  });

  if (user?.emailVerifiedAt && quote.pointsEstimate > 0) {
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
          orderNumber: order.number,
          stripeSubscriptionId,
          nextDeliveryAt: nextDelivery,
        })),
      });
    }
  }

  const prepared = await prepareOrderConfirmation(order, { send: paymentMethod !== "card" });
  const { message, delivery, emailLines } = prepared;
  const attachedNames = new Set(message.attached);
  const confirmation = {
    orderNumber: order.number,
    status: order.status,
    emailSubject: message.subject,
    emailHtml: message.html,
    emailSent: paymentMethod === "card" ? false : delivery.sent,
    emailNotice: paymentMethod === "card" || delivery.sent ? undefined : "Email is not configured. The confirmation was not sent.",
    guest: !user,
    email: order.email,
    communityUrl: process.env.COMMUNITY_URL?.trim() || null,
    lines: emailLines.map((line) => ({
      ...line,
      coaUrl: line.coaPath ? line.coaPath : "",
      attached: Boolean(line.coaPath && attachedNames.has(path.basename(line.coaPath))),
    })),
    createdAt: order.createdAt.toISOString(),
    total: quote.total,
    paymentDiscount: quote.paymentDiscount,
  };

  if (paymentMethod === "card" && getCardProcessor()) {
    const processor = getCardProcessor();
    if (!processor) return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
    const click = requestClick(request);
    const payment = await processor.createPayment({
      orderNumber: order.number,
      amountCents: order.totalCents,
      email: order.email,
      twclid: click.twclid,
    });
    await prisma.order.update({
      where: { id: order.id },
      data: { stripePaymentIntentId: payment.paymentIntentId },
    });
    return NextResponse.json({
      ...confirmation,
      clientSecret: payment.clientSecret,
      publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    });
  }

  if (paymentMethod !== "card") {
    const click = requestClick(request);
    await reportPurchase({
      conversionId: order.number,
      eventSourceUrl: `${new URL(request.url).origin}/checkout/`,
      identifiers: {
        twclid: click.twclid,
        email: order.email,
        phone: order.phone,
        ipAddress: click.ipAddress,
        userAgent: click.userAgent,
      },
    });
  }
  return NextResponse.json({
    ...confirmation,
    instructions:
      subscriptionLines.length && !getCardProcessor()
        ? "The subscription is saved on the account. Card billing starts when Stripe keys are connected. The first delivery stays pending until then."
        : paymentMethod === "card"
          ? "Card payment is confirmed in Stripe."
          : manualPaymentInstructions(paymentMethod),
  });
}

export const GET = withDb("account", listOrders);
export const POST = withDb("checkout", placeOrder);
