"use client";

import { ProductCard } from "@/components/product-card";
import { catalog } from "@/data/catalog";

const slugs = ["ghk-cu", "bpc-157", "tirzepatide", "wolverine", "semaglutide", "bacteriostatic-water"];

export function FeaturedGrid() {
  const products = slugs
    .map((slug) => catalog.find((product) => product.slug === slug))
    .filter((product) => product !== undefined);

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
      {products.map((product, index) => (
        <ProductCard key={product.slug} product={product} priority={index < 2} compact heading="h3" />
      ))}
    </div>
  );
}
