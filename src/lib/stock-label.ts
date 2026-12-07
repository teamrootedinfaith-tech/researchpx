import { getOption } from "@/lib/catalog";
import { unitsFor } from "@/lib/stock";

export function stockLabel(sku: string) {
  const { stockSku } = unitsFor(sku, 1);
  const match = getOption(stockSku) ?? getOption(sku);
  return match ? `${match.product.name} ${match.option.size}` : sku;
}
