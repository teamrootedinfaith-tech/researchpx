import { catalog, type Option, type Product } from "@/data/catalog";
import { resolveOption, vialCount as packVialCount } from "@/lib/packs";

export function money(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function moneyExact(amount: number) {
  const whole = Math.abs(amount - Math.round(amount)) < 0.001;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(amount);
}

/** Always show cents, for cart totals and line prices. */
export function moneyCents(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function lowestPrice(product: Product) {
  const prices = product.options.map((option) => option.price).filter((price): price is number => price != null);
  return prices.length ? Math.min(...prices) : null;
}

export function vialCount(pack: string) {
  return packVialCount(pack);
}

export function getProduct(slug: string) {
  return catalog.find((product) => product.slug === slug);
}

export function getOption(sku: string) {
  return resolveOption(sku);
}

export function productPath(product: Product, sku?: string) {
  const base = `/products/${product.slug}/`;
  return sku ? `${base}?sku=${encodeURIComponent(sku)}` : base;
}

export type SortKey = "featured" | "name" | "price-asc" | "price-desc";

/** Home and default catalog order. Each sku is a real catalog option. */
export const bestSellers = [
  { slug: "px-3-rt", sku: "PX-3-RT_10mg" },
  { slug: "ghk-cu", sku: "ghk1" },
  { slug: "klow", sku: "klow" },
  { slug: "px-h20", sku: "PX-H20_3mL" },
  { slug: "wolverine", sku: "wolv" },
] as const;

for (const item of bestSellers) {
  const match = getOption(item.sku);
  if (!match || match.product.slug !== item.slug) {
    throw new Error(`Best seller SKU is not on ${item.slug}: ${item.sku}`);
  }
}

export const unlistedSlugs = new Set(["kisspeptin-10", "cjc-1295-no-dac"]);

export function isListed(product: Product) {
  return !unlistedSlugs.has(product.slug);
}

export function listedCatalog() {
  return catalog.filter(isListed);
}

export function filterCatalog(query: string, group: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.filter((product) => {
    if (!isListed(product)) return false;
    if (group !== "All" && product.group !== group) return false;
    if (words.length === 0) return true;
    const haystack = [
      product.name,
      product.kind,
      product.group,
      product.overview,
      ...product.components,
      ...product.keywords,
      ...product.options.flatMap((option) => [option.size, option.pack, option.sku]),
    ]
      .join(" ")
      .toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

export function sortCatalog(products: Product[], sort: SortKey) {
  const next = [...products];
  if (sort === "featured") {
    const rank = new Map<string, number>(bestSellers.map((item, index) => [item.slug, index]));
    next.sort((a, b) => (rank.get(a.slug) ?? bestSellers.length) - (rank.get(b.slug) ?? bestSellers.length));
  }
  if (sort === "name") next.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price-asc") {
    next.sort((a, b) => (lowestPrice(a) ?? Number.POSITIVE_INFINITY) - (lowestPrice(b) ?? Number.POSITIVE_INFINITY) || a.name.localeCompare(b.name));
  }
  if (sort === "price-desc") {
    next.sort((a, b) => (lowestPrice(b) ?? Number.NEGATIVE_INFINITY) - (lowestPrice(a) ?? Number.NEGATIVE_INFINITY) || a.name.localeCompare(b.name));
  }
  return next;
}

export function packSavings(product: Product, option: Option, priceFor: (sku: string, price: number) => number = (_sku, price) => price) {
  if (option.price == null) return null;
  const vials = vialCount(option.pack);
  if (vials <= 1) return null;
  const single = product.options.find(
    (item) => item.size === option.size && vialCount(item.pack) === 1 && item.price != null,
  );
  if (!single || single.price == null) return null;
  const saved = priceFor(single.sku, single.price) * vials - priceFor(option.sku, option.price);
  return saved > 0.009 ? saved : null;
}

export function materialForm(product: Product) {
  return product.group === "Supplies" ? "Liquid diluent" : "Lyophilized powder";
}

/** Per-vial composition, using the same pack rules as the preview storefront. */
export function composition(product: Product, option: Option): Array<[string, string]> {
  let amounts: string[];
  if (product.name === "Wolverine") {
    const each = Number.parseInt(option.size, 10) / 2;
    amounts = Array(product.components.length).fill(`${each} mg`);
  } else if (option.size.includes(" / ")) {
    amounts = option.size.split(" / ");
  } else if (product.group === "Supplies") {
    amounts = ["Named diluent", "Preservative, concentration not published"];
  } else if (product.components.length === 1) {
    amounts = [option.size];
  } else {
    amounts = product.components.map(() => "Amount unspecified");
  }
  return product.components.map((name, index) => [name, amounts[index] ?? "Amount unspecified"]);
}

const componentAliases: Record<string, string> = {
  "C-AMYLIN (labeled Cagrilitide)": "Cagrilitide",
};

export function componentNote(component: string) {
  const name = componentAliases[component] ?? component;
  const related = catalog.find((entry) => entry.name === name);
  const summary = related
    ? `${related.overview.split(". ")[0].replace(/\.$/, "")}.`
    : "The no-DAC component is modified growth hormone-releasing factor (1–29).";
  return { name, related, summary };
}

export function relatedProducts(product: Product, limit = 4) {
  return catalog.filter((entry) => isListed(entry) && entry.slug !== product.slug && entry.group === product.group).slice(0, limit);
}

export function optionCount() {
  return listedCatalog().reduce((total, product) => total + product.options.length, 0);
}
