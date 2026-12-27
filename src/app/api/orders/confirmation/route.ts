import { NextResponse } from "next/server";
import { getOption } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { withDb } from "@/lib/db-error";
import { applyB1g3 } from "@/lib/quote";
import { zelleRecipientName, zelleRecipientPhone } from "@/lib/zelle";

async function readConfirmation(request: Request) {
  const number = new URL(request.url).searchParams.get("order")?.trim() ?? "";
  if (!number) return NextResponse.json({ error: "Order number is required." }, { status: 400 });
  const order = await prisma.order.findUnique({
    where: { number },
    include: { lines: true },
  });
  if (!order) return NextResponse.json({ error: "That order was not found." }, { status: 404 });
  const b1g3 = applyB1g3(order.lines.map((line) => ({ sku: line.sku, quantity: line.quantity, listPrice: line.unitCents / 100 })));
  return NextResponse.json({
    orderNumber: order.number,
    status: order.status,
    email: order.email,
    guest: !order.userId,
    createdAt: order.createdAt.toISOString(),
    total: order.totalCents / 100,
    merchandise: order.merchandiseCents / 100,
    b1g3Discount: b1g3.discount,
    freeVialCount: b1g3.freeVialCount,
    promo: order.promoCents / 100,
    promoCode: order.promoCode,
    shipping: order.shippingCents / 100,
    shippingMethod: order.shippingMethod,
    paymentMethod: order.paymentMethod,
    zelleRecipientName: zelleRecipientName(),
    zelleRecipientPhone: zelleRecipientPhone(),
    lines: order.lines.map((line, index) => ({
      sku: line.sku,
      name: line.name,
      size: line.size,
      quantity: line.quantity,
      lot: line.lot,
      unitCents: line.unitCents,
      freeVials: b1g3.lines[index]?.freeVials ?? 0,
      vials: b1g3.lines[index]?.vials ?? line.quantity,
      paidCents: Math.round((b1g3.lines[index]?.paidTotal ?? (line.unitCents / 100) * line.quantity) * 100),
      image: getOption(line.sku)?.option.image ?? "",
    })),
  });
}

export const GET = withDb("checkout", readConfirmation);
