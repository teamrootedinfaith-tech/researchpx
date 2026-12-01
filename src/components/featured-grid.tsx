"use client";

import { ProductCard } from "@/components/product-card";
import { catalog } from "@/data/catalog";
import { bestSellers } from "@/lib/catalog";

export function FeaturedGrid() {
  const products = bestSellers
    .map((item) => {
      const product = catalog.find((entry) => entry.slug === item.slug);
      return product ? { product, sku: item.sku } : undefined;
    })
    .filter((item) => item !== undefined);

  return (
    <div className="flex min-w-0 snap-x snap-mandatory contain-paint gap-[14px] overflow-x-auto pb-3 lg:grid lg:grid-cols-5 lg:overflow-visible">
      {products.map((item, index) => (
        <div key={item.product.slug} className="home-lift w-[78vw] max-w-[300px] shrink-0 snap-start lg:w-auto lg:max-w-none">
          <ProductCard product={item.product} sku={item.sku} priority={index === 0} heading="h3" />
        </div>
      ))}
    </div>
  );
}
