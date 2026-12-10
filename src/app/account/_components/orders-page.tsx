"use client";

import { useAccount } from "@/app/account/_components/account-data";
import { EmptyOrders, StatusPill, VerifyBanner, buyAgain, cardClass, orderStatus, paymentLabel, placedStamp } from "@/app/account/_components/account-bits";
import { useCart } from "@/components/cart-provider";
import { moneyExact } from "@/lib/catalog";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";

export function OrdersScreen() {
  const { user, orders } = useAccount();
  const { requestAdd } = useCart();
  if (!user.emailVerified) return <VerifyBanner user={user} />;
  return (
    <section className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold">Orders</h1>
          <p className="text-sm text-[#4d6558]">
            {orders.length} {orders.length === 1 ? "order" : "orders"} · Certificates stay with each order
          </p>
        </div>
        <Link href="/catalog/" className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e3e8e5] bg-white px-3 text-sm">
          <ShoppingBag className="size-4" /> Shop peptides
        </Link>
      </div>
      {orders.length === 0 ? (
        <div className="mt-4">
          <EmptyOrders />
        </div>
      ) : (
        <div className={`${cardClass} mt-4 max-w-full overflow-x-auto`}>
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
              <tr className="border-b border-[#e3e8e5]">
                <th className="px-4 py-2 font-medium">Order</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2 font-medium">Items</th>
                <th className="px-4 py-2 font-medium">Total</th>
                <th className="px-4 py-2 font-medium">Placed</th>
                <th className="px-4 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const status = orderStatus(order.status);
                return (
                  <tr key={order.id} className="border-b border-[#e3e8e5] align-top last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/account/orders/${encodeURIComponent(order.number)}/`} className="font-mono underline-offset-2 hover:underline">
                        {order.number}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill label={status.label} tone={status.tone} />
                      <span className="mt-1 block text-xs text-[#4d6558]">{paymentLabel(order.paymentMethod)}</span>
                      {order.paymentDiscountCents > 0 && <span className="mt-1 block text-xs text-[#4d6558]">8% off applied</span>}
                    </td>
                    <td className="px-4 py-3">
                      {order.lines.map((line) => (
                        <p key={line.id}>
                          {line.name} · {line.size} · {line.pack} × {line.quantity}
                        </p>
                      ))}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{moneyExact(order.totalCents / 100)}</td>
                    <td className="px-4 py-3 text-[#4d6558]">{placedStamp(order.createdAt, true)}</td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" className="h-10 min-h-10 rounded-lg border border-[#e3e8e5] px-3 text-sm" onClick={() => buyAgain(order.lines, requestAdd)}>
                        Buy again
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
