import Link from "next/link";
import { notFound } from "next/navigation";
import { listAdminOrders, readPage } from "@/lib/admin-store";
import { parseOrderStatus, orderStatusFilters } from "@/lib/admin-http";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const params = await searchParams;
  const status = parseOrderStatus(params.status);
  const page = readPage(params.page);
  const data = await listAdminOrders(status, page);
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  return (
    <section>
      <h1 className="text-3xl text-[#14342f]">Orders</h1>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {orderStatusFilters.map((filter) => (
          <Link
            key={filter}
            href={filter === "all" ? "/admin/orders/" : `/admin/orders/?status=${filter}`}
            className={`rounded-full border px-3 py-1 ${filter === status ? "border-[#14342f] bg-[#e7f3ea]" : "border-[#d7e6de]"}`}
          >
            {filter === "all" ? "all" : filter}
          </Link>
        ))}
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[#3e574c]">
            <tr className="border-b">
              <th className="py-2 pr-3 font-medium">Order</th>
              <th className="py-2 pr-3 font-medium">Status</th>
              <th className="py-2 pr-3 font-medium">Payment</th>
              <th className="py-2 pr-3 font-medium">Email</th>
              <th className="py-2 pr-3 font-medium">Name</th>
              <th className="py-2 pr-3 font-medium">Total</th>
              <th className="py-2 pr-3 font-medium">Placed</th>
              <th className="py-2 font-medium">Fulfillment</th>
            </tr>
          </thead>
          <tbody>
            {data.orders.map((order) => (
              <tr key={order.number} className="border-b border-[#e7f3ea]">
                <td className="py-2 pr-3">
                  <Link href={`/admin/orders/${encodeURIComponent(order.number)}/`} className="underline">
                    {order.number}
                  </Link>
                </td>
                <td className="py-2 pr-3">{order.status}</td>
                <td className="py-2 pr-3">{order.paymentMethod}</td>
                <td className="py-2 pr-3">{order.email}</td>
                <td className="py-2 pr-3">{order.shipName}</td>
                <td className="py-2 pr-3 tabular-nums">{moneyCents(order.totalCents)}</td>
                <td className="py-2 pr-3">{phoenixStamp(order.createdAt)}</td>
                <td className="py-2">{order.fulfillmentStatus}</td>
              </tr>
            ))}
            {data.orders.length === 0 && (
              <tr>
                <td colSpan={8} className="py-6 text-[#3e574c]">
                  No orders.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-4 flex gap-4 text-sm">
          {page > 1 && (
            <Link href={`/admin/orders/?status=${status}&page=${page - 1}`} className="underline">
              Previous
            </Link>
          )}
          <span>
            {page} / {pages}
          </span>
          {page < pages && (
            <Link href={`/admin/orders/?status=${status}&page=${page + 1}`} className="underline">
              Next
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
