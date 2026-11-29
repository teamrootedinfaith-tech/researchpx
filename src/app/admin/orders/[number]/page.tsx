import Link from "next/link";
import { notFound } from "next/navigation";
import { markShippedAction } from "@/app/admin/actions";
import { moneyCents, noticeText, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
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
  const notice = noticeText(query.notice);
  const discounts = order.promoCents + order.paymentDiscountCents + order.subscribeCents + order.membershipCents;
  return (
    <section className="grid gap-6">
      <p className="text-sm">
        <Link href="/admin/orders/" className="underline">
          Orders
        </Link>
      </p>
      <h1 className="text-3xl text-[#14342f]">{order.number}</h1>
      {notice && <p className="rounded-lg bg-[#e7f3ea] px-3 py-2 text-sm">{notice}</p>}
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-[#3e574c]">Status</dt><dd>{order.status}</dd></div>
        <div><dt className="text-[#3e574c]">Payment</dt><dd>{order.paymentMethod}</dd></div>
        <div><dt className="text-[#3e574c]">Failure reason</dt><dd>{order.paymentFailureReason || "—"}</dd></div>
        <div><dt className="text-[#3e574c]">Stripe payment</dt><dd>{order.stripePaymentIntentId || "—"}</dd></div>
        <div><dt className="text-[#3e574c]">Email</dt><dd>{order.email}</dd></div>
        <div><dt className="text-[#3e574c]">Phone</dt><dd>{order.phone || "—"}</dd></div>
        <div><dt className="text-[#3e574c]">Placed</dt><dd>{phoenixStamp(order.createdAt)}</dd></div>
        <div><dt className="text-[#3e574c]">Fulfillment</dt><dd>{order.fulfillmentStatus}</dd></div>
      </dl>
      <div className="text-sm">
        <h2 className="font-medium">Ship to</h2>
        <p className="mt-1">{order.shipName}</p>
        {order.organization && <p>{order.organization}</p>}
        <p>{order.address1}</p>
        {order.address2 && <p>{order.address2}</p>}
        <p>
          {order.city}, {order.region} {order.postalCode}
        </p>
        <p>{order.country}</p>
      </div>
      <p className="text-sm">
        <span className="text-[#3e574c]">Research purpose. </span>
        {order.researchPurpose}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b text-[#3e574c]">
              <th className="py-2 pr-3 font-medium">SKU</th>
              <th className="py-2 pr-3 font-medium">Name</th>
              <th className="py-2 pr-3 font-medium">Size</th>
              <th className="py-2 pr-3 font-medium">Pack</th>
              <th className="py-2 pr-3 font-medium">Qty</th>
              <th className="py-2 pr-3 font-medium">Lot</th>
              <th className="py-2 font-medium">COA path</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => (
              <tr key={line.id} className="border-b border-[#e7f3ea]">
                <td className="py-2 pr-3">{line.sku}</td>
                <td className="py-2 pr-3">{line.name}</td>
                <td className="py-2 pr-3">{line.size}</td>
                <td className="py-2 pr-3">{line.pack}</td>
                <td className="py-2 pr-3">{line.quantity}</td>
                <td className="py-2 pr-3">{line.lot || "—"}</td>
                <td className="py-2">{line.coaPath || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="max-w-sm text-sm">
        {amount("Merchandise", order.merchandiseCents)}
        {amount("Discounts", discounts)}
        {amount("Shipping", order.shippingCents) ?? (
          <p className="flex justify-between gap-6">
            <span>Shipping</span>
            <span>{moneyCents(0)}</span>
          </p>
        )}
        <p className="mt-2 flex justify-between gap-6 border-t pt-2 font-medium">
          <span>Total</span>
          <span className="tabular-nums">{moneyCents(order.totalCents)}</span>
        </p>
      </div>
      <form action={markShippedAction} className="grid max-w-md gap-3 rounded-xl border border-[#d7e6de] p-4">
        <h2 className="font-medium">Mark shipped</h2>
        <input type="hidden" name="number" value={order.number} />
        <label className="grid gap-1 text-sm">
          Carrier
          <input name="carrier" defaultValue={order.carrier} className="h-11 rounded-lg border px-3" />
        </label>
        <label className="grid gap-1 text-sm">
          Tracking number
          <input name="trackingNumber" defaultValue={order.trackingNumber} className="h-11 rounded-lg border px-3" />
        </label>
        <button type="submit" className="h-11 rounded-lg bg-[#14342f] text-sm font-medium text-white">
          Mark shipped
        </button>
        <p className="text-xs text-[#3e574c]">
          {order.shippedAt ? `Shipped ${phoenixStamp(order.shippedAt)}.` : "Not shipped."}{" "}
          {order.shippingEmailSentAt ? "Shipping email already sent." : "Shipping email has not been sent."}
        </p>
      </form>
    </section>
  );
}
