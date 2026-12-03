import { costAction, shippingCostAction } from "@/app/admin/partner-actions";
import { requireAdmin } from "@/lib/admin";
import { costTable } from "@/lib/partner-store";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminCostsPage() {
  if (!(await requireAdmin())) notFound();
  const table = await costTable();
  return (
    <section>
      <h1 className="text-[22px] font-semibold">Product cost</h1>
      {table.missing ? (
        <p className="mt-3 rounded-xl border border-[#e7c56a] bg-[#fff8eb] px-4 py-3 text-sm">Costs are blank until you save them. Orders that include a blank product cost, and profit-share orders without a shipping cost, stay in pending review. Do not guess a cost.</p>
      ) : null}
      <form action={shippingCostAction} className="mt-4 flex flex-wrap items-end gap-2 rounded-xl border border-[#e3e8e5] bg-white p-4">
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">
          Actual shipping cost per order, dollars
          <input name="dollars" defaultValue={table.shippingCostCents == null ? "" : (table.shippingCostCents / 100).toFixed(2)} placeholder="Not set" className="h-10 w-32 rounded border px-2 text-sm normal-case" />
        </label>
        <button type="submit" className="h-10 rounded-lg bg-[#14342f] px-3 text-sm font-semibold text-white">Save shipping cost</button>
      </form>
      <div className="mt-4 overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
            <tr>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2">SKU</th>
              <th className="px-3 py-2">Cost</th>
            </tr>
          </thead>
          <tbody>
            {table.variants.map((row) => (
              <tr key={row.sku} className="border-t border-[#e3e8e5]">
                <td className="px-3 py-3">{row.name} · {row.size} · {row.pack}</td>
                <td className="px-3 py-3 font-mono">{row.sku}</td>
                <td className="px-3 py-3">
                  <form action={costAction} className="flex items-center gap-2">
                    <input type="hidden" name="sku" value={row.sku} />
                    <input name="dollars" aria-label={`${row.sku} cost`} defaultValue={row.costCents == null ? "" : (row.costCents / 100).toFixed(2)} placeholder="Not set" className="h-9 w-28 rounded border px-2" />
                    <button type="submit" className="text-sm font-semibold underline">Save</button>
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
