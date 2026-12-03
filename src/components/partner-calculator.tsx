"use client";

import { moneyExact } from "@/lib/catalog";
import { percentForCustomers } from "@/lib/partners";
import { useState } from "react";

export function PartnerCalculator() {
  const [orders, setOrders] = useState(6);
  const [average, setAverage] = useState(80);
  const [costPercent, setCostPercent] = useState(40);
  const [shipping, setShipping] = useState(8);
  const customers = orders;
  const rate = percentForCustomers(customers);
  const profitOrders = Math.min(3, orders);
  const percentOrders = Math.max(0, orders - 3);
  const assumedCost = average * (costPercent / 100);
  const processing = average * 0.03;
  const profitEach = Math.max(0, average - assumedCost - shipping - processing);
  const estimate = profitOrders * profitEach + percentOrders * average * rate;
  return (
    <form className="rounded-3xl bg-white p-5 shadow-sm" onSubmit={(event) => event.preventDefault()}>
      <h2 className="text-2xl font-bold tracking-tight">Earnings calculator</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#4d6558]">Estimate only. Not a quote and not a promise of earnings. The first three orders use the assumed cost and shipping below. Real profit uses the product cost and shipping cost saved by admin, which stay blank until someone sets them.</p>
      <div className="mt-4 grid gap-4">
        <Slider label="Referred paid orders" value={orders} min={1} max={30} onChange={setOrders} />
        <Slider label="Average discounted product subtotal" value={average} min={20} max={200} prefix="$" onChange={setAverage} />
        <Slider label="Assumed product cost, percent of that subtotal" value={costPercent} min={0} max={80} suffix="%" onChange={setCostPercent} />
        <Slider label="Assumed shipping cost per order" value={shipping} min={0} max={30} prefix="$" onChange={setShipping} />
      </div>
      <p className="mt-4 text-sm">This estimate treats each order as a different customer. From order 4 the rate shown is {Math.round(rate * 100)}%.</p>
      <p className="mt-2 text-3xl font-bold tabular-nums">{moneyExact(estimate)}</p>
      <p className="text-sm text-[#4d6558]">Estimated total across {orders} orders. First {profitOrders} use the profit assumption. The rest use the percent rate, with shipping excluded.</p>
    </form>
  );
}

function Slider({ label, value, min, max, prefix = "", suffix = "", onChange }: { label: string; value: number; min: number; max: number; prefix?: string; suffix?: string; onChange: (value: number) => void }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      <span className="flex items-baseline justify-between gap-3">
        <span>{label}</span>
        <span className="tabular-nums font-bold">{prefix}{value}{suffix}</span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} className="w-full accent-[#184a3c]" />
    </label>
  );
}
