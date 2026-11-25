import { getOption } from "@/lib/catalog";
import {
  freeShippingThreshold,
  manualPaymentDiscount,
  promoCodes,
  roundMoney,
  shippingQuote,
  toCents,
} from "@/lib/commerce";

export type PaymentChoice = "card" | "bank" | "crypto";

export function quoteCart(input: {
  lines: { sku: string; quantity: number }[];
  shippingMethod: string;
  promoCode: string;
  paymentMethod: PaymentChoice;
}) {
  const priced = [];
  for (const line of input.lines) {
    const match = getOption(line.sku);
    if (!match || match.option.price == null) {
      return { ok: false as const, error: `${line.sku} does not have a confirmed price.` };
    }
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) {
      return { ok: false as const, error: "Quantity must be between 1 and 99." };
    }
    priced.push({
      sku: line.sku,
      name: match.product.name,
      size: match.option.size,
      pack: match.option.pack,
      quantity: line.quantity,
      unitPrice: match.option.price,
    });
  }
  if (!priced.length) return { ok: false as const, error: "Your cart is empty." };

  const merchandise = roundMoney(priced.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
  const code = input.promoCode.trim().toUpperCase();
  const promoRate = code ? promoCodes[code] : undefined;
  if (code && promoRate == null) return { ok: false as const, error: "That promo code is not valid." };
  const promo = roundMoney(merchandise * (promoRate ?? 0));
  const afterPromo = roundMoney(merchandise - promo);
  const shipping = shippingQuote(afterPromo, input.shippingMethod);
  const paymentDiscount =
    input.paymentMethod === "card" ? 0 : roundMoney(afterPromo * manualPaymentDiscount);
  const total = roundMoney(afterPromo - paymentDiscount + shipping.price);

  return {
    ok: true as const,
    lines: priced,
    merchandise,
    promoCode: promoRate ? code : "",
    promo,
    shippingMethod: shipping.method.id,
    shipping: shipping.price,
    paymentDiscount,
    total,
    freeShippingThreshold,
    amountTowardFreeShipping: afterPromo,
  };
}

export function cents(amount: number) {
  return toCents(amount);
}
