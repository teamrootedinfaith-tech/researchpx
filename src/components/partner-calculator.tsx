"use client";

import { catalog } from "@/data/catalog";
import { isListed, moneyExact, vialCount } from "@/lib/catalog";
import { discountedProductSubtotal, estimatePartnerEarnings, medianPrice } from "@/lib/partners";
import { useMemo, useState } from "react";

const presets = [
  { id: "friends", label: "A few friends", buyers: 4, orders: 1 },
  { id: "community", label: "A small community", buyers: 8, orders: 2 },
  { id: "audience", label: "An active audience", buyers: 20, orders: 1 },
] as const;

const rewards = [
  { id: "vial", at: 5, label: "Free vial" },
  { id: "credit", at: 9, label: "$100 credit" },
  { id: "lifetime", at: 15, label: "25% tier" },
] as const;

export function PartnerCalculator() {
  const basis = useMemo(() => {
    const prices = catalog.filter(isListed).flatMap((product) =>
      product.options.filter((option) => vialCount(option.pack) === 1 && option.price != null).map((option) => option.price as number),
    );
    const median = medianPrice(prices);
    return { discounted: discountedProductSubtotal(median) };
  }, []);
  const [buyers, setBuyers] = useState(8);
  const [ordersEach, setOrdersEach] = useState(2);
  const estimate = estimatePartnerEarnings({
    buyers,
    ordersPerBuyer: ordersEach,
    averageDiscountedSubtotalCents: Math.round(basis.discounted * 100),
  });

  return (
    <form className="rounded-3xl border border-[#e3ebe6] bg-white p-5 text-[#14342f] shadow-[0_10px_28px_rgb(20_52_47/0.05)] sm:p-8" onSubmit={(event) => event.preventDefault()}>
      <style>{`
        input.partner-slider { -webkit-appearance: none; appearance: none; height: 44px; background: transparent; }
        input.partner-slider::-webkit-slider-runnable-track { height: 6px; background: #d5e0da; border-radius: 999px; }
        input.partner-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; margin-top: -11px; border: 0; border-radius: 999px; background: #14342f; }
        input.partner-slider::-moz-range-track { height: 6px; background: #d5e0da; border-radius: 999px; }
        input.partner-slider::-moz-range-thumb { width: 28px; height: 28px; border: 0; border-radius: 999px; background: #14342f; }
      `}</style>
      <p className="text-sm font-semibold tracking-[0.14em] text-[#184a3c] uppercase">Estimate</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-balance text-[#14342f] md:text-4xl">What if you were getting paid on the orders you are already influencing?</h2>
      <p className="mt-6 text-5xl font-bold tracking-tight text-[#14342f] tabular-nums">{moneyExact(estimate.percentCents / 100)}</p>
      <p className="mt-2 text-base text-[#3e574c]">{estimate.ordersAt20} orders at 20% · {estimate.ordersAt25} orders at 25%</p>
      <p className="mt-3 text-lg font-semibold text-[#14342f]">+ the profit on your first 3 orders</p>
      <div className="mt-5 flex flex-wrap gap-2" aria-label="Rewards unlocked">
        {rewards.map((reward) => {
          const on = buyers >= reward.at;
          return (
            <span key={reward.id} className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm font-bold transition ${on ? "border-[#14342f] bg-[#14342f] text-white" : "border-[#d5e0da] bg-white text-[#14342f]"}`}>
              {on ? "Unlocked · " : ""}{reward.label}
            </span>
          );
        })}
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-3">
        {presets.map((preset) => {
          const on = buyers === preset.buyers && ordersEach === preset.orders;
          return (
            <button key={preset.id} type="button" aria-pressed={on} className={`h-12 rounded-full text-sm font-bold transition ${on ? "bg-[#14342f] text-white" : "border border-[#d5e0da] bg-[#f6f7f5] text-[#14342f] hover:bg-[#e7f3ea]"}`} onClick={() => { setBuyers(preset.buyers); setOrdersEach(preset.orders); }}>
              {preset.label}
            </button>
          );
        })}
      </div>
      <Slider label="Referred buyers" value={buyers} min={1} max={30} onChange={setBuyers} />
      <Slider label="Orders per buyer" value={ordersEach} min={1} max={4} onChange={setOrdersEach} />
      <p className="mt-5 text-sm leading-relaxed text-[#3e574c]">Based on an average order of {moneyExact(basis.discounted)} after the 10% discount. Estimates only.</p>
    </form>
  );
}

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <label className="mt-5 grid gap-1 text-base font-semibold">
      <span className="flex items-baseline justify-between gap-3">
        <span>{label}</span>
        <span className="tabular-nums">{value}</span>
      </span>
      <input className="partner-slider w-full" type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}
