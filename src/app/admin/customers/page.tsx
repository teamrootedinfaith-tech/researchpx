import Link from "next/link";
import { notFound } from "next/navigation";
import { listAdminCustomers } from "@/lib/admin-store";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  if (!(await requireAdmin())) notFound();
  const customers = await listAdminCustomers();
  return (
    <section>
      <h1 className="text-3xl text-[#14342f]">Customers</h1>
      <p className="mt-2 text-sm text-[#3e574c]">Orders counts every placed order. Paid total is status paid only.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[#3e574c]">
            <tr className="border-b">
              <th className="py-2 pr-3 font-medium">Email</th>
              <th className="py-2 pr-3 font-medium">Name</th>
              <th className="py-2 pr-3 font-medium">Phone</th>
              <th className="py-2 pr-3 font-medium">Orders (all)</th>
              <th className="py-2 pr-3 font-medium">Paid total</th>
              <th className="py-2 font-medium">Last order</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.email} className="border-b border-[#e7f3ea]">
                <td className="py-2 pr-3">
                  <Link href={`/admin/customers/${encodeURIComponent(customer.email)}/`} className="underline">
                    {customer.email}
                  </Link>
                </td>
                <td className="py-2 pr-3">{customer.name || "—"}</td>
                <td className="py-2 pr-3">{customer.phone || "—"}</td>
                <td className="py-2 pr-3 tabular-nums">{customer.orderCount}</td>
                <td className="py-2 pr-3 tabular-nums">{moneyCents(customer.paidCents)}</td>
                <td className="py-2">{phoenixStamp(customer.lastOrderAt)}</td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={6} className="py-6 text-[#3e574c]">
                  No customers.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
