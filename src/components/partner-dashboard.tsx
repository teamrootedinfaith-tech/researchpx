import { CopyText } from "@/components/copy-text";
import { moneyExact } from "@/lib/catalog";
import { cashMinimumCents, ladderProgress, rewardsTeaser } from "@/lib/partners";
import type { PartnerView } from "@/lib/partners";
import { requestPayoutAction, savePayoutAction, toggleCodeAction } from "@/app/partners/actions";
import Link from "next/link";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "codes", label: "Codes & Links" },
  { id: "posts", label: "Ready to Post" },
  { id: "performance", label: "Performance" },
  { id: "commissions", label: "Commissions" },
  { id: "payouts", label: "Payouts" },
] as const;

export type DeskTab = (typeof tabs)[number]["id"];

export function deskTab(value: string | undefined): DeskTab {
  return tabs.some((tab) => tab.id === value) ? (value as DeskTab) : "overview";
}

function dollars(cents: number) {
  return moneyExact(cents / 100);
}

function statusLabel(status: string) {
  if (status === "pending_review") return "Pending review";
  if (status === "accruing") return "Accruing";
  if (status === "approved") return "Approved";
  if (status === "paid") return "Paid";
  if (status === "reversed") return "Reversed";
  return status;
}

export function PartnerDashboard({ view, base, tab }: { view: PartnerView; base: string; tab: DeskTab }) {
  const ladder = ladderProgress(view.customers);
  const href = (next: string, range = view.range) => `${base}?tab=${next}&range=${range}`;
  return (
    <div className="bg-[#f6f7f5] text-[#14342f]">
      <div className="mx-auto w-full max-w-[1100px] px-4 py-8">
        {view.preview ? (
          <p className="mb-4 rounded-2xl border border-[#d5e0da] bg-white px-4 py-3 text-sm">Sample preview. These amounts are not a live balance.</p>
        ) : null}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-[#4d6558]">{view.name}</p>
            <h1 className="text-3xl font-bold tracking-tight">Partner desk</h1>
          </div>
          <p className="rounded-full bg-[#e7f3ea] px-3 py-1 text-sm font-semibold">{view.suspended ? "Suspended" : view.active ? "Code active" : "Code paused"}</p>
        </div>
        <nav aria-label="Partner sections" className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((item) => (
            <Link key={item.id} href={href(item.id)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${tab === item.id ? "bg-[#14342f] text-white" : "bg-white text-[#14342f]"}`} aria-current={tab === item.id ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6">{tab === "overview" ? <Overview view={view} ladder={ladder} /> : null}</div>
        {tab === "codes" ? <Codes view={view} /> : null}
        {tab === "posts" ? <Posts view={view} /> : null}
        {tab === "performance" ? <Performance view={view} base={base} tab={tab} /> : null}
        {tab === "commissions" ? <Commissions view={view} /> : null}
        {tab === "payouts" ? <Payouts view={view} /> : null}
      </div>
    </div>
  );
}

function Overview({ view, ladder }: { view: PartnerView; ladder: ReturnType<typeof ladderProgress> }) {
  const cards = [
    ["Payable", view.payableCents],
    ["Accruing", view.accruingCents],
    ["Paid out", view.paidCents],
  ] as const;
  return (
    <section className="grid gap-4">
      {!view.payoutMethod ? <p className="rounded-2xl border border-[#184a3c] bg-[#e7f3ea] px-4 py-3 text-sm font-medium">Add a payout method before a balance can be paid.</p> : null}
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, cents]) => (
          <article key={label} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-[#4d6558]">{label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{dollars(cents)}</p>
          </article>
        ))}
      </div>
      <article className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">Next reward</h2>
          <p className="text-sm text-[#4d6558]">{view.customers} referred customers with a paid order</p>
        </div>
        <p className="mt-2 text-sm">{ladder.next ? `${ladder.next.label} at ${ladder.next.at}` : "25% rate is unlocked."}</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#e6ebe6]" role="progressbar" aria-valuenow={Math.round(ladder.progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to the next reward">
          <div className="h-full rounded-full bg-[#184a3c]" style={{ width: `${Math.round(ladder.progress * 100)}%` }} />
        </div>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <li>5th customer: free vial, fulfilled by admin. {view.vialReward === "none" ? "Not reached." : view.vialReward === "earned" ? "Earned, waiting on admin." : "Fulfilled."}</li>
          <li>9th customer: $100 ResearchPX store credit. {view.creditReward === "none" ? "Not reached." : view.creditReward === "earned" ? "Earned, waiting on admin." : "Fulfilled."}</li>
        </ul>
        <p className="mt-3 text-sm font-medium">{rewardsTeaser}</p>
      </article>
    </section>
  );
}

function Codes({ view }: { view: PartnerView }) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">Your code</h2>
      <p className="mt-2 font-mono text-2xl font-bold">{view.code}</p>
      <p className="mt-2 break-all text-sm text-[#4d6558]">{view.link}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <CopyText value={view.code} label="Copy code" />
        <CopyText value={view.link} label="Copy link" />
      </div>
      {view.preview ? <p className="mt-4 text-sm text-[#4d6558]">The active toggle is available on a signed-in partner account.</p> : (
        <form action={toggleCodeAction} className="mt-4">
          <input type="hidden" name="active" value={view.active ? "false" : "true"} />
          <button type="submit" disabled={view.suspended} className="h-10 rounded-full bg-[#14342f] px-4 text-sm font-semibold text-white disabled:opacity-50">
            {view.active ? "Pause code" : "Activate code"}
          </button>
        </form>
      )}
    </section>
  );
}

function Posts({ view }: { view: PartnerView }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-bold">Ready to post</h2>
      <p className="text-sm text-[#4d6558]">Research-use copy only. Say that you are a partner. Do not add dosing, medical, or human-use claims.</p>
      {view.captions.map((caption) => (
        <article key={caption} className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-sm leading-relaxed">{caption}</p>
          <div className="mt-3">
            <CopyText value={caption} label="Copy caption" />
          </div>
        </article>
      ))}
    </section>
  );
}

function Performance({ view, base }: { view: PartnerView; base: string; tab: DeskTab }) {
  const rate = view.clicks ? Math.round((view.conversions / view.clicks) * 1000) / 10 : 0;
  return (
    <section>
      <div className="flex flex-wrap gap-2">
        {(["7", "30", "90", "all"] as const).map((range) => (
          <Link key={range} href={`${base}?tab=performance&range=${range}`} className={`rounded-full px-3 py-1 text-sm font-semibold ${view.range === range ? "bg-[#14342f] text-white" : "bg-white"}`}>
            {range === "all" ? "All" : `${range} days`}
          </Link>
        ))}
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ["Clicks", String(view.clicks)],
          ["Conversions", String(view.conversions)],
          ["Conversion rate", `${rate}%`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white p-5 shadow-sm">
            <dt className="text-sm text-[#4d6558]">{label}</dt>
            <dd className="mt-1 text-3xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Commissions({ view }: { view: PartnerView }) {
  return (
    <section className="grid gap-4">
      <article className="rounded-2xl bg-white p-5 text-sm leading-relaxed shadow-sm">
        <h2 className="text-lg font-bold">How the rate works</h2>
        <p className="mt-2">Orders 1 to 3 pay the order profit: discounted product subtotal, minus product cost, minus the recorded shipping cost, minus 3% processing, and never below $0. If a cost is missing, the row stays in pending review.</p>
        <p className="mt-2">From order 4, the rate is 20% of the discounted product subtotal. Shipping is not included. After 15 referred customers with a paid order, the rate is 25%. Store credit pays double. A refund or a self-referral reverses the row. Approval is 14 days after the order ships.</p>
      </article>
      <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-[#4d6558]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Kind</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Cash</th>
              <th className="px-4 py-3">Credit</th>
            </tr>
          </thead>
          <tbody>
            {view.ledger.map((row) => (
              <tr key={row.id} className="border-t border-[#e6ebe6]">
                <td className="px-4 py-3 font-mono">{row.orderNumber}</td>
                <td className="px-4 py-3">{row.kind === "profit" ? "Profit" : "Percent"}</td>
                <td className="px-4 py-3">{statusLabel(row.status)}{row.note ? ` · ${row.note.replace(/_/g, " ")}` : ""}</td>
                <td className="px-4 py-3 tabular-nums">{dollars(row.amountCents)}</td>
                <td className="px-4 py-3 tabular-nums">{dollars(row.creditCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Payouts({ view }: { view: PartnerView }) {
  const minimum = moneyExact(cashMinimumCents / 100);
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">Payouts</h2>
      <p className="mt-2 text-sm text-[#4d6558]">Cash payouts start at {minimum}. PayPal, Venmo, Zelle, and ACH are paid manually by admin. Store credit pays 2× the commission. Nothing is sent automatically.</p>
      {view.preview ? <p className="mt-4 text-sm">Payout choices are saved on a signed-in partner account.</p> : (
        <form action={savePayoutAction} className="mt-4 grid gap-3">
          <fieldset className="grid gap-2 text-sm">
            <legend className="font-semibold">Terms, required before a payout method is saved</legend>
            {[
              ["ruo", "I will describe the products as research use only."],
              ["claims", "I will not make health, medical, dosing, or human-use claims."],
              ["disclose", "I will disclose the partnership where a disclosure is required."],
              ["self", "I will not refer myself."],
              ["accurate", "I will describe the catalog accurately."],
              ["taxes", "Taxes on what I earn are my responsibility."],
              ["updates", "I understand the program can be updated."],
            ].map(([name, label]) => (
              <label key={name} className="flex items-start gap-2">
                <input type="checkbox" name={name} defaultChecked={view.termsAccepted} className="mt-1" required />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <label className="grid gap-1 text-sm font-semibold">
            Method
            <select name="method" defaultValue={view.payoutMethod || "paypal"} className="h-11 rounded-xl border border-[#d5e0da] bg-white px-3 font-normal">
              <option value="paypal">PayPal</option>
              <option value="venmo">Venmo</option>
              <option value="zelle">Zelle</option>
              <option value="ach">ACH</option>
              <option value="credit">ResearchPX store credit (2×)</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Account details
            <input name="detail" defaultValue={view.payoutDetail} className="h-11 rounded-xl border border-[#d5e0da] px-3 font-normal" placeholder="Email, phone, or bank details" />
          </label>
          <button type="submit" className="h-11 rounded-full bg-[#14342f] px-5 text-sm font-semibold text-white">Save payout method</button>
        </form>
      )}
      {!view.preview ? (
        <form action={requestPayoutAction} className="mt-3">
          <button type="submit" className="h-11 rounded-full border border-[#184a3c] px-5 text-sm font-semibold">Request payout of {dollars(view.payableCents)}</button>
        </form>
      ) : null}
    </section>
  );
}
