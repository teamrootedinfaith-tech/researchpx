"use client";

import { useCart } from "@/components/cart-provider";
import { useStock } from "@/components/stock-provider";
import { stockLabel } from "@/lib/stock-label";
import { unitsFor } from "@/lib/stock";
import { PromoApply, PromoTotals } from "@/components/promo-code";
import { CartH20Upsell } from "@/components/cart-h20-upsell";
import { CartUpsells } from "@/components/cart-upsells";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ComparePrice } from "@/components/compare-price";
import { getOption, moneyExact, packSavings, vialCount } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { resolveCompareCents } from "@/lib/compare-at";
import { freeShippingThreshold, roundMoney } from "@/lib/commerce";
import { cadenceLabel, subscribeUnitPrice } from "@/lib/subscribe";
import Link from "next/link";

function ShippingGoal({ subtotal, empty }: { subtotal: number; empty: boolean }) {
  const active = !empty && subtotal > 0;
  const unlocked = active && subtotal >= freeShippingThreshold;
  const ratio = unlocked ? 1 : active ? Math.min(1, subtotal / freeShippingThreshold) : 0;
  const remaining = roundMoney(Math.max(0, freeShippingThreshold - subtotal));
  const message = !active
    ? `Free 2–3 Day Priority Shipping on orders ${moneyExact(freeShippingThreshold)}+`
    : unlocked
      ? "✓ Free 2–3 Day Priority Shipping unlocked"
      : `Add ${moneyExact(remaining)} more for Free 2–3 Day Priority Shipping`;

  return (
    <div className="shrink-0 border-b border-[#d7e6dc] bg-[#f3f7f4] px-4 py-2" data-testid="shipping-goal">
      <p className={`text-[13px] leading-snug font-medium ${active ? "text-[#184a3c]" : "text-[#5d7368]"}`}>
        {message}
      </p>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#184a3c]/12"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-label={message}
      >
        <div className="h-full rounded-full bg-[#438362] transition-[width] duration-300 ease-out" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export function CartSheet() {
  const { cartOpen, setCartOpen, bag, subscriptions, count, subtotal, setQuantity, setSubscriptionQuantity, remove, removeSubscription, stockNotice } = useCart();
  const stock = useStock();
  const stockLines = [
    ...Object.entries(bag).map(([sku, quantity]) => ({ sku, quantity, label: stockLabel(sku) })),
    ...subscriptions.map((line) => ({ sku: line.sku, quantity: line.quantity, label: stockLabel(line.sku) })),
  ];
  const stockProblem = stock.ready ? stock.issue(stockLines) : "Checking availability…";
  const lines = Object.entries(bag);
  const empty = lines.length === 0 && subscriptions.length === 0;
  const upsellSkus = [...lines.map(([sku]) => sku), ...subscriptions.map((line) => line.sku)];

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        overlayClassName="z-[75]"
        className="z-[75] h-dvh w-full! max-w-[100vw]! gap-0 overflow-hidden p-0 sm:max-w-md! data-[side=right]:w-full! data-[side=right]:sm:max-w-md!"
      >
        <SheetHeader className="shrink-0 border-b px-4 py-3 pr-12">
          <SheetTitle className="font-sans text-lg tracking-tight">Cart ({count})</SheetTitle>
          <SheetDescription className="sr-only">Sign in at checkout. Orders stay on the account.</SheetDescription>
        </SheetHeader>
        <ShippingGoal subtotal={subtotal} empty={empty} />
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
          {empty ? (
            <p className="px-4 py-8 text-muted-foreground">Your cart is empty.</p>
          ) : (
            <ul className="divide-y px-4">
              {lines.map(([sku, quantity]) => {
                const match = getOption(sku);
                if (!match) return null;
                const { product, option } = match;
                return (
                  <li key={sku} className="flex gap-3 py-4">
                    <img
                      src={listedImage(sku, option.image)}
                      alt=""
                      width={1080}
                      height={1080}
                      className="aspect-square size-16 shrink-0 bg-[#e2f0e8] object-cover object-center"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-tight">
                        <Link href={`/products/${product.slug}/?sku=${encodeURIComponent(sku)}`} onClick={() => setCartOpen(false)}>
                          {product.name}
                        </Link>
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {option.size} · {option.pack}
                        {packSavings(product, option, (id, code) => stock.priceOf(id, code) ?? code) ? ` · Save ${moneyExact(packSavings(product, option, (id, code) => stock.priceOf(id, code) ?? code)! * quantity)}` : ""}
                      </p>
                      {stock.ready && stock.outOfStock(sku) ? <p className="mt-1 text-sm font-semibold text-[#8a3b32]">Out of stock. Remove it to check out.</p> : null}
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
                          disabled={quantity >= 99 || (stock.ready && unitsFor(sku, quantity).units >= (stock.counts[unitsFor(sku, quantity).stockSku] ?? 0))}
                          onClick={() => setQuantity(sku, quantity + 1)}
                        >
                          +
                        </button>
                        <button type="button" className="ml-auto text-sm underline underline-offset-2" onClick={() => remove(sku)}>
                          Remove
                        </button>
                      </div>
                    </div>
                    <p className="font-medium tabular-nums"><ComparePrice price={(stock.priceOf(sku, option.price) ?? 0) * quantity} compareCents={(() => { const unit = stock.priceOf(sku, option.price) ?? 0; const single = product.options.find((item) => item.size === option.size && vialCount(item.pack) === 1); const base = single?.sku ?? sku; const basePrice = single ? stock.priceOf(single.sku, single.price) : null; const cents = resolveCompareCents({ price: unit, compareAtCents: stock.compareAt(sku), basePrice, baseCompareAtCents: stock.compareAt(base), units: vialCount(option.pack) }); return cents == null ? null : cents * quantity; })()} /></p>
                  </li>
                );
              })}
              {subscriptions.map((line) => {
                const match = getOption(line.sku);
                if (!match) return null;
                const price = subscribeUnitPrice(stock.priceOf(line.sku, match.option.price) ?? 0);
                return (
                  <li key={`${line.sku}-${line.cadence}`} className="flex gap-3 py-4">
                    <img src={listedImage(line.sku, match.option.image)} alt="" width={1024} height={1024} className="aspect-square size-16 shrink-0 bg-[#e2f0e8] object-cover object-center" />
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
          <CartH20Upsell className="mx-4 mt-3" skus={upsellSkus} onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)} />
          <CartUpsells skus={upsellSkus} onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)} />
        </div>
        <div className="shrink-0 border-t bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <p className="flex items-baseline justify-between text-base">
            <span className="font-medium">{empty ? "Your cart is empty." : "Subtotal"}</span>
            {!empty && <span className="tabular-nums">{moneyExact(subtotal)}</span>}
          </p>
          {!empty && <PromoTotals subtotal={subtotal} />}
          {!empty && <PromoApply />}
          <p className="mt-1 text-sm text-muted-foreground">{empty ? "Add a vial to start." : "Shipping is chosen at checkout."}</p>
          {empty || stockProblem ? (
            <Button className="mt-3 h-12 w-full" disabled>
              Checkout
            </Button>
          ) : (
            <Button className="mt-3 h-12 w-full" nativeButton={false} render={<Link href="/checkout/" />} onClick={() => setCartOpen(false)}>
              Checkout
            </Button>
          )}
          {stockProblem && !empty ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{stockProblem}</p> : null}
          {stockNotice ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{stockNotice}</p> : null}
          <p className="mt-2 text-center text-xs text-muted-foreground">Discreet · COA on request · Tracked</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
