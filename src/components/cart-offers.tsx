"use client";

import { Button } from "@/components/ui/button";
import { moneyExact, packSavings, vialCount } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { cartOffers, shippingHint, type CartOffer } from "@/lib/offers";
import { useStock } from "@/components/stock-provider";
import { useEffect, useRef, useState } from "react";

export function CartOffers({
  bag,
  subtotal,
  onAdd,
  onSwitch,
  heading = "Recommended for you",
  showHint = false,
}: {
  bag: Record<string, number>;
  subtotal: number;
  onAdd: (sku: string) => void;
  onSwitch?: (sku: string, replaceSku: string) => void;
  heading?: string;
  showHint?: boolean;
}) {
  const offers = cartOffers(bag);
  const scroller = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  function updateEdges() {
    const el = scroller.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
  }

  useEffect(() => {
    updateEdges();
  }, [offers.length]);

  if (!offers.length) return null;

  function move(direction: number) {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector("li");
    const gap = 12;
    const width = card ? card.getBoundingClientRect().width + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * width, behavior: "smooth" });
  }

  return (
    <section className="mt-2 w-full min-w-0 max-w-full overflow-hidden" aria-roledescription="carousel" aria-label={heading}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold tracking-[0.14em] text-[#1a5c3a]">{heading}</h2>
        <div className="hidden gap-1 md:flex">
          <button
            type="button"
            className="size-8 rounded-full border bg-white text-lg leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f] disabled:opacity-30"
            aria-label="Previous suggestion"
            disabled={edges.start}
            onClick={() => move(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="size-8 rounded-full border bg-white text-lg leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f] disabled:opacity-30"
            aria-label="Next suggestion"
            disabled={edges.end}
            onClick={() => move(1)}
          >
            ›
          </button>
        </div>
      </div>
      {showHint && <p className="mt-1 text-sm text-muted-foreground">{shippingHint(bag, subtotal)}</p>}
      <ul
        ref={scroller}
        className="mt-2 flex w-full min-w-0 flex-col gap-3 pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f] md:flex-row md:snap-x md:snap-mandatory md:contain-paint md:overflow-x-auto md:scroll-smooth md:[scrollbar-width:none] md:[&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        aria-label="Suggested additions"
        onScroll={updateEdges}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            move(1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            move(-1);
          }
        }}
      >
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} onAdd={onAdd} onSwitch={onSwitch} />
        ))}
      </ul>
      <p className="pt-1 text-xs text-muted-foreground">Research use only. Not for human or veterinary use.</p>
    </section>
  );
}

function OfferCard({
  offer,
  onAdd,
  onSwitch,
}: {
  offer: CartOffer;
  onAdd: (sku: string) => void;
  onSwitch?: (sku: string, replaceSku: string) => void;
}) {
  const [sku, setSku] = useState(offer.options[0].sku);
  const stock = useStock();
  const option = offer.options.find((item) => item.sku === sku) ?? offer.options[0];
  const priceFor = (id: string, code: number) => stock.priceOf(id, code) ?? code;
  const saved = packSavings(offer.product, option, priceFor);
  const shown = priceFor(option.sku, option.price ?? 0);
  const vials = vialCount(option.pack);

  return (
    <li className="w-full min-w-0 max-w-full shrink-0 snap-start rounded-2xl border border-[#c5dccb] bg-[#e5f2e8] p-3 md:w-[17.5rem] md:max-w-[calc(100%-1.5rem)]">
      <img src={listedImage(option.sku, option.image)} alt="" width={1024} height={1024} className="mx-auto aspect-square w-full bg-[#e2f0e8] object-cover object-center" />
      <p className="mt-2 text-[0.68rem] font-medium tracking-[0.14em] text-[#1a5c3a] uppercase">{offer.reason}</p>
      <p className="font-medium leading-tight">{offer.product.name}</p>
      <p className="mt-1 text-sm tabular-nums">
        {option.size} · {option.pack} · {moneyExact(shown)}
      </p>
      {saved ? (
        <p className="mt-1 text-xs text-[#1f6b45]">
          Save {moneyExact(saved)} · {moneyExact(shown / vials)} per vial
        </p>
      ) : (
        <p className="mt-1 text-xs leading-snug text-[#4d6558]">{offer.detail}</p>
      )}
      {offer.options.length > 1 && (
        <label className="mt-2 grid gap-1 text-xs">
          <span className="sr-only">{offer.product.name} size</span>
          <select
            value={option.sku}
            onChange={(event) => setSku(event.target.value)}
            className="h-9 rounded-md border bg-white px-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f]"
          >
            {offer.options.map((item) => (
              <option key={item.sku} value={item.sku}>
                {item.size} · {item.pack} · {moneyExact(priceFor(item.sku, item.price ?? 0))}
              </option>
            ))}
          </select>
        </label>
      )}
      <Button
        type="button"
        variant="outline"
        className="mt-3 h-[52px] w-full rounded-full bg-white text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f]"
        onClick={() => (offer.replaceSku && onSwitch ? onSwitch(option.sku, offer.replaceSku) : onAdd(option.sku))}
      >
        {offer.replaceSku ? "Switch" : "Add"}
      </Button>
    </li>
  );
}
