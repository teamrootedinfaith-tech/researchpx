"use client";

import { moneyExact } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { drawerUpsells, inStockDrawerUpsell, type DrawerUpsell } from "@/lib/offers";
import { useStock } from "@/components/stock-provider";
import { useCart } from "@/components/cart-provider";

export function CartUpsells({ skus, onAdd }: { skus: string[]; onAdd: (sku: string) => void }) {
  const stock = useStock();
  const { b1g3 } = useCart();
  if (!stock.ready) return null;

  const items = drawerUpsells(skus)
    .map((item) => inStockDrawerUpsell(item, stock.outOfStock))
    .filter((item): item is DrawerUpsell => item != null);

  if (!items.length) return null;

  const pair = items.length === 2;
  const needed = b1g3.needed;

  return (
    <section className="mt-1 mb-1 min-w-0 max-w-full border-t border-[#eef2f0] pt-4" aria-labelledby="frequently-added" data-testid="cart-upsells">
      <h2 id="frequently-added" className="px-5 text-[12px] font-semibold tracking-[0.06em] text-[#7a8580] uppercase">
        Frequently added
      </h2>
      {needed > 0 ? (
        <p className="mt-1 px-5 text-[12.5px] font-semibold text-[#087a43]">
          Add {needed} more to get 3 free
        </p>
      ) : null}
      <ul
        className={
          pair
            ? "mt-2.5 grid grid-cols-2 gap-2.5 px-5 pb-1"
            : "mt-2.5 flex w-full min-w-0 snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto overscroll-x-contain px-5 pb-1 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        }
        aria-label="Frequently added"
      >
        {items.map((item) => (
          <UpsellCard key={item.sku} item={item} onAdd={onAdd} pair={pair} />
        ))}
      </ul>
    </section>
  );
}

function UpsellCard({ item, onAdd, pair }: { item: DrawerUpsell; onAdd: (sku: string) => void; pair: boolean }) {
  const stock = useStock();
  const price = stock.priceOf(item.sku, item.price) ?? item.price;
  return (
    <li className={pair ? "min-w-0" : "w-[calc((100%-10px)/2)] shrink-0 snap-start"}>
      <article className="grid h-full grid-cols-[56px_1fr] items-center gap-x-2.5 rounded-[14px] border border-[#e6ebe8] bg-[#ffffff] p-2.5">
        <div className="size-14 overflow-hidden rounded-[11px] bg-[#e2f0e8]">
          <img src={listedImage(item.sku, item.image)} alt="" width={1024} height={1024} className="size-full scale-[1.12] object-cover object-center" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[14px] leading-tight font-bold tracking-[-0.01em] text-[#0f1714]">{item.name}</p>
          <p className="mt-px text-[12px] text-[#6b7671]">{item.size}</p>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold tabular-nums">{moneyExact(price)}</span>
            <button
              type="button"
              className="inline-flex h-7 items-center rounded-full bg-[#087a43] px-2.5 text-[12.5px] font-semibold whitespace-nowrap text-white hover:bg-[#076537] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087a43]"
              aria-label={`Add ${item.name}`}
              onClick={() => onAdd(item.sku)}
            >
              + Add
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}
