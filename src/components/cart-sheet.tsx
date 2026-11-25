"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { getOption, money } from "@/lib/catalog";
import { site } from "@/config";
import Link from "next/link";

export function CartSheet() {
  const { cartOpen, setCartOpen, bag, subtotal, setQuantity, remove } = useCart();
  const lines = Object.entries(bag);

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent side="right" className="w-full gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="font-sans text-2xl tracking-tight">Your bag</SheetTitle>
          <SheetDescription>Quantities stay in this browser until you clear them.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5">
          {lines.length === 0 ? (
            <p className="py-10 text-muted-foreground">Your bag is empty.</p>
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
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          className="size-8 rounded-md border"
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
                          className="size-8 rounded-md border disabled:opacity-40"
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
                    <p className="font-medium tabular-nums">{money((option.price ?? 0) * quantity)}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="border-t px-5 py-4">
          <p className="flex items-baseline justify-between text-lg">
            <span className="font-medium">{lines.length ? "Subtotal" : "Your bag is empty."}</span>
            {lines.length > 0 && <span className="tabular-nums">{money(subtotal)}</span>}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {lines.length === 0
              ? "Add a catalog vial to build an order request."
              : site.paymentsLive
                ? "Shipping and applicable taxes are calculated at checkout."
                : "Checkout is not taking payment yet. Shipping and tax are not calculated."}
          </p>
          {lines.length === 0 ? (
            <Button className="mt-4 h-11 w-full" disabled>
              Continue to checkout
            </Button>
          ) : (
            <Button className="mt-4 h-11 w-full" nativeButton={false} render={<Link href="/checkout/" />} onClick={() => setCartOpen(false)}>
              Continue to checkout
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
