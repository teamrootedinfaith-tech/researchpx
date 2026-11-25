import { catalog, type Option, type Product } from "@/data/catalog";
import { getOption, moneyExact, packSavings, vialCount } from "@/lib/catalog";
import { sellableOptions } from "@/lib/packs";
import { freeShippingThreshold, roundMoney } from "@/lib/commerce";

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
    seen.add(offer.product.slug + offer.reason);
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
      reason: "Pack upgrade",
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
      reason: "Larger labeled size",
      detail: `${next.option.size} is ${moneyExact(next.option.price!)}, ${moneyExact(next.option.price! / next.amount)} per labeled ${unit}. The ${line.option.size} vial in the cart is ${moneyExact(currentRate)} per labeled ${unit}.`,
    });
  }

  const lyophilized = cartLines.some((line) => line.product.group !== "Supplies");
  const water = catalog.find((product) => product.slug === "bacteriostatic-water");
  if (lyophilized && water && !slugs.has(water.slug)) {
    push({
      id: "diluent",
      product: water,
      options: pricedOptions(water, bag),
      reason: "Laboratory diluent",
      detail: "Sold separately. Not included with the lyophilized vials in this cart.",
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
      reason: "Named components in one vial",
      detail: `This blend lists ${blend.overlap.join(", ")}. Those names are already on a separate item in the cart.`,
    });
  }

  if (offers.length < 4) {
    const companions = catalog.filter(
      (product) =>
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
        reason: "Companion compound",
        detail: `${companion.name} is also named on a blend that shares a component with this cart. It is a separate vial.`,
      });
    }
  }

  return offers.slice(0, 4);
}

export function shippingHint(bag: Bag, subtotal: number) {
  const gap = roundMoney(freeShippingThreshold - subtotal);
  if (gap <= 0) return "This cart qualifies for free tracked shipping.";
  const choices = cartOffers(bag).flatMap((offer) =>
    offer.options.map((option) => ({
      name: offer.product.name,
      size: option.size,
      price: option.price ?? 0,
    })),
  );
  const under = choices.filter((item) => item.price > 0 && item.price <= gap).sort((a, b) => b.price - a.price)[0];
  const reach = choices.filter((item) => item.price >= gap).sort((a, b) => a.price - b.price)[0];
  const pick = under ?? reach;
  if (!pick) return `Add ${moneyExact(gap)} more for free tracked shipping.`;
  if (pick.price >= gap) {
    return `Add ${moneyExact(gap)} more for free tracked shipping. ${pick.name}, ${pick.size} (${moneyExact(pick.price)}) reaches that amount.`;
  }
  return `Add ${moneyExact(gap)} more for free tracked shipping. ${pick.name}, ${pick.size} (${moneyExact(pick.price)}) is still under that amount.`;
}
