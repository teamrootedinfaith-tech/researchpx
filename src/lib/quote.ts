import { getOption, vialCount } from "@/lib/catalog";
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

export type B1g3LineInput = {
  sku: string;
  quantity: number;
  listPrice: number;
};

export type B1g3LineResult = {
  sku: string;
  quantity: number;
  vials: number;
  freeVials: number;
  eligible: boolean;
  listTotal: number;
  paidTotal: number;
};

export type B1g3Quote = {
  eligibleVialCount: number;
  freeVialCount: number;
  discount: number;
  listMerchandise: number;
  paidMerchandise: number;
  needed: number;
  remainder: number;
  unlocked: boolean;
  lines: B1g3LineResult[];
};

/** Peptide and blend vials qualify. PX H20 / Supplies never count toward or receive free B1G3 vials. */
export function isB1g3Eligible(sku: string) {
  const match = getOption(sku);
  if (!match) return false;
  return match.product.group !== "Supplies" && match.product.slug !== "px-h20";
}

export function vialsOnLine(sku: string, quantity: number) {
  const match = getOption(sku);
  const pack = match ? vialCount(match.option.pack) : 1;
  return pack * quantity;
}

export function b1g3Progress(eligibleVialCount: number) {
  const count = Math.max(0, eligibleVialCount);
  const freeVialCount = Math.floor(count / 4) * 3;
  const remainder = count % 4;
  const needed = count < 4 ? 4 - count : remainder === 0 ? 0 : 4 - remainder;
  return {
    eligibleVialCount: count,
    freeVialCount,
    remainder,
    needed,
    unlocked: count >= 4,
  };
}

/**
 * Expand eligible peptide lines into individual vials, then discount the
 * lowest-priced `floor(N / 4) * 3` vials to $0.
 */
export function applyB1g3(lines: B1g3LineInput[]): B1g3Quote {
  const expanded: { lineIndex: number; unitPrice: number; order: number }[] = [];
  const lineMeta = lines.map((line) => {
    const vials = vialsOnLine(line.sku, line.quantity);
    const eligible = isB1g3Eligible(line.sku);
    const listTotal = roundMoney(line.listPrice * line.quantity);
    const unitPrice = vials > 0 ? roundMoney(listTotal / vials) : 0;
    return { ...line, vials, eligible, listTotal, unitPrice, freeVials: 0, paidTotal: listTotal };
  });

  let order = 0;
  lineMeta.forEach((line, lineIndex) => {
    if (!line.eligible) return;
    for (let i = 0; i < line.vials; i += 1) {
      expanded.push({ lineIndex, unitPrice: line.unitPrice, order });
      order += 1;
    }
  });

  const progress = b1g3Progress(expanded.length);
  const ranked = [...expanded].sort((left, right) => left.unitPrice - right.unitPrice || left.order - right.order);
  for (const vial of ranked.slice(0, progress.freeVialCount)) {
    lineMeta[vial.lineIndex].freeVials += 1;
  }

  let discount = 0;
  for (const line of lineMeta) {
    if (line.freeVials > 0) {
      const freeAmount = roundMoney(line.unitPrice * line.freeVials);
      line.paidTotal = roundMoney(line.listTotal - freeAmount);
      discount = roundMoney(discount + freeAmount);
    }
  }

  const listMerchandise = roundMoney(lineMeta.reduce((sum, line) => sum + line.listTotal, 0));
  const paidMerchandise = roundMoney(listMerchandise - discount);

  return {
    ...progress,
    discount,
    listMerchandise,
    paidMerchandise,
    lines: lineMeta.map((line) => ({
      sku: line.sku,
      quantity: line.quantity,
      vials: line.vials,
      freeVials: line.freeVials,
      eligible: line.eligible,
      listTotal: line.listTotal,
      paidTotal: line.paidTotal,
    })),
  };
}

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
      lineTotal: roundMoney(listPrice * line.quantity),
      cadence,
      memberEligible: memberDiscountEligible(line.sku),
      freeVials: 0,
      vials: vialsOnLine(line.sku, line.quantity),
    });
  }
  if (!priced.length) return { ok: false as const, error: "Your cart is empty." };

  const b1g3 = applyB1g3(priced.map((line) => ({ sku: line.sku, quantity: line.quantity, listPrice: line.listPrice })));
  for (let index = 0; index < priced.length; index += 1) {
    const free = b1g3.lines[index];
    priced[index].freeVials = free.freeVials;
    priced[index].lineTotal = free.paidTotal;
    priced[index].unitPrice = priced[index].quantity > 0 ? roundMoney(free.paidTotal / priced[index].quantity) : priced[index].listPrice;
  }

  const tier = input.membershipTier ?? "none";
  const listMerchandise = b1g3.listMerchandise;
  const merchandise = b1g3.paidMerchandise;
  const subscribeAmount = roundMoney(
    priced.reduce((sum, line) => {
      if (!line.cadence || line.lineTotal <= 0) return sum;
      const paidUnits = Math.max(0, line.vials - line.freeVials);
      if (paidUnits < 1 || line.vials < 1) return sum;
      const paidShare = line.lineTotal;
      return sum + (paidShare - subscribeUnitPrice(paidShare));
    }, 0),
  );
  const memberRate = membershipRate(tier);
  const membershipAmount = roundMoney(
    priced.reduce((sum, line) => sum + (line.memberEligible ? line.lineTotal * memberRate : 0), 0),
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
    if (winner === "subscribe" && line.cadence && line.lineTotal > 0) {
      line.lineTotal = subscribeUnitPrice(line.lineTotal);
      line.unitPrice = line.quantity > 0 ? roundMoney(line.lineTotal / line.quantity) : line.unitPrice;
    }
    if (winner === "membership" && line.memberEligible && line.lineTotal > 0) {
      line.lineTotal = roundMoney(line.lineTotal * (1 - memberRate));
      line.unitPrice = line.quantity > 0 ? roundMoney(line.lineTotal / line.quantity) : line.unitPrice;
    }
  }
  const subscribeSavings = winner === "subscribe" ? subscribeAmount : 0;
  const membershipSavings = winner === "membership" ? membershipAmount : 0;
  const charged = roundMoney(priced.reduce((sum, line) => sum + line.lineTotal, 0));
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
    listMerchandise,
    b1g3Discount: b1g3.discount,
    freeVialCount: b1g3.freeVialCount,
    eligibleVialCount: b1g3.eligibleVialCount,
    b1g3Needed: b1g3.needed,
    b1g3Unlocked: b1g3.unlocked,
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
