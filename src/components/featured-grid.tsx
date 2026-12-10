"use client";

import { ProductCard } from "@/components/product-card";
import { useCardSoldOut, useStock } from "@/components/stock-provider";
import { catalog } from "@/data/catalog";
import { bestSellers } from "@/lib/catalog";
import type { Product } from "@/data/catalog";

export function FeaturedGrid() {
  const products = bestSellers
    .map((item) => {
      const product = catalog.find((entry) => entry.slug === item.slug);
      return product ? { product, sku: item.sku } : undefined;
    })
    .filter((item) => item !== undefined);

  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 md:flex md:snap-x md:snap-mandatory md:gap-[14px] md:overflow-x-auto md:pb-3 lg:grid lg:grid-cols-5 lg:overflow-visible">
      {products.map((item, index) => {
        const featured = index === products.length - 1;
        return (
          <div key={item.product.slug} className={`min-w-0 md:w-[78vw] md:max-w-[300px] md:shrink-0 md:snap-start lg:w-auto lg:max-w-none ${featured ? "col-span-2 lg:col-span-1" : ""}`}>
            <FeaturedCard product={item.product} sku={item.sku} priority={index === 0 || featured} wide={featured} />
          </div>
        );
      })}
    </div>
  );
}

function FeaturedCard({ product, sku, priority, wide }: { product: Product; sku: string; priority: boolean; wide: boolean }) {
  const soldOut = useCardSoldOut(product, sku);
  const stock = useStock();
  return <ProductCard product={product} sku={sku} priority={priority} heading="h3" soldOut={soldOut} priceCents={stock.prices} compareAt={stock.compareMap} sizes={wide ? "(max-width: 768px) 100vw, 320px" : undefined} />;
}
