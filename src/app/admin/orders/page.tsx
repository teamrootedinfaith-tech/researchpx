import Link from "next/link";
import { notFound } from "next/navigation";
import { OrdersBoard } from "@/app/admin/_components/orders-board";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { orderStatusFilters, parseOrderStatus } from "@/lib/admin-http";
import { listAdminOrders, readPage } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

const filterLabel: Record<(typeof orderStatusFilters)[number], string> = {
  all: "All",
  pending_zelle: "Zelle pending",
  pending_card: "Card pending",
  pending_bank: "Bank pending",
  pending_crypto: "Crypto pending",
  paid: "Paid",
  payment_failed: "Failed",
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const params = await searchParams;
  const status = parseOrderStatus(params.status);
  const page = readPage(params.page);
  const data = await listAdminOrders(status, page);
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  return (
    <section>
      <h1 className="text-[22px] font-semibold text-[#14342f]">
        Orders <span className="text-base font-medium text-[#4d6558]">{data.total}</span>
      </h1>
      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {orderStatusFilters.map((filter) => (
          <Link
            key={filter}
            href={filter === "all" ? "/admin/orders/" : `/admin/orders/?status=${filter}`}
            className={`rounded-full border px-3 py-1 ${filter === status ? "border-[#184a3c] bg-[#184a3c] text-white" : "border-[#e3e8e5] bg-white"}`}
          >
            {filterLabel[filter]}
          </Link>
        ))}
      </div>
      <div className="mt-4">
        <OrdersBoard
          rows={data.orders.map((order) => ({
            number: order.number,
            email: order.email,
            name: order.shipName,
            status: order.status,
            paymentMethod: order.paymentMethod,
            fulfillmentStatus: order.fulfillmentStatus,
            total: moneyCents(order.totalCents),
            placed: phoenixStamp(order.createdAt),
          }))}
        />
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm">
        {page > 1 ? (
          <Link href={`/admin/orders/?status=${status}&page=${page - 1}`} className="underline">
            Prev
          </Link>
        ) : (
          <span className="text-[#9fb7ac]">Prev</span>
        )}
        <span>
          Page {page} of {pages}
        </span>
        {page < pages ? (
          <Link href={`/admin/orders/?status=${status}&page=${page + 1}`} className="underline">
            Next
          </Link>
        ) : (
          <span className="text-[#9fb7ac]">Next</span>
        )}
      </div>
    </section>
  );
}
