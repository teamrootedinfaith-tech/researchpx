import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/product-view";
import { catalog } from "@/data/catalog";
import { site } from "@/config";
import { getProduct, isListed, money } from "@/lib/catalog";
import { coaBySku } from "@/lib/coa-public";
import { sellableOptions } from "@/lib/packs";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return catalog.filter(isListed).map((product) => ({ slug: product.slug }));
}

export const dynamicParams = false;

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
          url: product.options[0].image,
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: `${product.overview} For laboratory research only. Not for human or veterinary use.`,
    image: product.options.map((option) => `${site.url}${option.image}`),
    sku: product.options[0].sku,
    brand: { "@type": "Brand", name: "ResearchPX" },
    category: product.group,
    offers: sellableOptions(product)
      .filter((option) => option.price != null)
      .map((option) => ({
        "@type": "Offer",
        sku: option.sku,
        price: option.price,
        priceCurrency: "USD",
        availability: "https://schema.org/PreOrder",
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
