import { site } from "@/config";
import Link from "next/link";

const steps = ["Order received", "Packed and lot-verified", "Shipped with tracking", "Delivered"];

export type ConfirmationLine = {
  name: string;
  size: string;
  quantity: number;
  lot: string;
  coaPath?: string;
  coaUrl?: string;
};

export function OrderConfirmation({
  orderNumber,
  email,
  guest,
  communityUrl,
  lines,
}: {
  orderNumber: string;
  email: string;
  guest: boolean;
  communityUrl?: string | null;
  lines: ConfirmationLine[];
}) {
  const support = site.supportEmail;
  return (
    <div className="mt-8 grid min-w-0 gap-5" data-testid="order-confirmation">
      <p className="rounded-lg bg-[#122e29] px-3 py-2 text-sm text-[#e7f3ea]">Research use only. Not for human or veterinary use. 21+.</p>
      <section>
        <h2 className="text-lg font-semibold">Lots and certificates</h2>
        <ul className="mt-3 grid gap-3">
          {lines.map((line) => {
            const href = line.coaUrl || line.coaPath || "";
            return (
              <li key={`${line.name}-${line.size}-${line.lot}`} className="rounded-xl border bg-white p-4 text-sm">
                <p className="font-medium">{line.name}</p>
                <p className="mt-1 text-[#4d6558]">{line.size} · Qty {line.quantity}</p>
                <p className="mt-1">Lot {line.lot || "No lot posted for this size"}</p>
                {href ? (
                  <a href={href} className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">Open the certificate</a>
                ) : (
                  <p className="mt-2 text-[#4d6558]">No certificate posted for this size.</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Where this order stands</h2>
        <ol className="mt-3 grid gap-2 text-sm">
          {steps.map((label, index) => (
            <li key={label} className={`rounded-lg px-3 py-2 ${index === 0 ? "bg-[#14342f] font-semibold text-white" : "bg-[#f4f7f5] text-[#4d6558]"}`}>
              {index === 0 ? "Current · " : ""}
              {label}
            </li>
          ))}
        </ol>
      </section>
      {communityUrl ? (
        <section className="rounded-xl border bg-white p-4 text-sm">
          <h2 className="font-semibold">Research community</h2>
          <p className="mt-2 text-[#4d6558]">Compare catalog questions with other researchers. This is not a use instruction.</p>
          <a href={communityUrl} className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">Open the community</a>
        </section>
      ) : null}
      <section className="text-sm leading-relaxed">
        <h2 className="font-semibold">A note from the founder</h2>
        <p className="mt-2 text-[#3e574c]">Thank you for the order. ResearchPX ships laboratory materials only. The lot number and the certificate are the record for each vial. This note is not a use instruction.</p>
      </section>
      {guest ? (
        <section className="rounded-xl border bg-white p-4 text-sm" data-testid="create-account-prompt">
          <h2 className="font-semibold">Create an account to track orders and COAs</h2>
          <p className="mt-2 text-[#4d6558]">Optional. Your email is already filled in. Signing up with this address links this order to the account.</p>
          <Link href={`/account/signup/?email=${encodeURIComponent(email)}&next=/account/`} className="mt-3 inline-flex h-11 items-center rounded-lg bg-[#14342f] px-4 font-semibold text-white">
            Create an account
          </Link>
        </section>
      ) : null}
      <p className="text-sm text-[#4d6558]">{support ? <>Support: <a className="underline" href={`mailto:${support}`}>{support}</a></> : "Support email is not published yet."}</p>
    </div>
  );
}
