import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/product-view";
import { catalog } from "@/data/catalog";
import { site } from "@/config";
import { getProduct, isListed, money } from "@/lib/catalog";
import { coaBySku } from "@/lib/coa-public";
import { dollarOverrides } from "@/lib/price";
import { liveListPrice } from "@/lib/live-price";
import { sellableOptions } from "@/lib/packs";
import { loadPriceOverrides } from "@/lib/stock-db";
import { hasStudioVial } from "@/components/vial-art";
import { isStocked } from "@/lib/stocked";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return catalog.filter(isListed).map((product) => ({ slug: product.slug }));
}

export const dynamicParams = false;
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || !isListed(product)) return { title: "Catalog entry" };
  const priced = sellableOptions(product).filter((option) => option.price != null);
  const low = priced.length ? Math.min(...priced.map((option) => option.price as number)) : null;
  const description = `${product.overview}${low != null ? ` From ${money(low)}.` : " Price to be confirmed."} For laboratory research only. Not for human or veterinary use.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}/` },
    openGraph: {
      title: `${product.name} | ResearchPX`,
      description,
      images: [
        {
          url: hasStudioVial(product.slug) ? `/images/studio-vials/${product.slug}.webp` : product.options[0].image,
          alt: `ResearchPX ${product.name}, ${product.options[0].size}, ${product.options[0].pack}`,
        },
      ],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product || !isListed(product)) notFound();

  const overrides = await loadPriceOverrides().catch(() => ({} as Record<string, number>));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: `${product.overview} For laboratory research only. Not for human or veterinary use.`,
    image: hasStudioVial(product.slug)
      ? [`${site.url}/images/studio-vials/${product.slug}.webp`]
      : product.options.map((option) => `${site.url}${option.image.split("?")[0]}`),
    sku: product.options[0].sku,
    brand: { "@type": "Brand", name: "ResearchPX" },
    category: product.group,
    offers: sellableOptions(product)
      .filter((option) => option.price != null)
      .map((option) => ({
        "@type": "Offer",
        sku: option.sku,
        price: liveListPrice(option.sku, option.price, dollarOverrides(overrides)),
        priceCurrency: "USD",
        availability: isStocked(product.slug) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${site.url}/products/${product.slug}/`,
      })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductView product={product} coaBySku={coaBySku(product)} />
    </>
  );
}
