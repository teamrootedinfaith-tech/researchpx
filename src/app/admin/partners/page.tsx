import { partnerStatusAction } from "@/app/admin/partner-actions";
import { moneyCents } from "@/app/admin/format";
import { requireAdmin } from "@/lib/admin";
import { listPartners } from "@/lib/partner-store";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage() {
  if (!(await requireAdmin())) notFound();
  const partners = await listPartners();
  return (
    <section>
      <h1 className="text-[22px] font-semibold">Partners</h1>
      <p className="mt-2 max-w-2xl text-sm text-[#4d6558]">Every paid referred order earns 20% of the discounted product subtotal, then 25% for life after 15 buyers. A manual rate override still applies.</p>
      <div className="mt-4 overflow-x-auto rounded-xl border border-[#e3e8e5] bg-white shadow-sm">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
            <tr>
              <th className="px-3 py-2">Partner</th>
              <th className="px-3 py-2">Code</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Approved</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {partners.map((partner) => {
              const approved = partner.commissions.filter((row) => row.status === "approved").reduce((sum, row) => sum + row.amountCents, 0);
              return (
                <tr key={partner.id} className="border-t border-[#e3e8e5]">
                  <td className="px-3 py-3">
                    <Link href={`/admin/partners/${partner.id}/`} className="font-medium underline">{partner.displayName}</Link>
                    <p className="text-xs text-[#4d6558]">{partner.user.email}</p>
                  </td>
                  <td className="px-3 py-3 font-mono">{partner.code}</td>
                  <td className="px-3 py-3">{partner.status}</td>
                  <td className="px-3 py-3 tabular-nums">{moneyCents(approved)}</td>
                  <td className="px-3 py-3">
                    <form action={partnerStatusAction}>
                      <input type="hidden" name="id" value={partner.id} />
                      <input type="hidden" name="status" value={partner.status === "suspended" ? "active" : "suspended"} />
                      <button type="submit" className="text-sm font-semibold underline">{partner.status === "suspended" ? "Reinstate" : "Suspend"}</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
