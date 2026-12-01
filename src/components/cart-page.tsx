"use client";

import { CartH20Upsell } from "@/components/cart-h20-upsell";
import { CartOffers } from "@/components/cart-offers";
import { useCart } from "@/components/cart-provider";
import { PromoApply, PromoTotals } from "@/components/promo-code";
import { Button } from "@/components/ui/button";
import { getOption, moneyExact, packSavings } from "@/lib/catalog";
import { shippingHint } from "@/lib/offers";
import { cadenceLabel, subscribeUnitPrice } from "@/lib/subscribe";
import Link from "next/link";

export function CartPage() {
  const { bag, subscriptions, subtotal, setQuantity, setSubscriptionQuantity, remove, removeSubscription, clear } = useCart();
  const lines = Object.entries(bag);
  const empty = lines.length === 0 && subscriptions.length === 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10 md:px-10">
      <h1 className="text-5xl">Cart</h1>
      <p className="mt-3 text-muted-foreground">Saved here until you sign in and place the order.</p>
      {empty ? (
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
                  <img src={match.option.image} alt="" width={1080} height={1080} className="aspect-square size-20 shrink-0 bg-[#f6f7f5] object-contain object-center" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${match.product.slug}/?sku=${encodeURIComponent(sku)}`} className="font-medium hover:underline">
                      {match.product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {match.option.size} · {match.option.pack}
                      {packSavings(match.product, match.option)
                        ? ` · Save ${moneyExact(packSavings(match.product, match.option)! * quantity)}`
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
            {subscriptions.map((line) => {
              const match = getOption(line.sku);
              if (!match) return null;
              const price = subscribeUnitPrice(match.option.price ?? 0);
              return (
                <li key={`${line.sku}-${line.cadence}`} className="flex gap-4 py-4">
                  <img src={match.option.image} alt="" width={1080} height={1080} className="aspect-square size-20 shrink-0 bg-[#f6f7f5] object-contain object-center" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{match.product.name}</p>
                    <p className="text-sm text-muted-foreground">{match.option.size} · {match.option.pack}</p>
                    <p className="text-sm font-medium text-[#184a3c]">{cadenceLabel(line.cadence)} · Save 10%</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" className="size-8 rounded-md border" aria-label={`Decrease ${match.product.name} subscription`} onClick={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity - 1)}>−</button>
                      <span className="tabular-nums">{line.quantity}</span>
                      <button type="button" className="size-8 rounded-md border" aria-label={`Increase ${match.product.name} subscription`} disabled={line.quantity >= 99} onClick={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity + 1)}>+</button>
                      <button type="button" className="text-sm underline" onClick={() => removeSubscription(line.sku, line.cadence)}>Remove</button>
                    </div>
                  </div>
                  <p className="font-medium tabular-nums">{moneyExact(price * line.quantity)}</p>
                </li>
              );
            })}
          </ul>
          <CartH20Upsell
            className="mt-6"
            skus={[...lines.map(([sku]) => sku), ...subscriptions.map((line) => line.sku)]}
            onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)}
          />
          <div className="mt-6">
            <p className="flex justify-between text-lg font-medium">
              <span>Subtotal</span>
              <span className="tabular-nums">{moneyExact(subtotal)}</span>
            </p>
            <PromoTotals subtotal={subtotal} />
            <PromoApply />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {shippingHint(bag, subtotal)}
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
