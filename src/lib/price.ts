function toCents(price: number) {
  return Math.round(price * 100);
}

/** Dollars from the server override map, otherwise the catalog price. */
export function quotedListPrice(codePrice: number | null, overrideDollars: number | undefined) {
  if (overrideDollars != null && Number.isFinite(overrideDollars) && overrideDollars > 0) return overrideDollars;
  return codePrice;
}

/** Product subtotal quoteCart charges before discounts, using the override when one is passed. */
export function merchandiseFromOverride(codePrice: number, quantity: number, overrideDollars: number | undefined) {
  const list = quotedListPrice(codePrice, overrideDollars);
  if (list == null) return null;
  return Math.round(list * quantity * 100) / 100;
}

/** Override wins when it is a positive cent amount. Otherwise the catalog price stands. */
export function effectivePrice(codePrice: number | null, overrideCents: number | null | undefined) {
  if (overrideCents != null && Number.isInteger(overrideCents) && overrideCents > 0) return overrideCents / 100;
  return codePrice;
}

export function dollarOverrides(overrides: Record<string, number>) {
  const prices: Record<string, number> = {};
  for (const [sku, cents] of Object.entries(overrides)) {
    if (Number.isInteger(cents) && cents > 0) prices[sku] = cents / 100;
  }
  return prices;
}

export function parseSellingPrice(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false as const, error: "Price must be a positive number." };
  const dollars = Number(trimmed);
  if (!Number.isFinite(dollars) || dollars <= 0) return { ok: false as const, error: "Price must be a positive number." };
  const cents = Math.round(dollars * 100);
  if (cents < 1) return { ok: false as const, error: "Price must be a positive number." };
  return { ok: true as const, cents };
}

/** A submitted price that matches the catalog price does not freeze an override. */
export function overrideToStore(codePrice: number | null, cents: number) {
  if (codePrice != null && cents === toCents(codePrice)) return null;
  return cents;
}
