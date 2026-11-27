"use client";

import { moneyExact } from "@/lib/catalog";
import { drawerUpsells, type DrawerUpsell } from "@/lib/offers";

export function CartUpsells({ skus, onAdd }: { skus: string[]; onAdd: (sku: string) => void }) {
  const items = drawerUpsells(skus);
  if (!items.length) return null;

  return (
    <section className="mt-1 mb-4 min-w-0 max-w-full" aria-labelledby="frequently-added" data-testid="cart-upsells">
      <h2 id="frequently-added" className="px-4 text-[0.68rem] font-medium tracking-[0.14em] text-[#5d7368] uppercase">
        Frequently added
      </h2>
      <ul
        className="mt-2 flex w-full min-w-0 snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto overscroll-x-contain px-4 pb-1 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
  return (
    <li className="w-[9.75rem] max-w-[10.125rem] shrink-0 snap-start">
      <article className="flex h-full flex-col rounded-xl border border-[#e4ece7] bg-white p-2">
        <div className="overflow-hidden rounded-lg bg-[#f6f7f5]">
          <img src={item.image} alt="" width={1080} height={1080} className="aspect-square w-full object-contain object-center" />
        </div>
        <p className="mt-1.5 line-clamp-2 min-h-8 text-[13px] leading-4 font-medium text-[#14342f]">
          {item.name}
          <span className="font-normal text-[#5d7368]"> · {item.size}</span>
        </p>
        <p className="mt-1 text-sm font-medium tabular-nums">{moneyExact(item.price)}</p>
        <button
          type="button"
          className="mt-2 h-9 w-full rounded-md border border-[#184a3c]/25 bg-white text-sm font-semibold text-[#184a3c] hover:bg-[#f3f7f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#184a3c]"
          aria-label={`Add ${item.name}`}
          onClick={() => onAdd(item.sku)}
        >
          + Add
        </button>
      </article>
    </li>
  );
}
