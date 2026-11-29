"use client";

import Link from "next/link";
import { useState } from "react";

export type CustomerBoardRow = {
  email: string;
  name: string;
  phone: string;
  orderCount: number;
  paid: string;
  lastOrder: string;
};

function initial(name: string, email: string) {
  const source = name.trim() || email.trim() || "?";
  return source.charAt(0).toUpperCase();
}

export function CustomersBoard({ rows }: { rows: CustomerBoardRow[] }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? rows.filter((row) => [row.name, row.email, row.phone].some((value) => value.toLowerCase().includes(needle)))
    : rows;
  return (
    <div>
      <label className="mb-3 grid max-w-sm gap-1 text-xs uppercase tracking-wide text-[#4d6558]">
        Filter
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="h-10 rounded-lg border border-[#e3e8e5] bg-white px-3 text-sm normal-case tracking-normal text-[#14342f]"
        />
      </label>
      {visible.length === 0 ? (
        <p className="rounded-xl border border-[#e3e8e5] bg-white px-4 py-8 text-sm text-[#4d6558] shadow-sm">{rows.length === 0 ? "No customers." : "No matches on this page."}</p>
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {visible.map((row) => (
              <article key={row.email} className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#184a3c] text-sm text-white">{initial(row.name, row.email)}</span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{row.name || "—"}</p>
                    <Link href={`/admin/customers/${encodeURIComponent(row.email)}/`} className="block truncate text-sm text-[#4d6558] underline-offset-2 hover:underline">
                      {row.email}
                    </Link>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div><dt className="text-xs uppercase tracking-wide text-[#4d6558]">Phone</dt><dd>{row.phone || "—"}</dd></div>
                  <div><dt className="text-xs uppercase tracking-wide text-[#4d6558]">Orders</dt><dd className="tabular-nums">{row.orderCount}</dd></div>
                  <div><dt className="text-xs uppercase tracking-wide text-[#4d6558]">Paid total</dt><dd className="tabular-nums">{row.paid}</dd></div>
                  <div><dt className="text-xs uppercase tracking-wide text-[#4d6558]">Last order</dt><dd>{row.lastOrder}</dd></div>
                </dl>
              </article>
            ))}
          </div>
          <div className="hidden overflow-hidden rounded-xl border border-[#e3e8e5] bg-white shadow-sm lg:block">
            <table className="w-full text-left text-sm">
              <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
                <tr className="border-b border-[#e3e8e5]">
                  <th className="px-3 py-2 font-medium">Customer</th>
                  <th className="px-3 py-2 font-medium">Phone</th>
                  <th className="px-3 py-2 font-medium">Orders</th>
                  <th className="px-3 py-2 font-medium">Paid total</th>
                  <th className="px-3 py-2 font-medium">Last order</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.email} className="border-b border-[#e3e8e5] last:border-0 hover:bg-[#f3f7f5]">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-8 items-center justify-center rounded-full bg-[#184a3c] text-xs text-white">{initial(row.name, row.email)}</span>
                        <span>
                          <span className="block font-medium">{row.name || "—"}</span>
                          <Link href={`/admin/customers/${encodeURIComponent(row.email)}/`} className="text-xs text-[#4d6558] underline-offset-2 hover:underline">
                            {row.email}
                          </Link>
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3">{row.phone || "—"}</td>
                    <td className="px-3 py-3 tabular-nums">{row.orderCount}</td>
                    <td className="px-3 py-3 tabular-nums">{row.paid}</td>
                    <td className="px-3 py-3 text-[#4d6558]">{row.lastOrder}</td>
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
