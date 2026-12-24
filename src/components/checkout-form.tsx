"use client";

import { useCart } from "@/components/cart-provider";
import { listedImage } from "@/components/vial-art";
import { acceptPromo, setStoredPromo, usePromoCode } from "@/components/promo-code";
import { StreetAddressInput } from "@/components/street-address-input";
import { useStock } from "@/components/stock-provider";
import { useTikTokCheckout } from "@/components/tiktok-pixel";
import { getOption, vialCount } from "@/lib/catalog";
import { resolveCompareCents } from "@/lib/compare-at";
import { shippingQuote } from "@/lib/commerce";
import { isMembershipTier } from "@/lib/membership";
import { phoneError } from "@/lib/phone";
import { quoteCart } from "@/lib/quote";
import { stockLabel } from "@/lib/stock-label";
import { usStates } from "@/lib/us-states";
import { moneyDue } from "@/lib/zelle";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";

type Account = {
  email: string | null;
  phone: string | null;
  name: string | null;
  membershipTier?: string;
};

const fieldClass =
  "h-[50px] w-full min-w-0 rounded-[11px] border border-[#cfdad4] bg-white px-[15px] text-base outline-none focus:border-[#087a43] focus:shadow-[0_0_0_3px_rgba(8,122,67,.14)]";
const CHECKOUT_DRAFT_KEY = "researchpx.checkoutDraft";
const CONFIRM_KEY = "researchpx.zelleConfirmation";

type CheckoutDraft = {
  email?: string;
  phone?: string;
  shipName?: string;
  address1?: string;
  address2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
};

function readCheckoutDraft(): CheckoutDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const parsed = JSON.parse(sessionStorage.getItem(CHECKOUT_DRAFT_KEY) || "null") as CheckoutDraft | null;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function ZelleMark({ large = false }: { large?: boolean }) {
  return (
    <span className={`inline-grid shrink-0 place-items-center bg-[#6D1ED4] ${large ? "size-[46px] rounded-[13px]" : "size-10 rounded-[11px]"}`}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={large ? "size-[25px]" : "size-[22px]"}>
        <path d="M6.2 4.5h11.6c.6 0 .9.7.5 1.1L9.9 16.4c-.3.3-.1.8.3.8h4.2v-1.9c0-.5.6-.8 1-.4l3.6 3.1c.3.3.3.8 0 1l-3.6 3.1c-.4.3-1 .1-1-.4v-1.9H6.2c-.6 0-.9-.7-.5-1.1l8.4-10.8c.3-.3.1-.8-.3-.8H9.6v1.9c0 .5-.6.8-1 .4L5 6.3c-.3-.3-.3-.8 0-1l3.6-3.1c.4-.3 1-.1 1 .4v1.9z" fill="#fff" />
      </svg>
    </span>
  );
}

export function CheckoutForm() {
  const router = useRouter();
  const { bag, subscriptions, clear } = useCart();
  useTikTokCheckout();
  const stock = useStock();
  const { promoCode, promoRate } = usePromoCode();
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shipName, setShipName] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [payerName, setPayerName] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promoNote, setPromoNote] = useState("");
  const [terms, setTerms] = useState(false);
  const [ruo, setRuo] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<"priority" | "overnight">("priority");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me/")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { user?: Account } | null) => {
        if (cancelled) return;
        const user = data?.user ?? null;
        const draft = readCheckoutDraft();
        setAccount(user);
        if (user?.email) setEmail(user.email);
        else if (draft?.email) setEmail(draft.email);
        if (user?.phone) setPhone(user.phone);
        else if (draft?.phone) setPhone(draft.phone);
        if (user?.name) setShipName(user.name);
        else if (draft?.shipName) setShipName(draft.shipName);
        if (draft?.address1) setAddress1(draft.address1);
        if (draft?.address2) setAddress2(draft.address2);
        if (draft?.city) setCity(draft.city);
        if (draft?.region) setRegion(draft.region);
        if (draft?.postalCode) setPostalCode(draft.postalCode);
      })
      .catch(() => {
        if (cancelled) return;
        setAccount(null);
        const draft = readCheckoutDraft();
        if (!draft) return;
        if (draft.email) setEmail(draft.email);
        if (draft.phone) setPhone(draft.phone);
        if (draft.shipName) setShipName(draft.shipName);
        if (draft.address1) setAddress1(draft.address1);
        if (draft.address2) setAddress2(draft.address2);
        if (draft.city) setCity(draft.city);
        if (draft.region) setRegion(draft.region);
        if (draft.postalCode) setPostalCode(draft.postalCode);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const lines = useMemo(
    () => [
      ...Object.entries(bag).map(([sku, quantity]) => ({ sku, quantity, cadence: null })),
      ...subscriptions.map((line) => ({ sku: line.sku, quantity: line.quantity, cadence: null })),
    ],
    [bag, subscriptions],
  );

  const membershipTier = isMembershipTier(account?.membershipTier) ? account.membershipTier : "none";
  const founder = membershipTier === "founder";
  const quote = useMemo(
    () =>
      quoteCart({
        lines,
        shippingMethod,
        promoCode,
        paymentMethod: "zelle",
        membershipTier,
        extraRates: promoRate != null ? { [promoCode]: promoRate } : undefined,
        prices: stock.dollars,
      }),
    [lines, membershipTier, promoCode, promoRate, shippingMethod, stock.dollars],
  );
  const stockProblem = lines.length === 0 ? null : stock.ready ? stock.issue(lines.map((line) => ({ ...line, label: stockLabel(line.sku) }))) : "Checking availability…";
  const merchandise = quote.ok ? quote.amountTowardFreeShipping : 0;
  const priorityPrice = shippingQuote(merchandise, "priority", { founder }).price;
  const overnightPrice = shippingQuote(merchandise, "overnight", { founder }).price;

  function saveDraft() {
    const draft: CheckoutDraft = { email, phone, shipName, address1, address2, city, region, postalCode };
    try {
      sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* private mode */
    }
  }

  async function placeOrder() {
    setError("");
    if (!quote.ok) {
      setError(quote.error);
      return;
    }
    if (!shipName.trim() || !email.trim() || !phone.trim() || !address1.trim() || !city.trim() || !region.trim() || !postalCode.trim()) {
      setError("Complete the contact and shipping fields.");
      return;
    }
    const invalidPhone = phoneError(phone);
    if (invalidPhone) {
      setError(invalidPhone);
      return;
    }
    if (!ruo || !terms) {
      setError("Confirm the research-use attestation and the terms before placing the order.");
      return;
    }
    if (stockProblem) {
      setError(stockProblem);
      return;
    }
    setBusy(true);
    saveDraft();
    const response = await fetch("/api/orders/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lines,
        shippingMethod,
        promoCode,
        paymentMethod: "zelle",
        terms,
        ruo,
        email,
        phone,
        shipName,
        address1,
        address2,
        city,
        region,
        postalCode,
        country: "United States",
        payerName,
        orderNotes,
      }),
    });
    const data = (await response.json().catch(() => ({}))) as { orderNumber?: string; error?: string };
    setBusy(false);
    if (!response.ok || !data.orderNumber) {
      setError(data.error || "The order could not be placed.");
      return;
    }
    try {
      sessionStorage.setItem(CONFIRM_KEY, JSON.stringify(data));
      sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    } catch {
      /* private mode */
    }
    clear();
    router.push(`/checkout/confirmation/?order=${encodeURIComponent(data.orderNumber)}`);
  }

  if (account === undefined) return <p className="px-5 py-16 text-center">Loading checkout…</p>;

  return (
    <main className="mx-auto w-full max-w-[1160px] px-4 md:px-8">
      <div className="py-6 md:py-9">
        <h1 className="font-[family-name:var(--font-archivo)] text-[30px] leading-[1.05] font-extrabold tracking-[-0.02em] md:text-[38px]">Checkout</h1>
        <p className="mt-2 max-w-[640px] text-[14.5px] text-[#56655c] md:mt-2.5 md:text-base">
          Add your contact and shipping details. Every order is verified once Zelle payment is received and ships within 24 hours.
        </p>
      </div>
      <div className="grid items-start gap-0 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-7">
        <form
          className="min-w-0"
          onSubmit={(event) => {
            event.preventDefault();
            void placeOrder();
          }}
        >
          <section className="mb-3.5 rounded-2xl border border-[#e1e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(14,23,18,.03)] md:mb-[18px] md:rounded-[18px] md:px-7 md:py-[26px]">
            <SectionTitle n="1" title="Contact" />
            <Field label="Full name">
              <input className={fieldClass} type="text" autoComplete="name" placeholder="First and last name" value={shipName} onChange={(event) => setShipName(event.target.value)} />
            </Field>
            <div className="grid gap-3.5 md:grid-cols-2">
              <Field label="Email address">
                <input className={fieldClass} type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
              </Field>
              <Field label="Phone number">
                <input className={fieldClass} type="tel" autoComplete="tel" placeholder="(555) 555-5555" value={phone} onChange={(event) => setPhone(event.target.value)} />
              </Field>
            </div>
          </section>

          <section className="mb-3.5 rounded-2xl border border-[#e1e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(14,23,18,.03)] md:mb-[18px] md:rounded-[18px] md:px-7 md:py-[26px]">
            <SectionTitle n="2" title="Shipping address" aside="United States addresses only" />
            <Field label="Street address">
              <StreetAddressInput
                id="address1"
                value={address1}
                onChange={setAddress1}
                className={fieldClass}
                onPlace={(place) => {
                  setAddress1(place.address1);
                  setAddress2("");
                  setCity(place.city);
                  setRegion(place.region);
                  setPostalCode(place.postalCode);
                  requestAnimationFrame(() => document.getElementById("address2")?.focus());
                }}
              />
            </Field>
            <Field label={<>Apt / suite <em className="font-medium text-[#56655c] not-italic">(optional)</em></>}>
              <input id="address2" className={fieldClass} type="text" autoComplete="address-line2" placeholder="Apartment, suite, unit" value={address2} onChange={(event) => setAddress2(event.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[1.3fr_1fr_1fr] md:gap-3.5">
              <div className="col-span-2 md:col-span-1">
                <Field label="City">
                  <input className={fieldClass} type="text" autoComplete="address-level2" placeholder="City" value={city} onChange={(event) => setCity(event.target.value)} />
                </Field>
              </div>
              <Field label="State">
                <select className={`${fieldClass} appearance-none bg-[length:12px_8px] bg-[right_15px_center] bg-no-repeat pr-10 ${region ? "text-[#0e1712]" : "text-[#93a099]"}`} autoComplete="address-level1" value={region} onChange={(event) => setRegion(event.target.value)} style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%230e1712' stroke-width='2'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E")` }}>
                  <option value="">Select</option>
                  {usStates.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </Field>
              <Field label="ZIP code">
                <input className={fieldClass} type="text" inputMode="numeric" autoComplete="postal-code" placeholder="ZIP" value={postalCode} onChange={(event) => setPostalCode(event.target.value)} />
              </Field>
            </div>
          </section>

          <section className="mb-3.5 rounded-2xl border border-[#e1e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(14,23,18,.03)] md:mb-[18px] md:rounded-[18px] md:px-7 md:py-[26px]">
            <SectionTitle n="3" title="Shipping speed" />
            <ShipOption
              selected={shippingMethod === "priority"}
              title="Priority 2–3 Day"
              detail={priorityPrice === 0 ? "Free on this order" : "Free on orders $200+"}
              free={priorityPrice === 0}
              price={priorityPrice === 0 ? "Free" : moneyDue(priorityPrice)}
              onSelect={() => setShippingMethod("priority")}
            />
            <ShipOption
              selected={shippingMethod === "overnight"}
              title="Overnight Shipping"
              detail="Next-day delivery"
              price={moneyDue(overnightPrice)}
              onSelect={() => setShippingMethod("overnight")}
            />
          </section>

          <section className="mb-3.5 rounded-2xl border border-[#e1e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(14,23,18,.03)] md:mb-[18px] md:rounded-[18px] md:px-7 md:py-[26px]">
            <SectionTitle n="4" title="Payment" aside="Zelle only" />
            <div className="flex items-center gap-3 rounded-[14px] border-2 border-[#087a43] bg-[#f1f8f4] px-3.5 py-3.5 md:gap-3.5 md:px-[18px] md:py-4">
              <ZelleMark />
              <span className="min-w-0 flex-1">
                <span className="font-[family-name:var(--font-archivo)] text-[16.5px] font-extrabold">Zelle</span>
                <span className="mt-px block text-[13.5px] text-[#56655c]">Send from your bank&apos;s app</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#087a43] px-2.5 py-1 text-xs font-bold text-white md:px-[11px] md:py-[5px] md:text-[12.5px]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                Selected
              </span>
            </div>
            <p className="mt-3.5 mb-[18px] flex items-start gap-2 text-[14.5px] text-[#243b30]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="mt-0.5 size-[18px] shrink-0 text-[#087a43]"><circle cx="12" cy="12" r="9.5" /><path d="M12 11v5.5M12 7.6v.2" /></svg>
              <span>You pay after you place the order. The next screen shows the exact total and where to send it, and we email the same steps.</span>
            </p>
            <div className="border-t border-[#e1e8e4] pt-[18px]">
              <Field label={<>Paying from someone else&apos;s account? <em className="font-medium text-[#56655c] not-italic">(optional)</em></>}>
                <input className={fieldClass} type="text" placeholder="Their full name, so we can match your payment" value={payerName} onChange={(event) => setPayerName(event.target.value)} />
              </Field>
              <div className="mt-3.5">
                <Field label={<>Order notes <em className="font-medium text-[#56655c] not-italic">(optional)</em></>}>
                  <textarea className="min-h-[84px] w-full rounded-[11px] border border-[#cfdad4] bg-white px-[15px] py-[13px] text-base outline-none focus:border-[#087a43] focus:shadow-[0_0_0_3px_rgba(8,122,67,.14)]" placeholder="Anything we should know about your order" value={orderNotes} onChange={(event) => setOrderNotes(event.target.value)} />
                </Field>
              </div>
            </div>
          </section>
        </form>

        <aside className="min-w-0">
          <div className="rounded-2xl border border-[#e1e8e4] bg-white p-5 shadow-[0_1px_2px_rgba(14,23,18,.03)] md:rounded-[18px] md:p-6">
            <h3 className="mb-[18px] font-[family-name:var(--font-archivo)] text-xl font-bold tracking-[-0.02em]">Your order</h3>
            {!quote.ok ? (
              <p className="text-sm text-[#56655c]">
                {quote.error}{" "}
                <Link href="/catalog/" className="font-semibold text-[#087a43] underline">Back to catalog</Link>
              </p>
            ) : (
              <>
                <ul>
                  {quote.lines.map((line) => {
                    const match = getOption(line.sku);
                    const single = match?.product.options.find((item) => item.size === match.option.size && vialCount(item.pack) === 1);
                    const base = single?.sku ?? line.sku;
                    const basePrice = single ? stock.priceOf(single.sku, single.price) : null;
                    const resolved = resolveCompareCents({
                      price: line.listPrice,
                      compareAtCents: stock.compareAt(line.sku),
                      basePrice,
                      baseCompareAtCents: stock.compareAt(base),
                      units: match ? vialCount(match.option.pack) : 1,
                    });
                    const compare = resolved != null && resolved / 100 > line.unitPrice + 0.009 ? resolved / 100 : null;
                    return (
                      <li key={line.sku} className="flex items-center gap-3.5 border-b border-[#e1e8e4] pb-[18px]">
                        <span className="relative block size-[72px] shrink-0 overflow-hidden rounded-xl border border-[#e1e8e4] bg-[#eef5f0]">
                          {match ? <img src={listedImage(line.sku, match.option.image)} alt="" className="size-full object-cover" /> : null}
                          <span className="absolute -top-[7px] -right-[7px] grid h-[22px] min-w-[22px] place-items-center rounded-full border-2 border-white bg-[#087a43] px-1.5 text-xs font-bold text-white">{line.quantity}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <b className="block text-[15.5px]">{line.name}</b>
                          <span className="mt-px block text-[13.5px] text-[#56655c]">{line.size} · {line.pack}</span>
                        </span>
                        <span className="text-right whitespace-nowrap">
                          <b className="block text-[15.5px]">{moneyDue(line.unitPrice * line.quantity)}</b>
                          {compare != null ? <s className="block text-[13px] text-[#8a9c92]">{moneyDue(compare * line.quantity)}</s> : null}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <form
                  className="border-b border-[#e1e8e4] py-[18px]"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    const trial = await acceptPromo(promoInput);
                    if (!trial.ok) {
                      setPromoNote(trial.error);
                      return;
                    }
                    setPromoNote("");
                    setPromoInput(trial.code);
                  }}
                >
                  <label className="mb-1.5 block text-[13.5px] font-semibold text-[#243b30]" htmlFor="code">Promo or partner code</label>
                  <div className="flex gap-2">
                    <input id="code" className={`${fieldClass} h-[46px]`} type="text" placeholder="Enter code" value={promoInput} onChange={(event) => setPromoInput(event.target.value)} />
                    <button className="h-[46px] shrink-0 rounded-[11px] border-[1.5px] border-[#087a43] bg-white px-[18px] text-[14.5px] font-bold text-[#087a43] hover:bg-[#f1f8f4]" type="submit">Apply</button>
                  </div>
                  <small className="mt-2 block text-[12.5px] leading-[1.45] text-[#56655c]">Partner codes take an extra 10% off on top of storewide sale prices.</small>
                  {promoCode && quote.promo > 0 ? (
                    <p className="mt-2 text-sm font-semibold text-[#087a43]">
                      Code applied.{" "}
                      <button type="button" className="font-medium text-[#56655c] underline" onClick={() => { setStoredPromo(""); setPromoInput(""); setPromoNote(""); }}>Remove</button>
                    </p>
                  ) : promoNote ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{promoNote}</p> : null}
                </form>
                <div className="pt-4 pb-1">
                  <TotalRow label="Subtotal" value={moneyDue(quote.merchandise)} />
                  {quote.membershipSavings > 0 ? <TotalRow label="Discount" value={`−${moneyDue(quote.membershipSavings)}`} sale /> : null}
                  {quote.promo > 0 ? <TotalRow label="Discount" value={`−${moneyDue(quote.promo)}`} sale /> : null}
                  <TotalRow label={`Shipping (${shippingMethod === "overnight" ? "Overnight Shipping" : "Priority 2–3 Day"})`} value={quote.shipping === 0 ? "Free" : moneyDue(quote.shipping)} />
                  <p className="mt-2.5 flex items-baseline justify-between border-t border-[#e1e8e4] pt-3.5">
                    <span className="font-[family-name:var(--font-archivo)] text-lg font-bold">Total</span>
                    <b className="font-[family-name:var(--font-archivo)] text-[26px] font-extrabold tracking-[-0.02em]">{moneyDue(quote.total)}</b>
                  </p>
                </div>
              </>
            )}
            <div className="mt-[18px] rounded-[14px] border border-[#e1e8e4] bg-[#fbfcfb] p-4">
              <Ack checked={ruo} onChange={setRuo}>
                I confirm these compounds are for laboratory research use only, not for human or veterinary consumption, and I am at least 21.
              </Ack>
              <Ack checked={terms} onChange={setTerms}>
                I have read and accept the <Link href="/terms/" className="font-semibold text-[#087a43] underline underline-offset-2">Terms &amp; Research Use Policy</Link>.
              </Ack>
            </div>
            {stockProblem ? <p className="mt-3 text-sm font-semibold text-[#8a3b32]">{stockProblem}</p> : null}
            {error ? <p className="mt-3 text-sm font-semibold text-[#8a3b32]">{error}</p> : null}
            <button
              type="button"
              className="mt-[18px] flex h-[58px] w-full items-center justify-center gap-2 rounded-[13px] bg-[#087a43] text-[17.5px] font-bold text-white shadow-[0_10px_24px_-12px_rgba(8,122,67,.7)] hover:bg-[#066536] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={busy || !quote.ok || !ruo || !terms || Boolean(stockProblem)}
              onClick={() => void placeOrder()}
            >
              {busy ? "Placing order…" : "Place order →"}
            </button>
            <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-[12.5px] leading-[1.5] text-[#56655c]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#087a43]"><rect x="4" y="10.5" width="16" height="10.5" rx="2.5" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>
              <span>No payment is charged on this page. Zelle instructions appear immediately on the next screen.</span>
            </p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Trust icon="shield" label="3rd-party tested" />
            <Trust icon="truck" label="Ships within 24h" />
            <Trust icon="chat" label="Email support" />
          </div>
        </aside>
      </div>
    </main>
  );
}

function SectionTitle({ n, title, aside }: { n: string; title: string; aside?: string }) {
  return (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#087a43] text-[13.5px] font-bold text-white">{n}</span>
      <h2 className="font-[family-name:var(--font-archivo)] text-[18.5px] font-bold tracking-[-0.02em] md:text-xl">{title}</h2>
      {aside ? <span className="ml-10 basis-full text-[12px] text-[#56655c] md:ml-auto md:basis-auto md:text-[13px]">{aside}</span> : null}
    </div>
  );
}

function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <label className="mb-3.5 block min-w-0 last:mb-0">
      <span className="mb-1.5 block text-[13.5px] font-semibold text-[#243b30]">{label}</span>
      {children}
    </label>
  );
}

function ShipOption({ selected, title, detail, price, free, onSelect }: { selected: boolean; title: string; detail: string; price: string; free?: boolean; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} className={`mb-2.5 flex w-full items-center gap-3 rounded-[14px] text-left last:mb-0 ${selected ? "border-2 border-[#087a43] bg-[#f1f8f4] px-[13px] py-[13px] md:px-[17px] md:py-[15px]" : "border border-[#cfdad4] bg-white px-3.5 py-3.5 md:px-[18px] md:py-4"}`}>
      <span className={`grid size-[22px] shrink-0 place-items-center rounded-full border-2 bg-white ${selected ? "border-[#087a43]" : "border-[#cfdad4]"}`}>
        {selected ? <span className="size-2.5 rounded-full bg-[#087a43]" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-bold">{title}</span>
        <span className={`mt-0.5 block text-[13.5px] ${free ? "font-semibold text-[#087a43]" : "text-[#56655c]"}`}>{detail}</span>
      </span>
      <span className="font-[family-name:var(--font-archivo)] text-[17px] font-bold whitespace-nowrap">{price}</span>
    </button>
  );
}

function TotalRow({ label, value, sale = false }: { label: string; value: string; sale?: boolean }) {
  return (
    <p className="flex justify-between gap-3 py-[5px] text-[14.5px] text-[#243b30]">
      <span>{label}</span>
      <span className={`font-semibold tabular-nums ${sale ? "text-[#087a43]" : "text-[#0e1712]"}`}>{value}</span>
    </p>
  );
}

function Ack({ checked, onChange, children }: { checked: boolean; onChange: (value: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-[11px] text-[13.5px] leading-[1.45] text-[#1f2d25] [&+&]:mt-3">
      <input type="checkbox" className="sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className={`mt-0 grid size-[21px] shrink-0 place-items-center rounded-md border-2 ${checked ? "border-[#087a43] bg-[#087a43] text-white" : "border-[#cfdad4] bg-white"}`}>
        {checked ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" className="size-[13px]"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}
      </span>
      <span>{children}</span>
    </label>
  );
}

function Trust({ icon, label }: { icon: "shield" | "truck" | "chat"; label: string }) {
  return (
    <div className="rounded-xl border border-[#e1e8e4] bg-white px-2 py-2.5 text-center text-xs leading-[1.35] font-semibold text-[#243b30]">
      {icon === "shield" ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-1.5 size-[18px] text-[#087a43]"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg> : null}
      {icon === "truck" ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-1.5 size-[18px] text-[#087a43]"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></svg> : null}
      {icon === "chat" ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-1.5 size-[18px] text-[#087a43]"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg> : null}
      {label}
    </div>
  );
}
