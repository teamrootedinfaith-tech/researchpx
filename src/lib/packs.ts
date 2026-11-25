import { catalog, type Option, type Product } from "@/data/catalog";
import { roundMoney } from "@/lib/commerce";

/**
 * Pack discounts, as a fraction off the single-vial catalog price.
 * Edit `off` here. The raw pack total is single × count × (1 − off).
 * Multi-pack prices then floor to a whole dollar, so the charged price is
 * never above that raw total and never above single × count. A raw total
 * that is already a whole dollar stays there, including GHK-Cu at $64.
 *
 * The 2-vial rate is 4/68 so GHK-Cu 50 mg stays $64 for two vials.
 * The 3-vial rate is that number times 15/8, the same step Onyx uses
 * between its 2-vial and 3-vial discounts. The box of 10 uses the 3-vial
 * per-vial rate, which is how that shop prices a box.
 */
export const packLadder = [
  { count: 1, off: 0, label: "1 vial" },
  { count: 2, off: 4 / 68, label: "2 vials" },
  { count: 3, off: (4 / 68) * (15 / 8), label: "3 vials" },
  { count: 10, off: (4 / 68) * (15 / 8), label: "Box of 10" },
] as const;

export function vialCount(pack: string) {
  const box = pack.match(/box of\s+(\d+)/i);
  if (box) return Number(box[1]);
  const count = Number.parseInt(pack, 10);
  return Number.isFinite(count) && count > 0 ? count : 1;
}

/** Whole-dollar pack price. Floors so the discount is never smaller than the ladder. */
export function retailPackPrice(raw: number, singleTimesCount: number) {
  const priced = roundMoney(raw);
  const ceiling = roundMoney(singleTimesCount);
  return Math.min(Math.floor(priced + 1e-6), ceiling);
}

export function packPrice(single: number, count: number, off: number) {
  if (count === 1 || off === 0) return roundMoney(single);
  return retailPackPrice(single * count * (1 - off), single * count);
}

export function baseSku(sku: string) {
  return sku.replace(/__x\d+$/, "");
}

function singles(product: Product) {
  return product.options.filter((option) => vialCount(option.pack) === 1);
}

export function sellableOptions(product: Product): Option[] {
  const options: Option[] = [];
  for (const single of singles(product)) {
    if (single.price == null) {
      options.push(single);
      continue;
    }
    for (const tier of packLadder) {
      if (tier.count === 1) {
        options.push(single);
        continue;
      }
      const explicit = product.options.find(
        (option) => option.size === single.size && vialCount(option.pack) === tier.count,
      );
      options.push({
        sku: explicit?.sku ?? `${single.sku}__x${tier.count}`,
        size: single.size,
        pack: tier.label,
        price: packPrice(single.price, tier.count, tier.off),
        image: explicit?.image ?? single.image,
      });
    }
  }
  return options;
}

export function resolveOption(sku: string) {
  for (const product of catalog) {
    const option = sellableOptions(product).find((item) => item.sku === sku);
    if (option) return { product, option };
  }
  return undefined;
}

export function discountForCount(count: number) {
  return packLadder.find((tier) => tier.count === count)?.off ?? 0;
}
