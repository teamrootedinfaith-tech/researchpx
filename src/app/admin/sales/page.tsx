import Link from "next/link";
import { notFound } from "next/navigation";
import { moneyCents } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { adminSales } from "@/lib/admin-store";
import { parseSalesRange, salesRanges } from "@/lib/admin-sales";

export const dynamic = "force-dynamic";

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const params = await searchParams;
  const range = parseSalesRange(params.range);
  const sales = await adminSales(range);
  return (
    <section>
      <h1 className="text-3xl text-[#14342f]">Sales</h1>
      <p className="mt-2 text-sm text-[#3e574c]">Paid orders only. Days are America/Phoenix.</p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {salesRanges.map((item) => (
          <Link
            key={item}
            href={`/admin/sales/?range=${item}`}
            className={`rounded-full border px-3 py-1 ${item === range ? "border-[#14342f] bg-[#e7f3ea]" : "border-[#d7e6de]"}`}
          >
            {item}
          </Link>
        ))}
      </div>
      <dl className="mt-4 grid max-w-md grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-[#e7f3ea] px-4 py-3">
          <dt>Paid orders</dt>
          <dd className="text-2xl tabular-nums">{sales.orderCount}</dd>
        </div>
        <div className="rounded-xl bg-[#e7f3ea] px-4 py-3">
          <dt>Revenue</dt>
          <dd className="text-2xl tabular-nums">{moneyCents(sales.revenueCents)}</dd>
        </div>
      </dl>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full max-w-lg text-left text-sm">
          <thead>
            <tr className="border-b text-[#3e574c]">
              <th className="py-2 pr-3 font-medium">Day</th>
              <th className="py-2 pr-3 font-medium">Paid orders</th>
              <th className="py-2 font-medium">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {sales.days.map((day) => (
              <tr key={day.day} className="border-b border-[#e7f3ea]">
                <td className="py-2 pr-3">{day.day}</td>
                <td className="py-2 pr-3 tabular-nums">{day.count}</td>
                <td className="py-2 tabular-nums">{moneyCents(day.cents)}</td>
              </tr>
            ))}
            {sales.days.length === 0 && (
              <tr>
                <td colSpan={3} className="py-6 text-[#3e574c]">
                  No paid orders in this range.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
