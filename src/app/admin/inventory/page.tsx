import { notFound } from "next/navigation";
import { saveInventoryAction } from "@/app/admin/actions";
import { noticeText } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { listAdminInventory } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export default async function InventoryPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const params = await searchParams;
  const rows = await listAdminInventory();
  const notice = noticeText(params.notice);
  return (
    <section>
      <h1 className="text-3xl text-[#14342f]">Inventory</h1>
      <p className="mt-2 max-w-2xl text-sm text-[#3e574c]">
        Counts stay at the numbers saved here. Placing or paying an order does not change them, and the catalog does not hide a product when the count is zero.
      </p>
      {notice && <p className="mt-3 rounded-lg bg-[#e7f3ea] px-3 py-2 text-sm">{notice}</p>}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="text-[#3e574c]">
            <tr className="border-b">
              <th className="py-2 pr-3 font-medium">Product</th>
              <th className="py-2 pr-3 font-medium">SKU</th>
              <th className="py-2 pr-3 font-medium">Size</th>
              <th className="py-2 pr-3 font-medium">Pack</th>
              <th className="py-2 pr-3 font-medium">Lot</th>
              <th className="py-2 pr-3 font-medium">COA</th>
              <th className="py-2 pr-3 font-medium">On hand</th>
              <th className="py-2 font-medium">Low at</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.sku} className="border-b border-[#e7f3ea]">
                <td className="py-2 pr-3">
                  {row.name}
                  {!row.listed && <span className="ml-2 text-xs text-[#3e574c]">Unlisted</span>}
                  {row.low && <span className="ml-2 rounded bg-[#e7f3ea] px-1.5 py-0.5 text-xs">Low</span>}
                </td>
                <td className="py-2 pr-3">{row.sku}</td>
                <td className="py-2 pr-3">{row.size}</td>
                <td className="py-2 pr-3">{row.pack}</td>
                <td className="py-2 pr-3">{row.lot || "—"}</td>
                <td className="py-2 pr-3">{row.coaOnFile ? "On file" : "—"}</td>
                <td className="py-2 pr-3" colSpan={2}>
                  <form action={saveInventoryAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="sku" value={row.sku} />
                    <input name="onHand" type="number" min={0} step={1} defaultValue={row.onHand} aria-label={`${row.sku} on hand`} className="h-9 w-20 rounded border px-2" />
                    <input name="threshold" type="number" min={0} step={1} defaultValue={row.threshold} aria-label={`${row.sku} low stock`} className="h-9 w-20 rounded border px-2" />
                    <button type="submit" className="h-9 rounded bg-[#14342f] px-3 text-xs font-medium text-white">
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
