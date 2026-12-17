"use client";

import { useCart } from "@/components/cart-provider";
import { ComparePrice } from "@/components/compare-price";
import { useStock } from "@/components/stock-provider";
import { VialArt, salePercentFor, vialPhoto } from "@/components/vial-art";
import { resolveCompareCents } from "@/lib/compare-at";
import Link from "next/link";

export type HomeCard = {
  slug: string;
  name: string;
  image: string;
  alt: string;
  sizes: string;
  category: string;
  multi: boolean;
  sku: string | null;
  quotes: { sku: string; price: number | null }[];
  purity: string | null;
};

const actionClass = "mt-auto flex h-[42px] w-full items-center justify-center rounded-[9px] bg-[#087a43] text-sm font-bold text-white";

export function HomeStock({ cards }: { cards: HomeCard[] }) {
  const stock = useStock();
  const { requestAdd } = useCart();

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      {cards.map((card) => {
        const priced = card.quotes
          .map((quote) => ({ ...quote, amount: stock.priceOf(quote.sku, quote.price) }))
          .filter((quote): quote is typeof quote & { amount: number } => quote.amount != null);
        const best = priced.reduce<(typeof priced)[number] | undefined>((low, quote) => (!low || quote.amount < low.amount ? quote : low), undefined);
        const lowest = best?.amount ?? null;
        const compareCents = best
          ? resolveCompareCents({ price: best.amount, compareAtCents: stock.compareAt(best.sku) })
          : null;
        const purity = card.purity ? (card.purity.endsWith("%") ? card.purity : `${card.purity}%`) : null;
        return (
          <article key={card.slug} className="flex h-full min-w-0 flex-col overflow-hidden rounded-[14px] border border-[#e6e1d8] bg-white">
            <Link href={`/products/${card.slug}/`} className="relative block aspect-square bg-[#e2f0e8]">
              <VialArt slug={card.slug} src={vialPhoto(card.slug, card.image)} alt={card.alt} purity={card.slug === "px-h20" ? null : purity} percent={salePercentFor(lowest, compareCents)} />
            </Link>
            <div className="flex flex-1 flex-col gap-2 p-3 lg:p-3.5">
              <p className="text-[11px] font-bold tracking-[0.1em] text-[#56655c] uppercase">{card.category}</p>
              <h3 className="text-[17px] leading-tight font-extrabold tracking-tight lg:text-xl">
                <Link href={`/products/${card.slug}/`}>{card.name}</Link>
              </h3>
              <p className="flex flex-wrap items-center justify-between gap-1 text-[12.5px] text-[#56655c]">
                <span>{card.sizes}</span>
                {purity ? <span className="inline-flex items-center gap-1 font-semibold text-[#087a43]"><i className="size-1.5 rounded-full bg-[#087a43]" />{purity} purity</span> : <span>Lab supply</span>}
              </p>
              {lowest != null ? <ComparePrice price={lowest} compareCents={compareCents} prefix={card.multi ? "From " : ""} className="text-[17px] lg:text-xl" /> : <p>Price to be confirmed</p>}
              {card.multi || !card.sku ? (
                <Link href={`/products/${card.slug}/`} className={actionClass}>Choose size</Link>
              ) : (
                <button type="button" className={actionClass} onClick={() => requestAdd(card.sku!, 1)}>Add to cart</button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
