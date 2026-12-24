import { getOption } from "@/lib/catalog";
import {
  freeShippingThreshold,
  applyPromo,
  manualPaymentDiscount,
  qualifiesForFreeExpress,
  roundMoney,
  shippingQuote,
  toCents,
} from "@/lib/commerce";
import { memberDiscountEligible, membershipRate, pointsMultiplier, type MembershipTier } from "@/lib/membership";
import { canSubscribe, isCadence, subscribeUnitPrice, type Cadence } from "@/lib/subscribe";
import { liveListPrice } from "@/lib/live-price";

export type PaymentChoice = "card" | "bank" | "crypto" | "zelle";

export function quoteCart(input: {
  lines: { sku: string; quantity: number; cadence?: Cadence | null }[];
  shippingMethod: string;
  promoCode: string;
  paymentMethod: PaymentChoice;
  membershipTier?: MembershipTier;
  extraRates?: Record<string, number>;
  /** Dollars by SKU, loaded on the server from InventoryItem.priceCents. Client amounts are ignored. */
  prices?: Record<string, number>;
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
    const listPrice = liveListPrice(line.sku, match.option.price, input.prices);
    if (listPrice == null) return { ok: false as const, error: `${line.sku} does not have a confirmed price.` };
    priced.push({
      sku: line.sku,
      name: match.product.name,
      size: match.option.size,
      pack: match.option.pack,
      quantity: line.quantity,
      listPrice,
      unitPrice: listPrice,
      cadence,
      memberEligible: memberDiscountEligible(line.sku),
    });
  }
  if (!priced.length) return { ok: false as const, error: "Your cart is empty." };

  const tier = input.membershipTier ?? "none";
  const merchandise = roundMoney(priced.reduce((sum, line) => sum + line.listPrice * line.quantity, 0));
  const subscribeAmount = roundMoney(
    priced.reduce((sum, line) => sum + (line.cadence ? (line.listPrice - subscribeUnitPrice(line.listPrice)) * line.quantity : 0), 0),
  );
  const memberRate = membershipRate(tier);
  const membershipAmount = roundMoney(
    priced.reduce((sum, line) => sum + (line.memberEligible ? line.listPrice * line.quantity * memberRate : 0), 0),
  );
  const bankAmount = input.paymentMethod === "bank" || input.paymentMethod === "crypto" ? roundMoney(merchandise * manualPaymentDiscount) : 0;
  const candidates = [
    subscribeAmount > 0 ? { kind: "subscribe" as const, rate: 0.1, amount: subscribeAmount } : null,
    membershipAmount > 0 ? { kind: "membership" as const, rate: memberRate, amount: membershipAmount } : null,
    bankAmount > 0 ? { kind: "bank" as const, rate: manualPaymentDiscount, amount: bankAmount } : null,
  ].filter((item) => item != null);
  candidates.sort((left, right) => right.rate - left.rate || right.amount - left.amount);
  const winner = candidates[0]?.kind ?? "none";

  for (const line of priced) {
    if (winner === "subscribe" && line.cadence) line.unitPrice = subscribeUnitPrice(line.listPrice);
    if (winner === "membership" && line.memberEligible) line.unitPrice = roundMoney(line.listPrice * (1 - memberRate));
  }
  const subscribeSavings = winner === "subscribe" ? subscribeAmount : 0;
  const membershipSavings = winner === "membership" ? membershipAmount : 0;
  const charged = roundMoney(priced.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
  const promoResult = applyPromo(charged, input.promoCode, input.extraRates);
  if (!promoResult.ok) return { ok: false as const, error: promoResult.error };
  const promo = promoResult.discount;
  const afterPromo = roundMoney(charged - promo);
  const paymentDiscount = winner === "bank" ? roundMoney(afterPromo * manualPaymentDiscount) : 0;
  const founder = tier === "founder";
  const freeExpress = qualifiesForFreeExpress(afterPromo, founder);
  const shippingQuoteResult = shippingQuote(afterPromo, input.shippingMethod, { founder });
  const shippingPrice = shippingQuoteResult.price;
  const total = roundMoney(afterPromo - paymentDiscount + shippingPrice);
  const pointsEstimate = Math.floor((afterPromo - paymentDiscount) * pointsMultiplier(tier));

  return {
    ok: true as const,
    lines: priced,
    merchandise,
    subscribeSavings,
    membershipSavings,
    appliedDiscount: winner,
    pointsEstimate,
    promoCode: promoResult.code,
    promo,
    shippingMethod: shippingQuoteResult.method.id,
    shipping: shippingPrice,
    paymentDiscount,
    total,
    freeShippingThreshold,
    freeExpress,
    amountTowardFreeShipping: afterPromo,
  };
}

export function cents(amount: number) {
  return toCents(amount);
}
