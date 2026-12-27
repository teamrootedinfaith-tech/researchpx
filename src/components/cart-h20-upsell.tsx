"use client";

import { moneyExact } from "@/lib/catalog";
import { vialPhoto } from "@/components/vial-art";
import { h20CartUpsell } from "@/lib/offers";
import { useStock } from "@/components/stock-provider";
import { useState } from "react";

export function CartH20Upsell({
  skus,
  onAdd,
  className = "",
  compact = false,
}: {
  skus: string[];
  onAdd: (sku: string) => void;
  className?: string;
  compact?: boolean;
}) {
  const offer = h20CartUpsell(skus);
  const stock = useStock();
  const [sku, setSku] = useState("");

  if (!offer) return null;
  const options = offer.options;
  const inStock = stock.ready ? options.filter((option) => !stock.outOfStock(option.sku)) : options;
  if (compact && stock.ready && inStock.length === 0) return null;

  const preferred = options.find((option) => option.sku === sku);
  const chosen =
    (preferred && (!stock.ready || !stock.outOfStock(preferred.sku)) ? preferred : null) ??
    inStock[0] ??
    options[0];
  if (!chosen) return null;

  const image = vialPhoto("px-h20", chosen.image);
  const blocked = !stock.ready || stock.outOfStock(chosen.sku);

  if (compact) {
    return (
      <section
        data-testid="cart-h20-upsell"
        className={`grid min-w-0 grid-cols-[48px_1fr_auto] items-center gap-x-3 rounded-[14px] border border-[#e1eee6] bg-[#f4f9f6] p-2.5 ${className}`}
      >
        <div className="size-12 overflow-hidden rounded-[11px] bg-[#e2f0e8]">
          <img src={image} alt="" width={1024} height={1024} className="size-full scale-[1.12] object-cover object-center" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] leading-tight font-semibold tracking-[0.01em] text-[#087a43]">Laboratory diluent</p>
          <h2 className="mt-px text-[14.5px] leading-tight font-bold tracking-[-0.01em] text-[#0f1714]">{offer.name}</h2>
          <span className="mt-1 inline-flex rounded-full bg-[#eef2f0] px-2 py-0.5 text-[10.5px] font-semibold text-[#5b6761]">Not part of B1G3</span>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="PX H20 size">
            {options.map((option) => {
              const oos = stock.ready && stock.outOfStock(option.sku);
              const current = option.sku === chosen.sku && !oos;
              const price = moneyExact(stock.priceOf(option.sku, option.price) ?? option.price);
              return (
                <button
                  key={option.sku}
                  type="button"
                  aria-pressed={current}
                  disabled={oos}
                  onClick={() => {
                    if (!oos) setSku(option.sku);
                  }}
                  className={`inline-flex h-6 items-center rounded-full border px-2.5 text-[11.5px] whitespace-nowrap ${
                    oos
                      ? "cursor-not-allowed border-dashed border-[#d8e0dc] bg-white font-medium text-[#a3aca7]"
                      : current
                        ? "border-[#087a43] bg-[#e7f3ec] font-semibold text-[#076537] shadow-[inset_0_0_0_0.5px_#087a43]"
                        : "border-[#d8e0dc] bg-white font-semibold text-[#2b3832]"
                  }`}
                >
                  {oos ? <s className="line-through">{option.size}</s> : `${option.size} · ${price}`}
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          className="inline-flex h-[34px] items-center rounded-full bg-[#087a43] px-3.5 text-[13.5px] font-semibold whitespace-nowrap text-white hover:bg-[#076537] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087a43] disabled:opacity-50"
          disabled={blocked}
          onClick={() => onAdd(chosen.sku)}
        >
          + Add
        </button>
      </section>
    );
  }

  return (
    <section data-testid="cart-h20-upsell" className={`min-w-0 rounded-2xl border border-[#d8ded5] bg-white p-4 ${className}`}>
      <div className="flex min-w-0 items-start gap-3">
        <img src={image} alt="" width={1024} height={1024} className="aspect-square size-16 shrink-0 bg-[#e2f0e8] object-cover object-center" />
        <div className="min-w-0">
          <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Required for proper research</p>
          <h2 className="mt-1 text-xl font-semibold">{offer.name}</h2>
          <p className="mt-1 text-sm text-[#4d6558]">{offer.kind}</p>
          <span className="mt-1 inline-flex rounded-full bg-[#eef2f0] px-2 py-0.5 text-[11px] font-semibold text-[#5b6761]">Not part of B1G3</span>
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
