"use client";

import { moneyDue, zelleAmountCopy, zelleExpiryCopy, zelleMemoWarning, zellePhoneDigits } from "@/lib/zelle";
import Link from "next/link";
import { useEffect, useState } from "react";

const CONFIRM_KEY = "researchpx.zelleConfirmation";

export type ConfirmationLine = {
  name: string;
  size: string;
  quantity: number;
  lot?: string;
  image?: string;
  unitCents?: number;
  freeVials?: number;
  vials?: number;
  paidCents?: number;
};

type ConfirmationData = {
  orderNumber: string;
  status?: string;
  email?: string;
  lines?: ConfirmationLine[];
  total?: number;
  merchandise?: number;
  b1g3Discount?: number;
  freeVialCount?: number;
  promo?: number;
  shipping?: number;
  shippingMethod?: string;
  zelleRecipientName?: string;
  zelleRecipientPhone?: string;
};

function shippingLabel(method?: string) {
  return method === "overnight" ? "Overnight Shipping" : "Priority 2–3 Day";
}

export function OrderConfirmation({
  orderNumber,
  recipientName,
  recipientPhone,
}: {
  orderNumber: string;
  recipientName: string;
  recipientPhone: string;
}) {
  const [data, setData] = useState<ConfirmationData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!orderNumber) {
        setError("That order was not found.");
        return;
      }
      try {
        const cached = JSON.parse(sessionStorage.getItem(CONFIRM_KEY) || "null") as ConfirmationData | null;
        if (cached?.orderNumber === orderNumber) {
          if (!cancelled) setData(cached);
        }
      } catch {
        /* ignore */
      }
      const response = await fetch(`/api/orders/confirmation/?order=${encodeURIComponent(orderNumber)}`);
      const body = (await response.json().catch(() => ({}))) as ConfirmationData & { error?: string };
      if (cancelled) return;
      if (!response.ok) {
        setError(body.error || "That order was not found.");
        return;
      }
      setData(body);
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  if (error && !data) {
    return (
      <main className="mx-auto w-full max-w-[640px] px-4 py-16 text-center">
        <h1 className="font-[family-name:var(--font-archivo)] text-[28px] font-extrabold">Order not found</h1>
        <p className="mt-3 text-[#56655c]">{error}</p>
        <Link href="/catalog/" className="mt-6 inline-flex h-[52px] items-center rounded-[13px] border-[1.5px] border-[#087a43] px-7 font-bold text-[#087a43]">Back to catalog →</Link>
      </main>
    );
  }

  if (!data) return <p className="px-5 py-16 text-center">Loading your order…</p>;

  const total = typeof data.total === "number" ? data.total : 0;
  const name = data.zelleRecipientName || recipientName;
  const phone = data.zelleRecipientPhone || recipientPhone;
  const lines = data.lines ?? [];
  const summary = lines.map((line) => `${line.name} ${line.size} × ${line.quantity}`).join(" · ");

  return (
    <main className="mx-auto w-full max-w-[1160px] px-4 md:px-8">
      <div className="mx-auto max-w-[640px] pt-8 md:pt-11" data-testid="order-confirmation">
        <div className="mb-6 text-center md:mb-[26px]">
          <div className="mx-auto mb-3.5 grid size-14 place-items-center rounded-full bg-[#087a43] text-white shadow-[0_0_0_8px_#e3f1e9] md:mb-4 md:size-16">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="size-7 md:size-8"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <h1 className="font-[family-name:var(--font-archivo)] text-[28px] leading-[1.1] font-extrabold tracking-[-0.02em] md:text-[34px]">Your order is placed.</h1>
          <div className="mt-3 flex flex-col items-center gap-2 text-sm text-[#56655c] md:flex-row md:justify-center md:gap-2.5 md:text-[15px]">
            <span>Order number <b className="font-bold text-[#0e1712] tabular-nums">{data.orderNumber}</b></span>
            <span className="hidden size-1 rounded-full bg-[#b7c4bc] md:block" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f1dcae] bg-[#fff6e3] px-[11px] py-1 text-[13px] font-bold text-[#8a5a00]">
              <i className="block size-[7px] rounded-full bg-[#e0a020]" />
              Awaiting Zelle payment
            </span>
          </div>
        </div>

        <section className="overflow-hidden rounded-[18px] border border-[#e1e8e4] border-t-[5px] border-t-[#087a43] bg-white shadow-[0_14px_40px_-24px_rgba(14,23,18,.28)] md:rounded-[20px]" aria-labelledby="payh">
          <div className="flex items-center gap-3 border-b border-[#e1e8e4] px-4 py-[18px] md:gap-3.5 md:px-[26px] md:py-[22px]">
            <span className="inline-grid size-[46px] shrink-0 place-items-center rounded-[13px] bg-[#6D1ED4]">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-[25px]"><path d="M6.2 4.5h11.6c.6 0 .9.7.5 1.1L9.9 16.4c-.3.3-.1.8.3.8h4.2v-1.9c0-.5.6-.8 1-.4l3.6 3.1c.3.3.3.8 0 1l-3.6 3.1c-.4.3-1 .1-1-.4v-1.9H6.2c-.6 0-.9-.7-.5-1.1l8.4-10.8c.3-.3.1-.8-.3-.8H9.6v1.9c0 .5-.6.8-1 .4L5 6.3c-.3-.3-.3-.8 0-1l3.6-3.1c.4-.3 1-.1 1 .4v1.9z" fill="#fff" /></svg>
            </span>
            <div>
              <h2 id="payh" className="font-[family-name:var(--font-archivo)] text-xl leading-[1.15] font-extrabold md:text-[22px]">Pay with Zelle</h2>
              <p className="mt-px text-sm text-[#56655c]">Send from your bank&apos;s app</p>
            </div>
            <div className="ml-auto hidden text-right md:block">
              <small className="block text-xs font-semibold tracking-[0.04em] text-[#56655c] uppercase">Amount due</small>
              <b className="font-[family-name:var(--font-archivo)] text-xl font-extrabold">{moneyDue(total)}</b>
            </div>
          </div>
          <div className="px-4 py-1 md:px-[26px] md:py-1.5">
            <div className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 border-b border-[#e1e8e4] py-5 md:grid-cols-[34px_minmax(0,1fr)] md:gap-3.5 md:py-[22px]">
              <span className="grid size-[30px] place-items-center rounded-full border-[1.5px] border-[#cfe6d8] bg-[#f1f8f4] font-[family-name:var(--font-archivo)] text-sm font-extrabold text-[#087a43] md:size-[34px] md:text-[15px]">1</span>
              <div>
                <h3 className="pt-1 font-[family-name:var(--font-archivo)] text-base font-bold md:pt-[5px] md:text-[17px]">Send the exact total</h3>
                <div className="mt-3.5 flex items-center justify-between gap-3 rounded-[14px] border border-[#d6ebdf] bg-[#f1f8f4] py-3.5 pr-3 pl-4 md:pr-3.5 md:pl-5">
                  <b className="font-[family-name:var(--font-archivo)] text-[36px] leading-none font-extrabold tracking-[-0.03em] md:text-[42px]">{moneyDue(total)}</b>
                  <CopyButton value={zelleAmountCopy(total)} />
                </div>
                <div className="mt-3 rounded-[14px] border border-[#e1e8e4] px-3.5 py-1 md:px-[18px]">
                  <div className="flex min-h-14 items-center justify-between gap-3 py-3">
                    <span>
                      <span className="block text-[12.5px] font-semibold text-[#56655c]">Recipient</span>
                      <span className="block text-[17px] font-bold md:text-lg">{name}</span>
                    </span>
                  </div>
                  <div className="flex min-h-14 items-center justify-between gap-3 border-t border-[#e1e8e4] py-3">
                    <span>
                      <span className="block text-[12.5px] font-semibold text-[#56655c]">Phone</span>
                      <span className="block text-[17px] font-bold tabular-nums md:text-lg">{phone}</span>
                    </span>
                    <CopyButton value={zellePhoneDigits(phone)} compact />
                  </div>
                </div>
                <p className="mt-2.5 text-[13.5px] text-[#56655c]">Open your bank&apos;s app and choose Send with Zelle.</p>
              </div>
            </div>
            <div className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 border-b border-[#e1e8e4] py-5 md:grid-cols-[34px_minmax(0,1fr)] md:gap-3.5 md:py-[22px]">
              <span className="grid size-[30px] place-items-center rounded-full border-[1.5px] border-[#cfe6d8] bg-[#f1f8f4] font-[family-name:var(--font-archivo)] text-sm font-extrabold text-[#087a43] md:size-[34px] md:text-[15px]">2</span>
              <div>
                <h3 className="pt-1 font-[family-name:var(--font-archivo)] text-base font-bold md:pt-[5px] md:text-[17px]">Put ONLY your order number in the memo/note</h3>
                <div className="mt-3.5 flex items-center justify-between gap-3 rounded-[14px] border-2 border-[#087a43] bg-white py-2.5 pr-2.5 pl-4 md:py-2.5 md:pr-2.5 md:pl-5">
                  <b className="font-[family-name:var(--font-jetbrains)] text-[21px] font-bold tracking-[0.02em] whitespace-nowrap md:text-[28px] md:tracking-[0.04em]">{data.orderNumber}</b>
                  <CopyButton value={data.orderNumber} solid />
                </div>
                <p className="mt-2.5 flex items-start gap-2 text-[13.5px] text-[#243b30]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-[17px] shrink-0 text-[#b7791f]"><path d="M12 3.5L2.5 20h19z" /><path d="M12 10v4.5M12 17.3v.2" /></svg>
                  <span>{zelleMemoWarning}</span>
                </p>
              </div>
            </div>
            <div className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 py-5 md:grid-cols-[34px_minmax(0,1fr)] md:gap-3.5 md:py-[22px]">
              <span className="grid size-[30px] place-items-center rounded-full border-[1.5px] border-[#cfe6d8] bg-[#f1f8f4] font-[family-name:var(--font-archivo)] text-sm font-extrabold text-[#087a43] md:size-[34px] md:text-[15px]">3</span>
              <div>
                <h3 className="pt-1 font-[family-name:var(--font-archivo)] text-base font-bold md:pt-[5px] md:text-[17px]">That&apos;s it</h3>
                <p className="mt-2.5 text-[15px] text-[#243b30]">{zelleExpiryCopy}</p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-[22px] text-center">
          {data.email ? (
            <p className="inline-flex items-center gap-2 text-[14.5px] text-[#243b30]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-[18px] shrink-0 text-[#087a43]"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
              <span>We also emailed these exact steps to {data.email}.</span>
            </p>
          ) : null}
          <details className="mx-auto mt-4 rounded-[14px] border border-[#e1e8e4] bg-white text-left">
            <summary className="flex cursor-pointer list-none flex-col items-start gap-1 px-3.5 py-3.5 text-sm text-[#243b30] md:flex-row md:items-center md:justify-between md:px-[18px] [&::-webkit-details-marker]:hidden">
              <span>{summary}{summary ? " · " : ""}{shippingLabel(data.shippingMethod)} · Total <b>{moneyDue(total)}</b></span>
              <span className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#087a43]">Details <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="size-3.5"><path d="M6 9l6 6 6-6" /></svg></span>
            </summary>
            <div className="border-t border-[#e1e8e4] px-3.5 py-3.5 md:px-[18px]">
              {lines.map((line) => (
                <div key={`${line.name}-${line.size}`} className="flex items-center gap-3 border-b border-[#e1e8e4] pb-3">
                  <span className="block size-14 shrink-0 overflow-hidden rounded-[10px] border border-[#e1e8e4] bg-[#eef5f0]">
                    {line.image ? <img src={line.image} alt="" className="size-full object-cover" /> : null}
                  </span>
                  <span>
                    <b className="block text-[14.5px]">{line.name}</b>
                    <span className="block text-[13px] text-[#56655c]">{line.size} · {line.quantity}</span>
                  </span>
                  <span className="ml-auto text-right font-bold">
                    {(line.freeVials ?? 0) > 0 ? <span className="mr-1.5 inline-flex rounded-full bg-[#087a43] px-2 py-0.5 text-[11px] font-extrabold text-white">{(line.freeVials ?? 0) >= (line.vials ?? line.quantity) ? "FREE" : `${line.freeVials} FREE`}</span> : null}
                    {typeof line.paidCents === "number" ? moneyDue(line.paidCents / 100) : typeof line.unitCents === "number" ? moneyDue((line.unitCents / 100) * line.quantity) : ""}
                    {(line.freeVials ?? 0) > 0 && typeof line.unitCents === "number" ? <s className="mt-0.5 block text-[12px] font-medium text-[#8a9c92]">{moneyDue((line.unitCents / 100) * line.quantity)}</s> : null}
                  </span>
                </div>
              ))}
              {typeof data.freeVialCount === "number" && data.freeVialCount > 0 && typeof data.b1g3Discount === "number" ? <p className="mt-2 flex justify-between py-1 text-sm text-[#087a43]"><span>Buy 1, Get 3 Free ({data.freeVialCount} free vials)</span><span>− {moneyDue(data.b1g3Discount)}</span></p> : null}
              {typeof data.merchandise === "number" ? <p className="mt-2 flex justify-between py-1 text-sm text-[#243b30]"><span>Subtotal</span><span>{moneyDue(data.merchandise)}</span></p> : null}
              {typeof data.promo === "number" && data.promo > 0 ? <p className="flex justify-between py-1 text-sm text-[#087a43]"><span>Discount</span><span>−{moneyDue(data.promo)}</span></p> : null}
              {typeof data.shipping === "number" ? <p className="flex justify-between py-1 text-sm text-[#243b30]"><span>Shipping ({shippingLabel(data.shippingMethod)})</span><span>{data.shipping === 0 ? "Free" : moneyDue(data.shipping)}</span></p> : null}
              <p className="mt-1.5 flex justify-between border-t border-[#e1e8e4] pt-2.5 font-bold"><span>Total</span><span>{moneyDue(total)}</span></p>
            </div>
          </details>
          <div>
            <Link href="/catalog/" className="mt-[22px] inline-flex h-[52px] w-full items-center justify-center rounded-[13px] border-[1.5px] border-[#087a43] bg-white px-7 text-base font-bold text-[#087a43] hover:bg-[#f1f8f4] md:w-auto">
              Back to catalog →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

function CopyButton({ value, solid = false, compact = false }: { value: string; solid?: boolean; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[10px] font-bold ${solid ? "h-11 min-w-[92px] bg-[#087a43] px-3 text-[15px] text-white hover:bg-[#066536] md:h-[46px] md:min-w-[104px]" : compact ? "h-[38px] min-w-[86px] border-[1.5px] border-[#087a43] bg-white px-3 text-[14.5px] text-[#087a43] hover:bg-[#f1f8f4]" : "h-[42px] min-w-[92px] border-[1.5px] border-[#087a43] bg-white px-4 text-[14.5px] text-[#087a43] hover:bg-[#f1f8f4]"}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          /* clipboard may be blocked */
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
