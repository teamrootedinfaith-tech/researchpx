"use client";

import { type AccountUser } from "@/app/account/_components/account-data";
import { useCart } from "@/components/cart-provider";
import { getOption, moneyExact } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { pointsMultiplier } from "@/lib/membership";
import { Check, Plus, ShoppingBag } from "lucide-react";
import Link from "next/link";

export const cardClass = "min-w-0 max-w-full rounded-xl border border-[#e3e8e5] bg-white shadow-sm";

const railSkus = ["ghk1", "bpc", "PX-3-RT_10mg", "PX-2-TZ_10mg", "PX-1-SM_10mg", "PX-H20_10mL"];

export function VerifyBanner({ user }: { user: AccountUser }) {
  return (
    <div className="rounded-xl border border-[#f0ddb0] bg-[#fff4df] p-4 text-sm text-[#8a5a12]" data-testid="verify-banner">
      <p>Verify your email to open order history, the COA vault, subscriptions, membership, and points.</p>
      <a className="mt-2 inline-flex min-h-11 items-center font-medium underline" href={`/account/check-email/?email=${encodeURIComponent(user.email || "")}`}>
        Resend the verification link
      </a>
    </div>
  );
}

export function StatusPill({ label, tone }: { label: string; tone: "green" | "amber" | "red" | "grey" }) {
  const tones = {
    green: "bg-[#e7f6ee] text-[#146c43]",
    amber: "bg-[#fff4df] text-[#8a5a12]",
    red: "bg-[#fdecec] text-[#9b2c2c]",
    grey: "bg-[#eef1f0] text-[#5c6b64]",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function orderStatus(status: string) {
  if (status === "paid") return { label: "Paid", tone: "green" as const };
  if (status === "payment_failed") return { label: "Failed", tone: "red" as const };
  if (status === "pending_zelle") return { label: "Awaiting Zelle payment", tone: "amber" as const };
  if (status === "pending_card") return { label: "Card pending", tone: "amber" as const };
  if (status === "pending_bank") return { label: "Bank pending", tone: "amber" as const };
  if (status === "pending_crypto") return { label: "Crypto pending", tone: "amber" as const };
  return { label: status.replaceAll("_", " "), tone: "grey" as const };
}

export function paymentLabel(method: string) {
  if (method === "zelle") return "Zelle";
  if (method === "card") return "Card";
  if (method === "bank") return "Bank";
  if (method === "crypto") return "Crypto";
  return method;
}

export function placedStamp(value: string, withTime = false) {
  return new Intl.DateTimeFormat("en-US", withTime ? { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" } : { month: "short", day: "numeric" }).format(new Date(value));
}

export function pointsHint(points: number, tier: "none" | "member" | "vip" | "founder") {
  if (points <= 0) return "No points yet";
  const rate = pointsMultiplier(tier);
  if (!rate) return "No points yet";
  return `${rate}× points per $1`;
}

export function ProductRail() {
  const { bag, requestAdd } = useCart();
  const cards = railSkus.flatMap((sku) => {
    const match = getOption(sku);
    if (!match || match.option.price == null) return [];
    return [{ sku, name: match.product.name, size: match.option.size, pack: match.option.pack, price: match.option.price, image: listedImage(sku, match.option.image) }];
  });
  return (
    <section className={`${cardClass} p-4`}>
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold break-words">Add to your next order</h2>
          <p className="text-sm break-words text-[#4d6558]">Adds to your bag. Checkout stays on the store.</p>
        </div>
        <Link href="/catalog/" className="shrink-0 text-sm text-[#184a3c] underline-offset-2 hover:underline">
          See the catalog
        </Link>
      </div>
      <div className="mt-4 flex w-full min-w-0 gap-3 overflow-x-auto overscroll-x-contain pb-1">
        {cards.map((item) => {
          const added = (bag[item.sku] ?? 0) > 0;
          return (
            <article key={item.sku} className="w-40 shrink-0 rounded-xl border border-[#e3e8e5] p-3">
              <img src={item.image} alt={item.name} className="mx-auto h-28 w-full object-contain" />
              <p className="mt-2 text-sm font-medium">{item.name}</p>
              <p className="text-xs text-[#4d6558]">
                {item.size} · {item.pack}
              </p>
              <p className="mt-1 text-sm">{moneyExact(item.price)}</p>
              {added ? (
                <p className="mt-2 flex h-10 items-center justify-center gap-1 rounded-lg border border-[#b7e4c7] text-sm text-[#146c43]">
                  <Check className="size-4" /> Added
                </p>
              ) : (
                <button type="button" className="mt-2 flex h-10 w-full items-center justify-center gap-1 rounded-lg border border-[#e3e8e5] text-sm" onClick={() => requestAdd(item.sku, 1)}>
                  <Plus className="size-4" /> Add
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function EmptyOrders() {
  return (
    <section className={`${cardClass} p-6`}>
      <h2 className="text-lg font-semibold">Orders</h2>
      <span className="mt-4 flex size-10 items-center justify-center rounded-xl bg-[#e7f3ea] text-[#184a3c]">
        <ShoppingBag className="size-5" />
      </span>
      <p className="mt-3 font-medium">No orders yet</p>
      <p className="text-sm text-[#4d6558]">Orders will show up here. Certificates are available on request.</p>
      <Link href="/catalog/" className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-[#184a3c] px-4 text-sm font-medium text-white">
        <ShoppingBag className="size-4" /> Shop peptides
      </Link>
    </section>
  );
}

export function buyAgain(lines: { sku?: string; quantity: number }[], requestAdd: (sku: string, quantity?: number) => void) {
  const valid = lines.flatMap((line) => {
    if (!line.sku || !getOption(line.sku)) return [];
    return [{ sku: line.sku, quantity: line.quantity }];
  });
  if (!valid.length) return;
  for (const line of valid) requestAdd(line.sku, line.quantity);
}
