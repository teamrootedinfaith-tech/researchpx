import { addCodeAction, codeActiveAction, payoutAction, saveAffiliateAction } from "@/app/admin/affiliate-actions";
import { moneyCents, phoenixStamp } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { rateIsSet } from "@/lib/affiliate";
import { affiliateDetail, parseRange } from "@/lib/affiliate-store";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

function moneyOrUnset(cents: number | null) {
  return cents == null ? "not set" : moneyCents(cents);
}

export default async function AdminAffiliatePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ range?: string; from?: string; to?: string; notice?: string }> }) {
  if (!(await requireAdmin())) notFound();
  const { id } = await params;
  const query = await searchParams;
  const detail = await affiliateDetail(id, parseRange(query));
  if (!detail) notFound();
  const { partner, summary } = detail;
  return (
    <section className="grid gap-4">
      <div>
        <h1 className="text-[22px] font-semibold">{partner.displayName}</h1>
        <p className="text-sm text-[#4d6558]">{partner.user.email} · {partner.code} · {partner.status}</p>
        {query.notice === "saved" ? <p className="mt-2 text-sm">Saved.</p> : null}
        {query.notice === "paid" ? <p className="mt-2 text-sm">Payout recorded.</p> : null}
        {query.notice === "invalid" ? <p className="mt-2 text-sm text-[#8a3b32]">That could not be saved.</p> : null}
      </div>
      <form action={saveAffiliateAction} className="grid gap-2 rounded-xl border border-[#e3e8e5] bg-white p-4 md:grid-cols-4">
        <input type="hidden" name="id" value={partner.id} />
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Name<input name="name" defaultValue={partner.displayName} className="h-10 rounded border px-2 text-sm normal-case" /></label>
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Status
          <select name="status" defaultValue={partner.status} className="h-10 rounded border px-2 text-sm normal-case">
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </label>
        <label className="grid gap-1 text-xs uppercase tracking-wide text-[#4d6558]">Commission % <span className="normal-case">({rateIsSet(partner.salesRateBps) ? `${(partner.salesRateBps as number) / 100}%` : "not set"})</span>
          <input name="percent" defaultValue={partner.salesRateBps == null ? "" : String(partner.salesRateBps / 100)} placeholder="not set" className="h-10 rounded border px-2 text-sm normal-case" />
        </label>
        <button type="submit" className="h-10 self-end rounded-lg bg-[#14342f] px-3 text-sm font-semibold text-white">Save</button>
      </form>
      <div className="grid gap-3 md:grid-cols-4">
        <p className="rounded-xl border bg-white p-3 text-sm">Paid orders <strong className="block text-xl">{summary.paidOrders}</strong></p>
        <p className="rounded-xl border bg-white p-3 text-sm">Net revenue <strong className="block text-xl">{moneyCents(summary.revenueCents)}</strong></p>
        <p className="rounded-xl border bg-white p-3 text-sm">Commission <strong className="block text-xl">{moneyOrUnset(summary.commissionCents)}</strong></p>
        <p className="rounded-xl border bg-white p-3 text-sm">Owed <strong className="block text-xl">{moneyOrUnset(detail.owedCents)}</strong></p>
      </div>
      <div className="rounded-xl border border-[#e3e8e5] bg-white p-4">
        <h2 className="font-semibold">Codes</h2>
        <p className="mt-1 font-mono text-sm">{partner.code} · primary</p>
        <ul className="mt-2 grid gap-2 text-sm">
          {partner.codes.map((code) => (
            <li key={code.id} className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono">{code.code} · {code.active ? "active" : "inactive"}</span>
              <form action={codeActiveAction}>
                <input type="hidden" name="id" value={code.id} />
                <input type="hidden" name="partnerId" value={partner.id} />
                <input type="hidden" name="active" value={code.active ? "no" : "yes"} />
                <button type="submit" className="underline">{code.active ? "Deactivate" : "Activate"}</button>
              </form>
            </li>
          ))}
        </ul>
        <form action={addCodeAction} className="mt-3 flex flex-wrap gap-2">
          <input type="hidden" name="id" value={partner.id} />
          <input name="code" aria-label="Additional code" className="h-10 rounded border px-2 font-mono text-sm" />
          <button type="submit" className="h-10 rounded-lg border px-3 text-sm font-semibold">Add code</button>
        </form>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Breakdown title="By code" rows={detail.codes.map((row) => [row.code, String(row.orders), moneyCents(row.revenueCents), String(row.units)])} heads={["Code", "Orders", "Net", "Units"]} />
        <Breakdown title="By product" rows={detail.products.map((row) => [`${row.name} ${row.size}`, row.sku, String(row.units), moneyCents(row.salesCents)])} heads={["Product", "SKU", "Units", "Net"]} />
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white">
        <h2 className="px-3 pt-3 font-semibold">Orders</h2>
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
            <tr>
              {["Date", "Order", "Customer", "Items", "Subtotal", "Discount", "Net", "Status"].map((label) => (
                <th key={label} className="px-3 py-2">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {detail.orders.map((order) => {
              const discount = order.promoCents + order.subscribeCents + order.membershipCents + order.paymentDiscountCents;
              const net = order.merchandiseCents - discount;
              return (
                <tr key={order.id} className="border-t border-[#e3e8e5]">
                  <td className="px-3 py-3 whitespace-nowrap">{phoenixStamp(order.createdAt)}</td>
                  <td className="px-3 py-3 font-mono">{order.number}</td>
                  <td className="px-3 py-3">{order.shipName}<br /><span className="text-xs text-[#4d6558]">{order.email} · {order.phone || "no phone"} · {order.city} {order.region}</span></td>
                  <td className="px-3 py-3">{order.lines.map((line) => `${line.name} ${line.size} × ${line.quantity}`).join(", ")}</td>
                  <td className="px-3 py-3 tabular-nums">{moneyCents(order.merchandiseCents)}</td>
                  <td className="px-3 py-3 tabular-nums">{moneyCents(discount)}</td>
                  <td className="px-3 py-3 tabular-nums">{moneyCents(net)}</td>
                  <td className="px-3 py-3">{order.status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="rounded-xl border border-[#e3e8e5] bg-white p-4">
        <h2 className="font-semibold">Payout ledger</h2>
        <p className="mt-1 text-sm text-[#4d6558]">Recorded when you mark a payout. Paid out {moneyCents(detail.paidOutCents)}. Owed {moneyOrUnset(detail.owedCents)}.</p>
        <ul className="mt-3 grid gap-2 text-sm">
          {detail.partner.affiliatePayouts.map((payout) => (
            <li key={payout.id}>{moneyCents(payout.amountCents)} · {phoenixStamp(payout.createdAt)}{payout.note ? ` · ${payout.note}` : ""}</li>
          ))}
        </ul>
        <form action={payoutAction} className="mt-3 flex flex-wrap gap-2">
          <input type="hidden" name="id" value={partner.id} />
          <input name="amount" aria-label="Payout amount" placeholder="Amount" className="h-10 w-32 rounded border px-2 text-sm" />
          <input name="note" aria-label="Payout note" placeholder="Note" className="h-10 rounded border px-2 text-sm" />
          <button type="submit" className="h-10 rounded-lg bg-[#14342f] px-3 text-sm font-semibold text-white">Mark paid out</button>
        </form>
      </div>
    </section>
  );
}

function Breakdown({ title, heads, rows }: { title: string; heads: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white">
      <h2 className="px-3 pt-3 font-semibold">{title}</h2>
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
          <tr>{heads.map((head) => <th key={head} className="px-3 py-2">{head}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? <tr><td className="px-3 py-4 text-[#4d6558]" colSpan={heads.length}>None in this range.</td></tr> : rows.map((row) => (
            <tr key={row.join("|")} className="border-t border-[#e3e8e5]">
              {row.map((cell) => <td key={cell} className="px-3 py-2">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
