import { getOption } from "@/lib/catalog";
import { shippingMethodLabel } from "@/lib/commerce";
import { buildOrderEmail } from "@/lib/order-email";
import { sendTransactionalEmail } from "@/lib/email";
import { applyB1g3 } from "@/lib/quote";

type Line = {
  sku: string;
  name: string;
  size: string;
  quantity: number;
  lot: string;
  coaPath: string;
  unitCents: number;
};

export async function prepareOrderConfirmation(
  order: {
    number: string;
    email: string;
    userId: string | null;
    totalCents: number;
    createdAt: Date;
    shippingMethod?: string;
    shippingCents?: number;
    paymentMethod?: string;
    merchandiseCents?: number;
    lines: Line[];
  },
  options: { send: boolean },
) {
  const b1g3 = applyB1g3(
    order.lines.map((line) => ({
      sku: line.sku,
      quantity: line.quantity,
      listPrice: line.unitCents / 100,
    })),
  );
  const emailLines = order.lines.map((line, index) => ({
    name: line.name,
    size: line.size,
    quantity: line.quantity,
    lot: line.lot,
    coaPath: line.coaPath,
    image: getOption(line.sku)?.option.image ?? "",
    unitCents: line.unitCents,
    sku: line.sku,
    freeVials: b1g3.lines[index]?.freeVials ?? 0,
    vials: b1g3.lines[index]?.vials ?? line.quantity,
    paidCents: Math.round((b1g3.lines[index]?.paidTotal ?? (line.unitCents / 100) * line.quantity) * 100),
  }));
  const message = await buildOrderEmail({
    orderNumber: order.number,
    email: order.email,
    lines: emailLines,
    guest: !order.userId,
    communityUrl: process.env.COMMUNITY_URL,
    total: order.totalCents / 100,
    placedAt: order.createdAt,
    shippingMethod: order.shippingMethod ? shippingMethodLabel(order.shippingMethod) : undefined,
    shipping: order.shippingCents == null ? undefined : order.shippingCents / 100,
    paymentMethod: order.paymentMethod,
    b1g3Discount: b1g3.discount,
    freeVialCount: b1g3.freeVialCount,
    merchandise: order.merchandiseCents == null ? b1g3.paidMerchandise : order.merchandiseCents / 100,
  });
  const delivery = options.send
    ? await sendTransactionalEmail({
        to: order.email,
        subject: message.subject,
        html: message.html,
        text: message.text,
        attachments: message.attachments,
      })
    : { sent: false as const };
  return { message, delivery, emailLines, b1g3 };
}
