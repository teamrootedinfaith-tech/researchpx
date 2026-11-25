"use client";

import { ProductCard } from "@/components/product-card";
import { catalog } from "@/data/catalog";

const slugs = ["ghk-cu", "bpc-157", "tirzepatide", "wolverine"];

export function FeaturedGrid() {
  const products = slugs
    .map((slug) => catalog.find((product) => product.slug === slug))
    .filter((product) => product !== undefined);

  return (
    <div className="flex min-w-0 snap-x snap-mandatory contain-paint gap-[14px] overflow-x-auto pb-3 lg:grid lg:grid-cols-4 lg:overflow-visible">
      {products.map((product, index) => (
        <div key={product.slug} className="home-lift w-[78vw] max-w-[300px] shrink-0 snap-start lg:w-auto lg:max-w-none">
          <ProductCard product={product} priority={index === 0} heading="h3" />
        </div>
      ))}
    </div>
  );
}
