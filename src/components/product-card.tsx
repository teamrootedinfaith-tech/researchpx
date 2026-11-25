"use client";

import { BottleImage } from "@/components/bottle-image";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { lowestPrice, money, moneyExact, vialCount } from "@/lib/catalog";
import { sellableOptions } from "@/lib/packs";
import type { Product } from "@/data/catalog";
import Link from "next/link";
import { useState } from "react";

export function ProductCard({
  product,
  priority = false,
  compact = false,
  heading = "h2",
}: {
  product: Product;
  priority?: boolean;
  compact?: boolean;
  heading?: "h2" | "h3";
}) {
  const { requestAdd } = useCart();
  const choices = sellableOptions(product);
  const single = choices.find((item) => vialCount(item.pack) === 1 && item.price != null) ?? choices[0];
  const [sku, setSku] = useState(single.sku);
  const option = choices.find((item) => item.sku === sku) ?? single;
  const perVial = vialCount(option.pack);
  const Title = heading;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <Link
        href={`/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}`}
        className="grid place-items-center border-b bg-white"
      >
        <BottleImage
          src={option.image}
          alt={`ResearchPX ${product.name}, ${option.size}, ${option.pack}`}
          sizes="(max-width: 640px) 46vw, 320px"
          priority={priority}
          className="aspect-square w-full object-contain p-3"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-xs font-medium tracking-[0.14em] text-[#1a5c3a] uppercase">{product.group}</p>
        <Title className={`mt-2 tracking-tight ${compact ? "text-xl" : "text-2xl"}`}>
          <Link href={`/products/${product.slug}/`} className="hover:underline">
            {product.name}
          </Link>
        </Title>
        <p className="mt-1 text-sm text-[#4d6558]">{product.kind}</p>
        {compact ? (
          <p className="mt-2 text-sm text-muted-foreground">
            {single.size} · from {single.price == null ? "price to be confirmed" : money(lowestPrice(product) ?? single.price)}
          </p>
        ) : choices.length === 1 ? (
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
              className="h-12 rounded-md border bg-white px-2 text-base"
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
                Ask for price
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
              <Button type="button" variant="secondary" className="h-11 px-3" onClick={() => requestAdd(compact ? single.sku : option.sku, 1)}>
                Add to cart
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
