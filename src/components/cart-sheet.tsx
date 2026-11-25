"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CartOffers } from "@/components/cart-offers";
import { getOption, moneyExact, packSavings } from "@/lib/catalog";
import { freeShippingThreshold } from "@/lib/commerce";
import { shippingHint } from "@/lib/offers";
import Link from "next/link";

export function CartSheet() {
  const { cartOpen, setCartOpen, bag, subtotal, setQuantity, remove } = useCart();
  const lines = Object.entries(bag);

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="font-sans text-2xl tracking-tight">Your cart</SheetTitle>
          <SheetDescription>Sign in at checkout. Orders stay on the researcher account.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5">
          {lines.length === 0 ? (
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
                      width={900}
                      height={900}
                      className="size-16 shrink-0 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight">
                        <Link href={`/products/${product.slug}/?sku=${encodeURIComponent(sku)}`} onClick={() => setCartOpen(false)}>
                          {product.name}
                        </Link>
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {option.size} · {option.pack}
                        {packSavings(product, option) ? ` · Save ${moneyExact(packSavings(product, option)!)}` : ""}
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
          {lines.length > 0 && (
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
            <span className="font-medium">{lines.length ? "Subtotal" : "Your cart is empty."}</span>
            {lines.length > 0 && <span className="tabular-nums">{moneyExact(subtotal)}</span>}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {lines.length === 0
              ? "Add a catalog vial to start an order."
              : "Shipping is chosen at checkout. Bank transfer and crypto take 8% off merchandise."}
          </p>
          {lines.length === 0 ? (
            <Button className="mt-4 h-12 w-full" disabled>
              Checkout
            </Button>
          ) : (
            <Button className="mt-4 h-12 w-full" nativeButton={false} render={<Link href="/checkout/" />} onClick={() => setCartOpen(false)}>
              Checkout
            </Button>
          )}
          <p className="mt-3 text-center text-xs text-muted-foreground">Discreet shipping · COA on posted lots · Tracked</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
