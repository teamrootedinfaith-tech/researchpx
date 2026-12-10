export type InventorySource = {
  name: string;
  listed: boolean;
  options: { sku: string; size: string; pack: string; price: number | null }[];
};

export type InventorySaved = {
  sku: string;
  onHand: number;
  lowStockThreshold: number;
  compareAtCents?: number | null;
  priceCents?: number | null;
};

export type InventoryLot = { lot: string; coaPath: string };

export function isLowStock(onHand: number, threshold: number) {
  return onHand === 0 || onHand <= threshold;
}

export function sellableSkuSet(products: InventorySource[]) {
  return new Set(products.flatMap((product) => product.options.filter((option) => option.price != null).map((option) => option.sku)));
}

export function inventoryRows(products: InventorySource[], saved: InventorySaved[], lotFor: (sku: string) => InventoryLot) {
  const bySku = new Map(saved.map((row) => [row.sku, row]));
  const rows = [];
  for (const product of products) {
    for (const option of product.options) {
      if (option.price == null) continue;
      const item = bySku.get(option.sku);
      const onHand = item?.onHand ?? 0;
      const threshold = item?.lowStockThreshold ?? 5;
      const lot = lotFor(option.sku);
      rows.push({
        name: product.name,
        sku: option.sku,
        size: option.size,
        pack: option.pack,
        listed: product.listed,
        lot: lot.lot,
        coaOnFile: Boolean(lot.coaPath),
        onHand,
        threshold,
        price: option.price,
        priceCents: item?.priceCents ?? null,
        compareAtCents: item?.compareAtCents ?? null,
        low: isLowStock(onHand, threshold),
      });
    }
  }
  rows.sort((a, b) => a.name.localeCompare(b.name) || a.sku.localeCompare(b.sku));
  return rows;
}
