"use client";

import { CartOffers } from "@/components/cart-offers";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { getOption, moneyExact, packSavings } from "@/lib/catalog";
import { shippingHint } from "@/lib/offers";
import Link from "next/link";

export function CartPage() {
  const { bag, subtotal, setQuantity, remove, clear } = useCart();
  const lines = Object.entries(bag);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 md:px-10">
      <h1 className="text-5xl">Your cart</h1>
      <p className="mt-3 text-muted-foreground">Saved in this browser until you sign in and place the order.</p>
      {lines.length === 0 ? (
        <div className="mt-8 rounded-xl border bg-white p-8">
          <p>Your cart is empty.</p>
          <Button className="mt-4 h-11 px-5" nativeButton={false} render={<Link href="/catalog/" />}>
            Browse the catalog
          </Button>
        </div>
      ) : (
        <>
          <ul className="mt-8 divide-y rounded-xl border bg-white px-4">
            {lines.map(([sku, quantity]) => {
              const match = getOption(sku);
              if (!match) return null;
              return (
                <li key={sku} className="flex gap-4 py-4">
                  <img src={match.option.image} alt="" width={900} height={900} className="size-20 object-contain" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${match.product.slug}/?sku=${encodeURIComponent(sku)}`} className="font-medium hover:underline">
                      {match.product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {match.option.size} · {match.option.pack}
                      {packSavings(match.product, match.option)
                        ? ` · Save ${moneyExact(packSavings(match.product, match.option)!)}`
                        : ""}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" className="size-8 rounded-md border" aria-label={`Decrease ${match.product.name}`} onClick={() => setQuantity(sku, quantity - 1)}>
                        −
                      </button>
                      <span className="tabular-nums">{quantity}</span>
                      <button type="button" className="size-8 rounded-md border" aria-label={`Increase ${match.product.name}`} disabled={quantity >= 99} onClick={() => setQuantity(sku, quantity + 1)}>
                        +
                      </button>
                      <button type="button" className="text-sm underline" onClick={() => remove(sku)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="font-medium tabular-nums">{moneyExact((match.option.price ?? 0) * quantity)}</p>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 flex justify-between text-lg font-medium">
            <span>Subtotal</span>
            <span className="tabular-nums">{moneyExact(subtotal)}</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {shippingHint(bag, subtotal)} Rates are provisional. Bank transfer and crypto take 8% off merchandise at checkout.
          </p>
          <CartOffers
            bag={bag}
            subtotal={subtotal}
            onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)}
            onSwitch={(sku, replaceSku) => {
              setQuantity(replaceSku, 0);
              setQuantity(sku, 1);
            }}
            heading="Recommended for you"
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button className="h-11 px-5" nativeButton={false} render={<Link href="/checkout/" />}>
              Continue to checkout
            </Button>
            <Button type="button" variant="outline" className="h-11 px-5" onClick={clear}>
              Clear cart
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
