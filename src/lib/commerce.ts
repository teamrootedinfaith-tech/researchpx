/** Public commerce settings. */

export const freeShippingThreshold = 200;

export const priorityShippingName = "2–3 Day Priority Shipping";
export const overnightShippingName = "Overnight Shipping";
export const overnightShippingDetail = "Orders before 2 PM EST Mon–Fri, 12 PM EST Sat–Sun";

/** Historical label for orders placed before the two-method change. */
export const shippingMethodName = priorityShippingName;

export const shippingMethods = [
  {
    id: "priority",
    label: priorityShippingName,
    detail: "Tracked. Free on orders $200+ and on Founder orders.",
    price: 9.99,
    freeEligible: true,
    recommended: true,
  },
  {
    id: "overnight",
    label: overnightShippingName,
    detail: overnightShippingDetail,
    price: 29.99,
    freeEligible: false,
    recommended: false,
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
  NEWYOU: 0.25,
};

const retiredPromoCodes = new Set(["2027"]);

export function applyPromo(subtotal: number, rawCode: string, extraRates?: Record<string, number>) {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: true as const, code: "", discount: 0, total: roundMoney(subtotal) };
  if (retiredPromoCodes.has(code)) return { ok: false as const, error: "That promo code is not valid." };
  const rate = promoCodes[code] ?? extraRates?.[code];
  if (rate == null) return { ok: false as const, error: "That promo code is not valid." };
  const discount = roundMoney(subtotal * rate);
  return { ok: true as const, code, discount, total: roundMoney(subtotal - discount) };
}

/** Optional coverage. Off until a provider is chosen. The server charges it only when enabled. */
export const shippingProtectionHook = {
  enabled: false as const,
  label: "Shipping Protection",
  detail: "Optional coverage for parcels lost, stolen, or damaged in transit.",
  price: 2.35,
};

/** Hook only. Points are not awarded until a rewards program exists. */
export const rewardsHook = {
  enabled: false as const,
  pointsPerDollar: 1,
};

/** Orders at the threshold, and every Founder order, qualify for free Priority Shipping. Overnight stays paid. */
export function qualifiesForFreeExpress(merchandiseAfterPromo: number, founder = false) {
  return founder || merchandiseAfterPromo >= freeShippingThreshold;
}

export function shippingMethodLabel(methodId: string) {
  return shippingMethods.find((item) => item.id === methodId)?.label ?? (methodId === "coldpack" ? "Coldpack Fedex 2 Day Shipping" : methodId);
}

export function shippingQuote(merchandiseAfterPromo: number, methodId: string, options?: { founder?: boolean }) {
  const method = shippingMethods.find((item) => item.id === methodId) ?? shippingMethods[0];
  const freeExpress = qualifiesForFreeExpress(merchandiseAfterPromo, options?.founder === true);
  const free = method.freeEligible && freeExpress;
  return { method, price: free ? 0 : method.price, freeExpress, free };
}

const arrivalWeekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const arrivalMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function easternParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
    weekday: "short",
  }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: Number(value("year")),
    month: Number(value("month")),
    day: Number(value("day")),
    hour: Number(value("hour")) % 24,
    weekday: value("weekday"),
  };
}

function utcDay(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month - 1, day));
}

function isBusinessDay(date: Date) {
  const day = date.getUTCDay();
  return day !== 0 && day !== 6;
}

function nextBusinessDay(date: Date) {
  const next = new Date(date);
  while (!isBusinessDay(next)) next.setUTCDate(next.getUTCDate() + 1);
  return next;
}

function addBusinessDays(date: Date, count: number) {
  const next = new Date(date);
  let left = count;
  while (left > 0) {
    next.setUTCDate(next.getUTCDate() + 1);
    if (isBusinessDay(next)) left -= 1;
  }
  return next;
}

/** First business day the order can leave, using the Eastern cutoff. */
export function shipDay(now = new Date()) {
  const parts = easternParts(now);
  const start = utcDay(parts.year, parts.month, parts.day);
  const weekend = parts.weekday === "Sat" || parts.weekday === "Sun";
  const cutoff = weekend ? 12 : 14;
  if (isBusinessDay(start) && parts.hour >= cutoff) start.setUTCDate(start.getUTCDate() + 1);
  return nextBusinessDay(start);
}

function formatArrival(date: Date) {
  return `${arrivalWeekdays[date.getUTCDay()]}, ${arrivalMonths[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

export function arrivalFor(methodId: string, now = new Date()) {
  const start = shipDay(now);
  const overnight = methodId === "overnight";
  const first = addBusinessDays(start, overnight ? 1 : 2);
  const last = overnight ? first : addBusinessDays(start, 3);
  return {
    arrives: `Arrives ${formatArrival(first)}`,
    estimate: overnight ? formatArrival(first) : `${formatArrival(first)} – ${formatArrival(last)}`,
  };
}

export function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}

export function toCents(amount: number) {
  return Math.round(amount * 100);
}
