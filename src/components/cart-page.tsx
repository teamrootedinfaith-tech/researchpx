"use client";

import { B1g3DiscountRow, B1g3Progress, FreePill } from "@/components/b1g3-progress";
import { CartH20Upsell } from "@/components/cart-h20-upsell";
import { CartOffers } from "@/components/cart-offers";
import { useCart } from "@/components/cart-provider";
import { useStock } from "@/components/stock-provider";
import { stockLabel } from "@/lib/stock-label";
import { unitsFor } from "@/lib/stock";
import { PromoApply, PromoTotals } from "@/components/promo-code";
import { SectionHeader } from "@/components/section-header";
import { StoreButton } from "@/components/store-button";
import { getOption, moneyExact } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { shippingHint } from "@/lib/offers";
import { cadenceLabel, subscribeUnitPrice } from "@/lib/subscribe";
import Link from "next/link";

export function CartPage() {
  const { bag, subscriptions, subtotal, b1g3, setQuantity, setSubscriptionQuantity, remove, removeSubscription, clear, stockNotice } = useCart();
  const stock = useStock();
  const lines = Object.entries(bag);
  const empty = lines.length === 0 && subscriptions.length === 0;
  const stockLines = [
    ...lines.map(([sku, quantity]) => ({ sku, quantity, label: stockLabel(sku) })),
    ...subscriptions.map((line) => ({ sku: line.sku, quantity: line.quantity, label: stockLabel(line.sku) })),
  ];
  const stockProblem = empty ? null : stock.ready ? stock.issue(stockLines) : "Checking availability…";

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-6 md:px-10">
      <SectionHeader as="h1" title={empty ? "Your cart is empty." : "Your cart."} sub="Saved here until you sign in and place the order." />
      {empty ? (
        <StoreButton href="/catalog/" className="mt-6">Browse the catalog</StoreButton>
      ) : (
        <>
          <div className="mt-6">
            <B1g3Progress eligibleVialCount={b1g3.eligibleVialCount} empty={empty} />
          </div>
          <ul className="mt-4 divide-y rounded-xl border bg-white px-4">
            {lines.map(([sku, quantity]) => {
              const match = getOption(sku);
              if (!match) return null;
              const unit = stock.priceOf(sku, match.option.price) ?? 0;
              const lineQuote = b1g3.lines.find((line) => line.sku === sku);
              const freeVials = lineQuote?.freeVials ?? 0;
              const vials = lineQuote?.vials ?? quantity;
              return (
                <li key={sku} className="flex gap-4 py-4">
                  <img src={listedImage(sku, match.option.image)} alt="" width={1024} height={1024} className="aspect-square size-20 shrink-0 bg-[#e2f0e8] object-cover object-center" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${match.product.slug}/?sku=${encodeURIComponent(sku)}`} className="font-medium hover:underline">
                      {match.product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {match.option.size} · {match.option.pack}
                    </p>
                    {stock.ready && stock.outOfStock(sku) ? <p className="mt-1 text-sm font-semibold text-[#8a3b32]">Out of stock. Remove it to check out.</p> : null}
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" className="size-11 rounded-md border text-lg" aria-label={`Decrease ${match.product.name}`} onClick={() => setQuantity(sku, quantity - 1)}>
                        −
                      </button>
                      <span className="tabular-nums">{quantity}</span>
                      <button type="button" className="size-11 rounded-md border text-lg disabled:opacity-40" aria-label={`Increase ${match.product.name}`} disabled={quantity >= 99 || (stock.ready && unitsFor(sku, quantity).units >= (stock.counts[unitsFor(sku, quantity).stockSku] ?? 0))} onClick={() => setQuantity(sku, quantity + 1)}>
                        +
                      </button>
                      <button type="button" className="inline-flex min-h-11 items-center px-2 text-base underline" onClick={() => remove(sku)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <FreePill freeVials={freeVials} vials={vials} />
                      <p className="font-medium tabular-nums">{moneyExact(freeVials >= vials && vials > 0 ? 0 : (lineQuote?.paidTotal ?? unit * quantity))}</p>
                    </div>
                    {freeVials > 0 ? <p className="text-sm text-[#9aa39e] line-through">{moneyExact(unit * quantity)}</p> : null}
                  </div>
                </li>
              );
            })}
            {subscriptions.map((line) => {
              const match = getOption(line.sku);
              if (!match) return null;
              const price = subscribeUnitPrice(stock.priceOf(line.sku, match.option.price) ?? 0);
              const lineQuote = b1g3.lines.find((item) => item.sku === line.sku);
              const freeVials = lineQuote?.freeVials ?? 0;
              const vials = lineQuote?.vials ?? line.quantity;
              return (
                <li key={`${line.sku}-${line.cadence}`} className="flex gap-4 py-4">
                  <img src={listedImage(line.sku, match.option.image)} alt="" width={1024} height={1024} className="aspect-square size-20 shrink-0 bg-[#e2f0e8] object-cover object-center" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{match.product.name}</p>
                    <p className="text-sm text-muted-foreground">{match.option.size} · {match.option.pack}</p>
                    <p className="text-sm font-medium text-[#184a3c]">{cadenceLabel(line.cadence)} · Save 10%</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" className="size-11 rounded-md border text-lg" aria-label={`Decrease ${match.product.name} subscription`} onClick={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity - 1)}>−</button>
                      <span className="tabular-nums">{line.quantity}</span>
                      <button type="button" className="size-11 rounded-md border text-lg" aria-label={`Increase ${match.product.name} subscription`} disabled={line.quantity >= 99} onClick={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity + 1)}>+</button>
                      <button type="button" className="inline-flex min-h-11 items-center px-2 text-base underline" onClick={() => removeSubscription(line.sku, line.cadence)}>Remove</button>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <FreePill freeVials={freeVials} vials={vials} />
                      <p className="font-medium tabular-nums">{moneyExact(freeVials >= vials && vials > 0 ? 0 : (lineQuote?.paidTotal ?? price * line.quantity))}</p>
                    </div>
                    {freeVials > 0 ? <p className="text-sm text-[#9aa39e] line-through">{moneyExact(price * line.quantity)}</p> : null}
                  </div>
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
            <B1g3DiscountRow freeVialCount={b1g3.freeVialCount} discount={b1g3.discount} />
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
            heading="Recommended for you."
          />
          <div className="mt-6 grid gap-3">
            {stockProblem ? <StoreButton type="button" disabled>Checkout</StoreButton> : <StoreButton href="/checkout/">Checkout</StoreButton>}
            {stockProblem ? <p className="text-sm font-semibold text-[#8a3b32]">{stockProblem}</p> : null}
            {stockNotice ? <p className="text-sm font-semibold text-[#8a3b32]">{stockNotice}</p> : null}
            <StoreButton type="button" variant="outline" onClick={clear}>Clear cart</StoreButton>
          </div>
        </>
      )}
    </div>
  );
}
