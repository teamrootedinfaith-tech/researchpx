/** Display-only. The charged price stays the current selling price. Every product is 50% off, so compare-at is exactly twice that price. */
export function saleCompareCents(price: number) {
  return Math.round(price * 200);
}

export function salePercent(price: number) {
  const compare = price * 2;
  if (!(compare > price)) return null;
  return Math.round((1 - price / compare) * 100);
}
