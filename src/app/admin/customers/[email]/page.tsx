import Link from "next/link";
import { notFound } from "next/navigation";
import { FulfillmentBadge, PaymentBadge } from "@/app/admin/_components/status-badge";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { getAdminCustomer } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export default async function CustomerPage({ params }: { params: Promise<{ email: string }> }) {
  if (!(await requireAdmin())) notFound();
  const { email } = await params;
  let decoded = email;
  try {
    decoded = decodeURIComponent(email);
  } catch {
    decoded = email;
  }
  const customer = await getAdminCustomer(decoded);
  if (!customer) notFound();
  return (
    <section>
      <p className="text-sm">
        <Link href="/admin/customers/" className="text-[#4d6558] hover:underline">
          Customers
        </Link>
        <span className="px-1.5 text-[#9fb7ac]">/</span>
        <span>{customer.summary.email}</span>
      </p>
      <h1 className="mt-3 text-[22px] font-semibold">{customer.summary.name || customer.summary.email}</h1>
      <p className="text-sm text-[#4d6558]">{customer.summary.email}</p>
      <p className="text-sm">{customer.summary.phone || "—"}</p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Orders (all)</dt>
          <dd className="mt-1 text-2xl tabular-nums">{customer.summary.orderCount}</dd>
        </div>
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Paid total</dt>
          <dd className="mt-1 text-2xl tabular-nums">{moneyCents(customer.summary.paidCents)}</dd>
        </div>
        <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
          <dt className="text-xs uppercase tracking-wide text-[#4d6558]">Last order</dt>
          <dd className="mt-1 text-lg">{phoenixStamp(customer.summary.lastOrderAt)}</dd>
        </div>
      </dl>
      <div className="mt-6 overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
            <tr className="border-b border-[#e3e8e5]">
              <th className="px-3 py-2 font-medium">Order</th>
              <th className="px-3 py-2 font-medium">Payment</th>
              <th className="px-3 py-2 font-medium">Fulfillment</th>
              <th className="px-3 py-2 font-medium">Total</th>
              <th className="px-3 py-2 font-medium">Placed</th>
            </tr>
          </thead>
          <tbody>
            {customer.orders.map((order) => (
              <tr key={order.number} className="border-b border-[#e3e8e5] last:border-0 hover:bg-[#f3f7f5]">
                <td className="px-3 py-3">
                  <Link href={`/admin/orders/${encodeURIComponent(order.number)}/`} className="font-mono underline-offset-2 hover:underline">
                    {order.number}
                  </Link>
                </td>
                <td className="px-3 py-3">
                  <PaymentBadge status={order.status} />
                </td>
                <td className="px-3 py-3">
                  <FulfillmentBadge status={order.status} fulfillment={order.fulfillmentStatus} />
                </td>
                <td className="px-3 py-3 tabular-nums">{moneyCents(order.totalCents)}</td>
                <td className="px-3 py-3 text-[#4d6558]">{phoenixStamp(order.createdAt)}</td>
              </tr>
            ))}
            {customer.orders.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-[#4d6558]">
                  No orders.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
