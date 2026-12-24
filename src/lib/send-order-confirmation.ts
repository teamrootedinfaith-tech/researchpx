import { getOption } from "@/lib/catalog";
import { shippingMethodLabel } from "@/lib/commerce";
import { buildOrderEmail } from "@/lib/order-email";
import { sendTransactionalEmail } from "@/lib/email";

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
    lines: Line[];
  },
  options: { send: boolean },
) {
  const emailLines = order.lines.map((line) => ({
    name: line.name,
    size: line.size,
    quantity: line.quantity,
    lot: line.lot,
    coaPath: line.coaPath,
    image: getOption(line.sku)?.option.image ?? "",
    unitCents: line.unitCents,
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
  return { message, delivery, emailLines };
}
