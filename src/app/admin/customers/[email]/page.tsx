import Link from "next/link";
import { notFound } from "next/navigation";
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
        <Link href="/admin/customers/" className="underline">
          Customers
        </Link>
      </p>
      <h1 className="mt-3 text-3xl text-[#14342f]">{customer.summary.email}</h1>
      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-[#3e574c]">Name</dt><dd>{customer.summary.name || "—"}</dd></div>
        <div><dt className="text-[#3e574c]">Phone</dt><dd>{customer.summary.phone || "—"}</dd></div>
        <div><dt className="text-[#3e574c]">Orders (all)</dt><dd>{customer.summary.orderCount}</dd></div>
        <div><dt className="text-[#3e574c]">Paid total</dt><dd>{moneyCents(customer.summary.paidCents)}</dd></div>
      </dl>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b text-[#3e574c]">
              <th className="py-2 pr-3 font-medium">Order</th>
              <th className="py-2 pr-3 font-medium">Status</th>
              <th className="py-2 pr-3 font-medium">Total</th>
              <th className="py-2 font-medium">Placed</th>
            </tr>
          </thead>
          <tbody>
            {customer.orders.map((order) => (
              <tr key={order.number} className="border-b border-[#e7f3ea]">
                <td className="py-2 pr-3">
                  <Link href={`/admin/orders/${encodeURIComponent(order.number)}/`} className="underline">
                    {order.number}
                  </Link>
                </td>
                <td className="py-2 pr-3">{order.status}</td>
                <td className="py-2 pr-3 tabular-nums">{moneyCents(order.totalCents)}</td>
                <td className="py-2">{phoenixStamp(order.createdAt)}</td>
              </tr>
            ))}
            {customer.orders.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-[#3e574c]">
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
