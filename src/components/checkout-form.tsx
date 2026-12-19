"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOption, moneyExact, vialCount } from "@/lib/catalog";
import { listedImage } from "@/components/vial-art";
import { resolveCompareCents } from "@/lib/compare-at";
import { checkoutPaymentMethodTypes } from "@/lib/checkout-payments";
import { arrivalFor, freeShippingThreshold, researchPurposes, roundMoney, shippingMethods, shippingProtectionHook, shippingQuote } from "@/lib/commerce";
import { acceptPromo, setStoredPromo, usePromoCode } from "@/components/promo-code";
import { cents, quoteCart, type PaymentChoice } from "@/lib/quote";
import { isMembershipTier } from "@/lib/membership";
import { cadenceLabel, type Cadence } from "@/lib/subscribe";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CheckoutCard, type CheckoutCardHandle } from "@/components/checkout-card";
import { GoogleButton } from "@/components/google-button";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { OrderConfirmation, type ConfirmationLine } from "@/components/order-confirmation";
import { StreetAddressInput } from "@/components/street-address-input";
import { phoneError } from "@/lib/phone";
import { useTikTokCheckout } from "@/components/tiktok-pixel";
import { useStock } from "@/components/stock-provider";
import { unitsFor } from "@/lib/stock";
import { stockLabel } from "@/lib/stock-label";
import { isResearcherType, researcherTypes } from "@/lib/researcher";

type Account = {
  id: string;
  email: string | null;
  phone: string | null;
  name: string | null;
  membershipTier?: string;
  membershipCycle?: string;
  pointsBalance?: number;
  emailVerified?: boolean;
  profileComplete?: boolean;
  researcherType?: string;
};

type Placed = {
  orderNumber: string;
  status: string;
  instructions?: string;
  clientSecret?: string;
  publishableKey?: string;
  emailSubject?: string;
  emailHtml?: string;
  guest?: boolean;
  email?: string;
  communityUrl?: string | null;
  lines?: ConfirmationLine[];
  total?: number;
  createdAt?: string;
};

const fieldClass = "h-12 w-full min-w-0 max-w-full bg-white text-base";
const CHECKOUT_DRAFT_KEY = "researchpx.checkoutDraft";

type CheckoutDraft = {
  email?: string;
  phone?: string;
  shipName?: string;
  organization?: string;
  address1?: string;
  address2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  purpose?: string;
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

export function CheckoutForm({ googleReady, publishableKey, paymentsLive }: { googleReady: boolean; publishableKey: string; paymentsLive: boolean }) {
  const { bag, subscriptions, setQuantity, setSubscriptionQuantity, clear } = useCart();
  useTikTokCheckout();
  const stock = useStock();
  const { promoCode, promoRate } = usePromoCode();
  const [account, setAccount] = useState<Account | null | undefined>(null);
  const [stripeOn, setStripeOn] = useState(Boolean(publishableKey));
  const cardRef = useRef<CheckoutCardHandle>(null);
  const postOrderRef = useRef<() => Promise<Placed | null>>(async () => null);
  const [wallets, setWallets] = useState<string[]>([]);
  const stripePromise = useMemo(() => (publishableKey ? loadStripe(publishableKey) : null), [publishableKey]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shipName, setShipName] = useState("");
  const [organization, setOrganization] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("United States");
  const [purpose, setPurpose] = useState("");
  const [researcherType, setResearcherType] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>(publishableKey ? "card" : "bank");
  const [terms, setTerms] = useState(false);
  const [ruo, setRuo] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<(typeof shippingMethods)[number]["id"]>(shippingMethods[0].id);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [billSame, setBillSame] = useState(true);
  const [billingName, setBillingName] = useState("");
  const [billingAddress1, setBillingAddress1] = useState("");
  const [billingCity, setBillingCity] = useState("");
  const [billingRegion, setBillingRegion] = useState("");
  const [billingPostal, setBillingPostal] = useState("");
  const [promoNote, setPromoNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Placed | null>(null);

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
        if (user?.researcherType) setResearcherType(user.researcherType);
        if (draft?.organization) setOrganization(draft.organization);
        if (draft?.address1) setAddress1(draft.address1);
        if (draft?.address2) setAddress2(draft.address2);
        if (draft?.city) setCity(draft.city);
        if (draft?.region) setRegion(draft.region);
        if (draft?.postalCode) setPostalCode(draft.postalCode);
        if (draft?.country) setCountry(draft.country);
        if (draft?.purpose) setPurpose(draft.purpose);
      })
      .catch(() => {
        if (cancelled) return;
        setAccount(null);
        const draft = readCheckoutDraft();
        if (!draft) return;
        if (draft.email) setEmail(draft.email);
        if (draft.phone) setPhone(draft.phone);
        if (draft.shipName) setShipName(draft.shipName);
        if (draft.organization) setOrganization(draft.organization);
        if (draft.address1) setAddress1(draft.address1);
        if (draft.address2) setAddress2(draft.address2);
        if (draft.city) setCity(draft.city);
        if (draft.region) setRegion(draft.region);
        if (draft.postalCode) setPostalCode(draft.postalCode);
        if (draft.country) setCountry(draft.country);
        if (draft.purpose) setPurpose(draft.purpose);
      });
    fetch("/api/commerce/status/")
      .then((response) => response.json())
      .then((data: { stripe?: boolean }) => {
        if (!cancelled && data.stripe) {
          setStripeOn(true);
          setPaymentMethod("card");
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const lines = useMemo(
    () => [
      ...Object.entries(bag).map(([sku, quantity]) => ({ sku, quantity, cadence: null })),
      ...subscriptions.map((line) => ({ sku: line.sku, quantity: line.quantity, cadence: line.cadence })),
    ],
    [bag, subscriptions],
  );
  const hasSubscription = subscriptions.length > 0;

  useEffect(() => {
    if (hasSubscription) setPaymentMethod("card");
  }, [hasSubscription]);

  const membershipTier = isMembershipTier(account?.membershipTier) ? account.membershipTier : "none";
  const founder = membershipTier === "founder";
  const quote = useMemo(
    () =>
      quoteCart({
        lines,
        shippingMethod,
        promoCode,
        paymentMethod,
        membershipTier,
        extraRates: promoRate != null ? { [promoCode]: promoRate } : undefined,
        prices: stock.dollars,
      }),
    [lines, membershipTier, paymentMethod, promoCode, promoRate, shippingMethod, stock.dollars],
  );
  const stockProblem = lines.length === 0 ? null : stock.ready ? stock.issue(lines.map((line) => ({ ...line, label: stockLabel(line.sku) }))) : "Checking availability…";

  const attested = ruo && terms;
  const needsProfile = Boolean(account && account.profileComplete === false);

  function saveDraft() {
    const draft: CheckoutDraft = { email, phone, shipName, organization, address1, address2, city, region, postalCode, country, purpose };
    try {
      sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* private mode */
    }
  }

  function clearDraft() {
    try {
      sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
    } catch {
      /* private mode */
    }
  }

  const subscriptionNeedsAccount = hasSubscription && !account;
  const subscriptionNeedsVerify = Boolean(hasSubscription && account && account.emailVerified === false);
  const inCart = new Set(lines.map((line) => line.sku));
  const upsells = ["PX-H20_3mL", "PX-2-TZ_10mg", "wolv"].flatMap((sku) => {
    if (inCart.has(sku)) return [];
    if (stock.ready && stock.outOfStock(sku)) return [];
    const match = getOption(sku);
    if (!match || match.option.price == null) return [];
    const price = stock.priceOf(sku, match.option.price);
    if (price == null) return [];
    const compareCents = stock.compareAt(sku);
    const compare = compareCents != null && compareCents / 100 > price + 0.009 ? compareCents / 100 : null;
    const meta = match.product.slug === "px-h20" ? `${match.product.kind} · ${match.option.size}` : `${match.option.size} · ${match.option.pack}`;
    return [{ sku, name: match.product.name, meta, price, compare, image: listedImage(sku, match.option.image) }];
  });
  const merchandise = quote.ok ? quote.amountTowardFreeShipping : 0;
  const gap = quote.ok ? roundMoney(Math.max(0, freeShippingThreshold - quote.amountTowardFreeShipping)) : 0;
  const cardAmount = quote.ok ? cents(quote.total) : 0;
  const elementOptions = useMemo(() => ({
    mode: "payment" as const,
    amount: Math.max(cardAmount, 50),
    currency: "usd" as const,
    allowedPaymentMethodTypes: [...checkoutPaymentMethodTypes],
    appearance: {
      theme: "stripe" as const,
      variables: {
        colorPrimary: "#087a43",
        colorBackground: "#ffffff",
        colorText: "#0d0d0d",
        borderRadius: "10px",
      },
    },
  }), [cardAmount]);

  async function placeOrder() {
    setError("");
    if (subscriptionNeedsAccount) {
      setError("Sign in to check out with a subscription.");
      return;
    }
    if (subscriptionNeedsVerify) {
      setError("Verify your email before starting a subscription.");
      return;
    }
    if (!attested) {
      setError("Confirm the research-use attestation and the terms before payment.");
      return;
    }
    if (!quote.ok) {
      setError(quote.error);
      return;
    }
    if (!purpose) {
      setError("Choose a laboratory research purpose.");
      return;
    }
    if (needsProfile) {
      const invalidPhone = phoneError(phone);
      if (invalidPhone) {
        setError(invalidPhone);
        return;
      }
      if (!isResearcherType(researcherType)) {
        setError("Choose a researcher type.");
        return;
      }
    }
    if (stockProblem) {
      setError(stockProblem);
      return;
    }
    if (paymentMethod === "card" && paymentsLive) {
      const submitError = await cardRef.current?.prepare();
      if (submitError) {
        setError(submitError);
        return;
      }
    }
    const data = await postOrder();
    if (!data) return;
    if (paymentMethod === "card" && paymentsLive && data.clientSecret) {
      const confirmError = await cardRef.current?.confirm(data.clientSecret);
      if (confirmError) {
        setError(confirmError);
        return;
      }
    }
    clear();
    clearDraft();
    setPlaced(data);
  }

  async function postOrder() {
    setBusy(true);
    const response = await fetch("/api/orders/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lines,
        shippingMethod,
        promoCode,
        paymentMethod,
        researchPurpose: purpose,
        terms,
        ruo,
        email,
        phone,
        shipName,
        organization,
        address1,
        address2,
        city,
        region,
        postalCode,
        country,
        ...(needsProfile ? { researcherType } : {}),
      }),
    });
    const data = (await response.json().catch(() => ({}))) as Placed & { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "The order could not be placed.");
      return null;
    }
    return data;
  }
  postOrderRef.current = postOrder;

  function changeQuantity(sku: string, cadence: Cadence | null, quantity: number) {
    if (cadence) setSubscriptionQuantity(sku, cadence, quantity);
    else setQuantity(sku, quantity);
  }

  if (account === undefined) return <p className="px-5 py-16 text-center">Loading checkout…</p>;

  if (placed) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl px-4 py-8">
        <OrderConfirmation
          orderNumber={placed.orderNumber}
          email={placed.email || email}
          guest={placed.guest ?? !account}
          communityUrl={placed.communityUrl}
          lines={placed.lines ?? []}
          total={placed.total}
          placedAt={placed.createdAt}
          note={placed.instructions}
        />
      </div>
    );
  }

  const totalLabel = quote.ok ? moneyExact(quote.total) : "";

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-[1180px] gap-4 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-7 lg:px-8">
      <aside className="min-w-0 lg:sticky lg:top-5 lg:col-start-2 lg:row-start-1">
        <div className="overflow-hidden rounded-2xl border border-[#dcdcd8] bg-[#fafaf8]">
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left font-bold lg:hidden"
            aria-expanded={summaryOpen}
            onClick={() => setSummaryOpen((open) => !open)}
          >
            <span className="flex items-center gap-2">
              <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-4 transition ${summaryOpen ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              {summaryOpen ? "Hide order summary" : "Show order summary"}
            </span>
            <span className="text-lg font-extrabold tabular-nums">{totalLabel}</span>
          </button>
          <div className={`${summaryOpen ? "block" : "hidden"} border-t border-[#dcdcd8] px-4 py-4 lg:block lg:border-0 lg:p-5`}>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-lg font-extrabold">Order summary</h2>
              <Link href="/cart/" className="text-sm text-[#55585a] underline underline-offset-4">Edit</Link>
            </div>
            {!quote.ok ? (
              <p className="text-sm text-[#55585a]">{quote.error}</p>
            ) : (
              <>
                <ul className="grid gap-3">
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
                    const percent = resolved == null ? null : Math.round((1 - line.listPrice / (resolved / 100)) * 100);
                    const compare = percent != null && percent > 0 ? line.unitPrice / (1 - percent / 100) : null;
                    return (
                      <li key={`${line.sku}-${line.cadence ?? "once"}`} className="flex items-center gap-3">
                        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-[#dcdcd8] bg-white">
                          {match ? <img src={listedImage(line.sku, match.option.image)} alt="" className="size-full bg-[#e2f0e8] object-cover" /> : null}
                          <span className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#0d0d0d] px-1 text-[11px] font-bold text-white">{line.quantity}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold leading-tight">{line.name}</p>
                          <p className="text-sm text-[#55585a]">{line.size} · {line.pack}{line.cadence ? ` · ${cadenceLabel(line.cadence)}` : ""}</p>
                          <div className="mt-1.5 inline-flex h-8 items-center rounded-full border border-[#c9c9c3] bg-white">
                            <button type="button" className="grid size-8 place-items-center" aria-label={`Decrease ${line.name}`} onClick={() => changeQuantity(line.sku, line.cadence, line.quantity - 1)}>−</button>
                            <span className="min-w-5 text-center text-sm font-bold tabular-nums">{line.quantity}</span>
                            <button type="button" className="grid size-8 place-items-center" aria-label={`Increase ${line.name}`} onClick={() => changeQuantity(line.sku, line.cadence, line.quantity + 1)}>+</button>
                          </div>
                          <button type="button" className="ml-2 text-xs text-[#55585a] underline underline-offset-2" onClick={() => changeQuantity(line.sku, line.cadence, 0)}>Remove</button>
                        </div>
                        <div className="text-right">
                          {compare != null ? <s className="block text-sm text-[#55585a]">{moneyExact(compare * line.quantity)}</s> : null}
                          <b className="tabular-nums">{moneyExact(line.unitPrice * line.quantity)}</b>
                          {compare != null ? <span className="mt-0.5 block rounded-full bg-[#e9f4ee] px-2 text-[11px] font-extrabold text-[#065c33]">Save {Math.round((1 - line.unitPrice / compare) * 100)}%</span> : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {upsells.length > 0 && (
                  <div className="mt-4 border-t border-[#dcdcd8] pt-4">
                    <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#55585a] uppercase">Add to your order</p>
                    <ul className="mt-3 grid gap-2">
                      {upsells.map((item) => (
                        <li key={item.sku} className="flex items-center gap-3 rounded-xl border border-[#dcdcd8] bg-white p-2">
                          <img src={item.image} alt="" className="size-12 rounded-lg border border-[#dcdcd8] object-contain" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold">{item.name}</p>
                            <p className="text-xs text-[#55585a]">{item.meta}</p>
                            <p className="text-sm font-bold text-[#087a43]">{moneyExact(item.price)}{item.compare != null ? <s className="ml-1 font-medium text-[#55585a]">{moneyExact(item.compare)}</s> : null}</p>
                          </div>
                          <button type="button" className="h-9 rounded-full border-[1.5px] border-[#0d0d0d] bg-white px-4 text-sm font-bold" onClick={() => setQuantity(item.sku, 1)}>Add</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <form
                  className="mt-4 flex gap-2"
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
                  <Input aria-label="Promo code" placeholder="Have a promo code?" value={promoInput} onChange={(event) => setPromoInput(event.target.value)} className="h-12" />
                  <Button type="submit" className="h-12 bg-[#0a0a0a] px-5 text-white">Apply</Button>
                </form>
                {promoCode && quote.promo > 0 ? (
                  <p className="mt-2 text-sm font-semibold text-[#087a43]">
                    Code {promoCode} applied{promoCode === "NEWYOU" ? ": 25% off your entire order." : "."}{" "}
                    <button type="button" className="font-medium text-[#55585a] underline" onClick={() => { setStoredPromo(""); setPromoInput(""); setPromoNote(""); }}>Remove</button>
                  </p>
                ) : promoNote ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{promoNote}</p> : null}
                <div className="mt-4 grid gap-1.5 border-t border-[#dcdcd8] pt-4 text-sm">
                  <Row label="Subtotal" value={moneyExact(quote.merchandise)} />
                  {quote.subscribeSavings > 0 && <Row label="Subscribe & Save 10%" value={`−${moneyExact(quote.subscribeSavings)}`} green />}
                  {quote.membershipSavings > 0 && <Row label="Membership" value={`−${moneyExact(quote.membershipSavings)}`} green />}
                  {quote.promo > 0 && <Row label={`Promo ${quote.promoCode}`} value={`−${moneyExact(quote.promo)}`} green />}
                  {quote.paymentDiscount > 0 && <Row label="8% off applied" value={`−${moneyExact(quote.paymentDiscount)}`} green />}
                  <Row label="Shipping" value={quote.shipping === 0 ? "Free" : moneyExact(quote.shipping)} />
                  {shippingMethod === "priority" && gap > 0 && <p className="text-xs text-[#55585a]">Add {moneyExact(gap)} more for free Priority Shipping.</p>}
                  {shippingProtectionHook.enabled && <Row label={shippingProtectionHook.label} value={moneyExact(shippingProtectionHook.price)} />}
                  <p className="mt-2 flex items-baseline justify-between border-t border-[#dcdcd8] pt-3">
                    <span className="text-lg font-extrabold">Total</span>
                    <b className="text-2xl font-black tabular-nums">{moneyExact(quote.total)}</b>
                  </p>
                </div>
              </>
            )}
            <p className="mt-3 flex items-center justify-center gap-2 text-sm font-semibold"><Lock />Secure checkout with Stripe</p>
            <p className="text-center text-xs text-[#55585a]">Discreet · COA on request · Tracked</p>
          </div>
        </div>
        <div className="mt-3 hidden gap-3 lg:grid">
          <HelpCards />
        </div>
      </aside>

      <div className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/cart/" aria-label="Back to cart" className="grid size-10 shrink-0 place-items-center rounded-full border border-[#c9c9c3] bg-[#fafaf8]">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
            </Link>
            <h1 className="text-[1.65rem] leading-none font-extrabold tracking-tight sm:text-4xl">Review your order</h1>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#c9c9c3] bg-[#fafaf8] px-2.5 py-1.5 text-xs font-semibold tracking-wide text-[#55585a] uppercase"><Lock /><span className="hidden sm:inline">Secure checkout</span></span>
        </div>

        <section className="rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-4 sm:p-6">
          <SectionTitle n="1" title="Contact & shipping address" />
          {account ? (
            <p className="mb-4 text-sm text-[#55585a]">
              Signed in{account.email ? ` as ${account.email}` : account.phone ? ` as ${account.phone}` : ""}.{" "}
              <button type="button" className="font-semibold text-[#0d0d0d] underline decoration-[#2bf28a] decoration-2 underline-offset-4" onClick={async () => { await fetch("/api/auth/logout/", { method: "POST" }); window.location.href = "/checkout/"; }}>Sign out</button>
            </p>
          ) : (
            <div className="mb-4 grid gap-3">
              <p className="text-sm text-[#55585a]">
                Guest checkout. <a href="/account/sign-in/?next=/checkout/" className="font-semibold text-[#0d0d0d] underline decoration-[#2bf28a] decoration-2 underline-offset-4" onClick={saveDraft}>Sign in</a> or <a href="/account/signup/?next=/checkout/" className="font-semibold text-[#0d0d0d] underline decoration-[#2bf28a] decoration-2 underline-offset-4" onClick={saveDraft}>create an account</a>. Subscriptions need an account.
              </p>
              <GoogleButton next="/checkout/" enabled={googleReady} onClick={saveDraft} />
            </div>
          )}
          {subscriptionNeedsAccount && (
            <p className="mb-4 rounded-xl border border-[#dcdcd8] bg-white px-3 py-3 text-sm">Subscriptions require an account so you can skip, pause, or cancel deliveries. Sign in above before placing this order.</p>
          )}
          {subscriptionNeedsVerify && account && (
            <p className="mb-4 rounded-xl border border-[#dcdcd8] bg-white px-3 py-3 text-sm" data-testid="verify-banner">
              Subscriptions, membership, and points stay locked until the email is verified.{" "}
              <a className="underline" href={`/account/check-email/?email=${encodeURIComponent(account.email || "")}`}>Resend the verification link</a>
            </p>
          )}
          {account && !hasSubscription && account.emailVerified === false && (
            <p className="mb-4 rounded-xl bg-[#efeee9] px-3 py-2 text-sm text-[#087a43]" data-testid="verify-banner">
              Verify your email to use order history, the COA vault, subscriptions, membership, and points. You can still place this order.
            </p>
          )}
          <div className="grid gap-3">
            <Field label="Email" id="email">
              <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} autoComplete="email" placeholder="you@lab.com" />
            </Field>
            <Field label={needsProfile ? "Phone" : "Phone (optional)"} id="phone">
              <Input id="phone" type="tel" required={needsProfile} value={phone} onChange={(event) => setPhone(event.target.value)} className={fieldClass} autoComplete="tel" placeholder="(555) 555-0100" />
            </Field>
            {needsProfile && (
              <div className="grid gap-1.5">
                <Label htmlFor="researcherType">Researcher type</Label>
                <select id="researcherType" required value={researcherType} onChange={(event) => setResearcherType(event.target.value)} className="h-12 w-full rounded-lg border border-[#c9c9c3] bg-white px-3 text-base">
                  <option value="">Select a researcher type</option>
                  {researcherTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
            )}
            <Field label="Full name" id="shipName">
              <Input id="shipName" required value={shipName} onChange={(event) => setShipName(event.target.value)} className={fieldClass} autoComplete="name" placeholder="Full name" />
            </Field>
            <Field label="Lab or organization (optional)" id="organization">
              <Input id="organization" value={organization} onChange={(event) => setOrganization(event.target.value)} className={fieldClass} placeholder="Lab or organization" />
            </Field>
            <Field label="Street address" id="address1">
              <StreetAddressInput id="address1" value={address1} onChange={setAddress1} className={fieldClass} onPlace={(place) => { setAddress1(place.address1); setAddress2(""); setCity(place.city); setRegion(place.region); setPostalCode(place.postalCode); if (place.country) setCountry(place.country); requestAnimationFrame(() => document.getElementById("address2")?.focus()); }} />
            </Field>
            <Field label="Apartment, suite, or lab (optional)" id="address2">
              <Input id="address2" value={address2} onChange={(event) => setAddress2(event.target.value)} className={fieldClass} autoComplete="address-line2" placeholder="Apartment, suite, or lab" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr_1fr]">
              <Field label="City" id="city"><Input id="city" required value={city} onChange={(event) => setCity(event.target.value)} className={fieldClass} autoComplete="address-level2" placeholder="City" /></Field>
              <Field label="State or region" id="region"><Input id="region" required value={region} onChange={(event) => setRegion(event.target.value)} className={fieldClass} autoComplete="address-level1" placeholder="State" /></Field>
              <Field label="Postal code" id="postalCode"><Input id="postalCode" required value={postalCode} onChange={(event) => setPostalCode(event.target.value)} className={fieldClass} autoComplete="postal-code" placeholder="Postal code" /></Field>
            </div>
            <Field label="Country" id="country">
              <Input id="country" required value={country} onChange={(event) => setCountry(event.target.value)} className={fieldClass} autoComplete="country-name" />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-4 sm:p-6" data-testid="shipping-options">
          <SectionTitle n="2" title="Shipping method" />
          <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] text-[#55585a] uppercase">How would you like your order delivered?</p>
          {shippingProtectionHook.enabled && (
            <div className="mb-3 flex items-start gap-3 rounded-2xl border border-[#c9c9c3] bg-white p-4">
              <span className="mt-0.5 grid size-5 place-items-center rounded-md border-2 border-[#c9c9c3]" />
              <span className="min-w-0 flex-1"><b className="block">{shippingProtectionHook.label}</b><span className="text-sm text-[#55585a]">{shippingProtectionHook.detail}</span></span>
              <b>+{moneyExact(shippingProtectionHook.price)}</b>
            </div>
          )}
          {shippingMethods.map((method) => {
            const price = shippingQuote(merchandise, method.id, { founder }).price;
            const selected = shippingMethod === method.id;
            const arrival = arrivalFor(method.id);
            return (
              <button key={method.id} type="button" aria-pressed={selected} onClick={() => setShippingMethod(method.id)} className={`mb-3 flex w-full items-start gap-3 rounded-2xl border bg-white p-4 text-left last:mb-0 ${selected ? "border-2 border-[#0d0d0d] bg-[#2bf28a]/15" : "border-[#c9c9c3]"}`}>
                <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${selected ? "border-[#0d0d0d] bg-[#2bf28a]" : "border-[#c9c9c3] bg-white"}`}>{selected ? <span className="size-2 rounded-full bg-[#031a0e]" /> : null}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-bold">{method.label}{method.recommended ? <span className="rounded-full bg-[#2bf28a] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide text-[#031a0e] uppercase">Recommended</span> : null}</span>
                  {method.id === "overnight" ? <span className="mt-1 block text-sm text-[#55585a]">{method.detail}</span> : null}
                  <span className="mt-1 block text-sm font-bold text-[#087a43]">{arrival.arrives}</span>
                </span>
                <b className="shrink-0 tabular-nums">{price === 0 ? "Free" : moneyExact(price)}</b>
              </button>
            );
          })}
        </section>

        <section className="rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-4 sm:p-6" id="payment" data-testid="payment-methods" data-amount={cardAmount} data-wallets={wallets.join(",") || "none"}>
          <SectionTitle n="3" title="Payment" />
          <p className="mb-4 flex items-center gap-2 text-sm text-[#55585a]"><Lock />Secure checkout with Stripe.</p>
          <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] text-[#55585a] uppercase">Choose how to pay</p>
          {stripeOn && paymentMethod === "card" && stripePromise && cardAmount >= 50 && (
            <Elements stripe={stripePromise} options={elementOptions}>
              <CheckoutCard
                amount={cardAmount}
                paymentsLive={paymentsLive}
                handleRef={cardRef}
                onWallets={setWallets}
                onExpressPaid={(order) => {
                  clear();
                  clearDraft();
                  setPlaced(order as Placed);
                }}
                createOrder={() => postOrderRef.current()}
              />
            </Elements>
          )}
          {!stripeOn && paymentMethod === "card" && (
            <p className="rounded-xl border border-[#dcdcd8] bg-white px-4 py-3 text-sm text-[#55585a]">Card payment is unavailable until Stripe test keys are set. Bank transfer and crypto can still be placed as pending.</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[#55585a]">
            <span>Other ways to pay:</span>
            <PayChip on={paymentMethod === "bank"} disabled={hasSubscription || !attested} testId="pay-bank" onClick={() => setPaymentMethod(paymentMethod === "bank" && stripeOn ? "card" : "bank")}>Bank transfer</PayChip>
            <PayChip on={paymentMethod === "crypto"} disabled={hasSubscription || !attested} testId="pay-crypto" onClick={() => setPaymentMethod(paymentMethod === "crypto" && stripeOn ? "card" : "crypto")}>Crypto</PayChip>
          </div>
          {paymentMethod === "bank" && <p className="mt-3 rounded-xl border border-[#dcdcd8] bg-white px-4 py-3 text-sm"><b className="block">Bank transfer</b>ACH or wire. The order stays pending until the transfer is confirmed.</p>}
          {paymentMethod === "crypto" && <p className="mt-3 rounded-xl border border-[#dcdcd8] bg-white px-4 py-3 text-sm"><b className="block">Crypto</b>The order stays pending until the payment is confirmed.</p>}
          {hasSubscription && <p className="mt-3 text-sm text-[#55585a]">Recurring subscriptions require card payment via Stripe.</p>}
          <label className="mt-4 flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 size-5" checked={billSame} onChange={(event) => setBillSame(event.target.checked)} />
            <span>Billing address is the same as shipping</span>
          </label>
          {!billSame && (
            <div className="mt-3 grid gap-3">
              <Field label="Billing name" id="billingName"><Input id="billingName" value={billingName} onChange={(event) => setBillingName(event.target.value)} className={fieldClass} placeholder="Full name" /></Field>
              <Field label="Billing street address" id="billingAddress1"><Input id="billingAddress1" value={billingAddress1} onChange={(event) => setBillingAddress1(event.target.value)} className={fieldClass} placeholder="Street address" /></Field>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="City" id="billingCity"><Input id="billingCity" value={billingCity} onChange={(event) => setBillingCity(event.target.value)} className={fieldClass} placeholder="City" /></Field>
                <Field label="State or region" id="billingRegion"><Input id="billingRegion" value={billingRegion} onChange={(event) => setBillingRegion(event.target.value)} className={fieldClass} placeholder="State" /></Field>
                <Field label="Postal code" id="billingPostal"><Input id="billingPostal" value={billingPostal} onChange={(event) => setBillingPostal(event.target.value)} className={fieldClass} placeholder="Postal code" /></Field>
              </div>
            </div>
          )}

          <div className={`mt-5 rounded-2xl border bg-white p-4 ${error && (!attested || !purpose) ? "border-[#b3261e]" : "border-[#c9c9c3]"}`}>
            <p className="mb-3 font-mono text-[11px] font-bold tracking-[0.12em] text-[#55585a] uppercase">Confirm before ordering</p>
            <Label htmlFor="purpose">Research purpose</Label>
            <select id="purpose" required value={purpose} onChange={(event) => setPurpose(event.target.value)} className="mt-2 h-12 w-full rounded-lg border border-[#c9c9c3] bg-white px-3 text-base">
              <option value="">Select a purpose</option>
              {researchPurposes.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <label className="mt-4 flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1 size-5" checked={ruo} onChange={(event) => setRuo(event.target.checked)} data-testid="ruo-attestation" />
              <span>I am at least 21 and I confirm this purchase is for laboratory research only. Not for human or veterinary use.</span>
            </label>
            <label className="mt-4 flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-1 size-5" checked={terms} onChange={(event) => setTerms(event.target.checked)} data-testid="terms-attestation" />
              <span>I agree to the research-use terms. <Link href="/terms/" className="underline">Terms</Link>, <Link href="/privacy/" className="underline">Privacy</Link>, and <Link href="/research-policy/" className="underline">Research policy</Link></span>
            </label>
            {!attested && <p className="mt-3 text-sm text-[#55585a]">Card, bank, and crypto stay off until both boxes are checked.</p>}
            <p className="mt-3 text-xs leading-relaxed text-[#55585a]">Products are not for human or veterinary use, not for use in diagnostic procedures, and have not been evaluated by the U.S. Food and Drug Administration.</p>
          </div>
          {stockProblem && <p className="mt-3 text-sm font-semibold text-[#8a3b32]">{stockProblem}</p>}
          {error && <p className="mt-3 text-sm font-semibold text-[#8a3b32]">{error}</p>}
          <button
            id="place-order"
            type="button"
            className="mt-4 flex h-[58px] w-full items-center justify-center gap-2 rounded-full bg-[#2bf28a] text-lg font-extrabold text-[#031a0e] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={busy || !quote.ok || !attested || Boolean(stockProblem) || subscriptionNeedsAccount || subscriptionNeedsVerify}
            onClick={() => void placeOrder()}
          >
            <Lock />
            {busy ? "Placing order…" : quote.ok ? `Place Order · ${moneyExact(quote.total)}` : "Place Order"}
          </button>
          <div className="mt-4 rounded-xl border border-[#dcdcd8] bg-[#fafaf8] px-4 py-3 text-sm">
            <div><b>Ships:</b> within 24 hours</div>
            <div><b>Estimated delivery:</b> {arrivalFor(shippingMethod).estimate}</div>
          </div>
          <p className="mt-3 text-center text-xs text-[#55585a]">Research use only. Not for human or veterinary use. 21+.</p>
        </section>
        <div className="grid gap-3 lg:hidden"><HelpCards /></div>
      </div>
    </div>
  );
}

function SectionTitle({ n, title }: { n: string; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2bf28a] text-sm font-extrabold text-[#031a0e]">{n}</span>
      <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
    </div>
  );
}

function Lock() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-[#087a43]">
      <rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function HelpCards() {
  return (
    <>
      <div className="rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-4">
        <h3 className="font-extrabold">Need help with your order?</h3>
        <p className="mt-1 text-sm text-[#2c2f2d]">Questions about payment or shipping? Visit <Link href="/help/" className="font-semibold underline decoration-[#2bf28a] decoration-2 underline-offset-4">Help</Link>.</p>
      </div>
      <div className="rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-4">
        <h3 className="font-extrabold">Research use only</h3>
        <p className="mt-1 text-sm text-[#2c2f2d]">Not for human or veterinary use. COA on request. <Link href="/research-policy/" className="font-semibold underline decoration-[#2bf28a] decoration-2 underline-offset-4">Research policy</Link></p>
      </div>
    </>
  );
}

function PayChip({ on, disabled, testId, onClick, children }: { on: boolean; disabled?: boolean; testId?: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" data-testid={testId} disabled={disabled} onClick={onClick} className={`h-9 rounded-full border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45 ${on ? "border-[#0d0d0d] bg-[#2bf28a] text-[#031a0e]" : "border-[#c9c9c3] bg-[#fafaf8] text-[#0d0d0d]"}`}>
      {children}
    </button>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function Row({ label, value, green = false }: { label: string; value: string; green?: boolean }) {
  return (
    <p className={`flex justify-between gap-3 ${green ? "font-semibold text-[#087a43]" : ""}`}>
      <span className={green ? "" : "text-[#2c2f2d]"}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </p>
  );
}
