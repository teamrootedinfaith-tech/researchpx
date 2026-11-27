/** Public commerce settings. */

export const freeShippingThreshold = 200;

export const shippingMethods = [
  {
    id: "two-day",
    label: "Express 2-Day Shipping",
    detail: "Tracked.",
    price: 24.95,
  },
  {
    id: "ground",
    label: "Standard tracked",
    detail: "Tracked ground.",
    price: 9.95,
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

/** Sample code the owner should replace or remove. Ten percent off merchandise. */
export const promoCodes: Record<string, number> = {
  LAB10: 0.1,
};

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
