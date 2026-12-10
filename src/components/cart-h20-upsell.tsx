"use client";

import { moneyExact } from "@/lib/catalog";
import { h20CartUpsell } from "@/lib/offers";
import { useStock } from "@/components/stock-provider";
import { useState } from "react";

export function CartH20Upsell({
  skus,
  onAdd,
  className = "",
}: {
  skus: string[];
  onAdd: (sku: string) => void;
  className?: string;
}) {
  const offer = h20CartUpsell(skus);
  const stock = useStock();
  const [sku, setSku] = useState("");
  if (!offer) return null;
  const chosen = offer.options.find((option) => option.sku === sku) ?? offer.options[0];
  const image = chosen.image.includes("/images/w720/") ? chosen.image : chosen.image.replace("/images/", "/images/w720/");

  return (
    <section data-testid="cart-h20-upsell" className={`min-w-0 rounded-2xl border border-[#d8ded5] bg-white p-4 ${className}`}>
      <div className="flex min-w-0 items-start gap-3">
        <img src={image} alt="" width={1080} height={1080} className="aspect-square size-16 shrink-0 bg-[#f6f7f5] object-contain object-center" />
        <div className="min-w-0">
          <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Required for proper research</p>
          <h2 className="mt-1 text-xl font-semibold">{offer.name}</h2>
          <p className="mt-1 text-sm text-[#4d6558]">{offer.kind}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="PX H20 size">
        {offer.options.map((option) => {
          const current = option.sku === chosen.sku;
          return (
            <button
              key={option.sku}
              type="button"
              aria-pressed={current}
              onClick={() => setSku(option.sku)}
              className={`h-11 rounded-[6px] border px-3 text-sm font-semibold ${current ? "border-2 border-[#214e3c] bg-[#e8f0e5]" : "border-[#bdcbbf] bg-white"}`}
            >
              {option.size} · {moneyExact(stock.priceOf(option.sku, option.price) ?? option.price)}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="mt-3 h-12 w-full rounded-[6px] bg-[#184a3c] text-base font-semibold text-white hover:bg-[#14382f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#184a3c] disabled:opacity-60"
        disabled={!stock.ready || stock.outOfStock(chosen.sku)}
        onClick={() => onAdd(chosen.sku)}
      >
        {stock.ready && stock.outOfStock(chosen.sku) ? "Out of stock" : "Add"}
      </button>
    </section>
  );
}
