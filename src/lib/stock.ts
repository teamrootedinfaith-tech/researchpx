export type StockLine = { sku: string; quantity: number; label?: string };

/** How many inventory units one cart line consumes. A derived pack (`sku__x3`) draws from the single-vial row. */
export function unitsFor(sku: string, quantity: number) {
  const packed = /^(.*)__x(\d+)$/.exec(sku);
  if (packed) {
    const count = Number(packed[2]);
    return { stockSku: packed[1], units: (Number.isFinite(count) && count > 0 ? count : 1) * quantity };
  }
  return { stockSku: sku, units: quantity };
}

export function unitsBySku(lines: { sku: string; quantity: number }[]) {
  const need = new Map<string, number>();
  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity < 1) continue;
    const { stockSku, units } = unitsFor(line.sku, line.quantity);
    need.set(stockSku, (need.get(stockSku) ?? 0) + units);
  }
  return need;
}

/** Missing rows count as zero. Returns the first problem, or null when every line fits. */
export function stockIssue(lines: StockLine[], onHand: Record<string, number>) {
  const labels = new Map<string, string>();
  for (const line of lines) {
    const { stockSku } = unitsFor(line.sku, 1);
    if (!labels.has(stockSku)) labels.set(stockSku, line.label?.trim() || stockSku);
  }
  for (const [sku, units] of unitsBySku(lines)) {
    const have = onHand[sku] ?? 0;
    const label = labels.get(sku) || sku;
    if (have <= 0) return `${label} is out of stock.`;
    if (units > have) return `Only ${have} of ${label} ${have === 1 ? "is" : "are"} available.`;
  }
  return null;
}

export function isOutOfStock(onHand: number | undefined) {
  return (onHand ?? 0) <= 0;
}
