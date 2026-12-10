import { prisma } from "@/lib/db";
import { catalog } from "@/data/catalog";
import { stockLabel } from "@/lib/stock-label";
import { stockIssue, unitsBySku, type StockLine } from "@/lib/stock";

type StockTx = {
  inventoryItem: {
    updateMany: (args: {
      where: { sku: string; onHand: { gte: number } };
      data: { onHand: { decrement: number } };
    }) => Promise<{ count: number }>;
  };
};

export function pricedSkus() {
  return catalog.flatMap((product) => product.options.filter((option) => option.price != null).map((option) => option.sku));
}

export async function loadPriceOverrides() {
  const rows = await prisma.inventoryItem.findMany({ select: { sku: true, priceCents: true } });
  const prices: Record<string, number> = {};
  for (const row of rows) {
    if (row.priceCents != null && row.priceCents > 0) prices[row.sku] = row.priceCents;
  }
  return prices;
}

export async function loadCompareAt() {
  const rows = await prisma.inventoryItem.findMany({ select: { sku: true, compareAtCents: true } });
  const compareAt: Record<string, number> = {};
  for (const row of rows) {
    if (row.compareAtCents != null) compareAt[row.sku] = row.compareAtCents;
  }
  return compareAt;
}

export async function loadOnHand() {
  const rows = await prisma.inventoryItem.findMany({ select: { sku: true, onHand: true } });
  const counts: Record<string, number> = {};
  for (const sku of pricedSkus()) counts[sku] = 0;
  for (const row of rows) counts[row.sku] = row.onHand;
  return counts;
}

export function normalizeStockLines(value: unknown): StockLine[] {
  if (!Array.isArray(value)) return [];
  const lines: StockLine[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const sku = (item as { sku?: unknown }).sku;
    const quantity = (item as { quantity?: unknown }).quantity;
    if (typeof sku !== "string" || !sku) continue;
    if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > 99) continue;
    lines.push({ sku, quantity: quantity as number, label: stockLabel(sku) });
  }
  return lines;
}

export async function stockErrorFor(lines: StockLine[]) {
  return stockIssue(lines, await loadOnHand());
}

/** Subtracts paid units once. A shortfall leaves the row unchanged instead of going negative. */
export async function decrementPaidStock(tx: StockTx, lines: { sku: string; quantity: number }[]) {
  for (const [sku, units] of unitsBySku(lines)) {
    if (units < 1) continue;
    await tx.inventoryItem.updateMany({
      where: { sku, onHand: { gte: units } },
      data: { onHand: { decrement: units } },
    });
  }
}
