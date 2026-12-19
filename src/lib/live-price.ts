import { getOption, vialCount } from "@/lib/catalog";
import { discountForCount, packPrice } from "@/lib/packs";

function ownDollars(dollars: Record<string, number> | undefined, sku: string) {
  const value = dollars?.[sku];
  return value != null && Number.isFinite(value) && value > 0 ? value : null;
}

/**
 * Single vials use the Pricing tab price when one is set.
 * A pack is computed from that live single-vial price with the existing pack ladder,
 * unless the pack SKU itself has a lower Pricing tab price.
 */
export function liveListPrice(sku: string, codePrice: number | null, dollars: Record<string, number> | undefined) {
  const own = ownDollars(dollars, sku);
  const match = getOption(sku);
  const vials = match ? vialCount(match.option.pack) : 1;
  if (vials <= 1) return own ?? codePrice;
  const single = match?.product.options.find(
    (item) => item.size === match.option.size && vialCount(item.pack) === 1 && item.price != null,
  );
  const singleLive = single ? (ownDollars(dollars, single.sku) ?? single.price) : null;
  const computed = singleLive != null ? packPrice(singleLive, vials, discountForCount(vials)) : codePrice;
  if (own != null && computed != null && own + 0.001 < computed) return own;
  return computed ?? own;
}
