import { catalog, type Option, type Product } from "@/data/catalog";
import { getOption, isListed, moneyExact, packSavings, vialCount } from "@/lib/catalog";
import { sellableOptions } from "@/lib/packs";
import { freeShippingThreshold, roundMoney } from "@/lib/commerce";
import { isStocked } from "@/lib/stocked";

export type CartOffer = {
  id: string;
  product: Product;
  options: Option[];
  reason: string;
  detail: string;
  /** Pack offers replace the single vial already in the cart. */
  replaceSku?: string;
};

type Bag = Record<string, number>;

function namesMatch(left: string, right: string) {
  const a = left.toLowerCase();
  const b = right.toLowerCase();
  if (a.includes(b) || b.includes(a)) return true;
  const tokens = (value: string) => value.toLowerCase().split(/[^a-z0-9+]+/).filter((token) => token.length > 2);
  const rightTokens = new Set(tokens(right));
  return tokens(left).some((token) => rightTokens.has(token));
}

function pricedOptions(product: Product, bag: Bag) {
  return product.options.filter((option) => option.price != null && vialCount(option.pack) === 1 && !bag[option.sku]);
}

function labeledAmount(size: string) {
  const numbers = [...size.matchAll(/(\d+(?:\.\d+)?)/g)].map((match) => Number(match[1]));
  if (!numbers.length) return null;
  return numbers.reduce((total, value) => total + value, 0);
}

function unitWord(size: string) {
  if (/ml/i.test(size)) return "mL";
  if (/mg/i.test(size)) return "mg";
  return "unit";
}

function lines(bag: Bag) {
  return Object.entries(bag)
    .map(([sku, quantity]) => {
      const match = getOption(sku);
      if (!match || match.option.price == null || quantity < 1) return null;
      return { ...match, quantity };
    })
    .filter((line): line is NonNullable<typeof line> => line != null);
}

function productMatches(product: Product, label: string) {
  return namesMatch(product.name, label) || product.components.some((component) => namesMatch(component, label));
}

export function cartOffers(bag: Bag): CartOffer[] {
  const cartLines = lines(bag);
  if (!cartLines.length) return [];
  const slugs = new Set(cartLines.map((line) => line.product.slug));
  const offers: CartOffer[] = [];
  const seen = new Set<string>();

  function push(offer: CartOffer) {
    if (seen.has(offer.id) || !offer.options.length) return;
    seen.add(offer.id);
    offers.push(offer);
  }

  for (const line of cartLines) {
    if (line.quantity !== 1 || line.option.price == null) continue;
    const current = vialCount(line.option.pack);
    const next = sellableOptions(line.product)
      .filter((option) => option.size === line.option.size && option.price != null && !bag[option.sku])
      .filter((option) => vialCount(option.pack) > current)
      .sort((a, b) => vialCount(a.pack) - vialCount(b.pack))[0];
    if (!next || next.price == null) continue;
    const saved = packSavings(line.product, next);
    if (!saved) continue;
    const vials = vialCount(next.pack);
    push({
      id: `pack-${next.sku}`,
      product: line.product,
      options: [next],
      reason: "Next pack",
      detail: `${next.pack} is ${moneyExact(next.price)}, ${moneyExact(next.price / vials)} per vial. ${vials} single vials are ${moneyExact(next.price + saved)}.`,
      replaceSku: line.option.sku,
    });
  }

  for (const line of cartLines) {
    const amount = labeledAmount(line.option.size);
    if (!amount || line.option.price == null) continue;
    const unit = unitWord(line.option.size);
    const currentRate = line.option.price / amount;
    const larger = line.product.options
      .filter((option) => option.price != null && !bag[option.sku] && option.pack === line.option.pack)
      .map((option) => ({ option, amount: labeledAmount(option.size) }))
      .filter((item): item is { option: Option; amount: number } => item.amount != null && item.amount > amount)
      .filter((item) => item.option.price! / item.amount < currentRate - 0.009)
      .sort((a, b) => a.amount - b.amount);
    const next = larger[0];
    if (!next) continue;
    push({
      id: `size-${next.option.sku}`,
      product: line.product,
      options: [next.option],
      reason: "Larger size",
      detail: `${next.option.size} is ${moneyExact(next.option.price!)}, ${moneyExact(next.option.price! / next.amount)} per labeled ${unit}. The ${line.option.size} vial in the cart is ${moneyExact(currentRate)} per labeled ${unit}.`,
    });
  }

  const blends = catalog
    .filter((product) => product.group === "Blends" && !slugs.has(product.slug))
    .map((product) => ({
      product,
      overlap: product.components.filter((component) => cartLines.some((line) => productMatches(line.product, component))),
    }))
    .filter((item) => item.overlap.length > 0 && pricedOptions(item.product, bag).length > 0)
    .sort((a, b) => b.overlap.length - a.overlap.length || a.product.name.localeCompare(b.product.name));

  const blend = blends[0];
  if (blend) {
    push({
      id: `blend-${blend.product.slug}`,
      product: blend.product,
      options: pricedOptions(blend.product, bag),
      reason: "One-vial blend",
      detail: `Lists ${blend.overlap.join(", ")}. Those names are already in the cart as separate vials.`,
    });
  }

  if (offers.length < 4) {
    const companions = catalog.filter(
      (product) =>
        isListed(product) &&
        product.group !== "Blends" &&
        product.group !== "Supplies" &&
        !slugs.has(product.slug) &&
        pricedOptions(product, bag).length > 0 &&
        blends.some((item) => item.product.components.some((component) => productMatches(product, component))),
    );
    const companion = companions[0];
    if (companion) {
      const option = pricedOptions(companion, bag)[0];
      push({
        id: `companion-${companion.slug}`,
        product: companion,
        options: [option],
        reason: "Separate vial",
        detail: `${companion.name} is named on a blend that overlaps this cart. It is its own vial.`,
      });
    }
  }

  return offers.slice(0, 4);
}

export type DrawerUpsell = {
  sku: string;
  slug: string;
  name: string;
  size: string;
  price: number;
  image: string;
};

/**
 * Single-unit companions for the Frequently added carousel.
 * PX H20 is a separate cart cell, not a card in this list.
 * Only stocked.ts listings qualify. Hidden, unpriced, and unstocked products never do.
 */
const drawerUpsellOrder: Array<{ slug: string; size: string }> = [
  { slug: "nad-plus", size: "500 mg" },
  { slug: "px-2-tz", size: "10 mg" },
  { slug: "glow", size: "70 mg" },
  { slug: "klow", size: "80 mg" },
  { slug: "wolverine", size: "10 mg" },
  { slug: "ghk-cu", size: "50 mg" },
  { slug: "px-3-rt", size: "10 mg" },
];

function slugsInCart(skus: Iterable<string>) {
  const slugs = new Set<string>();
  for (const sku of skus) {
    const match = getOption(sku);
    if (match) slugs.add(match.product.slug);
  }
  return slugs;
}

function singleUnits(product: Product) {
  return sellableOptions(product).filter((option) => option.price != null && vialCount(option.pack) === 1);
}

function singleUnit(product: Product, preferredSize?: string) {
  const singles = singleUnits(product);
  if (!singles.length) return null;
  if (preferredSize) {
    const preferred = singles.find((option) => option.size === preferredSize);
    if (preferred) return preferred;
  }
  return singles[0] ?? null;
}

export function drawerUpsells(skusInCart: Iterable<string>, limit = 8): DrawerUpsell[] {
  const present = slugsInCart(skusInCart);
  const picks: DrawerUpsell[] = [];
  const seen = new Set<string>();

  function push(product: Product, preferredSize?: string) {
    if (product.group === "Supplies") return;
    if (picks.length >= limit || seen.has(product.slug) || present.has(product.slug) || !isListed(product) || !isStocked(product.slug)) return;
    const option = singleUnit(product, preferredSize);
    if (!option || option.price == null) return;
    seen.add(product.slug);
    picks.push({
      sku: option.sku,
      slug: product.slug,
      name: product.name,
      size: option.size,
      price: option.price,
      image: option.image,
    });
  }

  for (const entry of drawerUpsellOrder) {
    const product = catalog.find((item) => item.slug === entry.slug);
    if (product) push(product, entry.size);
  }
  for (const product of catalog) {
    if (picks.length >= limit) break;
    push(product);
  }
  return picks;
}

/** Prefer the listed size when it is in stock; otherwise the first in-stock single vial. */
export function inStockDrawerUpsell(
  item: DrawerUpsell,
  outOfStock: (sku: string) => boolean,
): DrawerUpsell | null {
  if (!outOfStock(item.sku)) return item;
  const product = catalog.find((entry) => entry.slug === item.slug);
  if (!product) return null;
  const option = singleUnits(product).find((entry) => entry.price != null && !outOfStock(entry.sku));
  if (!option || option.price == null) return null;
  return { ...item, sku: option.sku, size: option.size, price: option.price, image: option.image };
}

export type H20CartOption = {
  sku: string;
  size: string;
  price: number;
  image: string;
};

export type H20CartUpsell = {
  name: string;
  kind: string;
  options: H20CartOption[];
};

/** Dedicated PX H20 cell. Hidden when the bag is empty, supplies-only, or already includes PX H20. */
export function h20CartUpsell(skus: Iterable<string>): H20CartUpsell | null {
  const present = [...skus].map((sku) => getOption(sku)).filter((match) => match != null);
  const hasResearch = present.some((match) => match.product.group !== "Supplies");
  const hasWater = present.some((match) => match.product.slug === "px-h20");
  if (!hasResearch || hasWater) return null;
  const water = catalog.find((product) => product.slug === "px-h20" && isListed(product));
  if (!water) return null;
  const singles = water.options.filter((option) => option.price != null && vialCount(option.pack) === 1);
  const three = singles.find((option) => option.size === "3 mL");
  const ordered = three ? [three, ...singles.filter((option) => option.sku !== three.sku)] : singles;
  if (!ordered.length || ordered.some((option) => option.price == null)) return null;
  return {
    name: water.name,
    kind: water.kind,
    options: ordered.map((option) => ({
      sku: option.sku,
      size: option.size,
      price: option.price as number,
      image: option.image,
    })),
  };
}

export function shippingHint(_bag: Bag, subtotal: number) {
  const gap = roundMoney(freeShippingThreshold - subtotal);
  if (gap <= 0) return "This cart qualifies for Free 2–3 Day Priority Shipping.";
  return `Add ${moneyExact(gap)} more for Free 2–3 Day Priority Shipping.`;
}
