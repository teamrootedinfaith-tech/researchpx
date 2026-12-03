"use client";

import { BottleImage } from "@/components/bottle-image";
import { useCart } from "@/components/cart-provider";
import { money, moneyExact, vialCount } from "@/lib/catalog";
import { sellableOptions } from "@/lib/packs";
import type { Product } from "@/data/catalog";
import Link from "next/link";
import { useState } from "react";

export function ProductCard({
  product,
  sku: preferredSku,
  priority = false,
  compact = false,
  heading = "h2",
}: {
  product: Product;
  sku?: string;
  priority?: boolean;
  compact?: boolean;
  heading?: "h2" | "h3";
}) {
  const { requestAdd } = useCart();
  const choices = sellableOptions(product);
  const single = choices.find((item) => vialCount(item.pack) === 1 && item.price != null) ?? choices[0];
  const pinned = choices.find((item) => item.sku === preferredSku);
  const [sku, setSku] = useState((pinned ?? single).sku);
  const option = choices.find((item) => item.sku === sku) ?? single;
  const Title = heading;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_10px_28px_rgb(20_52_47/0.08)]">
      <Link
        href={`/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}`}
        className="relative block aspect-square bg-[#f4f7f5]"
      >
        <BottleImage
          src={option.image}
          alt={`ResearchPX ${product.name}, ${option.size}`}
          sizes="(max-width: 640px) 46vw, 320px"
          priority={priority}
          className="absolute inset-0 h-full w-full object-contain object-center p-4"
        />
      </Link>
      <div className="flex flex-1 flex-col px-4 pt-4 pb-4">
        <Title className="text-base leading-tight font-bold tracking-[-0.03em] break-words md:text-lg">
          <Link href={preferredSku ? `/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}` : `/products/${product.slug}/`} className="hover:underline">
            {product.name}
          </Link>
        </Title>
        {compact || choices.length === 1 ? (
          <p className="mt-1 text-sm text-[#4d6558]">{compact ? single.size : option.size}</p>
        ) : (
          <label className="mt-2">
            <span className="sr-only">{product.name} size</span>
            <select
              aria-label={`${product.name} size`}
              value={option.sku}
              onChange={(event) => setSku(event.target.value)}
              className="h-11 w-full rounded-full border border-[#d5e0da] bg-white px-3 text-base"
            >
              {choices.map((item) => (
                <option key={item.sku} value={item.sku}>
                  {item.size} · {item.pack}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          {option.price == null ? (
            <p className="text-sm font-medium">Price to be confirmed</p>
          ) : (
            <p className="text-xl leading-none font-bold tabular-nums">
              {Number.isInteger(option.price) ? money(option.price) : moneyExact(option.price)}
            </p>
          )}
          {option.price == null ? (
            <Link href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} className="inline-flex size-11 items-center justify-center rounded-full bg-[#184a3c] text-lg font-bold text-white" aria-label={`Ask about ${product.name}`}>
              ?
            </Link>
          ) : (
            <button type="button" className="inline-flex size-11 items-center justify-center rounded-full bg-[#184a3c] text-2xl leading-none font-bold text-white" aria-label={`Add ${product.name} to cart`} onClick={() => requestAdd(compact ? single.sku : option.sku, 1)}>
              +
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
