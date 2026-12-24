import Link from "next/link";
import { notFound } from "next/navigation";
import { NoticeBanner } from "@/app/admin/_components/notice-banner";
import { FulfillmentBadge, PaymentBadge } from "@/app/admin/_components/status-badge";
import { markPaidAction, markShippedAction } from "@/app/admin/actions";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { decodeCheckoutNotes } from "@/lib/checkout-notes";
import { shippingMethodLabel } from "@/lib/commerce";
import { getAdminOrder } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

function amount(label: string, cents: number) {
  if (!cents) return null;
  return (
    <p className="flex justify-between gap-6">
      <span>{label}</span>
      <span className="tabular-nums">{moneyCents(cents)}</span>
    </p>
  );
}

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  if (!(await requireAdmin())) notFound();
  const { number } = await params;
  const query = await searchParams;
  const order = await getAdminOrder(decodeURIComponent(number));
  if (!order) notFound();
  const discounts = order.promoCents + order.paymentDiscountCents + order.subscribeCents + order.membershipCents;
  const notes = decodeCheckoutNotes(order.organization);
  const canMarkPaid = ["pending_zelle", "pending_bank", "pending_crypto"].includes(order.status);
  const payment = canMarkPaid ? (
    <form action={markPaidAction} className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
      <h2 className="font-medium">Payment verification</h2>
      <p className="mt-2 text-sm text-[#4d6558]">Mark this order paid after the {order.paymentMethod === "zelle" ? "Zelle" : order.paymentMethod} payment is matched to the order number.</p>
      <input type="hidden" name="number" value={order.number} />
      <button type="submit" className="mt-3 h-11 w-full rounded-lg bg-[#087a43] text-sm font-medium text-white">
        Mark paid
      </button>
    </form>
  ) : null;
  const fulfillment = (
    <form action={markShippedAction} className="rounded-xl border border-[#e3e8e5] bg-white p-4 shadow-sm">
      <h2 className="font-medium">Fulfillment</h2>
      <div className="mt-2">
        <FulfillmentBadge status={order.status} fulfillment={order.fulfillmentStatus} />
      </div>
      <input type="hidden" name="number" value={order.number} />
      <label className="mt-3 grid gap-1 text-sm">
        Carrier
        <input name="carrier" defaultValue={order.carrier} className="h-11 rounded-lg border border-[#e3e8e5] px-3" />
      </label>
      <label className="mt-3 grid gap-1 text-sm">
        Tracking number
        <input name="trackingNumber" defaultValue={order.trackingNumber} className="h-11 rounded-lg border border-[#e3e8e5] px-3 font-mono" />
      </label>
      <button type="submit" className="mt-3 h-11 w-full rounded-lg bg-[#184a3c] text-sm font-medium text-white">
        Mark shipped
      </button>
      <p className="mt-3 text-xs text-[#4d6558]">
        {order.shippedAt ? `Shipped ${phoenixStamp(order.shippedAt)}.` : "Not shipped."}{" "}
        {order.shippingEmailSentAt ? "Shipping email already sent." : "Shipping email has not been sent."}
      </p>
    </form>
  );
  return (
    <section>
      <p className="text-sm">
        <Link href="/admin/orders/" className="text-[#4d6558] hover:underline">
          Orders
        </Link>
        <span className="px-1.5 text-[#9fb7ac]">/</span>
        <span className="font-mono">{order.number}</span>
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <h1 className="font-mono text-[22px] font-semibold">{order.number}</h1>
        <PaymentBadge status={order.status} />
        <FulfillmentBadge status={order.status} fulfillment={order.fulfillmentStatus} />
      </div>
      <p className="mt-1 text-sm text-[#4d6558]">
        {phoenixStamp(order.createdAt)} · {order.paymentMethod}
      </p>
      <div className="mt-4">
        <NoticeBanner notice={query.notice} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="order-2 grid gap-4 lg:order-1">
          <div className="overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-[12px] uppercase tracking-wide text-[#4d6558]">
                <tr className="border-b border-[#e3e8e5]">
                  <th className="px-3 py-2 font-medium">SKU</th>
                  <th className="px-3 py-2 font-medium">Product</th>
                  <th className="px-3 py-2 font-medium">Size</th>
                  <th className="px-3 py-2 font-medium">Pack</th>
                  <th className="px-3 py-2 font-medium">Qty</th>
                  <th className="px-3 py-2 font-medium">Lot</th>
                  <th className="px-3 py-2 font-medium">COA path</th>
                </tr>
              </thead>
              <tbody>
                {order.lines.map((line) => (
                  <tr key={line.id} className="border-b border-[#e3e8e5] last:border-0 hover:bg-[#f3f7f5]">
                    <td className="px-3 py-2 font-mono">{line.sku}</td>
                    <td className="px-3 py-2">{line.name}</td>
                    <td className="px-3 py-2">{line.size}</td>
                    <td className="px-3 py-2">{line.pack}</td>
                    <td className="px-3 py-2">{line.quantity}</td>
                    <td className="px-3 py-2 font-mono">{line.lot || "—"}</td>
                    <td className="px-3 py-2 font-mono">{line.coaPath || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="max-w-sm rounded-xl border border-[#e3e8e5] bg-white p-4 text-sm shadow-sm">
            <h2 className="mb-2 font-medium">Totals</h2>
            {amount("Merchandise", order.merchandiseCents)}
            {amount("Discounts", discounts)}
            {amount("Shipping", order.shippingCents) ?? (
              <p className="flex justify-between gap-6">
                <span>Shipping</span>
                <span>{moneyCents(0)}</span>
              </p>
            )}
            <p className="text-[#4d6558]">{shippingMethodLabel(order.shippingMethod)}</p>
            <p className="mt-2 flex justify-between gap-6 border-t border-[#e3e8e5] pt-2 font-medium">
              <span>Total</span>
              <span className="tabular-nums">{moneyCents(order.totalCents)}</span>
            </p>
          </div>
          <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 text-sm shadow-sm">
            <h2 className="font-medium">Research purpose</h2>
            <p className="mt-2">{order.researchPurpose}</p>
          </div>
        </div>
        <div className="order-1 grid content-start gap-4 lg:sticky lg:top-4 lg:order-2 lg:self-start">
          {payment}
          {fulfillment}
          <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 text-sm shadow-sm">
            <h2 className="font-medium">Customer</h2>
            <p className="mt-2">{order.shipName}</p>
            <p>
              <Link href={`/admin/customers/${encodeURIComponent(order.email)}/`} className="underline-offset-2 hover:underline">
                {order.email}
              </Link>
            </p>
            <p>{order.phone || "—"}</p>
            {notes.payerName ? <p>Paying from: {notes.payerName}</p> : null}
            {notes.notes ? <p>Notes: {notes.notes}</p> : null}
            {!notes.payerName && !notes.notes && order.organization ? <p>{order.organization}</p> : null}
            <p className="mt-2">{order.address1}</p>
            {order.address2 && <p>{order.address2}</p>}
            <p>
              {order.city}, {order.region} {order.postalCode}
            </p>
            <p>{order.country}</p>
          </div>
          <div className="rounded-xl border border-[#e3e8e5] bg-white p-4 text-sm shadow-sm">
            <h2 className="font-medium">Payment</h2>
            <p className="mt-2">{order.paymentMethod}</p>
            <div className="mt-2">
              <PaymentBadge status={order.status} />
            </div>
            <p className="mt-2 font-mono break-all">{order.stripePaymentIntentId || "—"}</p>
            <p className="mt-2 text-[#4d6558]">{order.paymentFailureReason || "—"}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
