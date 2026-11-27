"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CartOffers } from "@/components/cart-offers";
import { getOption, moneyExact, packSavings } from "@/lib/catalog";
import { freeShippingThreshold } from "@/lib/commerce";
import { shippingHint } from "@/lib/offers";
import { cadenceLabel, subscribeUnitPrice } from "@/lib/subscribe";
import Link from "next/link";

export function CartSheet() {
  const { cartOpen, setCartOpen, bag, subscriptions, subtotal, setQuantity, setSubscriptionQuantity, remove, removeSubscription } = useCart();
  const lines = Object.entries(bag);
  const empty = lines.length === 0 && subscriptions.length === 0;

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="font-sans text-2xl tracking-tight">Your cart</SheetTitle>
          <SheetDescription>Sign in at checkout. Orders stay on the account.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5">
          {empty ? (
            <p className="py-10 text-muted-foreground">Your cart is empty.</p>
          ) : (
            <ul className="divide-y">
              {lines.map(([sku, quantity]) => {
                const match = getOption(sku);
                if (!match) return null;
                const { product, option } = match;
                return (
                  <li key={sku} className="flex gap-3 py-4">
                    <img
                      src={option.image}
                      alt=""
                      width={1080}
                      height={1080}
                      className="aspect-square size-16 shrink-0 bg-[#f6f7f5] object-contain object-center"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight">
                        <Link href={`/products/${product.slug}/?sku=${encodeURIComponent(sku)}`} onClick={() => setCartOpen(false)}>
                          {product.name}
                        </Link>
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {option.size} · {option.pack}
                        {packSavings(product, option) ? ` · Save ${moneyExact(packSavings(product, option)! * quantity)}` : ""}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="size-11 rounded-md border"
                          aria-label={`Decrease ${product.name} quantity`}
                          onClick={() => setQuantity(sku, quantity - 1)}
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center tabular-nums" aria-live="polite">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          className="size-11 rounded-md border disabled:opacity-40"
                          aria-label={`Increase ${product.name} quantity`}
                          disabled={quantity >= 99}
                          onClick={() => setQuantity(sku, quantity + 1)}
                        >
                          +
                        </button>
                        <button type="button" className="ml-auto text-sm underline underline-offset-2" onClick={() => remove(sku)}>
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="font-medium tabular-nums">{moneyExact((option.price ?? 0) * quantity)}</p>
                  </li>
                );
              })}
              {subscriptions.map((line) => {
                const match = getOption(line.sku);
                if (!match) return null;
                const price = subscribeUnitPrice(match.option.price ?? 0);
                return (
                  <li key={`${line.sku}-${line.cadence}`} className="flex gap-3 py-4">
                    <img src={match.option.image} alt="" width={1080} height={1080} className="aspect-square size-16 shrink-0 bg-[#f6f7f5] object-contain object-center" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight">{match.product.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {match.option.size} · {match.option.pack}
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#184a3c]">{cadenceLabel(line.cadence)} · Save 10%</p>
                      <div className="mt-2 flex items-center gap-2">
                        <button type="button" className="size-11 rounded-md border" aria-label={`Decrease ${match.product.name} subscription`} onClick={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity - 1)}>−</button>
                        <span className="min-w-6 text-center tabular-nums">{line.quantity}</span>
                        <button type="button" className="size-11 rounded-md border" aria-label={`Increase ${match.product.name} subscription`} disabled={line.quantity >= 99} onClick={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity + 1)}>+</button>
                        <button type="button" className="ml-auto text-sm underline underline-offset-2" onClick={() => removeSubscription(line.sku, line.cadence)}>Remove</button>
                      </div>
                    </div>
                    <p className="font-medium tabular-nums">{moneyExact(price * line.quantity)}</p>
                  </li>
                );
              })}
            </ul>
          )}
          {lines.length > 0 && (
            <CartOffers
              bag={bag}
              subtotal={subtotal}
              onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)}
              onSwitch={(sku, replaceSku) => {
                setQuantity(replaceSku, 0);
                setQuantity(sku, 1);
              }}
            />
          )}
        </div>
        <div className="border-t px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {!empty && (
            <div className="mb-3">
              <div className="h-2 overflow-hidden rounded-full bg-neutral-200">
                <div
                  className="h-full bg-[#14342f]"
                  style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-sm">{shippingHint(bag, subtotal)}</p>
            </div>
          )}
          <p className="flex items-baseline justify-between text-lg">
            <span className="font-medium">{empty ? "Your cart is empty." : "Subtotal"}</span>
            {!empty && <span className="tabular-nums">{moneyExact(subtotal)}</span>}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {empty ? "Add a vial to start." : "Shipping is chosen at checkout."}
          </p>
          {empty ? (
            <Button className="mt-4 h-12 w-full" disabled>
              Checkout
            </Button>
          ) : (
            <Button className="mt-4 h-12 w-full" nativeButton={false} render={<Link href="/checkout/" />} onClick={() => setCartOpen(false)}>
              Checkout
            </Button>
          )}
          <p className="mt-3 text-center text-xs text-muted-foreground">Discreet · COA on posted lots · Tracked</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
