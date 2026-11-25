"use client";

import { Button } from "@/components/ui/button";
import { moneyExact } from "@/lib/catalog";
import { cartOffers, shippingHint, type CartOffer } from "@/lib/offers";
import { useState } from "react";

export function CartOffers({
  bag,
  subtotal,
  onAdd,
  onSwitch,
  heading = "Add to this order",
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
  if (!offers.length) return null;

  return (
    <section className="mt-2">
      <h2 className="text-xs font-semibold tracking-[0.14em] text-[#3d8a62]">{heading}</h2>
      {showHint && <p className="mt-1 text-sm text-muted-foreground">{shippingHint(bag, subtotal)}</p>}
      <ul>
        {offers.map((offer) => (
          <OfferRow key={offer.id} offer={offer} onAdd={onAdd} onSwitch={onSwitch} />
        ))}
      </ul>
      <p className="pt-2 text-xs text-muted-foreground">Laboratory research materials only. Not for human or veterinary use.</p>
    </section>
  );
}

function OfferRow({
  offer,
  onAdd,
  onSwitch,
}: {
  offer: CartOffer;
  onAdd: (sku: string) => void;
  onSwitch?: (sku: string, replaceSku: string) => void;
}) {
  const [sku, setSku] = useState(offer.options[0].sku);
  const option = offer.options.find((item) => item.sku === sku) ?? offer.options[0];

  return (
    <li className="flex gap-3 border-b py-3 last:border-b-0">
      <img src={option.image} alt="" width={1400} height={1400} className="size-16 shrink-0 object-contain" />
      <div className="min-w-0 flex-1">
        <p className="text-[0.68rem] font-medium tracking-[0.14em] text-[#3d8a62] uppercase">{offer.reason}</p>
        <p className="font-medium leading-tight">{offer.product.name}</p>
        <p className="mt-1 text-xs leading-snug text-muted-foreground">{offer.detail}</p>
        {offer.options.length > 1 ? (
          <label className="mt-2 grid gap-1 text-xs">
            <span className="sr-only">{offer.product.name} size</span>
            <select
              value={option.sku}
              onChange={(event) => setSku(event.target.value)}
              className="h-9 rounded-md border bg-white px-2"
            >
              {offer.options.map((item) => (
                <option key={item.sku} value={item.sku}>
                  {item.size} · {item.pack} · {moneyExact(item.price ?? 0)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="mt-1 text-sm tabular-nums">
            {option.size} · {moneyExact(option.price ?? 0)}
          </p>
        )}
      </div>
      <Button
        type="button"
        variant="outline"
        className="h-9 shrink-0 self-start bg-white"
        onClick={() => (offer.replaceSku && onSwitch ? onSwitch(option.sku, offer.replaceSku) : onAdd(option.sku))}
      >
        {offer.replaceSku ? "Switch" : "Add"}
      </Button>
    </li>
  );
}
