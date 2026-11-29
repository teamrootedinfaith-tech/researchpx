import Link from "next/link";
import { notFound } from "next/navigation";
import { moneyCents } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { adminSales } from "@/lib/admin-store";
import { parseSalesRange, salesRanges, type SalesRange } from "@/lib/admin-sales";

export const dynamic = "force-dynamic";

const rangeLabel: Record<SalesRange, string> = {
  today: "Today",
  "7d": "7 days",
  "30d": "30 days",
  all: "All time",
};

function dayLabel(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  if (!year || !month || !date) return day;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, date)));
}

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const params = await searchParams;
  const range = parseSalesRange(params.range);
  const sales = await adminSales(range);
  const peak = Math.max(...sales.days.map((day) => day.cents), 1);
  const average = sales.orderCount === 0 ? "—" : moneyCents(sales.revenueCents / sales.orderCount);
  return (
    <section>
      <h1 className="text-[22px] font-semibold text-[#14342f]">Sales</h1>
      <p className="mt-2 text-sm text-[#4d6558]">Paid orders only. Days are America/Phoenix.</p>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {salesRanges.map((item) => (
          <Link
            key={item}
            href={`/admin/sales/?range=${item}`}
            className={`rounded-full border px-3 py-1 ${item === range ? "border-[#184a3c] bg-[#184a3c] text-white" : "border-[#e3e8e5] bg-white"}`}
          >
            {rangeLabel[item]}
          </Link>
        ))}
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Paid orders</dt>
          <dd className="mt-1 text-2xl tabular-nums">{sales.orderCount}</dd>
        </div>
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Revenue</dt>
          <dd className="mt-1 text-2xl tabular-nums">{moneyCents(sales.revenueCents)}</dd>
        </div>
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Avg order</dt>
          <dd className="mt-1 text-2xl tabular-nums">{average}</dd>
        </div>
      </dl>
      <div className="mt-4 rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
        {sales.days.length === 0 ? (
          <p className="text-sm text-[#4d6558]">No paid orders in this range.</p>
        ) : (
          <ul className="grid gap-3">
            {sales.days.map((day) => (
              <li key={day.day} className="grid grid-cols-[88px_1fr_auto] items-center gap-3 text-sm">
                <span title={day.day}>{dayLabel(day.day)}</span>
                <span className="h-2 overflow-hidden rounded-full bg-[#e7f3ea]">
                  <span className="block h-2 rounded-full bg-[#184a3c]" style={{ width: `${Math.max(day.cents > 0 ? 4 : 0, (day.cents / peak) * 100)}%` }} />
                </span>
                <span className="tabular-nums text-[#4d6558]">
                  {day.count} · {moneyCents(day.cents)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
