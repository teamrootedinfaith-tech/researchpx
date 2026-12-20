import { catalog } from "@/data/catalog";
import { certificates } from "@/data/certificates";
import type { Product } from "@/data/catalog";
import { baseSku } from "@/lib/packs";

/** Public results. Source URLs stay off the page. */
export type CoaPeek = {
  lab: string;
  purity: string | null;
  date: string;
  lot: string;
  file: string;
  puritySpec: string;
  conforms: boolean | null;
  tests: string[];
  measured: string | null;
  productName: string;
  components: { name: string; measured: string }[];
};

export type CoaProductPeek = {
  slug: string;
  name: string;
  lab: string;
  purity: string | null;
  date: string;
};

function matchesSku(skus: string[], sku: string) {
  return skus.includes(sku) || skus.includes(baseSku(sku));
}

function latestForSkus(skus: string[]) {
  return certificates
    .filter((item) => item.skus.some((sku) => matchesSku(skus, sku)))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

function toPeek(item: (typeof certificates)[number]): CoaPeek {
  return {
    lab: item.lab,
    purity: item.purity,
    date: item.date,
    lot: item.lot,
    file: item.file,
    puritySpec: item.puritySpec,
    conforms: item.conforms,
    tests: item.tests,
    measured: item.measured,
    productName: item.productName,
    components: item.components.map((part) => ({ name: part.name, measured: part.measured })),
  };
}

export function coaBySku(product: Product): Record<string, CoaPeek> {
  const map: Record<string, CoaPeek> = {};
  for (const option of product.options) {
    const match = latestForSkus([option.sku, baseSku(option.sku)]);
    if (match) map[option.sku] = toPeek(match);
  }
  return map;
}

export function coaProductPeeks(): CoaProductPeek[] {
  const rows: CoaProductPeek[] = [];
  for (const product of catalog) {
    const match = latestForSkus(product.options.map((option) => option.sku));
    if (!match) continue;
    rows.push({
      slug: product.slug,
      name: product.name,
      lab: match.lab,
      purity: match.purity,
      date: match.date,
    });
  }
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}
