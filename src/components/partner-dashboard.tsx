import { CopyText } from "@/components/copy-text";
import { PayoutStrip, ShareLink } from "@/components/partner-share";
import { moneyExact } from "@/lib/catalog";
import { cashMinimumCents, ladderProgress, rewardsTeaser } from "@/lib/partners";
import type { PartnerView } from "@/lib/partners";
import { requestPayoutAction, savePayoutAction, toggleCodeAction } from "@/app/partners/actions";
import { BarChart3, Home, Link2, Megaphone, Wallet } from "lucide-react";
import Link from "next/link";

const tabs = [
  { id: "overview", label: "Home", icon: Home },
  { id: "codes", label: "Links", icon: Link2 },
  { id: "posts", label: "Posts", icon: Megaphone },
  { id: "performance", label: "Stats", icon: BarChart3 },
  { id: "payouts", label: "Money", icon: Wallet },
] as const;

export type DeskTab = (typeof tabs)[number]["id"] | "commissions";

const aliases: Record<string, DeskTab> = {
  home: "overview",
  links: "codes",
  posts: "posts",
  stats: "performance",
  money: "payouts",
  overview: "overview",
  codes: "codes",
  performance: "performance",
  payouts: "payouts",
  commissions: "commissions",
};

export function deskTab(value: string | undefined): DeskTab {
  if (!value) return "overview";
  return aliases[value] ?? "overview";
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

function moneyTab(tab: DeskTab) {
  return tab === "payouts" || tab === "commissions";
}

export function PartnerDashboard({ view, base, tab }: { view: PartnerView; base: string; tab: DeskTab }) {
  const href = (next: string, range = view.range) => `${base}?tab=${next}&range=${range}`;
  return (
    <div className="overflow-x-clip bg-[#f6f7f5] text-base text-[#14342f]">
      <div className="mx-auto w-full max-w-[1100px] px-4 py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-10">
        {view.preview ? (
          <p className="mb-4 rounded-2xl border border-[#d5e0da] bg-white px-4 py-3 text-sm">Sample preview. These amounts are not a live balance.</p>
        ) : null}
        <div className="flex flex-wrap items-end justify-between gap-3 max-md:flex-col max-md:items-center">
          <div className="min-w-0 max-md:text-center">
            <p className="text-sm text-[#4d6558]">{view.name}</p>
            <h1 className="text-[34px] leading-none font-bold tracking-tight md:text-5xl">Partner desk</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/affiliate/" className="inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-semibold">Sales report</Link>
            <p className="rounded-full bg-[#e7f3ea] px-3 py-2 text-sm font-semibold">{view.suspended ? "Suspended" : view.active ? "Code active" : "Code paused"}</p>
          </div>
        </div>
        <div className="relative mt-5 hidden md:block">
          <nav aria-label="Partner sections" className="flex gap-2 overflow-x-auto pb-1 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]">
            {tabs.map((item) => {
              const on = item.id === "payouts" ? moneyTab(tab) : tab === item.id;
              return (
                <Link key={item.id} href={href(item.id)} className={`inline-flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold ${on ? "bg-[#14342f] text-white" : "bg-white text-[#14342f]"}`} aria-current={on ? "page" : undefined}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="mt-5">
          {tab === "overview" ? <Overview view={view} /> : null}
          {tab === "codes" ? <Codes view={view} /> : null}
          {tab === "posts" ? <Posts view={view} /> : null}
          {tab === "performance" ? <Performance view={view} href={href} /> : null}
          {moneyTab(tab) ? <Money view={view} /> : null}
        </div>
      </div>
      <nav aria-label="Partner sections" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#d5e0da] bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {tabs.map((item) => {
          const on = item.id === "payouts" ? moneyTab(tab) : tab === item.id;
          const Icon = item.icon;
          return (
            <Link key={item.id} href={href(item.id)} className={`flex min-h-11 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${on ? "text-[#14342f]" : "text-[#4d6558]"}`} aria-current={on ? "page" : undefined}>
              <Icon className="size-5" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function CodeHero({ view }: { view: PartnerView }) {
  return (
    <article className="rounded-3xl bg-[#14342f] p-5 text-white max-md:text-center">
      <p className="text-sm text-[#c9dbd2]">Your code · 10% off for your audience</p>
      <p className="mt-1 text-4xl font-bold tracking-tight break-all">{view.code}</p>
      <div className="mt-4 grid gap-2">
        <CopyText value={view.link} label="Copy link" className="h-12 w-full border-white bg-white text-[#14342f]" />
        <ShareLink url={view.link} className="border-white text-white" />
      </div>
    </article>
  );
}

function Overview({ view }: { view: PartnerView }) {
  const ladder = ladderProgress(view.customers);
  const remaining = ladder.next ? Math.max(0, ladder.next.at - view.customers) : 0;
  const nextLine = !ladder.next
    ? "25% for life is unlocked."
    : ladder.next.at === 5
      ? `${remaining} more ${remaining === 1 ? "referral" : "referrals"} to a free vial`
      : ladder.next.at === 9
        ? `${remaining} more referrals to $100 credit`
        : `${remaining} more referrals to 25% for life`;
  const tiles = [
    ["Payable", dollars(view.payableCents), true],
    ["Accruing", dollars(view.accruingCents), false],
    ["Paid out", dollars(view.paidCents), false],
    ["Referrals", String(view.customers), false],
  ] as const;
  return (
    <section className="grid gap-3">
      <CodeHero view={view} />
      {!view.payoutMethod ? <PayoutStrip /> : null}
      <div className="grid grid-cols-2 gap-3">
        {tiles.map(([label, value, emphasis]) => (
          <article key={label} className={`rounded-2xl p-4 max-md:text-center ${emphasis ? "bg-[#14342f] text-white" : "bg-white"}`}>
            <p className={`text-sm ${emphasis ? "text-[#c9dbd2]" : "text-[#4d6558]"}`}>{label}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
          </article>
        ))}
      </div>
      <article className="rounded-2xl bg-white p-4 max-md:text-center">
        <h2 className="text-lg font-bold">Next reward</h2>
        <p className="mt-1 text-base font-semibold">{nextLine}</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#e6ebe6] max-md:mx-auto max-md:max-w-[240px]" role="progressbar" aria-valuenow={Math.round(ladder.progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to the next reward">
          <div className="h-full rounded-full bg-[#184a3c]" style={{ width: `${Math.round(ladder.progress * 100)}%` }} />
        </div>
        <p className="mt-3 text-sm text-[#4d6558]">{rewardsTeaser}</p>
      </article>
    </section>
  );
}

function Codes({ view }: { view: PartnerView }) {
  return (
    <section className="grid gap-3">
      <CodeHero view={view} />
      <article className="rounded-2xl bg-white p-5">
        <p className="break-all text-base text-[#4d6558]">{view.link}</p>
        {view.preview ? <p className="mt-4 text-base text-[#4d6558]">The active toggle is available on a signed-in partner account.</p> : (
          <form action={toggleCodeAction} className="mt-4">
            <input type="hidden" name="active" value={view.active ? "false" : "true"} />
            <button type="submit" disabled={view.suspended} className="h-12 w-full rounded-full bg-[#14342f] text-base font-semibold text-white disabled:opacity-50">
              {view.active ? "Pause code" : "Activate code"}
            </button>
          </form>
        )}
      </article>
    </section>
  );
}

const postChannels = ["TikTok", "Instagram", "TikTok", "Instagram", "TikTok"];

function Posts({ view }: { view: PartnerView }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-xl font-bold">Ready to post</h2>
      <p className="text-base text-[#4d6558]">Research-use copy only. Say that you are a partner. Do not add dosing, medical, or human-use claims.</p>
      {view.captions.map((caption, index) => (
        <article key={caption} className="rounded-2xl bg-white p-4">
          <p className="text-sm font-semibold text-[#4d6558]">{postChannels[index] ?? "Instagram"}</p>
          <p className="mt-2 text-base leading-relaxed">{caption}</p>
          <CopyText value={caption} label="Copy" className="mt-3 h-12 w-full" />
        </article>
      ))}
    </section>
  );
}

function Performance({ view, href }: { view: PartnerView; href: (tab: string, range?: PartnerView["range"]) => string }) {
  const rate = view.clicks ? Math.round((view.conversions / view.clicks) * 1000) / 10 : 0;
  const series = [...view.ledger].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((row) => row.amountCents);
  const tiles = [
    ["Clicks", String(view.clicks)],
    ["Conversions", String(view.conversions)],
    ["Conversion rate", `${rate}%`],
    ["Referrals", String(view.customers)],
  ];
  return (
    <section>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["7", "30", "90", "all"] as const).map((range) => (
          <Link key={range} href={href("performance", range)} className={`inline-flex h-11 shrink-0 items-center rounded-full px-4 text-base font-semibold ${view.range === range ? "bg-[#14342f] text-white" : "bg-white"}`}>
            {range === "all" ? "All" : `${range} days`}
          </Link>
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3">
        {tiles.map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-white p-4">
            <dt className="text-sm text-[#4d6558]">{label}</dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <article className="mt-3 rounded-2xl bg-white p-4">
        <h2 className="text-base font-bold">Ledger amounts</h2>
        <Sparkline values={series} />
      </article>
    </section>
  );
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <p className="mt-2 text-sm text-[#4d6558]">A line appears after two ledger rows.</p>;
  const max = Math.max(...values, 1);
  const width = 280;
  const height = 48;
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * width;
    const y = height - (value / max) * (height - 6) - 3;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mt-2 h-12 w-full" role="img" aria-label="Ledger amounts">
      <polyline fill="none" stroke="#184a3c" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" points={points} />
    </svg>
  );
}

function Ledger({ view }: { view: PartnerView }) {
  return (
    <section className="grid gap-3">
      <article className="rounded-2xl bg-white p-4 text-base leading-relaxed">
        <h2 className="text-lg font-bold">How the rate works</h2>
        <p className="mt-2">Orders 1 to 3 pay the order profit: discounted product subtotal, minus product cost, minus the recorded shipping cost, minus 3% processing, and never below $0. If a cost is missing, the row stays in pending review.</p>
        <p className="mt-2">From order 4, the rate is 20% of the discounted product subtotal. Shipping is not included. After 15 referred customers with a paid order, the rate is 25%. Store credit pays double. A refund or a self-referral reverses the row. Approval is 14 days after the order ships.</p>
      </article>
      <div className="grid gap-2 md:hidden">
        {view.ledger.map((row) => (
          <article key={row.id} className="rounded-2xl bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0">
                <span className="block text-sm text-[#4d6558]">{new Date(row.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                <span className="mt-1 block text-xl font-bold tabular-nums">{dollars(row.amountCents)}</span>
                <span className="mt-1 block font-mono text-sm break-all">{row.orderNumber}</span>
              </p>
              <span className="shrink-0 rounded-full bg-[#e7f3ea] px-3 py-2 text-sm font-semibold">{statusLabel(row.status)}</span>
            </div>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto rounded-2xl bg-white md:block">
        <table className="w-full text-left text-sm">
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

function Money({ view }: { view: PartnerView }) {
  const minimum = moneyExact(cashMinimumCents / 100);
  return (
    <div className="grid gap-4">
      <section className="rounded-2xl bg-white p-5">
        <h2 className="text-lg font-bold">Payouts</h2>
        <p className="mt-2 text-base text-[#4d6558]">Cash payouts start at {minimum}. PayPal, Venmo, Zelle, and ACH are paid manually by admin. Store credit pays 2× the commission. Nothing is sent automatically.</p>
        {view.preview ? <p className="mt-4 text-base">Payout choices are saved on a signed-in partner account.</p> : (
          <form action={savePayoutAction} className="mt-4 grid gap-3">
            <fieldset className="grid gap-2 text-base">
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
                <label key={name} className="flex min-h-11 items-start gap-3 py-1">
                  <input type="checkbox" name={name} defaultChecked={view.termsAccepted} className="mt-1 size-5" required />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <label className="grid gap-1 text-base font-semibold">
              Method
              <select name="method" defaultValue={view.payoutMethod || "paypal"} className="h-12 rounded-xl border border-[#d5e0da] bg-white px-3 text-base font-normal">
                <option value="paypal">PayPal</option>
                <option value="venmo">Venmo</option>
                <option value="zelle">Zelle</option>
                <option value="ach">ACH</option>
                <option value="credit">ResearchPX store credit (2×)</option>
              </select>
            </label>
            <label className="grid gap-1 text-base font-semibold">
              Account details
              <input name="detail" defaultValue={view.payoutDetail} className="h-12 rounded-xl border border-[#d5e0da] px-3 text-base font-normal" placeholder="Email, phone, or bank details" />
            </label>
            <button type="submit" className="h-12 rounded-full bg-[#14342f] px-5 text-base font-semibold text-white">Save payout method</button>
          </form>
        )}
        {!view.preview ? (
          <form action={requestPayoutAction} className="mt-3">
            <button type="submit" className="h-12 w-full rounded-full border border-[#184a3c] px-5 text-base font-semibold">Request payout of {dollars(view.payableCents)}</button>
          </form>
        ) : null}
      </section>
      <Ledger view={view} />
    </div>
  );
}
