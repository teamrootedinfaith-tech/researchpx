"use client";

import { moneyExact } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { drawerUpsells, type DrawerUpsell } from "@/lib/offers";
import { useStock } from "@/components/stock-provider";

export function CartUpsells({ skus, onAdd }: { skus: string[]; onAdd: (sku: string) => void }) {
  const items = drawerUpsells(skus);
  if (!items.length) return null;

  return (
    <section className="mt-1 mb-4 min-w-0 max-w-full" aria-labelledby="frequently-added" data-testid="cart-upsells">
      <h2 id="frequently-added" className="px-4 text-[0.68rem] font-medium tracking-[0.14em] text-[#c5ccc8] uppercase">
        Frequently added
      </h2>
      <ul
        className="mt-2 flex w-full min-w-0 snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Frequently added"
      >
        {items.map((item) => (
          <UpsellCard key={item.sku} item={item} onAdd={onAdd} />
        ))}
      </ul>
    </section>
  );
}

function UpsellCard({ item, onAdd }: { item: DrawerUpsell; onAdd: (sku: string) => void }) {
  const stock = useStock();
  const blocked = !stock.ready || stock.outOfStock(item.sku);
  return (
    <li className="w-[8.25rem] shrink-0 snap-start">
      <article className="flex h-full flex-col rounded-xl border border-[#e4ece7] bg-white p-1.5">
        <div className="overflow-hidden rounded-lg bg-[#f6f7f5]">
          <img src={listedImage(item.sku, item.image)} alt="" width={1024} height={1024} className="h-24 w-full bg-[#e2f0e8] object-cover object-center" />
        </div>
        <p className="mt-1.5 line-clamp-2 min-h-[28px] text-[12px] leading-4 font-medium text-[#14342f]">
          {item.name}
          <span className="font-normal text-[#c5ccc8]"> · {item.size}</span>
        </p>
        <p className="mt-1 text-[13px] leading-4 font-medium tabular-nums">{moneyExact(stock.priceOf(item.sku, item.price) ?? item.price)}</p>
        <button
          type="button"
          className="mt-2 h-8 w-full rounded-md border border-[#184a3c]/25 bg-white text-xs font-semibold text-[#184a3c] hover:bg-[#f3f7f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#184a3c]"
          aria-label={blocked && stock.ready ? `${item.name} is out of stock` : `Add ${item.name}`}
          disabled={blocked}
          onClick={() => onAdd(item.sku)}
        >
          {blocked && stock.ready ? "Out of stock" : "+ Add"}
        </button>
      </article>
    </li>
  );
}
