import { commissionAction, payoutPaidAction, rateOverrideAction } from "@/app/admin/partner-actions";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { syncPartner } from "@/lib/partner-store";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPartnerPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) notFound();
  const { id } = await params;
  await syncPartner(id);
  const partner = await prisma.partner.findUnique({
    where: { id },
    include: { user: true, commissions: { orderBy: { createdAt: "desc" } }, payouts: { orderBy: { createdAt: "desc" } } },
  });
  if (!partner) notFound();
  return (
    <section className="grid gap-4">
      <div>
        <h1 className="text-[22px] font-semibold">{partner.displayName}</h1>
        <p className="text-sm text-[#4d6558]">{partner.user.email} · {partner.code} · {partner.status}</p>
      </div>
      <form action={rateOverrideAction} className="flex flex-wrap items-end gap-2 rounded-xl border border-[#e3e8e5] bg-white p-4">
        <input type="hidden" name="id" value={partner.id} />
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">
          Percent override, blank uses the ladder
          <input name="percent" defaultValue={partner.rateOverrideBps == null ? "" : String(partner.rateOverrideBps / 100)} className="h-10 w-28 rounded border px-2 text-sm normal-case" />
        </label>
        <button type="submit" className="h-10 rounded-lg bg-[#14342f] px-3 text-sm font-semibold text-white">Save rate</button>
      </form>
      <div className="overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
            <tr>
              <th className="px-3 py-2">Order</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Note</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {partner.commissions.map((row) => (
              <tr key={row.id} className="border-t border-[#e3e8e5]">
                <td className="px-3 py-3 font-mono">{row.orderNumber}</td>
                <td className="px-3 py-3">{row.status}</td>
                <td className="px-3 py-3 tabular-nums">{moneyCents(row.amountCents)}</td>
                <td className="px-3 py-3">{row.note || "—"}</td>
                <td className="px-3 py-3">
                  <form action={commissionAction} className="flex gap-2">
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="partnerId" value={partner.id} />
                    <button name="status" value="approved" type="submit" className="underline">Approve</button>
                    <button name="status" value="reversed" type="submit" className="underline">Reverse</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="rounded-xl border border-[#e3e8e5] bg-white p-4">
        <h2 className="font-semibold">Payouts</h2>
        <ul className="mt-2 grid gap-2 text-sm">
          {partner.payouts.map((payout) => (
            <li key={payout.id} className="flex flex-wrap items-center justify-between gap-2">
              <span>{moneyCents(payout.amountCents)} · {payout.method} · {payout.status} · {phoenixStamp(payout.createdAt)}</span>
              {payout.status !== "paid" ? (
                <form action={payoutPaidAction}>
                  <input type="hidden" name="id" value={payout.id} />
                  <input type="hidden" name="partnerId" value={partner.id} />
                  <button type="submit" className="font-semibold underline">Mark paid</button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-[#4d6558]">Commission is 20% of the discounted product subtotal on every paid referred order, then 25% for life after 15 buyers. A blank percent override uses that ladder.</p>
      </div>
    </section>
  );
}
