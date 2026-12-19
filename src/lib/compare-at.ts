/** Compare-at is display only. Checkout still charges the real price. */
export function priceCents(price: number) {
  return Math.round(price * 100);
}

export function compareSavings(price: number, compareAtCents: number | null | undefined) {
  if (compareAtCents == null) return null;
  const current = priceCents(price);
  if (!Number.isInteger(compareAtCents) || compareAtCents <= current) return null;
  return {
    compareCents: compareAtCents,
    saved: (compareAtCents - current) / 100,
    percent: Math.round(((compareAtCents - current) / compareAtCents) * 100),
  };
}

/** Same discount percent as the base vial, applied to a pack price. */
export function scaledCompareCents(price: number, basePrice: number, baseCompareCents: number | null | undefined) {
  const base = compareSavings(basePrice, baseCompareCents);
  if (!base || base.percent <= 0) return null;
  return Math.round((price * 100) / (1 - base.percent / 100));
}

/** Direct compare-at when it is above the selling price. A pack uses units times the single-vial compare-at. */
export function resolveCompareCents(input: {
  price: number;
  compareAtCents?: number | null;
  basePrice?: number | null;
  baseCompareAtCents?: number | null;
  units?: number;
}) {
  const units = input.units && input.units > 1 ? input.units : 1;
  const own = units > 1 && input.compareAtCents === input.baseCompareAtCents ? null : input.compareAtCents;
  const direct = compareSavings(input.price, own);
  if (direct) return direct.compareCents;
  if (units > 1 && input.baseCompareAtCents != null) {
    const multiplied = input.baseCompareAtCents * units;
    return compareSavings(input.price, multiplied)?.compareCents ?? null;
  }
  if (input.basePrice == null) return null;
  return scaledCompareCents(input.price, input.basePrice, input.baseCompareAtCents);
}

export function parseCompareAt(price: number | null, raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true as const, cents: null as number | null };
  const dollars = Number(trimmed);
  if (!Number.isFinite(dollars) || dollars <= 0) {
    return { ok: false as const, error: "Compare-at must be blank or a price greater than the selling price." };
  }
  const cents = Math.round(dollars * 100);
  if (price == null || cents <= priceCents(price)) {
    return { ok: false as const, error: "Compare-at must be blank or greater than the price." };
  }
  return { ok: true as const, cents };
}
