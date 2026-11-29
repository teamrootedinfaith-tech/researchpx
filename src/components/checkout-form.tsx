"use client";

import { CartH20Upsell } from "@/components/cart-h20-upsell";
import { CartOffers } from "@/components/cart-offers";
import { useCart } from "@/components/cart-provider";
import { SignInGate } from "@/components/sign-in-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOption, moneyExact, packSavings } from "@/lib/catalog";
import { freeShippingThreshold, researchPurposes, shippingMethods, shippingQuote } from "@/lib/commerce";
import { quoteCart, type PaymentChoice } from "@/lib/quote";
import { isMembershipTier } from "@/lib/membership";
import { cadenceLabel } from "@/lib/subscribe";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CardPayment } from "@/components/card-payment";
import { AuthDivider, GoogleButton } from "@/components/google-button";
import { OrderConfirmation, type ConfirmationLine } from "@/components/order-confirmation";
import { StreetAddressInput } from "@/components/street-address-input";
import { phoneError } from "@/lib/phone";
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

export function CheckoutForm({ googleReady }: { googleReady: boolean }) {
  const { bag, subscriptions, setQuantity, clear, subtotal } = useCart();
  const [account, setAccount] = useState<Account | null | undefined>(null);
  const [stripeOn, setStripeOn] = useState(false);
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
  const [shippingMethod, setShippingMethod] = useState<string>("two-day");
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>("bank");
  const [terms, setTerms] = useState(false);
  const [ruo, setRuo] = useState(false);
  const [guestEntry, setGuestEntry] = useState(false);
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
      }),
    [lines, membershipTier, paymentMethod, promoCode, shippingMethod],
  );
  const freeExpress = quote.ok && quote.freeExpress;
  const wasFreeExpress = useRef(false);
  useEffect(() => {
    if (freeExpress && !wasFreeExpress.current) setShippingMethod("two-day");
    wasFreeExpress.current = freeExpress;
  }, [freeExpress]);

  const attested = ruo && terms;
  const needsProfile = Boolean(account && account.profileComplete === false);
  const addressComplete = [address1, city, region, postalCode, country].every((value) => value.trim().length > 0);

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

  if (account === undefined) return <p className="px-5 py-16 text-center">Loading checkout…</p>;

  if (!account && !guestEntry && !hasSubscription) {
    return (
      <div className="mx-auto grid w-full min-w-0 max-w-3xl gap-4 px-4 py-10" data-testid="checkout-choice">
        <h1 className="text-4xl">Checkout</h1>
        <p className="text-sm leading-relaxed text-[#4d6558]">The cart stays in this browser. One-time orders can check out as a guest. Subscriptions need an account.</p>
        <GoogleButton next="/checkout/" enabled={googleReady} onClick={saveDraft} />
        <AuthDivider label="or" />
        <a href="/account/sign-in/?next=/checkout/" className="flex h-12 items-center justify-center rounded-lg border font-semibold" onClick={saveDraft}>Sign in</a>
        <a href="/account/signup/?next=/checkout/" className="flex h-12 items-center justify-center rounded-lg border font-semibold" onClick={saveDraft}>Create account</a>
        <button type="button" className="h-12 rounded-lg bg-[#14342f] font-semibold text-white" onClick={() => setGuestEntry(true)}>Guest checkout</button>
        <p className="text-xs text-[#4d6558]">Research use only. Not for human or veterinary use. 21+.</p>
      </div>
    );
  }

  if (hasSubscription && !account) {
    return (
      <div className="mx-auto grid w-full min-w-0 max-w-[720px] gap-6 px-4 py-8">
        <div>
          <h1 className="text-4xl">Checkout</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#14342f]">
            Subscriptions require an account to manage deliveries. One-time orders can still check out as a guest.
          </p>
        </div>
        {quote.ok && (
          <ul className="grid gap-3 rounded-xl border bg-white p-4 text-sm">
            {quote.lines.map((line) => (
              <li key={`${line.sku}-${line.cadence ?? "once"}`} className="flex justify-between gap-3">
                <span>
                  {line.name}
                  <span className="block text-[#4d6558]">
                    {line.size} · {line.pack} × {line.quantity}
                    {line.cadence ? ` · ${cadenceLabel(line.cadence)} · Save 10%` : ""}
                  </span>
                </span>
                <span className="tabular-nums">{moneyExact(line.unitPrice * line.quantity)}</span>
              </li>
            ))}
            {quote.subscribeSavings > 0 && <li className="flex justify-between border-t pt-3"><span>Subscribe & Save 10%</span><span>−{moneyExact(quote.subscribeSavings)}</span></li>}
          </ul>
        )}
        <SignInGate next="/checkout/" googleReady={googleReady} beforeLeave={saveDraft} note="Subscriptions require an account so you can skip, pause, or cancel deliveries." />
      </div>
    );
  }

  if (hasSubscription && account && !account.emailVerified) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <h1 className="text-4xl">Verify your email</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4d6558]" data-testid="verify-banner">Subscriptions, membership, and points stay locked until the email is verified. One-time orders can still check out.</p>
        <a className="mt-4 inline-flex h-11 items-center underline" href={`/account/check-email/?email=${encodeURIComponent(account.email || "")}`}>Resend the verification link</a>
      </div>
    );
  }

  if (placed) {
    return (
      <div className="mx-auto w-full min-w-0 max-w-3xl px-4 py-8">
        {placed.clientSecret && placed.publishableKey ? (
          <CardPayment
            clientSecret={placed.clientSecret}
            publishableKey={placed.publishableKey}
            orderNumber={placed.orderNumber}
          />
        ) : null}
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

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-[1180px] grid-cols-[minmax(0,1fr)] gap-8 px-4 pt-6 pb-28 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-10 lg:pb-8">
      <div className="grid min-w-0 max-w-full gap-5">
        <div>
          <p className="text-sm text-[#4d6558]">
            {account ? (
              <>
                Signed in{account.email ? ` as ${account.email}` : account.phone ? ` as ${account.phone}` : ""}.{" "}
                <button
                  type="button"
                  className="underline"
                  onClick={async () => {
                    await fetch("/api/auth/logout/", { method: "POST" });
                    window.location.href = "/checkout/";
                  }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                Guest checkout. <a href="/account/sign-in/?next=/checkout/" className="underline" onClick={saveDraft}>Sign in</a> or <a href="/account/signup/?next=/checkout/" className="underline" onClick={saveDraft}>create an account</a>. The cart stays in this browser.
              </>
            )}
          </p>
          {account && !account.emailVerified && (
            <p className="mt-3 rounded-lg bg-[#f4f7f5] px-3 py-2 text-sm text-[#184a3c]" data-testid="verify-banner">
              Verify your email to use order history, the COA vault, subscriptions, membership, and points. You can still place this order.
            </p>
          )}
          <h1 className="mt-2 text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-[#4d6558]">
            Research use only. Not for human or veterinary use. 21+.
          </p>
        </div>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-semibold">1 · Contact</h2>
          <div className="mt-4 grid gap-3">
            <Field label="Email" id="email">
              <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} autoComplete="email" />
            </Field>
            <Field label="Phone" id="phone">
              <Input id="phone" type="tel" required={needsProfile} value={phone} onChange={(event) => setPhone(event.target.value)} className={fieldClass} autoComplete="tel" />
            </Field>
            {needsProfile && (
              <div className="grid gap-1.5">
                <Label htmlFor="researcherType">Researcher type</Label>
                <select id="researcherType" required value={researcherType} onChange={(event) => setResearcherType(event.target.value)} className="h-12 w-full rounded-lg border bg-white px-3 text-base">
                  <option value="">Select a researcher type</option>
                  {researcherTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-semibold">2 · Ship to</h2>
          <div className="mt-4 grid gap-3">
            <Field label="Full name" id="shipName">
              <Input id="shipName" required value={shipName} onChange={(event) => setShipName(event.target.value)} className={fieldClass} autoComplete="name" />
            </Field>
            <Field label="Lab or organization (optional)" id="organization">
              <Input id="organization" value={organization} onChange={(event) => setOrganization(event.target.value)} className={fieldClass} />
            </Field>
            <Field label="Street address" id="address1">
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
                  if (place.country) setCountry(place.country);
                  requestAnimationFrame(() => document.getElementById("address2")?.focus());
                }}
              />
            </Field>
            <Field label="Apartment, suite, or lab (optional)" id="address2">
              <Input id="address2" value={address2} onChange={(event) => setAddress2(event.target.value)} className={fieldClass} autoComplete="address-line2" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="City" id="city">
                <Input id="city" required value={city} onChange={(event) => setCity(event.target.value)} className={fieldClass} autoComplete="address-level2" />
              </Field>
              <Field label="State or region" id="region">
                <Input id="region" required value={region} onChange={(event) => setRegion(event.target.value)} className={fieldClass} autoComplete="address-level1" />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Postal code" id="postalCode">
                <Input id="postalCode" required value={postalCode} onChange={(event) => setPostalCode(event.target.value)} className={fieldClass} autoComplete="postal-code" />
              </Field>
              <Field label="Country" id="country">
                <Input id="country" required value={country} onChange={(event) => setCountry(event.target.value)} className={fieldClass} autoComplete="country-name" />
              </Field>
            </div>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-semibold">3 · Research use</h2>
          <p className="mt-1 text-sm text-[#4d6558]">Required. Research use only. Not for human or veterinary use.</p>
          <Label htmlFor="purpose" className="mt-4">
            Research purpose
          </Label>
          <select
            id="purpose"
            required
            value={purpose}
            onChange={(event) => setPurpose(event.target.value)}
            className="mt-2 h-12 w-full rounded-lg border bg-white px-3 text-base"
          >
            <option value="">Select a purpose</option>
            {researchPurposes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </section>

        <section className="rounded-xl border bg-white p-5" id="payment">
          <h2 className="text-lg font-semibold">4 · Payment</h2>
          <label className="mt-4 flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 size-5" checked={ruo} onChange={(event) => setRuo(event.target.checked)} data-testid="ruo-attestation" />
            <span>I am at least 21 and I confirm this purchase is for laboratory research only. Not for human or veterinary use.</span>
          </label>
          <label className="mt-4 flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 size-5" checked={terms} onChange={(event) => setTerms(event.target.checked)} data-testid="terms-attestation" />
            <span>
              I agree to the research-use terms.{" "}
              <Link href="/terms/" className="underline">Terms</Link>
              {", "}
              <Link href="/privacy/" className="underline">Privacy</Link>
              {", and "}
              <Link href="/research-policy/" className="underline">Research policy</Link>
            </span>
          </label>
          {!attested && <p className="mt-4 text-sm text-[#4d6558]">Card, bank, crypto, Apple Pay, and Google Pay stay off until both boxes are checked.</p>}
          <div className="mt-4 grid gap-3" data-testid="payment-methods">
            <PayOption
              checked={paymentMethod === "card"}
              onSelect={() => setPaymentMethod("card")}
              title="Pay with Credit Card"
              testId="pay-card"
              disabled={!attested}
              detail={
                stripeOn
                  ? "Visa, Mastercard, American Express, and Discover through Stripe. Apple Pay appears in the Stripe payment form when the browser supports it."
                  : "Card payment is unavailable until Stripe test keys are set."
              }
            />
            <PayOption
              checked={paymentMethod === "bank"}
              onSelect={() => setPaymentMethod("bank")}
              title="Bank transfer"
              detail="ACH or wire. The order stays pending until the transfer is confirmed."
              disabled={hasSubscription || !attested}
              testId="pay-bank"
            />
            <PayOption
              checked={paymentMethod === "crypto"}
              onSelect={() => setPaymentMethod("crypto")}
              title="Crypto"
              detail="The order stays pending until the payment is confirmed."
              disabled={hasSubscription || !attested}
              testId="pay-crypto"
            />
          </div>
          {hasSubscription && <p className="mt-3 text-sm text-[#4d6558]">Recurring subscriptions require card payment via Stripe.</p>}
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          <Button
            id="place-order"
            type="button"
            className="mt-4 hidden h-12 w-full lg:inline-flex"
            disabled={busy || !quote.ok || !attested}
            onClick={async () => {
              setError("");
              if (!attested) {
                setError("Confirm the research-use attestation and the terms before payment.");
                return;
              }
              if (!quote.ok) {
                setError(quote.error);
                return;
              }
              if (!terms) {
                setError("Accept the research-use terms to place an order.");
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
                return;
              }
              clear();
              clearDraft();
              setPlaced(data);
            }}
          >
            {busy ? "Placing order…" : quote.ok && addressComplete ? `Place order · ${moneyExact(quote.total)}` : "Place order"}
          </Button>
          <p className="mt-3 text-center text-xs text-[#4d6558]">Discreet · COA on posted lots · Tracked</p>
          <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
            <Button
              type="button"
              className="h-12 w-full"
              disabled={busy || !quote.ok || !attested}
              onClick={() => document.getElementById("place-order")?.click()}
            >
              {busy ? "Placing order…" : quote.ok && addressComplete ? `Place order · ${moneyExact(quote.total)}` : "Place order"}
            </Button>
          </div>
        </section>
      </div>

      <aside className="h-fit min-w-0 max-w-full rounded-xl border bg-white p-5 lg:sticky lg:top-4">
        <h2 className="text-sm font-semibold tracking-[0.12em]">ORDER SUMMARY</h2>
        {!quote.ok ? (
          <p className="mt-4 text-sm text-[#4d6558]">{quote.error}</p>
        ) : (
          <>
            <ul className="mt-4 grid gap-3">
              {quote.lines.map((line) => {
                const match = getOption(line.sku);
                const saved = match ? packSavings(match.product, match.option) : null;
                const savedTotal = saved == null ? null : saved * line.quantity;
                return (
                  <li key={`${line.sku}-${line.cadence ?? "once"}`} className="flex justify-between gap-3 text-sm">
                    <span>
                      {line.name}
                      <span className="block text-[#4d6558]">
                        {line.size} · {line.pack} × {line.quantity}
                        {line.cadence ? ` · ${cadenceLabel(line.cadence)} · Save 10%` : ""}
                        {savedTotal ? ` · Save ${moneyExact(savedTotal)} vs single vials` : ""}
                      </span>
                    </span>
                    <span className="tabular-nums">{moneyExact(line.unitPrice * line.quantity)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 grid gap-2 border-t pt-4 text-sm">
              <Row label="Merchandise" value={moneyExact(quote.merchandise)} />
              {quote.subscribeSavings > 0 && <Row label="Subscribe & Save 10%" value={`−${moneyExact(quote.subscribeSavings)}`} />}
              {quote.membershipSavings > 0 && <Row label="Membership" value={`−${moneyExact(quote.membershipSavings)}`} />}
              {quote.pointsEstimate > 0 && <Row label="Estimated points" value={String(quote.pointsEstimate)} />}
              <p className="text-xs leading-relaxed text-[#4d6558]">Discounts do not stack; the highest eligible discount applies automatically.</p>
              {quote.promo > 0 && <Row label={`Promo ${quote.promoCode}`} value={`−${moneyExact(quote.promo)}`} />}
              {quote.paymentDiscount > 0 && (
                <Row label="8% off applied" value={`−${moneyExact(quote.paymentDiscount)}`} />
              )}
              <Row label="Shipping" value={addressComplete ? (quote.shipping === 0 ? "Free" : moneyExact(quote.shipping)) : "Calculated after address"} />
              {addressComplete && (
                <p className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{moneyExact(quote.total)}</span>
                </p>
              )}
            </div>
          </>
        )}

        <fieldset className="mt-5 grid gap-2" data-testid="shipping-options">
          <legend className="text-sm font-medium">Shipping method</legend>
          <p className="text-xs leading-relaxed text-[#4d6558]">
            {freeExpress
              ? "Free Express 2-Day Shipping is selected. Standard tracked is also free on this order."
              : `Free Express 2-Day Shipping on orders ${moneyExact(freeShippingThreshold)}+. Founder members get Free Express 2-Day Shipping on every order.`}
          </p>
          {shippingMethods.map((method) => {
            const merchandise = quote.ok ? quote.amountTowardFreeShipping : subtotal;
            const price = shippingQuote(merchandise, method.id, { founder }).price;
            return (
              <label key={method.id} className="flex items-start gap-2 rounded-lg border px-3 py-2 text-sm">
                <input
                  type="radio"
                  name="shipping"
                  value={method.id}
                  className="mt-1"
                  checked={shippingMethod === method.id}
                  onChange={() => setShippingMethod(method.id)}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span>{method.label}</span>
                    {addressComplete && <span className="shrink-0 font-medium tabular-nums">{price === 0 ? "Free ($0)" : moneyExact(price)}</span>}
                  </span>
                  <span className="block text-xs text-[#4d6558]">{method.detail}</span>
                </span>
              </label>
            );
          })}
        </fieldset>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const next = promoInput.trim().toUpperCase();
            if (!next) {
              setPromoCode("");
              setError("");
              return;
            }
            const trial = quoteCart({
              lines,
              shippingMethod,
              promoCode: next,
              paymentMethod,
              membershipTier,
            });
            if (!trial.ok) {
              setError(trial.error);
              return;
            }
            setError("");
            setPromoCode(next);
          }}
        >
          <Input
            aria-label="Promo code"
            placeholder="Promo code"
            value={promoInput}
            onChange={(event) => setPromoInput(event.target.value)}
            className="h-11"
          />
          <Button type="submit" variant="outline" className="h-11">
            Apply
          </Button>
        </form>

        <CartH20Upsell
          className="mt-5"
          skus={[...Object.keys(bag), ...subscriptions.map((line) => line.sku)]}
          onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)}
        />
        <CartOffers
          bag={bag}
          subtotal={subtotal}
          onAdd={(sku) => setQuantity(sku, (bag[sku] ?? 0) + 1)}
          onSwitch={(sku, replaceSku) => {
            setQuantity(replaceSku, 0);
            setQuantity(sku, 1);
          }}
          heading="Recommended for you"
          showHint
        />
        <p className="mt-4 text-center text-xs text-[#4d6558]">Discreet shipping · COA on posted lots · Tracked</p>
      </aside>
    </div>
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <p className="flex justify-between">
      <span className="text-[#4d6558]">{label}</span>
      <span className="tabular-nums">{value}</span>
    </p>
  );
}

function PayOption({
  checked,
  onSelect,
  title,
  detail,
  disabled = false,
  testId,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  detail: string;
  disabled?: boolean;
  testId?: string;
}) {
  return (
    <label data-testid={testId} className={`flex gap-3 rounded-lg border bg-white px-3 py-3 ${disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"} ${checked ? "border-[#14342f]" : ""}`}>
      <input type="radio" name="payment" aria-label={title} className="mt-1" checked={checked} disabled={disabled} onChange={onSelect} />
      <span>
        <span className="font-medium">{title}</span>
        <span className="mt-1 block text-sm text-[#4d6558]">{detail}</span>
      </span>
    </label>
  );
}
