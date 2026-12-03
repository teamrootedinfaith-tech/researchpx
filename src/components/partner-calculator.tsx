"use client";

import { moneyExact } from "@/lib/catalog";
import { percentForCustomers } from "@/lib/partners";
import { useState } from "react";

export function PartnerCalculator() {
  const [orders, setOrders] = useState(6);
  const [average, setAverage] = useState(80);
  const [costPercent, setCostPercent] = useState(40);
  const [shipping, setShipping] = useState(8);
  const [yearly, setYearly] = useState(false);
  const rate = percentForCustomers(orders);
  const profitOrders = Math.min(3, orders);
  const percentOrders = Math.max(0, orders - 3);
  const assumedCost = average * (costPercent / 100);
  const processing = average * 0.03;
  const profitEach = Math.max(0, average - assumedCost - shipping - processing);
  const estimate = profitOrders * profitEach + percentOrders * average * rate;
  const shown = yearly ? estimate * 12 : estimate;

  return (
    <form className="rounded-3xl bg-white p-6 shadow-sm" onSubmit={(event) => event.preventDefault()}>
      <style>{`
        input.partner-slider { -webkit-appearance: none; appearance: none; height: 44px; background: transparent; }
        input.partner-slider::-webkit-slider-runnable-track { height: 6px; background: #d5e0da; border-radius: 999px; }
        input.partner-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; margin-top: -11px; border: 0; border-radius: 999px; background: #14342f; }
        input.partner-slider::-moz-range-track { height: 6px; background: #d5e0da; border-radius: 999px; }
        input.partner-slider::-moz-range-thumb { width: 28px; height: 28px; border: 0; border-radius: 999px; background: #14342f; }
      `}</style>
      <h2 className="text-xl font-bold tracking-tight max-md:text-center">See what you could earn.</h2>
      <p className="mt-2 text-base text-[#3e574c] max-md:text-center">Slide to estimate your monthly payout.</p>
      <p className="mt-3 text-4xl font-bold tabular-nums tracking-tight max-md:text-center">{moneyExact(shown)}</p>
      <div className="mt-3 grid grid-cols-2 gap-2 max-md:mx-auto max-md:max-w-xs" role="group" aria-label="Estimate period">
        <button type="button" className={`h-11 rounded-full text-base font-semibold ${yearly ? "bg-[#e6ebe6]" : "bg-[#14342f] text-white"}`} onClick={() => setYearly(false)} aria-pressed={!yearly}>Monthly</button>
        <button type="button" className={`h-11 rounded-full text-base font-semibold ${yearly ? "bg-[#14342f] text-white" : "bg-[#e6ebe6]"}`} onClick={() => setYearly(true)} aria-pressed={yearly}>Yearly</button>
      </div>
      <label className="mt-4 grid gap-1 text-base font-semibold">
        <span className="flex items-baseline justify-between gap-3">
          <span>Referred paid orders</span>
          <span className="tabular-nums">{orders}</span>
        </span>
        <input className="partner-slider w-full" type="range" min={1} max={30} value={orders} onChange={(event) => setOrders(Number(event.target.value))} />
      </label>
      <p className="mt-2 text-sm text-[#4d6558]">Estimate only. Not a quote and not a promise of earnings.</p>
      <details className="mt-3">
        <summary className="flex min-h-11 cursor-pointer items-center text-base font-semibold">How we estimate</summary>
        <div className="grid gap-3 pb-2 text-sm leading-relaxed text-[#3e574c]">
          <p>Monthly is this set of orders. Yearly multiplies that estimate by 12. Each order is treated as a different customer. The first {profitOrders} use an assumed profit. The rest use {Math.round(rate * 100)}% of the product subtotal, with shipping excluded.</p>
          <p>Real profit uses the product cost and shipping cost saved by admin. Those stay blank until someone sets them.</p>
          <Assumption label="Average discounted product subtotal" value={average} min={20} max={200} prefix="$" onChange={setAverage} />
          <Assumption label="Assumed product cost, percent of that subtotal" value={costPercent} min={0} max={80} suffix="%" onChange={setCostPercent} />
          <Assumption label="Assumed shipping cost per order" value={shipping} min={0} max={30} prefix="$" onChange={setShipping} />
        </div>
      </details>
    </form>
  );
}

function Assumption({ label, value, min, max, prefix = "", suffix = "", onChange }: { label: string; value: number; min: number; max: number; prefix?: string; suffix?: string; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-1 text-base font-semibold text-[#14342f]">
      <span className="flex items-baseline justify-between gap-3">
        <span>{label}</span>
        <span className="tabular-nums">{prefix}{value}{suffix}</span>
      </span>
      <input className="partner-slider w-full" type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}
