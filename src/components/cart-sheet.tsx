"use client";

import { useCart } from "@/components/cart-provider";
import { useStock } from "@/components/stock-provider";
import { stockLabel } from "@/lib/stock-label";
import { unitsFor } from "@/lib/stock";
import { CartH20Upsell } from "@/components/cart-h20-upsell";
import { CartUpsells } from "@/components/cart-upsells";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { getOption, moneyCents } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { B1g3DiscountRow, B1g3Progress, FreePill } from "@/components/b1g3-progress";
import { freeShippingThreshold, roundMoney } from "@/lib/commerce";
import { cadenceLabel, subscribeUnitPrice } from "@/lib/subscribe";
import Link from "next/link";
import { useSyncExternalStore } from "react";

function subscribeMobile(onStoreChange: () => void) {
  const media = window.matchMedia("(max-width: 639px)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getMobileSnapshot() {
  return window.matchMedia("(max-width: 639px)").matches;
}

function getMobileServerSnapshot() {
  return false;
}

function useMobileCartSheet() {
  return useSyncExternalStore(subscribeMobile, getMobileSnapshot, getMobileServerSnapshot);
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 text-[#087a43]" aria-hidden="true">
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17.5" cy="18" r="1.8" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="size-[15px]" aria-hidden="true">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="size-4" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ShippingGoal({ subtotal, empty }: { subtotal: number; empty: boolean }) {
  const active = !empty && subtotal > 0;
  const unlocked = active && subtotal >= freeShippingThreshold;
  const ratio = unlocked ? 1 : active ? Math.min(1, subtotal / freeShippingThreshold) : 0;
  const remaining = roundMoney(Math.max(0, freeShippingThreshold - subtotal));
  const message = !active
    ? `Free Priority shipping on orders ${moneyCents(freeShippingThreshold)}+`
    : unlocked
      ? "Free Priority shipping unlocked"
      : null;

  return (
    <div className="mx-4 mb-1 shrink-0 rounded-[14px] bg-[#f2f8f5] px-3.5 pt-3 pb-[13px]" data-testid="shipping-goal">
      <div className="flex items-center gap-2 text-[13.5px] leading-tight text-[#2b3832]">
        <TruckIcon />
        {message ? (
          <span>{message}</span>
        ) : (
          <span>
            Add <b className="font-bold text-[#0f1714]">{moneyCents(remaining)}</b> more for free Priority shipping
          </span>
        )}
      </div>
      <div
        className="mt-2.5 h-[5px] overflow-hidden rounded-full bg-[#dcebe3]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        aria-label={unlocked ? "Free Priority shipping unlocked" : `Add ${moneyCents(remaining)} more for free Priority shipping`}
      >
        <div className="h-full rounded-full bg-[#087a43] transition-[width] duration-300 ease-out" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

function LinePrice({ price, listPrice, freeVials, vials }: { price: number; listPrice: number; freeVials: number; vials: number }) {
  return (
    <div className="shrink-0 text-right whitespace-nowrap">
      <div className="flex items-center justify-end gap-1.5">
        <FreePill freeVials={freeVials} vials={vials} />
        <span className="text-[15px] font-bold tracking-[-0.01em] tabular-nums">{freeVials >= vials && vials > 0 ? moneyCents(0) : moneyCents(price)}</span>
      </div>
      {freeVials > 0 ? <span className="mt-0.5 block text-[12.5px] text-[#9aa39e] line-through">{moneyCents(listPrice)}</span> : null}
    </div>
  );
}

function QuantityStepper({
  name,
  quantity,
  decreaseLabel,
  increaseLabel,
  increaseDisabled,
  onDecrease,
  onIncrease,
}: {
  name: string;
  quantity: number;
  decreaseLabel: string;
  increaseLabel: string;
  increaseDisabled?: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="inline-flex h-[34px] items-center overflow-hidden rounded-full border border-[#dde3e0] bg-[#ffffff]">
      <button type="button" className="h-[34px] w-[38px] text-[18px] leading-none text-[#0f1714]" aria-label={decreaseLabel} onClick={onDecrease}>
        −
      </button>
      <span className="min-w-[26px] text-center text-[14.5px] font-semibold tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className="h-[34px] w-[38px] text-[18px] leading-none text-[#0f1714] disabled:opacity-40"
        aria-label={increaseLabel}
        disabled={increaseDisabled}
        onClick={onIncrease}
      >
        +
      </button>
      <span className="sr-only">{name} quantity</span>
    </div>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="inline-flex h-[34px] items-center gap-1.5 px-1.5 text-[13.5px] font-medium text-[#7a8580]" aria-label={label} onClick={onClick}>
      <TrashIcon />
      Remove
    </button>
  );
}

export function CartSheet() {
  const mobile = useMobileCartSheet();
  const { cartOpen, setCartOpen, bag, subscriptions, count, subtotal, b1g3, setQuantity, setSubscriptionQuantity, remove, removeSubscription, stockNotice } = useCart();
  const stock = useStock();
  const stockLines = [
    ...Object.entries(bag).map(([sku, quantity]) => ({ sku, quantity, label: stockLabel(sku) })),
    ...subscriptions.map((line) => ({ sku: line.sku, quantity: line.quantity, label: stockLabel(line.sku) })),
  ];
  const stockProblem = stock.ready ? stock.issue(stockLines) : "Checking availability…";
  const lines = Object.entries(bag);
  const empty = lines.length === 0 && subscriptions.length === 0;
  const upsellSkus = [...lines.map(([sku]) => sku), ...subscriptions.map((line) => line.sku)];
  const checkoutTotal = moneyCents(subtotal);

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side={mobile ? "bottom" : "right"}
        showCloseButton={false}
        overlayClassName="z-[75] bg-[rgba(15,23,20,0.45)] backdrop-blur-[4px] supports-backdrop-filter:backdrop-blur-[4px]"
        className={
          mobile
            ? "z-[75] top-12 right-0 bottom-0 left-0 h-auto max-h-none w-full! max-w-none! gap-0 overflow-hidden rounded-t-[22px] border-0 bg-[#ffffff] p-0 text-[#0f1714] shadow-[0_-8px_40px_rgba(8,20,14,0.22)] duration-300 data-[side=bottom]:h-auto data-[side=bottom]:data-ending-style:translate-y-full data-[side=bottom]:data-starting-style:translate-y-full"
            : "z-[75] h-dvh w-full! max-w-[100vw]! gap-0 overflow-hidden border-0 bg-[#ffffff] p-0 text-[#0f1714] sm:max-w-md! data-[side=right]:w-full! data-[side=right]:sm:max-w-md!"
        }
      >
        {mobile ? (
          <div className="flex h-5 shrink-0 items-start justify-center pt-2" aria-hidden="true">
            <span className="block h-1 w-9 rounded-full bg-[#d1d5db]" />
          </div>
        ) : null}
        <header className="flex shrink-0 items-center justify-between px-5 pt-1 pb-3">
          <div className="flex items-center gap-2">
            <SheetTitle className="font-sans text-[22px] leading-none font-bold tracking-[-0.02em] text-[#0f1714]">Cart</SheetTitle>
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#eef2f0] px-2 text-[13px] font-semibold text-[#5b6761]">{count}</span>
          </div>
          <SheetClose
            aria-label="Close"
            className="grid size-9 place-items-center rounded-full bg-[#f1f3f2] text-[#3d4742] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087a43]"
          >
            <CloseIcon />
          </SheetClose>
        </header>
        <SheetDescription className="sr-only">Review items, then check out. Shipping and partner codes are applied at checkout.</SheetDescription>
        <B1g3Progress eligibleVialCount={b1g3.eligibleVialCount} empty={empty} />
        <ShippingGoal subtotal={subtotal} empty={empty} />
        <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
          {empty ? (
            <p className="px-5 py-8 text-[#6b7671]">Your cart is empty.</p>
          ) : (
            <ul className="px-5">
              {lines.map(([sku, quantity]) => {
                const match = getOption(sku);
                if (!match) return null;
                const { product, option } = match;
                const unit = stock.priceOf(sku, option.price) ?? 0;
                const lineQuote = b1g3.lines.find((line) => line.sku === sku);
                return (
                  <li key={sku} className="grid grid-cols-[68px_1fr] gap-x-3.5 border-b border-[#eef2f0] py-4 last:border-b-0">
                    <div className="size-[68px] overflow-hidden rounded-[14px] bg-[#e2f0e8]">
                      <img src={listedImage(sku, option.image)} alt="" width={1080} height={1080} className="size-full scale-[1.12] object-cover object-center" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <p className="text-[15px] leading-tight font-bold tracking-[-0.01em]">
                            <Link href={`/products/${product.slug}/?sku=${encodeURIComponent(sku)}`} onClick={() => setCartOpen(false)}>
                              {product.name}
                            </Link>
                          </p>
                          <p className="mt-0.5 text-[13px] leading-snug text-[#6b7671]">
                            {option.size} · {option.pack}
                          </p>
                        </div>
                        <LinePrice price={lineQuote?.paidTotal ?? unit * quantity} listPrice={unit * quantity} freeVials={lineQuote?.freeVials ?? 0} vials={lineQuote?.vials ?? quantity} />
                      </div>
                      {stock.ready && stock.outOfStock(sku) ? <p className="mt-1 text-sm font-semibold text-[#8a3b32]">Out of stock. Remove it to check out.</p> : null}
                      <div className="mt-3 flex items-center justify-between">
                        <QuantityStepper
                          name={product.name}
                          quantity={quantity}
                          decreaseLabel={`Decrease ${product.name} quantity`}
                          increaseLabel={`Increase ${product.name} quantity`}
                          increaseDisabled={quantity >= 99 || (stock.ready && unitsFor(sku, quantity).units >= (stock.counts[unitsFor(sku, quantity).stockSku] ?? 0))}
                          onDecrease={() => setQuantity(sku, quantity - 1)}
                          onIncrease={() => setQuantity(sku, quantity + 1)}
                        />
                        <RemoveButton label={`Remove ${product.name}`} onClick={() => remove(sku)} />
                      </div>
                    </div>
                  </li>
                );
              })}
              {subscriptions.map((line) => {
                const match = getOption(line.sku);
                if (!match) return null;
                const price = subscribeUnitPrice(stock.priceOf(line.sku, match.option.price) ?? 0);
                const lineQuote = b1g3.lines.find((item) => item.sku === line.sku);
                return (
                  <li key={`${line.sku}-${line.cadence}`} className="grid grid-cols-[68px_1fr] gap-x-3.5 border-b border-[#eef2f0] py-4 last:border-b-0">
                    <div className="size-[68px] overflow-hidden rounded-[14px] bg-[#e2f0e8]">
                      <img src={listedImage(line.sku, match.option.image)} alt="" width={1024} height={1024} className="size-full scale-[1.12] object-cover object-center" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <p className="text-[15px] leading-tight font-bold tracking-[-0.01em]">{match.product.name}</p>
                          <p className="mt-0.5 text-[13px] leading-snug text-[#6b7671]">
                            {match.option.size} · {match.option.pack}
                          </p>
                          <p className="mt-1 text-[13px] font-medium text-[#087a43]">{cadenceLabel(line.cadence)} · Save 10%</p>
                        </div>
                        <LinePrice price={lineQuote?.paidTotal ?? price * line.quantity} listPrice={price * line.quantity} freeVials={lineQuote?.freeVials ?? 0} vials={lineQuote?.vials ?? line.quantity} />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <QuantityStepper
                          name={match.product.name}
                          quantity={line.quantity}
                          decreaseLabel={`Decrease ${match.product.name} subscription`}
                          increaseLabel={`Increase ${match.product.name} subscription`}
                          increaseDisabled={line.quantity >= 99}
                          onDecrease={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity - 1)}
                          onIncrease={() => setSubscriptionQuantity(line.sku, line.cadence, line.quantity + 1)}
                        />
                        <RemoveButton label={`Remove ${match.product.name} subscription`} onClick={() => removeSubscription(line.sku, line.cadence)} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {!empty ? (
            <>
              <CartH20Upsell compact className="mx-5 mt-0.5 mb-4" skus={upsellSkus} onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)} />
              <CartUpsells skus={upsellSkus} onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)} />
            </>
          ) : null}
        </div>
        <div className="shrink-0 border-t border-[#eef2f0] bg-[#ffffff] px-5 pt-3.5 pb-[max(16px,env(safe-area-inset-bottom))] shadow-[0_-6px_18px_rgba(15,23,20,0.03)]">
          {!empty ? <B1g3DiscountRow freeVialCount={b1g3.freeVialCount} discount={b1g3.discount} /> : null}
          <p className="flex items-baseline justify-between">
            <span className="text-[15px] font-medium text-[#2b3832]">{empty ? "Your cart is empty." : "Subtotal"}</span>
            {!empty && <span className="text-[17px] font-bold tracking-[-0.01em] tabular-nums">{checkoutTotal}</span>}
          </p>
          <p className="mt-1 text-[12.5px] text-[#7a8580]">{empty ? "Add a vial to start." : "Shipping & partner codes at checkout · Pay with Zelle"}</p>
          {empty || stockProblem ? (
            <button type="button" className="mt-3.5 flex h-[54px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#087a43] text-[17px] font-semibold tracking-[-0.01em] text-white opacity-50" disabled>
              Checkout
            </button>
          ) : (
            <Link
              href="/checkout/"
              onClick={() => setCartOpen(false)}
              className="mt-3.5 flex h-[54px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#087a43] text-[17px] font-semibold tracking-[-0.01em] text-white shadow-[0_6px_16px_rgba(8,122,67,0.22)] hover:bg-[#076537]"
            >
              Checkout
              <ArrowIcon />
            </Link>
          )}
          {stockProblem && !empty ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{stockProblem}</p> : null}
          {stockNotice ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{stockNotice}</p> : null}
          <button type="button" className="mt-3 w-full text-center text-[14.5px] font-semibold text-[#087a43]" onClick={() => setCartOpen(false)}>
            Continue shopping
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
