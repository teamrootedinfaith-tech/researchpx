"use client";

import { Bitcoin, CreditCard, Landmark, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FulfillmentBadge, PaymentBadge } from "@/app/admin/_components/status-badge";

export type OrderBoardRow = {
  number: string;
  email: string;
  name: string;
  status: string;
  paymentMethod: string;
  fulfillmentStatus: string;
  total: string;
  placed: string;
};

function MethodIcon({ method }: { method: string }) {
  const className = "size-3.5 text-[#4d6558]";
  if (method === "zelle") return <Send className={className} aria-label="Zelle" />;
  if (method === "bank") return <Landmark className={className} aria-label="Bank" />;
  if (method === "crypto") return <Bitcoin className={className} aria-label="Crypto" />;
  return <CreditCard className={className} aria-label="Card" />;
}

function toShip(row: OrderBoardRow) {
  return row.status === "paid" && row.fulfillmentStatus === "unfulfilled";
}

export function OrdersBoard({ rows }: { rows: OrderBoardRow[] }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? rows.filter((row) => [row.number, row.name, row.email].some((value) => value.toLowerCase().includes(needle)))
    : rows;
  return (
    <div>
      <label className="mb-3 grid max-w-sm gap-1 text-xs uppercase tracking-wide text-[#4d6558]">
        Filter this page
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-10 rounded-lg border border-[#e3e8e5] bg-white px-3 text-sm normal-case tracking-normal text-[#14342f]"
        />
      </label>
      {visible.length === 0 ? (
        <p className="rounded-xl border border-[#e3e8e5] bg-white px-4 py-8 text-sm text-[#4d6558] shadow-sm">{rows.length === 0 ? "No orders." : "No matches on this page."}</p>
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {visible.map((row) => (
              <article key={row.number} className={`rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm ${toShip(row) ? "border-l-[3px] border-l-[#3b82f6]" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/admin/orders/${encodeURIComponent(row.number)}/`} className="font-mono text-sm underline-offset-2 hover:underline">
                    {row.number}
                  </Link>
                  <span className="text-sm tabular-nums">{row.total}</span>
                </div>
                <p className="mt-2 font-medium">{row.name || "—"}</p>
                <p className="text-sm text-[#4d6558]">{row.email}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <PaymentBadge status={row.status} />
                  <MethodIcon method={row.paymentMethod} />
                  <FulfillmentBadge status={row.status} fulfillment={row.fulfillmentStatus} />
                </div>
                <p className="mt-2 text-xs text-[#4d6558]">{row.placed}</p>
              </article>
            ))}
          </div>
          <div className="hidden overflow-hidden rounded-xl border border-[#e3e8e5] bg-white shadow-sm lg:block">
            <table className="w-full text-left text-sm">
              <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
                <tr className="border-b border-[#e3e8e5]">
                  <th className="px-3 py-2 font-medium">Order</th>
                  <th className="px-3 py-2 font-medium">Customer</th>
                  <th className="px-3 py-2 font-medium">Payment</th>
                  <th className="px-3 py-2 font-medium">Fulfillment</th>
                  <th className="px-3 py-2 font-medium">Total</th>
                  <th className="px-3 py-2 font-medium">Placed</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.number} className={`border-b border-[#e3e8e5] last:border-0 hover:bg-[#f3f7f5] ${toShip(row) ? "border-l-[3px] border-l-[#3b82f6]" : ""}`}>
                    <td className="px-3 py-3">
                      <Link href={`/admin/orders/${encodeURIComponent(row.number)}/`} className="font-mono underline-offset-2 hover:underline">
                        {row.number}
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <span className="block font-medium">{row.name || "—"}</span>
                      <span className="block text-xs text-[#4d6558]">{row.email}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-2">
                        <PaymentBadge status={row.status} />
                        <MethodIcon method={row.paymentMethod} />
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <FulfillmentBadge status={row.status} fulfillment={row.fulfillmentStatus} />
                    </td>
                    <td className="px-3 py-3 tabular-nums">{row.total}</td>
                    <td className="px-3 py-3 text-[#4d6558]">{row.placed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
