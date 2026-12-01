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
  const perVial = vialCount(option.pack);
  const Title = heading;

  return (
    <article className="flex flex-col overflow-hidden rounded-[9px] border border-[#d8ded5] bg-white">
      <Link
        href={`/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}`}
        className="relative block aspect-square border-b border-[#e2e7df] bg-[#f6f7f5]"
      >
        <BottleImage
          src={option.image}
          alt={`ResearchPX ${product.name}, ${option.size}, ${option.pack}`}
          sizes="(max-width: 640px) 46vw, 320px"
          priority={priority}
          className="absolute inset-0 h-full w-full object-contain object-center p-3"
        />
      </Link>
      <div className="flex flex-1 flex-col px-[18px] pt-4 pb-[18px] sm:px-[22px] sm:pb-[22px]">
        <p className="text-xs font-bold tracking-[0.15em] text-[#48745e] uppercase">{product.group}</p>
        <Title className={`mt-3 text-[1.35rem] leading-[1.05] font-[750] tracking-[-0.045em] sm:mt-4 sm:text-[27px]`}>
          <Link href={preferredSku ? `/products/${product.slug}/?sku=${encodeURIComponent(option.sku)}` : `/products/${product.slug}/`} className="hover:underline">
            {product.name}
          </Link>
        </Title>
        <p className="mt-1 text-sm text-[#4b6456]">{product.kind}</p>
        {compact ? (
          <p className="mt-2 text-sm text-[#466050]">
            {single.size} · from {single.price == null ? "price to be confirmed" : money(lowestPrice(product) ?? single.price)}
          </p>
        ) : choices.length === 1 ? (
          <p className="mt-2 text-sm text-[#466050]">
            {option.size} · {option.pack}
          </p>
        ) : (
          <label className="mt-3 grid gap-1 text-sm">
            <span className="sr-only">{product.name} size and pack</span>
            <select
              aria-label={`${product.name} size and pack`}
              value={option.sku}
              onChange={(event) => setSku(event.target.value)}
              className="h-12 rounded-[6px] border border-[#cad3ca] bg-white px-2 text-base"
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
              <p className="text-[22px] leading-none font-bold tabular-nums">
                {Number.isInteger(option.price) ? money(option.price) : moneyExact(option.price)}
                {perVial > 1 && (
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                    {moneyExact(option.price / perVial)} per vial
                  </span>
                )}
              </p>
              <Button type="button" variant="outline" className="h-11 border-[#cad3ca] bg-[#f0f5ef] px-4 font-semibold text-[#14342f] hover:bg-[#e4eee6]" onClick={() => requestAdd(compact ? single.sku : option.sku, 1)}>
                Add to cart
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
