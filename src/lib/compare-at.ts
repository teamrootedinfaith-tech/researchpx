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
