"use client";

import { catalog } from "@/data/catalog";
import { isListed, moneyExact, vialCount } from "@/lib/catalog";
import { discountedProductSubtotal, estimatePartnerEarnings, medianPrice } from "@/lib/partners";
import { useMemo, useState } from "react";

const presets = [
  { id: "friends", label: "A few friends", orders: 4 },
  { id: "community", label: "A small community", orders: 10 },
  { id: "audience", label: "An active audience", orders: 20 },
] as const;

export function PartnerCalculator() {
  const basis = useMemo(() => {
    const prices = catalog.filter(isListed).flatMap((product) =>
      product.options.filter((option) => vialCount(option.pack) === 1 && option.price != null).map((option) => option.price as number),
    );
    const median = medianPrice(prices);
    return { median, discounted: discountedProductSubtotal(median), count: prices.length };
  }, []);
  const [orders, setOrders] = useState(10);
  const estimate = estimatePartnerEarnings({
    paidOrders: orders,
    averageDiscountedSubtotalCents: Math.round(basis.discounted * 100),
  });

  return (
    <form className="rounded-3xl border border-white/10 bg-[#141816] p-5 text-[#f4f6f4] shadow-[0_24px_60px_rgb(0_0_0/0.28)] sm:p-8" onSubmit={(event) => event.preventDefault()}>
      <style>{`
        input.partner-slider { -webkit-appearance: none; appearance: none; height: 44px; background: transparent; }
        input.partner-slider::-webkit-slider-runnable-track { height: 6px; background: #2a3330; border-radius: 999px; }
        input.partner-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; margin-top: -11px; border: 0; border-radius: 999px; background: #f4f6f4; }
        input.partner-slider::-moz-range-track { height: 6px; background: #2a3330; border-radius: 999px; }
        input.partner-slider::-moz-range-thumb { width: 28px; height: 28px; border: 0; border-radius: 999px; background: #f4f6f4; }
      `}</style>
      <p className="text-sm font-semibold tracking-[0.14em] text-[#d5ddd8] uppercase">Estimate</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-balance md:text-4xl">What if you were getting paid on the orders you are already influencing?</h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#d5ddd8]">This number is only the percent commission after the first 3 orders. It is an estimate, not a quote and not a promise.</p>
      <p className="mt-6 text-5xl font-bold tracking-tight tabular-nums">{moneyExact(estimate.percentCents / 100)}</p>
      <p className="mt-2 text-sm text-[#d5ddd8]">{estimate.ordersAt20} orders at 20% · {estimate.ordersAt25} orders at 25%</p>
      <div className="mt-6 grid gap-2 sm:grid-cols-3">
        {presets.map((preset) => (
          <button key={preset.id} type="button" aria-pressed={orders === preset.orders} className={`h-12 rounded-full text-sm font-bold ${orders === preset.orders ? "bg-[#f4f6f4] text-[#101412]" : "bg-white/10 text-[#f4f6f4]"}`} onClick={() => setOrders(preset.orders)}>
            {preset.label}
          </button>
        ))}
      </div>
      <label className="mt-6 grid gap-1 text-base font-semibold">
        <span className="flex items-baseline justify-between gap-3">
          <span>Referred paid orders</span>
          <span className="tabular-nums">{orders}</span>
        </span>
        <input className="partner-slider w-full" type="range" min={1} max={40} value={orders} onChange={(event) => setOrders(Number(event.target.value))} />
      </label>
      <div className="mt-5 grid gap-3 text-sm leading-relaxed text-[#d5ddd8]">
        <p>Assumptions, stated: one new buyer email per order, in that order. Each order’s product subtotal is the median listed 1-vial catalog price after the 10% partner discount: {moneyExact(basis.median)} becomes {moneyExact(basis.discounted)}. That median is taken from {basis.count} listed single-vial prices. Shipping is not part of this percent.</p>
        <p>The first {estimate.profitOrders} orders are not in the dollar figure. Those pay the profit: discounted product subtotal, minus product cost, minus shipping cost, minus 3% processing, and never below $0. Until those costs are recorded for the order, that profit stays in review.</p>
      </div>
    </form>
  );
}
