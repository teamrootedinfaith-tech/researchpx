import { notFound } from "next/navigation";
import { CustomersBoard } from "@/app/admin/_components/customers-board";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { listAdminCustomers } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  if (!(await requireAdmin())) notFound();
  const customers = await listAdminCustomers();
  return (
    <section>
      <h1 className="text-[22px] font-semibold text-[#14342f]">Customers</h1>
      <p className="mt-2 text-sm text-[#4d6558]">Orders counts every placed order. Paid total is status paid only.</p>
      <div className="mt-4">
        <CustomersBoard
          rows={customers.map((customer) => ({
            email: customer.email,
            name: customer.name,
            phone: customer.phone,
            orderCount: customer.orderCount,
            paid: moneyCents(customer.paidCents),
            lastOrder: phoenixStamp(customer.lastOrderAt),
          }))}
        />
      </div>
    </section>
  );
}
