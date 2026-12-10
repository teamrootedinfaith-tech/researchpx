import { CopyText } from "@/components/copy-text";
import { ShareLink } from "@/components/partner-share";
import { moneyExact } from "@/lib/catalog";

export type PortalCode = { code: string; link: string };
export type PortalSummary = { paidOrders: number; revenueCents: number; units: number; commissionCents: number | null; excludedOrders: number };
export type PortalDay = { day: string; cents: number };
export type PortalOrder = {
  date: string;
  orderNumber: string;
  items: string;
  subtotalCents: number;
  discountCents: number;
  netCents: number;
  status: string;
  commissionCents: number | null;
  tooltip?: string;
};

export type PortalData = {
  name: string;
  status: string;
  codes: PortalCode[];
  summary: PortalSummary;
  days: PortalDay[];
  orders: PortalOrder[];
  sample?: boolean;
};

function money(cents: number) {
  return moneyExact(cents / 100);
}

function commissionLabel(cents: number | null, tooltip = "Product cost or shipping cost is not on file, so profit on this order cannot be calculated.") {
  if (cents == null) return <span title={tooltip}>—</span>;
  return money(cents);
}

function dayLabel(iso: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Phoenix", month: "short", day: "numeric" }).format(new Date(iso));
}

const presets = [
  ["7", "7d"],
  ["30", "30d"],
  ["90", "90d"],
  ["all", "All"],
] as const;

export function AffiliatePortal({ data, base, range = "30" }: { data: PortalData; base: string; range?: string }) {
  const max = Math.max(...data.days.map((day) => day.cents), 1);
  return (
    <div className="bg-white text-[#14342f]">
      <div className="mx-auto w-full max-w-[1100px] px-4 py-8 md:px-8">
        {data.sample ? <p className="mb-4 rounded-2xl border border-[#d5e0da] bg-[#f6f7f5] px-4 py-3 text-sm">Sample data for layout only. These figures are not live sales.</p> : null}
        <p className="text-sm font-semibold text-[#184a3c]">Affiliate sales</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-5xl">{data.name}</h1>
        <p className="mt-2 text-sm text-[#3e574c]">{data.status === "suspended" ? "Suspended" : "Active"}. Commission follows the partner ladder.</p>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {data.codes.map((item) => (
            <article key={item.code} className="rounded-3xl border border-[#e3ebe6] bg-[#f6f7f5] p-5">
              <p className="text-sm text-[#3e574c]">Code</p>
              <p className="mt-1 font-mono text-3xl font-bold tracking-tight">{item.code}</p>
              <p className="mt-2 break-all text-sm text-[#3e574c]">{item.link}</p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <CopyText value={item.code} label="Copy code" className="w-full bg-white" />
                <ShareLink url={item.link} />
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {presets.map(([id, label]) => (
            <a key={id} href={`${base}?range=${id}`} className={`inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold ${range === id ? "bg-[#14342f] text-white" : "bg-[#f6f7f5] text-[#14342f]"}`}>
              {label}
            </a>
          ))}
          <form action={base} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="range" value="custom" />
            <input name="from" type="date" aria-label="From" className="h-10 rounded-full border border-[#d5e0da] bg-white px-3 text-sm" />
            <input name="to" type="date" aria-label="To" className="h-10 rounded-full border border-[#d5e0da] bg-white px-3 text-sm" />
            <button type="submit" className="h-10 rounded-full bg-[#e7f3ea] px-4 text-sm font-semibold">Custom</button>
          </form>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["Paid orders", String(data.summary.paidOrders)],
            ["Net revenue", money(data.summary.revenueCents)],
            ["Units", String(data.summary.units)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-[#e3ebe6] bg-white p-4 shadow-[0_10px_28px_rgb(20_52_47/0.05)]">
              <dt className="text-sm text-[#3e574c]">{label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
          <div className="rounded-2xl border border-[#e3ebe6] bg-white p-4 shadow-[0_10px_28px_rgb(20_52_47/0.05)]">
            <dt className="text-sm text-[#3e574c]">Commission</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums">{commissionLabel(data.summary.commissionCents, "One or more paid orders are missing a product or shipping cost, so the total profit cannot be calculated.")}</dd>
          </div>
        </dl>
        <p className="mt-2 text-sm text-[#3e574c]">Refunded or canceled orders in this range: {data.summary.excludedOrders}. They are not in the totals. A dash means product cost or shipping cost is not on file, so that profit is not shown.</p>

        <section className="mt-8">
          <h2 className="text-xl font-bold">Daily sales</h2>
          {data.days.every((day) => day.cents === 0) ? (
            <p className="mt-3 text-sm text-[#3e574c]">No paid sales in this range.</p>
          ) : (
            <div className="mt-4 flex h-40 items-end gap-1 overflow-x-auto">
              {data.days.map((day) => (
                <div key={day.day} className="flex w-6 shrink-0 flex-col items-center justify-end gap-1">
                  <div className="w-full rounded-t bg-[#14342f]" style={{ height: `${Math.max(4, Math.round((day.cents / max) * 120))}px` }} title={`${day.day} ${money(day.cents)}`} />
                  <span className="text-[10px] text-[#3e574c]">{dayLabel(day.day).split(" ")[1]}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold">Recent orders</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-[#e3ebe6]">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-[#f6f7f5] text-xs uppercase tracking-wide text-[#3e574c]">
                <tr>
                  {["Date", "Order", "Items", "Subtotal", "Discount", "Net", "Status", "Commission"].map((label) => (
                    <th key={label} className="px-3 py-2 font-semibold">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.orders.length === 0 ? (
                  <tr><td colSpan={8} className="px-3 py-6 text-[#3e574c]">No orders in this range.</td></tr>
                ) : data.orders.map((order) => (
                  <tr key={`${order.date}-${order.orderNumber}`} className="border-t border-[#e3ebe6]">
                    <td className="px-3 py-3 whitespace-nowrap">{dayLabel(order.date)}</td>
                    <td className="px-3 py-3 font-mono">{order.orderNumber}</td>
                    <td className="px-3 py-3">{order.items || "—"}</td>
                    <td className="px-3 py-3 tabular-nums">{money(order.subtotalCents)}</td>
                    <td className="px-3 py-3 tabular-nums">{money(order.discountCents)}</td>
                    <td className="px-3 py-3 tabular-nums">{money(order.netCents)}</td>
                    <td className="px-3 py-3">{order.status}</td>
                    <td className="px-3 py-3">{commissionLabel(order.commissionCents, order.tooltip)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
