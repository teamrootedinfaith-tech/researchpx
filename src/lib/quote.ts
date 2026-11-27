import { getOption } from "@/lib/catalog";
import {
  freeShippingThreshold,
  manualPaymentDiscount,
  promoCodes,
  roundMoney,
  shippingQuote,
  toCents,
} from "@/lib/commerce";
import { canSubscribe, isCadence, subscribeUnitPrice, type Cadence } from "@/lib/subscribe";

export type PaymentChoice = "card" | "bank" | "crypto";

export function quoteCart(input: {
  lines: { sku: string; quantity: number; cadence?: Cadence | null }[];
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
    const cadence = line.cadence ?? null;
    if (cadence && !isCadence(cadence)) {
      return { ok: false as const, error: "Choose a delivery cadence." };
    }
    if (cadence && !canSubscribe(line.sku)) {
      return { ok: false as const, error: `${match.product.name} ${match.option.size} is not available on Subscribe & Save.` };
    }
    const listPrice = match.option.price;
    const unitPrice = cadence ? subscribeUnitPrice(listPrice) : listPrice;
    priced.push({
      sku: line.sku,
      name: match.product.name,
      size: match.option.size,
      pack: match.option.pack,
      quantity: line.quantity,
      listPrice,
      unitPrice,
      cadence,
    });
  }
  if (!priced.length) return { ok: false as const, error: "Your cart is empty." };

  const merchandise = roundMoney(priced.reduce((sum, line) => sum + line.listPrice * line.quantity, 0));
  const subscribeSavings = roundMoney(priced.reduce((sum, line) => sum + (line.listPrice - line.unitPrice) * line.quantity, 0));
  const afterSubscribe = roundMoney(merchandise - subscribeSavings);
  const code = input.promoCode.trim().toUpperCase();
  const promoRate = code ? promoCodes[code] : undefined;
  if (code && promoRate == null) return { ok: false as const, error: "That promo code is not valid." };
  const promo = roundMoney(afterSubscribe * (promoRate ?? 0));
  const afterPromo = roundMoney(afterSubscribe - promo);
  const shipping = shippingQuote(afterPromo, input.shippingMethod);
  const paymentDiscount =
    input.paymentMethod === "card" ? 0 : roundMoney(afterPromo * manualPaymentDiscount);
  const total = roundMoney(afterPromo - paymentDiscount + shipping.price);

  return {
    ok: true as const,
    lines: priced,
    merchandise,
    subscribeSavings,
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
