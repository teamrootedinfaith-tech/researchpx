"use client";

import { useCart } from "@/components/cart-provider";
import { useStock } from "@/components/stock-provider";
import { moneyExact } from "@/lib/catalog";
import Image from "next/image";
import Link from "next/link";

export type HomeCard = {
  slug: string;
  name: string;
  image: string;
  alt: string;
  sizes: string;
  multi: boolean;
  sku: string | null;
  quotes: { sku: string; price: number | null }[];
  purity: string | null;
};

const actionClass =
  "flex h-11 w-full cursor-pointer items-center justify-center rounded-[10px] border-0 bg-[#2bf28a] text-sm font-bold text-[#031a0e] no-underline max-lg:h-[42px] max-lg:rounded-[9px] max-lg:text-[13.5px]";

export function HomeStock({ cards }: { cards: HomeCard[] }) {
  const stock = useStock();
  const { requestAdd } = useCart();

  return (
    <div className="grid grid-cols-2 items-stretch gap-3 lg:grid-cols-4 lg:gap-5">
      {cards.map((card) => {
        const amounts = card.quotes
          .map((quote) => stock.priceOf(quote.sku, quote.price))
          .filter((price): price is number => price != null);
        const lowest = amounts.length ? Math.min(...amounts) : null;
        const purity = card.purity ? (card.purity.endsWith("%") ? card.purity : `${card.purity}%`) : null;
        return (
          <article key={card.slug} className="flex h-full min-w-0 flex-col overflow-hidden rounded-[14px] border border-[#d8ded5] bg-[#fafaf8] max-lg:rounded-xl">
            <Link href={`/products/${card.slug}/`} className="relative block aspect-square overflow-hidden bg-[#e9e6de] lg:aspect-[4/3.6]">
              <Image src={card.image} alt={card.alt} fill sizes="(max-width: 1024px) 46vw, 280px" className="object-cover object-[50%_42%]" />
            </Link>
            <div className="flex flex-1 flex-col p-3 lg:p-4">
              <div className="flex flex-col items-start gap-1 lg:flex-row lg:items-baseline lg:justify-between lg:gap-2">
                <h3 className="text-[17px] leading-tight font-bold tracking-tight lg:text-xl">
                  <Link href={`/products/${card.slug}/`}>{card.name}</Link>
                </h3>
                <p className="text-[15px] leading-none font-bold whitespace-nowrap tabular-nums lg:text-[17px]">
                  {lowest == null ? (
                    "Price to be confirmed"
                  ) : card.multi ? (
                    <>
                      <small className="mr-1 text-xs font-medium text-[#55585a]">From</small>
                      {moneyExact(lowest)}
                    </>
                  ) : (
                    moneyExact(lowest)
                  )}
                </p>
              </div>
              <p className="mt-1.5 font-mono text-[10px] tracking-[0.08em] text-[#55585a] uppercase lg:mt-2 lg:text-[11px]">{card.sizes}</p>
              {purity ? (
                <p className="mt-2 text-xs font-semibold text-[#2c2f2d] lg:mt-3 lg:text-[13px]">
                  <span className="tabular-nums">{purity}</span> Purity
                </p>
              ) : null}
              <div className="mt-auto pt-3 lg:pt-4">
                {card.multi || !card.sku ? (
                  <Link href={`/products/${card.slug}/`} className={actionClass}>
                    View options
                  </Link>
                ) : (
                  <button type="button" className={actionClass} onClick={() => requestAdd(card.sku!, 1)}>
                    Add to cart
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
