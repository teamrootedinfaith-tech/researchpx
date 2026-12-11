import { site, socialLinks } from "@/config";
import { moneyExact } from "@/lib/catalog";
import { membershipPriceSummary } from "@/lib/membership";
import { formatOrderDate } from "@/lib/order-number";
import { FlaskConical, Tag, Truck } from "lucide-react";
import Link from "next/link";

const trustIcons = {
  HPLC: FlaskConical,
  LOT: Tag,
  SHIP: Truck,
} as const;

const steps = ["Received", "Packed & lot-verified", "Shipped", "Delivered"];

export type ConfirmationLine = {
  name: string;
  size: string;
  quantity: number;
  lot: string;
  coaPath?: string;
  coaUrl?: string;
  image?: string;
  unitCents?: number;
  attached?: boolean;
};

export function OrderConfirmation({
  orderNumber,
  email,
  guest,
  communityUrl,
  lines,
  total,
  placedAt,
  note,
}: {
  orderNumber: string;
  email: string;
  guest: boolean;
  communityUrl?: string | null;
  lines: ConfirmationLine[];
  total?: number;
  placedAt?: string;
  note?: string;
}) {
  const signoff = site.founderName.trim() || "The ResearchPX team";
  const shippingLine = site.shipsNextBusinessDay ? "Ships in 1 business day" : "Tracked shipping on every order";
  const socials = socialLinks.filter((item) => item.href && item.label);
  const trusts = [
    ["HPLC", "Third-party HPLC tested", "Accumark Labs certificates name the lot, the date, and the HPLC results printed on them."],
    ["LOT", "Lot-matched COA", "The lot on this page is the lot on the certificate for that size."],
    ["SHIP", "Free Coldpack Fedex 2 Day Shipping on $200+", shippingLine],
  ];

  return (
    <article className="mt-6 min-w-0 overflow-hidden rounded-[18px] border border-[#e3ebe6] bg-white" data-testid="order-confirmation">
      <header className="border-b border-[#dcdcd8] bg-[#fafaf8] px-5 py-4">
        <p className="text-[22px] leading-none font-[750] tracking-[-0.04em] text-[#0d0d0d]">
          Research<span className="text-[#087a43]">PX</span>
        </p>
      </header>
      <p className="bg-[#efeee9] px-5 py-1.5 text-[11px] leading-snug text-[#55585a]">Research use only. Not for human or veterinary use. 21+.</p>
      <div className="grid gap-6 px-4 py-6 sm:px-6">
        <div>
          <h1 className="text-[2rem] leading-[1.05] font-[750] tracking-[-0.04em] text-[#14342f] sm:text-5xl">You&apos;re in. Order confirmed.</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4d6558]">The lot paperwork for this order is right here.</p>
        </div>
        <div className="grid gap-3 rounded-2xl bg-[#f7faf8] px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#48745e]">ORDER</p>
            <p className="mt-1 text-lg font-semibold">{orderNumber}</p>
          </div>
          <div className="sm:text-right">
            {placedAt ? <p className="text-sm text-[#4d6558]">{formatOrderDate(placedAt)}</p> : null}
            {typeof total === "number" ? <p className="text-xl font-semibold tabular-nums">{moneyExact(total)}</p> : null}
          </div>
        </div>
        {note ? <p className="rounded-xl border border-[#e3ebe6] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap text-[#3e574c]">{note}</p> : null}
        <ul className="grid gap-3">
          {lines.map((line) => {
            const href = line.coaUrl || line.coaPath || "";
            const price = typeof line.unitCents === "number" ? moneyExact((line.unitCents / 100) * line.quantity) : "";
            return (
              <li key={`${line.name}-${line.size}-${line.lot}`} className="grid grid-cols-[80px_minmax(0,1fr)] gap-3 rounded-2xl border border-[#e3ebe6] p-3">
                {line.image ? (
                  <img src={line.image} alt={`ResearchPX ${line.name} ${line.size} vial`} width={1080} height={1080} className="aspect-square w-20 rounded-xl bg-[#f6f7f5] object-contain" />
                ) : (
                  <div className="aspect-square w-20 rounded-xl bg-[#f6f7f5]" />
                )}
                <div className="min-w-0">
                  <p className="font-semibold leading-tight">{line.name}</p>
                  <p className="mt-1 text-sm text-[#4d6558]">{line.size} · Qty {line.quantity}</p>
                  {price ? <p className="mt-1 font-semibold tabular-nums">{price}</p> : null}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-[#e7f3ea] px-2.5 py-1 text-xs font-semibold text-[#184a3c]">{line.lot ? `Lot ${line.lot}` : "No lot posted"}</span>
                    {href ? (
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${line.attached ? "bg-[#14342f] text-white" : "bg-[#f4f7f5] text-[#184a3c]"}`}>
                        {line.attached ? "COA attached" : "COA linked"}
                      </span>
                    ) : null}
                  </div>
                  {href ? (
                    <a href={href} className="mt-3 inline-flex h-11 items-center rounded-full bg-[#14342f] px-4 text-sm font-semibold text-white">View COA</a>
                  ) : (
                    <p className="mt-3 text-sm text-[#4d6558]">No certificate posted for this size.</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#48745e]">WHERE IT STANDS</p>
          <ol className="mt-3 grid grid-cols-4 gap-2">
            {steps.map((label, index) => (
              <li key={label} className="min-w-0 text-center">
                <span className={`mx-auto grid size-7 place-items-center rounded-full text-xs font-bold ${index === 0 ? "bg-[#14342f] text-white" : "bg-[#e7eee9] text-[#4d6558]"}`}>{index + 1}</span>
                <p className={`mt-1.5 text-[11px] leading-tight ${index === 0 ? "font-semibold text-[#14342f]" : "text-[#4d6558]"}`}>{index === 0 ? `Now · ${label}` : label}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#48745e]">WHAT WE CAN STAND BEHIND</p>
          <ul className="mt-3 grid gap-2">
            {trusts.map(([mark, title, body]) => {
              const Icon = trustIcons[mark as keyof typeof trustIcons];
              return (
                <li key={mark} className="grid grid-cols-[52px_minmax(0,1fr)] items-start gap-3 rounded-xl bg-[#f7faf8] p-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-[#e7f3ea] text-[#438362]" role="img" aria-label={mark}>
                    <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-sm leading-snug text-[#4d6558]">{body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <section className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-[#f7faf8] p-4">
          {site.founderPhoto ? (
            <img src={site.founderPhoto} alt={signoff} width={56} height={56} className="size-14 rounded-full object-cover" />
          ) : null}
          <div className={site.founderPhoto ? "" : "col-span-2"}>
            <p className="font-semibold">A note from us</p>
            <p className="mt-2 text-sm leading-relaxed text-[#3e574c]">Glad this one is in motion. The lot on each vial is the lot on its certificate, and that file is the record for what is in the order. This note is not a use instruction.</p>
            <p className="mt-3 text-sm font-semibold">{signoff}</p>
          </div>
        </section>
        {communityUrl ? (
          <section className="rounded-2xl bg-[#14342f] p-5 text-white">
            <h2 className="text-2xl font-[750] tracking-[-0.03em]">Come say hello.</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#d5e6de]">A place for catalog questions. Not a use instruction.</p>
            <a href={communityUrl} className="mt-4 inline-flex h-11 items-center rounded-full bg-[#2bf28a] px-4 text-sm font-semibold text-[#031a0e]">Join the community</a>
          </section>
        ) : null}
        {guest ? (
          <section className="rounded-2xl border border-[#e3ebe6] p-5" data-testid="create-account-prompt">
            <h2 className="text-2xl font-[750] tracking-[-0.03em]">Create an account to track orders and COAs</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4d6558]">Optional. This email is already filled in, and signing up with it links this order to the account.</p>
            <ul className="mt-3 grid gap-1 text-sm">
              <li>Track orders</li>
              <li>COA vault</li>
              <li>Points once the email is verified</li>
            </ul>
            <Link href={`/account/signup/?email=${encodeURIComponent(email)}&next=/account/`} className="mt-4 inline-flex h-11 items-center rounded-full bg-[#14342f] px-4 text-sm font-semibold text-white">
              Create an account
            </Link>
          </section>
        ) : null}
      </div>
      <footer className="border-t border-[#dcdcd8] bg-[#fafaf8] px-5 py-5 text-sm leading-relaxed text-[#55585a]">
        <p>{membershipPriceSummary()}</p>
        {site.supportEmail ? <p className="mt-2">Support: <a className="text-[#0d0d0d] underline" href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a></p> : null}
        {socials.length ? (
          <p className="mt-2 flex flex-wrap gap-3">
            {socials.map((item) => (
              <a key={item.href} href={item.href} className="font-semibold text-[#087a43]">{item.label}</a>
            ))}
          </p>
        ) : null}
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/shipping/" className="text-[#0d0d0d] underline">Shipping</Link>
          <Link href="/terms/" className="text-[#0d0d0d] underline">Terms</Link>
          <Link href="/privacy/" className="text-[#0d0d0d] underline">Privacy</Link>
          <Link href="/documents/" className="text-[#0d0d0d] underline">Documents</Link>
        </p>
        <p className="mt-3 text-[11px] text-[#55585a]">Research use only. Not for human or veterinary use. 21+.</p>
      </footer>
    </article>
  );
}
