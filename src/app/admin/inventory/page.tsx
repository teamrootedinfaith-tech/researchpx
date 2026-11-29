import { notFound } from "next/navigation";
import { NoticeBanner } from "@/app/admin/_components/notice-banner";
import { StatusBadge, StockBadge } from "@/app/admin/_components/status-badge";
import { saveInventoryAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin";
import { listAdminInventory } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export default async function InventoryPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const params = await searchParams;
  const rows = await listAdminInventory();
  const out = rows.filter((row) => row.onHand === 0).length;
  const low = rows.filter((row) => row.low && row.onHand > 0).length;
  return (
    <section>
      <h1 className="text-[22px] font-semibold text-[#14342f]">Inventory</h1>
      <details className="mt-3 rounded-xl border border-[#e3e8e5] bg-white px-4 py-3 text-sm shadow-sm">
        <summary className="cursor-pointer font-medium">How counts work</summary>
        <p className="mt-2 max-w-2xl text-[#4d6558]">
          Counts stay at the numbers saved here. Placing or paying an order does not change them, and the catalog does not hide a product when the count is zero.
        </p>
      </details>
      <div className="mt-4">
        <NoticeBanner notice={params.notice} />
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Out</dt>
          <dd className="mt-1 text-2xl tabular-nums">{out}</dd>
        </div>
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Low</dt>
          <dd className="mt-1 text-2xl tabular-nums">{low}</dd>
        </div>
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Total SKUs</dt>
          <dd className="mt-1 text-2xl tabular-nums">{rows.length}</dd>
        </div>
      </dl>
      <div className="mt-4 overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white shadow-sm">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
            <tr className="border-b border-[#e3e8e5]">
              <th className="px-3 py-2 font-medium">Product</th>
              <th className="px-3 py-2 font-medium">SKU</th>
              <th className="px-3 py-2 font-medium">Size</th>
              <th className="px-3 py-2 font-medium">Pack</th>
              <th className="px-3 py-2 font-medium">Lot</th>
              <th className="px-3 py-2 font-medium">COA</th>
              <th className="px-3 py-2 font-medium">On hand</th>
              <th className="px-3 py-2 font-medium">Low at</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.sku} className={`border-b border-[#e3e8e5] last:border-0 ${row.onHand === 0 ? "bg-[#fdecec]" : row.low ? "bg-[#fff8eb]" : "hover:bg-[#f3f7f5]"}`}>
                <td className="px-3 py-3">
                  <span className="font-medium">{row.name}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    <StockBadge onHand={row.onHand} low={row.low} />
                    {!row.listed && <StatusBadge label="Unlisted" tone="outline" />}
                  </span>
                </td>
                <td className="px-3 py-3 font-mono">{row.sku}</td>
                <td className="px-3 py-3">{row.size}</td>
                <td className="px-3 py-3">{row.pack}</td>
                <td className="px-3 py-3 font-mono">{row.lot || "—"}</td>
                <td className="px-3 py-3">{row.coaOnFile ? "On file" : "Missing"}</td>
                <td className="px-3 py-3" colSpan={2}>
                  <form action={saveInventoryAction} className="flex flex-wrap items-end gap-2">
                    <input type="hidden" name="sku" value={row.sku} />
                    <label className="grid gap-1 text-[11px] uppercase tracking-wide text-[#4d6558]">
                      On hand
                      <input name="onHand" type="number" min={0} step={1} defaultValue={row.onHand} aria-label={`${row.sku} on hand`} className="h-9 w-20 rounded border border-[#e3e8e5] bg-white px-2 text-sm normal-case" />
                    </label>
                    <label className="grid gap-1 text-[11px] uppercase tracking-wide text-[#4d6558]">
                      Low at
                      <input name="threshold" type="number" min={0} step={1} defaultValue={row.threshold} aria-label={`${row.sku} low stock`} className="h-9 w-20 rounded border border-[#e3e8e5] bg-white px-2 text-sm normal-case" />
                    </label>
                    <button type="submit" className="h-9 rounded-lg bg-[#184a3c] px-3 text-xs font-medium text-white">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
