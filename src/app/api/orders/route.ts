import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { cookies } from "next/headers";
import { promoExtras, resolvePartnerForOrder } from "@/lib/partner-store";
import { researchPurposes } from "@/lib/commerce";
import { prisma } from "@/lib/db";
import { encodeCheckoutNotes } from "@/lib/checkout-notes";
import { zellePaymentInstructions } from "@/lib/payments";
import { cents, quoteCart, type PaymentChoice } from "@/lib/quote";
import { isUsState, isUsZip } from "@/lib/us-states";
import { moneyDue, zelleRecipientName, zelleRecipientPhone } from "@/lib/zelle";
import { isMembershipTier } from "@/lib/membership";
import { isProfileComplete } from "@/lib/profile";
import { normalizePhone, phoneError } from "@/lib/phone";
import { type Cadence } from "@/lib/subscribe";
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
        payerName?: string;
        orderNotes?: string;
      }
    | null;

  if (body?.ruo !== true || body?.terms !== true) {
    return NextResponse.json({ error: "Confirm the research-use attestation and the terms before payment." }, { status: 400 });
  }
  const paymentMethod: PaymentChoice = "zelle";
  if (body.paymentMethod && body.paymentMethod !== "zelle") {
    return NextResponse.json({ error: "Checkout accepts Zelle only." }, { status: 400 });
  }
  const required = ["email", "phone", "shipName", "address1", "city", "region", "postalCode"] as const;
  for (const field of required) {
    if (!body[field]?.trim()) return NextResponse.json({ error: "Complete the contact and shipping fields." }, { status: 400 });
  }
  const phoneMessage = phoneError(body.phone ?? "");
  if (phoneMessage) return NextResponse.json({ error: phoneMessage }, { status: 400 });
  if (!isUsState(body.region ?? "")) return NextResponse.json({ error: "Choose a United States state." }, { status: 400 });
  if (!isUsZip(body.postalCode ?? "")) return NextResponse.json({ error: "Enter a valid ZIP code." }, { status: 400 });
  const researchPurpose = body.researchPurpose && researchPurposes.includes(body.researchPurpose as (typeof researchPurposes)[number])
    ? body.researchPurpose
    : "Other laboratory research";

  const attestedAt = new Date();
  if (user && !isProfileComplete(user)) {
    const phone = normalizePhone(body.phone ?? "");
    if (!phone) return NextResponse.json({ error: phoneError(body.phone ?? "") || "Enter a phone number." }, { status: 400 });
    const researcherType = body.researcherType?.trim() || user.researcherType || "Other";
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
    lines: (body.lines ?? []).map((line) => ({ sku: line.sku, quantity: line.quantity, cadence: null })),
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

  const orderLines = quote.lines;
  const number = createOrderNumber();
  const status = "pending_zelle";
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
      phone: normalizePhone(body.phone ?? "") || body.phone!.trim(),
      shipName: body.shipName!.trim(),
      organization: encodeCheckoutNotes({ payerName: body.payerName, notes: body.orderNotes }) || body.organization?.trim() || "",
      address1: body.address1!.trim(),
      address2: body.address2?.trim() ?? "",
      city: body.city!.trim(),
      region: body.region!.trim().toUpperCase(),
      postalCode: body.postalCode!.trim(),
      country: "United States",
      researchPurpose,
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
        create: orderLines.map((line) => {
          const lot = lotForSku(line.sku);
          return {
            sku: line.sku,
            name: line.name,
            size: line.size,
            pack: line.pack,
            quantity: line.quantity,
            unitCents: cents(line.listPrice),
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

  const prepared = await prepareOrderConfirmation(order, { send: true });
  const { message, delivery, emailLines } = prepared;
  const attachedNames = new Set(message.attached);
  const confirmation = {
    orderNumber: order.number,
    status: order.status,
    emailSubject: message.subject,
    emailHtml: message.html,
    emailSent: delivery.sent,
    emailNotice: delivery.sent ? undefined : "Email is not configured. The confirmation was not sent.",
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
    shipping: quote.shipping,
    shippingMethod: quote.shippingMethod,
    merchandise: quote.merchandise,
    listMerchandise: quote.listMerchandise,
    b1g3Discount: quote.b1g3Discount,
    freeVialCount: quote.freeVialCount,
    promo: quote.promo,
    promoCode: quote.promoCode,
    zelleRecipientName: zelleRecipientName(),
    zelleRecipientPhone: zelleRecipientPhone(),
  };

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
  return NextResponse.json({
    ...confirmation,
    instructions: zellePaymentInstructions(order.number, moneyDue(quote.total)),
  });
}

export const GET = withDb("account", listOrders);
export const POST = withDb("checkout", placeOrder);
