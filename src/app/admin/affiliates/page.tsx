import { createAffiliateAction } from "@/app/admin/affiliate-actions";
import { moneyCents } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { affiliateLeaderboard, parseRange } from "@/lib/affiliate-store";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

function moneyOrDash(cents: number | null) {
  return cents == null ? "—" : moneyCents(cents);
}

export default async function AdminAffiliatesPage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string; notice?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const params = await searchParams;
  const range = parseRange(params);
  const rows = await affiliateLeaderboard(range);
  const query = new URLSearchParams();
  query.set("range", range.preset);
  if (params.from) query.set("from", params.from);
  if (params.to) query.set("to", params.to);
  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold">Affiliates</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#4d6558]">Paid orders only. Commission is the partner ladder. A dash means product cost or shipping cost is not on file, so that profit cannot be calculated.</p>
        </div>
        <div className="flex gap-3 text-sm font-semibold">
          <a className="underline" href={`/api/admin/affiliates/export/?kind=orders&${query.toString()}`}>Orders CSV</a>
          <a className="underline" href={`/api/admin/affiliates/export/?kind=summary&${query.toString()}`}>Summary CSV</a>
        </div>
      </div>
      {params.notice && params.notice !== "saved" ? <p className="text-sm text-[#8a3b32]">{params.notice}</p> : null}
      <form action="/admin/affiliates/" className="flex flex-wrap items-center gap-2 text-sm">
        {["7", "30", "90", "all"].map((id) => (
          <a key={id} href={`/admin/affiliates/?range=${id}`} className={`inline-flex h-9 items-center rounded-full px-3 font-semibold ${range.preset === id ? "bg-[#14342f] text-white" : "bg-white"}`}>{id === "all" ? "All" : `${id}d`}</a>
        ))}
        <input type="hidden" name="range" value="custom" />
        <input name="from" type="date" defaultValue={params.from} aria-label="From" className="h-9 rounded border px-2" />
        <input name="to" type="date" defaultValue={params.to} aria-label="To" className="h-9 rounded border px-2" />
        <button className="h-9 rounded-full bg-white px-3 font-semibold" type="submit">Custom</button>
      </form>
      <form action={createAffiliateAction} className="grid gap-2 rounded-xl border border-[#e3e8e5] bg-white p-4 md:grid-cols-4">
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Account email<input name="email" type="email" required className="h-10 rounded border px-2 text-sm normal-case" /></label>
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Display name<input name="name" className="h-10 rounded border px-2 text-sm normal-case" /></label>
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Code<input name="code" required className="h-10 rounded border px-2 font-mono text-sm normal-case" /></label>
        <button type="submit" className="h-10 self-end rounded-lg bg-[#14342f] px-3 text-sm font-semibold text-white">Attach affiliate</button>
      </form>
      <div className="overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
            <tr>
              {["Affiliate", "Code", "Status", "Orders", "Net revenue", "Units", "Commission", "Owed"].map((label) => (
                <th key={label} className="px-3 py-2">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={8} className="px-3 py-6 text-[#4d6558]">No affiliates yet.</td></tr>
            ) : rows.map((row) => (
              <tr key={row.id} className="border-t border-[#e3e8e5]">
                <td className="px-3 py-3"><Link href={`/admin/affiliates/${row.id}/`} className="font-medium underline">{row.name}</Link></td>
                <td className="px-3 py-3 font-mono">{row.code}{row.extraCodes ? ` +${row.extraCodes}` : ""}</td>
                <td className="px-3 py-3">{row.status}</td>
                <td className="px-3 py-3 tabular-nums">{row.paidOrders}</td>
                <td className="px-3 py-3 tabular-nums">{moneyCents(row.revenueCents)}</td>
                <td className="px-3 py-3 tabular-nums">{row.units}</td>
                <td className="px-3 py-3" title={row.commissionCents == null ? "Product cost or shipping cost is not on file, so profit cannot be calculated." : undefined}>{moneyOrDash(row.commissionCents)}</td>
                <td className="px-3 py-3" title={row.owedCents == null ? "Owed cannot be totaled until every paid order in the range has a commission." : undefined}>{moneyOrDash(row.owedCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
