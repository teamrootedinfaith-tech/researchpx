"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { money, moneyExact, vialCount } from "@/lib/catalog";
import { sellableOptions } from "@/lib/packs";
import type { Product } from "@/data/catalog";
import Link from "next/link";
import { useState } from "react";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { requestAdd } = useCart();
  const choices = sellableOptions(product);
  const [sku, setSku] = useState(choices[0].sku);
  const option = choices.find((item) => item.sku === sku) ?? choices[0];
  const perVial = vialCount(option.pack);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <Link
        href={`/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}`}
        className="grid place-items-center border-b bg-[radial-gradient(ellipse_at_center,#fff_2%,#eef2eb_90%)]"
      >
        <img
          src={option.image}
          alt={`ResearchPX ${product.name}, ${option.size}, ${option.pack}`}
          width={900}
          height={900}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className="aspect-square w-full object-contain p-3"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-[0.68rem] font-medium tracking-[0.16em] text-[#3d7a58] uppercase">
          {product.group}
        </p>
        <h3 className="mt-2 text-2xl tracking-tight">
          <Link href={`/products/${product.slug}/`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-[#4d6558]">{product.kind}</p>
        {choices.length === 1 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            {option.size} · {option.pack}
          </p>
        ) : (
          <label className="mt-3 grid gap-1 text-sm">
            <span className="sr-only">{product.name} size and pack</span>
            <select
              aria-label={`${product.name} size and pack`}
              value={option.sku}
              onChange={(event) => setSku(event.target.value)}
              className="h-10 rounded-md border bg-white px-2"
            >
              {choices.map((item) => (
                <option key={item.sku} value={item.sku}>
                  {item.size} · {item.pack}
                  {item.price != null ? ` · ${Number.isInteger(item.price) ? money(item.price) : moneyExact(item.price)}` : ""}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          {option.price == null ? (
            <>
              <p className="text-sm font-medium">Price to be confirmed</p>
              <Button className="h-10 px-3" nativeButton={false} render={<Link href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} />}>
                Ask about price
              </Button>
            </>
          ) : (
            <>
              <p className="text-xl font-semibold tabular-nums">
                {Number.isInteger(option.price) ? money(option.price) : moneyExact(option.price)}
                {perVial > 1 && (
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                    {moneyExact(option.price / perVial)} per vial
                  </span>
                )}
              </p>
              <Button type="button" variant="secondary" className="h-10 px-3" onClick={() => requestAdd(option.sku, 1)}>
                Add to bag
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
