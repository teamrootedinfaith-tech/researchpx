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
 * between its 2-vial and 3-vial discounts. A box of 10 is 15% off the
 * single-vial price. GHK-Cu 50 mg is $289 for the box, $28.90 a vial.
 *
 * TB-500 10 mg and Selank 5 mg do not sell a box. At their cost, a 15%
 * case plus free shipping and the bank discount would leave no margin.
 */
export const packLadder = [
  { count: 1, off: 0, label: "1 vial" },
  { count: 2, off: 4 / 68, label: "2 vials" },
  { count: 3, off: (4 / 68) * (15 / 8), label: "3 vials" },
  { count: 10, off: 0.15, label: "Box of 10" },
] as const;

/** Single-vial SKUs that keep 1, 2, and 3 vial packs and do not sell a box. */
const noCaseSkus = new Set(["TB-500_10mg", "Selank_5mg"]);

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
      if (tier.count === 10 && noCaseSkus.has(single.sku)) continue;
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
  const packed = /^(.*)__x(\d+)$/.exec(sku);
  if (!packed) return undefined;
  const count = Number(packed[2]);
  if (!Number.isFinite(count) || count < 2) return undefined;
  for (const product of catalog) {
    const single = product.options.find((item) => item.sku === packed[1] && vialCount(item.pack) === 1);
    if (!single) continue;
    const match = sellableOptions(product).find((item) => item.size === single.size && vialCount(item.pack) === count);
    if (match) return { product, option: { ...match, sku } };
  }
  return undefined;
}

export function discountForCount(count: number) {
  return packLadder.find((tier) => tier.count === count)?.off ?? 0;
}
