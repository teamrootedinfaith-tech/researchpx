export const partnerDiscount = 0.1;
export const processingRate = 0.03;
export const percentRate = 0.2;
export const lifetimeRate = 0.25;
export const creditMultiplier = 2;
export const cashMinimumCents = 5000;
export const approvalDays = 14;
export const cookieDays = 60;
export const rewardsTeaser = "15+? Our rewards are dropping soon";

const reserved = new Set(["LAB10", "2027", "NEWYOU"]);

function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}

export function normalizeCode(raw: string) {
  return raw.trim().toUpperCase();
}

export function codeProblem(raw: string, taken = false) {
  const code = normalizeCode(raw);
  if (!/^[A-Z0-9]{4,16}$/.test(code)) return "Use 4 to 16 letters or numbers.";
  if (reserved.has(code) || taken) return "That code is already in use.";
  return "";
}

/** One code applies. A higher discount wins. Discounts are not added together. */
export function bestDiscount(subtotal: number, offers: { code: string; rate: number }[]) {
  let best = { code: "", rate: 0, discount: 0 };
  for (const offer of offers) {
    const discount = roundMoney(subtotal * offer.rate);
    if (discount > best.discount) best = { code: normalizeCode(offer.code), rate: offer.rate, discount };
  }
  return best;
}

export function attributePartner(enteredCode: string, cookieCode: string, partnerCodes: Iterable<string>) {
  const known = new Set([...partnerCodes].map((code) => normalizeCode(code)));
  const entered = normalizeCode(enteredCode);
  const cookie = normalizeCode(cookieCode);
  if (entered && known.has(entered)) return entered;
  if (cookie && known.has(cookie)) return cookie;
  return "";
}

export type SelfReferralInput = {
  partnerUserId: string;
  partnerEmail: string;
  buyerUserId?: string | null;
  buyerEmail: string;
  buyerOwnsCode?: boolean;
};

export function isSelfReferral(input: SelfReferralInput) {
  if (input.buyerOwnsCode) return true;
  if (input.buyerUserId && input.buyerUserId === input.partnerUserId) return true;
  const partnerEmail = input.partnerEmail.trim().toLowerCase();
  const buyerEmail = input.buyerEmail.trim().toLowerCase();
  return Boolean(partnerEmail && buyerEmail && partnerEmail === buyerEmail);
}

export function orderProfitCents(input: { discountedSubtotalCents: number; productCostCents: number | null; shippingCostCents: number | null }) {
  if (input.productCostCents == null) return { pending: true as const, reason: "missing_cost" as const, profitCents: 0 };
  if (input.shippingCostCents == null) return { pending: true as const, reason: "missing_shipping_cost" as const, profitCents: 0 };
  const processing = Math.round(input.discountedSubtotalCents * processingRate);
  const raw = input.discountedSubtotalCents - input.productCostCents - input.shippingCostCents - processing;
  return { pending: false as const, reason: "" as const, profitCents: Math.max(0, raw) };
}

export function percentForCustomers(qualifiedCustomers: number, overrideBps?: number | null) {
  if (overrideBps != null) return overrideBps / 10000;
  return qualifiedCustomers >= 15 ? lifetimeRate : percentRate;
}

export type CommissionDraft = {
  kind: "profit" | "percent";
  rate: number;
  amountCents: number;
  creditCents: number;
  status: "pending_review" | "accruing";
  note: string;
};

export function commissionForOrder(input: {
  orderIndex: number;
  qualifiedCustomers: number;
  discountedSubtotalCents: number;
  productCostCents: number | null;
  shippingCostCents: number | null;
  overrideBps?: number | null;
  asCredit?: boolean;
}): CommissionDraft {
  const scale = input.asCredit ? creditMultiplier : 1;
  if (input.orderIndex <= 3) {
    const profit = orderProfitCents(input);
    if (profit.pending) {
      return { kind: "profit", rate: 0, amountCents: 0, creditCents: 0, status: "pending_review", note: profit.reason };
    }
    return {
      kind: "profit",
      rate: 0,
      amountCents: profit.profitCents,
      creditCents: profit.profitCents * scale,
      status: "accruing",
      note: "",
    };
  }
  const rate = percentForCustomers(input.qualifiedCustomers, input.overrideBps);
  const amount = Math.round(input.discountedSubtotalCents * rate);
  if (input.productCostCents == null) {
    return { kind: "percent", rate, amountCents: amount, creditCents: amount * scale, status: "pending_review", note: "missing_cost" };
  }
  return { kind: "percent", rate, amountCents: amount, creditCents: amount * scale, status: "accruing", note: "" };
}

export type CountedOrder = {
  id: string;
  status: string;
  email: string;
  userId: string | null;
  merchandiseCents: number;
  promoCents: number;
  paymentDiscountCents: number;
  productCostCents: number | null;
};

export type LadderRow = {
  reversed: boolean;
  note: string;
  draft: CommissionDraft | null;
  /** Null when profit cannot be calculated. Otherwise the same cents the partner desk stores. */
  displayCents: number | null;
  tooltip: string;
};

const missingProfitTip = "Product cost or shipping cost is not on file, so profit on this order cannot be calculated.";

/** Same order index, buyer count, and commissionForOrder call the partner desk uses. */
export function commissionDraftsForOrders(input: {
  orders: CountedOrder[];
  partnerUserId: string;
  partnerEmail: string;
  shippingCostCents: number | null;
  overrideBps?: number | null;
  asCredit?: boolean;
}) {
  const rows = new Map<string, LadderRow>();
  let referred = 0;
  const customers = new Set<string>();
  for (const order of input.orders) {
    const self = isSelfReferral({
      partnerUserId: input.partnerUserId,
      partnerEmail: input.partnerEmail,
      buyerUserId: order.userId,
      buyerEmail: order.email,
      buyerOwnsCode: order.userId === input.partnerUserId,
    });
    const refunded = order.status === "refunded" || order.status === "cancelled" || order.status === "canceled";
    if (self || refunded) {
      rows.set(order.id, { reversed: true, note: self ? "self_referral" : "refund", draft: null, displayCents: null, tooltip: "" });
      continue;
    }
    if (order.status !== "paid") continue;
    referred += 1;
    customers.add(order.email.trim().toLowerCase());
    const draft = commissionForOrder({
      orderIndex: referred,
      qualifiedCustomers: customers.size,
      discountedSubtotalCents: paidProductCents(order),
      productCostCents: order.productCostCents,
      shippingCostCents: input.shippingCostCents,
      overrideBps: input.overrideBps,
      asCredit: input.asCredit,
    });
    const missingProfit = draft.kind === "profit" && draft.status === "pending_review";
    rows.set(order.id, {
      reversed: false,
      note: draft.note,
      draft,
      displayCents: missingProfit ? null : input.asCredit ? draft.creditCents : draft.amountCents,
      tooltip: missingProfit ? missingProfitTip : "",
    });
  }
  return { rows, customers: customers.size };
}

export function approvalStatus(input: { status: string; shippedAt: Date | null; now: Date }) {
  if (input.status === "reversed" || input.status === "paid" || input.status === "pending_review" || input.status === "approved") return input.status;
  if (!input.shippedAt) return "accruing";
  const due = input.shippedAt.getTime() + approvalDays * 24 * 60 * 60 * 1000;
  return input.now.getTime() >= due ? "approved" : "accruing";
}

export function reverseFor(reason: "refund" | "self_referral") {
  return { status: "reversed" as const, note: reason };
}

export function ladderProgress(customers: number) {
  const next = customers < 5 ? { at: 5, label: "Free vial, fulfilled by admin" } : customers < 9 ? { at: 9, label: "$100 ResearchPX store credit" } : customers < 15 ? { at: 15, label: "25% for life" } : null;
  return {
    customers,
    rate: percentForCustomers(customers),
    vial: customers >= 5,
    credit100: customers >= 9,
    lifetime: customers >= 15,
    teaser: rewardsTeaser,
    next,
    progress: next ? Math.min(1, customers / next.at) : 1,
  };
}

export function captionsFor(code: string) {
  const token = normalizeCode(code);
  return [
    `ResearchPX lists reference-grade compounds, and a COA is available on request. Partner code ${token} takes 10% off the product subtotal. Research use only.`,
    `The catalog includes PX 3-RT, GHK-Cu, and PX H20. Certificates are available on request. Code ${token}. I am a ResearchPX partner.`,
    `I point labs to ResearchPX because a certificate is available on request for each product. Code ${token} is 10% off products. Research use only. 21+.`,
    `Restocking reference compounds is easier when you can request the COA. My partner code is ${token}.`,
    `No medical claims from me. These are research materials, not for human or veterinary use. If your lab orders, ${token} is my code.`,
  ];
}

export function paidProductCents(input: { merchandiseCents: number; promoCents: number; paymentDiscountCents: number }) {
  return Math.max(0, input.merchandiseCents - input.promoCents - input.paymentDiscountCents);
}

export type LedgerRow = {
  id: string;
  orderNumber: string;
  status: string;
  kind: string;
  amountCents: number;
  creditCents: number;
  note: string;
  createdAt: string;
};

export type PartnerView = {
  preview: boolean;
  name: string;
  code: string;
  active: boolean;
  suspended: boolean;
  payableCents: number;
  accruingCents: number;
  paidCents: number;
  customers: number;
  clicks: number;
  conversions: number;
  range: "7" | "30" | "90" | "all";
  ledger: LedgerRow[];
  payoutMethod: string;
  payoutDetail: string;
  termsAccepted: boolean;
  captions: string[];
  link: string;
  vialReward: string;
  creditReward: string;
};

/**
 * Dollar estimate for the percent orders only.
 * Buyers are counted in order. Each buyer places ordersPerBuyer orders,
 * or one order each when only paidOrders is passed.
 * The first three orders pay profit instead, and that profit is omitted
 * because it depends on recorded product and shipping costs.
 * Once 15 buyers are counted, later percent orders use the 25% rate.
 */
export function estimatePartnerEarnings(input: { paidOrders?: number; buyers?: number; ordersPerBuyer?: number; averageDiscountedSubtotalCents: number }) {
  const perBuyer = Math.max(1, Math.floor(input.ordersPerBuyer ?? 1));
  const buyers = Math.max(0, Math.floor(input.buyers ?? input.paidOrders ?? 0));
  const subtotal = Math.max(0, Math.round(input.averageDiscountedSubtotalCents));
  let customers = 0;
  let orderIndex = 0;
  let percentCents = 0;
  let ordersAt20 = 0;
  let ordersAt25 = 0;
  let profitOrders = 0;
  for (let buyer = 1; buyer <= buyers; buyer += 1) {
    customers += 1;
    for (let order = 1; order <= perBuyer; order += 1) {
      orderIndex += 1;
      if (orderIndex <= 3) {
        profitOrders += 1;
        continue;
      }
      const rate = percentForCustomers(customers);
      percentCents += Math.round(subtotal * rate);
      if (rate >= lifetimeRate) ordersAt25 += 1;
      else ordersAt20 += 1;
    }
  }
  return {
    paidOrders: orderIndex,
    distinctCustomers: customers,
    profitOrders,
    ordersAt20,
    ordersAt25,
    percentCents,
    averageDiscountedSubtotalCents: subtotal,
  };
}

export function medianPrice(prices: number[]) {
  const sorted = prices.filter((price) => Number.isFinite(price) && price > 0).sort((left, right) => left - right);
  if (!sorted.length) return 0;
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2) return sorted[mid];
  return roundMoney((sorted[mid - 1] + sorted[mid]) / 2);
}

export function discountedProductSubtotal(listPrice: number) {
  const discount = roundMoney(listPrice * partnerDiscount);
  return roundMoney(Math.max(0, listPrice - discount));
}

export function cleanHandle(raw: string) {
  return raw.trim().replace(/^@/, "").replace(/[^\w.]/g, "").slice(0, 30);
}
