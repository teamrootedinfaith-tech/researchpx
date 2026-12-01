/** Public commerce settings. */

export const freeShippingThreshold = 200;

export const shippingMethodName = "Coldpack Fedex 2 Day Shipping";

export const shippingMethods = [
  {
    id: "two-day",
    label: shippingMethodName,
    detail: "Tracked.",
    price: 24.95,
  },
  {
    id: "ground",
    label: shippingMethodName,
    detail: "Tracked.",
    price: 19.95,
  },
] as const;

export type ShippingMethodId = (typeof shippingMethods)[number]["id"];

/** Bank transfer and crypto. Applied to merchandise after any promo, not to shipping. */
export const manualPaymentDiscount = 0.08;

export const researchPurposes = [
  "In-vitro laboratory assay",
  "Analytical identity or purity testing",
  "Method development",
  "Stability study",
  "Teaching laboratory",
  "Other laboratory research",
] as const;

/** Rates are fractions of the cart subtotal. Codes are matched after trim and uppercase. */
export const promoCodes: Record<string, number> = {
  LAB10: 0.1,
  "2027": 0.25,
};

export function applyPromo(subtotal: number, rawCode: string) {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: true as const, code: "", discount: 0, total: roundMoney(subtotal) };
  const rate = promoCodes[code];
  if (rate == null) return { ok: false as const, error: "That promo code is not valid." };
  const discount = roundMoney(subtotal * rate);
  return { ok: true as const, code, discount, total: roundMoney(subtotal - discount) };
}

/** Hook only. Not shown or charged until the owner turns it on and sets a rate. */
export const shippingProtectionHook = {
  enabled: false as const,
  label: "Package protection",
};

/** Hook only. Points are not awarded until a rewards program exists. */
export const rewardsHook = {
  enabled: false as const,
  pointsPerDollar: 1,
};

/** Orders at the threshold, and every Founder order, ship free on both methods. */
export function qualifiesForFreeExpress(merchandiseAfterPromo: number, founder = false) {
  return founder || merchandiseAfterPromo >= freeShippingThreshold;
}

export function shippingQuote(merchandiseAfterPromo: number, methodId: string, options?: { founder?: boolean }) {
  const method = shippingMethods.find((item) => item.id === methodId) ?? shippingMethods[0];
  const freeExpress = qualifiesForFreeExpress(merchandiseAfterPromo, options?.founder === true);
  return { method, price: freeExpress ? 0 : method.price, freeExpress };
}

export function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}

export function toCents(amount: number) {
  return Math.round(amount * 100);
}
