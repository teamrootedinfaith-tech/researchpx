import { BottleImage } from "@/components/bottle-image";
import { ComparePrice } from "@/components/compare-price";
import { VialArt, salePercentFor, vialPhoto } from "@/components/vial-art";
import { moneyExact, vialCount } from "@/lib/catalog";
import { resolveCompareCents } from "@/lib/compare-at";
import { effectivePrice } from "@/lib/price";
import { isStocked, stockedPurity } from "@/lib/stocked";
import type { Product } from "@/data/catalog";
import Link from "next/link";

export function ProductCard({
  product,
  sku: preferredSku,
  priority = false,
  heading = "h2",
  sizes = "(max-width: 768px) 46vw, 280px",
  soldOut = false,
  priceCents = {},
  compareAt = {},
}: {
  product: Product;
  sku?: string;
  priority?: boolean;
  heading?: "h2" | "h3";
  sizes?: string;
  soldOut?: boolean;
  priceCents?: Record<string, number>;
  compareAt?: Record<string, number>;
}) {
  const singles = product.options.filter((option) => vialCount(option.pack) === 1);
  const sized = singles.length > 0 ? singles : product.options;
  const amount = (option: (typeof sized)[number]) => effectivePrice(option.price, priceCents[option.sku] ?? null);
  const priced = sized.filter((option) => option.price != null);
  const lowest = priced.reduce<(typeof priced)[number] | undefined>((best, option) => {
    if (!best || (amount(option) ?? 0) < (amount(best) ?? 0)) return option;
    return best;
  }, undefined);
  const shown = sized.find((option) => option.sku === preferredSku) ?? lowest ?? sized[0];
  const pricedShown = lowest ?? shown;
  const severalSizes = new Set(sized.map((option) => option.size)).size > 1;
  const Title = heading;
  const price = pricedShown ? amount(pricedShown) : null;
  const compareCents = pricedShown && price != null
    ? resolveCompareCents({ price, compareAtCents: compareAt[pricedShown.sku] ?? null })
    : null;
  const priceLabel = price == null ? "Price to be confirmed" : severalSizes ? `From ${moneyExact(price)}` : moneyExact(price);

  return (
    <Link
      href={`/products/${product.slug}/`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_10px_28px_rgb(20_52_47/0.08)] outline-none transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgb(20_52_47/0.12)] active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f]"
    >
      <span className="relative block aspect-square bg-[#e2f0e8]">
        {isStocked(product.slug) ? (
          <VialArt
            slug={product.slug}
            src={vialPhoto(product.slug, shown.image)}
            alt={`ResearchPX ${product.name}, ${shown.size}`}
            purity={stockedPurity[product.slug] ?? null}
            percent={salePercentFor(price, compareCents)}
            priority={priority}
          />
        ) : (
          <BottleImage
            src={shown.image}
            alt={`ResearchPX ${product.name}, ${shown.size}`}
            sizes={sizes}
            priority={priority}
            loading="eager"
            className="block aspect-square w-full bg-[#e2f0e8] object-contain object-center"
          />
        )}
      </span>
      <span className="flex flex-col gap-1 px-3 py-3 max-md:items-center max-md:text-center md:px-4">
        <Title className="text-base leading-tight font-semibold break-words">{product.name}</Title>
        <p className="text-base leading-tight tabular-nums">{price != null ? <ComparePrice price={price} compareCents={compareCents} prefix={severalSizes ? "From " : ""} /> : priceLabel}</p>
        {soldOut ? <p className="text-sm font-semibold text-[#8a3b32]">Out of stock</p> : null}
      </span>
    </Link>
  );
}
