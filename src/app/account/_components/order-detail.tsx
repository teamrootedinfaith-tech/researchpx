"use client";

import { useAccount } from "@/app/account/_components/account-data";
import { StatusPill, VerifyBanner, buyAgain, cardClass, orderStatus, paymentLabel, placedStamp } from "@/app/account/_components/account-bits";
import { useCart } from "@/components/cart-provider";
import { getOption, moneyExact } from "@/lib/catalog";
import { Check, FileText, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

export function OrderDetail() {
  const { user, orders, loaded } = useAccount();
  const { bag, requestAdd } = useCart();
  const params = useParams<{ number: string }>();
  if (!user.emailVerified) return <VerifyBanner user={user} />;
  if (!loaded) return <p className="text-sm text-[#4d6558]">Loading your account…</p>;
  const number = decodeURIComponent(params.number || "");
  const order = orders.find((item) => item.number === number);
  if (!order) return <p className="text-sm text-[#4d6558]">That order is not on this account.</p>;
  const status = orderStatus(order.status);
  const certificates = order.lines.filter((line) => line.coaPath);
  return (
    <section>
      <p className="text-sm">
        <Link href="/account/orders/" className="text-[#4d6558] hover:underline">
          Orders
        </Link>
        <span className="px-1.5 text-[#9fb7ac]">/</span>
        <span className="font-mono">{order.number}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex flex-wrap items-center gap-2 font-mono text-[22px] font-semibold">
            {order.number}
            <StatusPill label={status.label} tone={status.tone} />
          </h1>
          <p className="mt-1 text-sm text-[#4d6558]">
            Placed {placedStamp(order.createdAt, true)} · {paymentLabel(order.paymentMethod)}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#184a3c] px-3 text-sm font-medium text-white" onClick={() => buyAgain(order.lines, requestAdd)}>
            <ShoppingBag className="size-4" /> Buy again
          </button>
          <Link href="/account/orders/" className="inline-flex h-10 items-center rounded-lg border border-[#e3e8e5] bg-white px-3 text-sm">
            All orders
          </Link>
        </div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-4">
          <div className={`${cardClass} overflow-x-auto`}>
            <h2 className="px-4 pt-4 font-semibold">Items</h2>
            <table className="mt-2 w-full min-w-[720px] text-left text-sm">
              <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
                <tr className="border-b border-[#e3e8e5]">
                  <th className="px-4 py-2 font-medium">Product</th>
                  <th className="px-4 py-2 font-medium">Size</th>
                  <th className="px-4 py-2 font-medium">Pack</th>
                  <th className="px-4 py-2 font-medium">Qty</th>
                  <th className="px-4 py-2 font-medium">Lot</th>
                  <th className="px-4 py-2 font-medium">Certificate</th>
                  <th className="px-4 py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {order.lines.map((line) => {
                  const catalog = line.sku ? getOption(line.sku) : undefined;
                  const added = Boolean(line.sku && (bag[line.sku] ?? 0) > 0);
                  return (
                    <tr key={line.id} className="border-b border-[#e3e8e5] last:border-0">
                      <td className="px-4 py-3">{line.name}</td>
                      <td className="px-4 py-3">{line.size}</td>
                      <td className="px-4 py-3">{line.pack}</td>
                      <td className="px-4 py-3">{line.quantity}</td>
                      <td className="px-4 py-3 font-mono">{line.lot || "—"}</td>
                      <td className="px-4 py-3">
                        {line.coaPath ? (
                          <a className="inline-flex items-center gap-1 underline-offset-2 hover:underline" href={line.coaPath}>
                            <FileText className="size-4" /> Certificate
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {catalog ? (
                          added ? (
                            <p className="inline-flex items-center gap-1 text-sm text-[#146c43]">
                              <Check className="size-4" /> Added
                            </p>
                          ) : (
                            <button type="button" className="h-9 rounded-lg border border-[#e3e8e5] px-3 text-sm" onClick={() => requestAdd(line.sku!, line.quantity)}>
                              Add to cart
                            </button>
                          )
                        ) : null}
                        {catalog?.option.price != null && <p className="mt-1 text-xs text-[#4d6558]">Catalog {moneyExact(catalog.option.price)}</p>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <section className={`${cardClass} p-4`}>
            <h2 className="font-semibold">Certificates</h2>
            <p className="mt-1 text-sm text-[#4d6558]">Posted COAs for this order. The full vault is also under Documents.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {certificates.map((line) => (
                <a key={line.id} href={line.coaPath} className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e3e8e5] px-3 text-sm">
                  <FileText className="size-4" /> {line.name} certificate
                </a>
              ))}
              <Link href="/documents/" className="inline-flex h-10 items-center rounded-lg border border-[#e3e8e5] px-3 text-sm">
                All COAs
              </Link>
            </div>
          </section>
        </div>
        <section className={`${cardClass} h-fit p-4`}>
          <h2 className="font-semibold">Payment</h2>
          <dl className="mt-3 grid gap-2 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-[#4d6558]">Method</dt><dd>{paymentLabel(order.paymentMethod)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-[#4d6558]">Status</dt><dd><StatusPill label={status.label} tone={status.tone} /></dd></div>
            <div className="flex justify-between gap-4"><dt className="text-[#4d6558]">Total</dt><dd className="tabular-nums">{moneyExact(order.totalCents / 100)}</dd></div>
          </dl>
          {order.paymentDiscountCents > 0 && <p className="mt-3 text-sm text-[#4d6558]">8% off applied</p>}
        </section>
      </div>
    </section>
  );
}
