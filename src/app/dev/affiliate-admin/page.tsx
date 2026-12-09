import type { Metadata } from "next";
import { moneyCents } from "@/app/admin/format";
import { notFound } from "next/navigation";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Affiliate admin sample",
  robots: { index: false, follow: false },
};

const rows = [
  { name: "Sample affiliate", code: "SAMPLE1", extra: 1, status: "active", orders: 4, revenue: 57000, units: 7, rate: "not set", commission: "not set", owed: "not set" },
  { name: "Second sample", code: "NORTH4", extra: 0, status: "suspended", orders: 1, revenue: 6500, units: 1, rate: "10%", commission: "$6.50", owed: "$6.50" },
];

export default function AffiliateAdminPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="min-h-screen bg-[#f6f8f7] px-4 py-6 text-[#14342f]">
      <p className="mb-4 rounded-xl border border-[#d5e0da] bg-white px-4 py-3 text-sm">Sample layout. Nothing here is a live affiliate or a live order.</p>
      <div className="mx-auto grid max-w-[1100px] gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-semibold">Affiliates</h1>
            <p className="mt-1 text-sm text-[#4d6558]">Paid orders only. Commission is blank until you set a rate.</p>
          </div>
          <div className="flex gap-3 text-sm font-semibold">
            <span className="underline">Orders CSV</span>
            <span className="underline">Summary CSV</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          {["7d", "30d", "90d", "All"].map((label) => (
            <span key={label} className={`inline-flex h-9 items-center rounded-full px-3 font-semibold ${label === "30d" ? "bg-[#14342f] text-white" : "bg-white"}`}>{label}</span>
          ))}
        </div>
        <form className="grid gap-2 rounded-xl border border-[#e3e8e5] bg-white p-4 md:grid-cols-4">
          <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Account email<input className="h-10 rounded border px-2 text-sm" placeholder="Account email" /></label>
          <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Display name<input className="h-10 rounded border px-2 text-sm" placeholder="Sample affiliate" /></label>
          <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Code<input className="h-10 rounded border px-2 font-mono text-sm" placeholder="SAMPLE1" /></label>
          <button type="button" className="h-10 self-end rounded-lg bg-[#14342f] px-3 text-sm font-semibold text-white">Attach affiliate</button>
        </form>
        <div className="overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
              <tr>
                {["Affiliate", "Code", "Status", "Orders", "Net revenue", "Units", "Rate", "Commission", "Owed"].map((label) => (
                  <th key={label} className="px-3 py-2">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.code} className="border-t border-[#e3e8e5]">
                  <td className="px-3 py-3"><Link href="/dev/affiliate-admin/" className="font-medium underline">{row.name}</Link></td>
                  <td className="px-3 py-3 font-mono">{row.code}{row.extra ? ` +${row.extra}` : ""}</td>
                  <td className="px-3 py-3">{row.status}</td>
                  <td className="px-3 py-3 tabular-nums">{row.orders}</td>
                  <td className="px-3 py-3 tabular-nums">{moneyCents(row.revenue)}</td>
                  <td className="px-3 py-3 tabular-nums">{row.units}</td>
                  <td className="px-3 py-3">{row.rate}</td>
                  <td className="px-3 py-3">{row.commission}</td>
                  <td className="px-3 py-3">{row.owed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
