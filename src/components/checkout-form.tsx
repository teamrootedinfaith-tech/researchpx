"use client";

import { CartOffers } from "@/components/cart-offers";
import { SignInGate } from "@/components/sign-in-gate";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOption, moneyExact, packSavings } from "@/lib/catalog";
import { freeShippingThreshold, researchPurposes, shippingMethods } from "@/lib/commerce";
import { quoteCart, type PaymentChoice } from "@/lib/quote";
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CardPayment } from "@/components/card-payment";

type Account = { id: string; email: string | null; phone: string | null; name: string | null };

type Placed = {
  orderNumber: string;
  status: string;
  instructions?: string;
  clientSecret?: string;
  publishableKey?: string;
};

const fieldClass = "h-12 bg-white text-base";

export function CheckoutForm() {
  const { bag, setQuantity, clear, subtotal } = useCart();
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
  const [shippingMethod, setShippingMethod] = useState<string>("ground");
  const [promoInput, setPromoInput] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>("bank");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Placed | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me/")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { user?: Account } | null) => {
        if (cancelled) return;
        setAccount(data?.user ?? null);
        if (data?.user?.email) setEmail(data.user.email);
        if (data?.user?.phone) setPhone(data.user.phone);
        if (data?.user?.name) setShipName(data.user.name);
      })
      .catch(() => {
        if (!cancelled) setAccount(null);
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
    () =>
      Object.entries(bag).map(([sku, quantity]) => ({
        sku,
        quantity,
      })),
    [bag],
  );

  const quote = useMemo(
    () =>
      quoteCart({
        lines,
        shippingMethod,
        promoCode,
        paymentMethod,
      }),
    [lines, paymentMethod, promoCode, shippingMethod],
  );

  if (account === undefined || !account) return <SignInGate next="/checkout/" />;

  if (placed) {
    return (
      <div className="mx-auto max-w-xl px-5 py-12">
        <p className="font-mono text-xs tracking-[0.16em] text-[#1a5c3a]">ORDER {placed.orderNumber}</p>
        <h1 className="mt-3 text-4xl">Order received.</h1>
        {placed.clientSecret && placed.publishableKey ? (
          <CardPayment
            clientSecret={placed.clientSecret}
            publishableKey={placed.publishableKey}
            orderNumber={placed.orderNumber}
          />
        ) : (
          <div className="mt-6 rounded-xl border bg-white p-5 text-sm leading-relaxed">
            <p>
              Status: <strong>{placed.status.replaceAll("_", " ")}</strong>. This order stays pending until the payment is confirmed.
            </p>
            <p className="mt-3 whitespace-pre-wrap">{placed.instructions}</p>
          </div>
        )}
        <Button className="mt-6 h-11" nativeButton={false} render={<Link href="/account/" />}>
          View order history
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-[1180px] gap-8 px-4 pt-6 pb-28 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-10 lg:pb-8">
      <div className="grid gap-5">
        <div>
          <p className="text-sm text-[#4d6558]">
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
          </p>
          <h1 className="mt-2 text-4xl">Checkout</h1>
          <p className="mt-2 text-sm text-[#4d6558]">
            Laboratory research materials only. Not for human or veterinary use. Adults only.
          </p>
        </div>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-semibold">1 · Contact</h2>
          <div className="mt-4 grid gap-3">
            <Field label="Email" id="email">
              <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} autoComplete="email" />
            </Field>
            <Field label="Phone" id="phone">
              <Input id="phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className={fieldClass} autoComplete="tel" />
            </Field>
          </div>
        </section>

        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-lg font-semibold">2 · Shipping address</h2>
          <div className="mt-4 grid gap-3">
            <Field label="Full name" id="shipName">
              <Input id="shipName" required value={shipName} onChange={(event) => setShipName(event.target.value)} className={fieldClass} autoComplete="name" />
            </Field>
            <Field label="Laboratory or organization (optional)" id="organization">
              <Input id="organization" value={organization} onChange={(event) => setOrganization(event.target.value)} className={fieldClass} />
            </Field>
            <Field label="Street address" id="address1">
              <Input id="address1" required value={address1} onChange={(event) => setAddress1(event.target.value)} className={fieldClass} autoComplete="address-line1" />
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
          <h2 className="text-lg font-semibold">3 · Research purpose</h2>
          <p className="mt-1 text-sm text-[#4d6558]">Required. Products are for research use only, not for human or veterinary use.</p>
          <Label htmlFor="purpose" className="mt-4">
            Specific laboratory purpose
          </Label>
          <select
            id="purpose"
            required
            value={purpose}
            onChange={(event) => setPurpose(event.target.value)}
            className="mt-2 h-12 w-full rounded-lg border bg-white px-3 text-base"
          >
            <option value="">Select a research purpose</option>
            {researchPurposes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </section>

        <section className="rounded-xl border bg-white p-5" id="payment">
          <h2 className="text-lg font-semibold">4 · Payment</h2>
          <div className="mt-4 grid gap-3">
            <PayOption
              checked={paymentMethod === "card"}
              onSelect={() => setPaymentMethod("card")}
              title="Credit or debit card"
              detail={
                stripeOn
                  ? "Visa, Mastercard, American Express, and Discover through Stripe. Apple Pay appears in the Stripe payment form when the browser supports it."
                  : "Stripe test keys are not set, so a card cannot be charged yet. Bank transfer and crypto still place a pending order."
              }
            />
            <PayOption
              checked={paymentMethod === "bank"}
              onSelect={() => setPaymentMethod("bank")}
              title="Bank transfer · 8% off merchandise"
              detail="ACH or wire. The order is placed as pending with payment instructions. The 8% discount applies to merchandise after any promo, not to shipping."
              badge="Save 8%"
            />
            <PayOption
              checked={paymentMethod === "crypto"}
              onSelect={() => setPaymentMethod("crypto")}
              title="Crypto · 8% off merchandise"
              detail="Manual payment until a crypto processor is connected. The order stays pending and shows the wallet instructions the owner configures."
              badge="Save 8%"
            />
          </div>
          {quote.ok && quote.paymentDiscount > 0 && (
            <p className="mt-4 rounded-lg bg-[#e7f0e4] px-3 py-2 text-sm text-[#14342f]">
              {paymentMethod === "bank" ? "Bank transfer" : "Crypto"} discount: −{moneyExact(quote.paymentDiscount)} (8% of merchandise
              {quote.promo ? " after the promo" : ""}).
            </p>
          )}
          <label className="mt-5 flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 size-5" checked={terms} onChange={(event) => setTerms(event.target.checked)} />
            <span>
              I have read and agree to the research-use terms. These materials are for laboratory research only and are not for human or veterinary use. I am 18 or older.{" "}
              <Link href="/research-policy/" className="underline">
                Research policy
              </Link>
            </span>
          </label>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          <Button
            id="place-order"
            type="button"
            className="mt-4 hidden h-12 w-full lg:inline-flex"
            disabled={busy || !quote.ok}
            onClick={async () => {
              setError("");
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
                }),
              });
              const data = (await response.json().catch(() => ({}))) as Placed & { error?: string };
              setBusy(false);
              if (!response.ok) {
                setError(data.error || "The order could not be placed.");
                return;
              }
              clear();
              setPlaced(data);
            }}
          >
            {busy ? "Placing order…" : quote.ok ? `Place order · ${moneyExact(quote.total)}` : "Place order"}
          </Button>
          <p className="mt-3 text-center text-xs text-[#4d6558]">Discreet shipping · COA on posted lots · Tracked</p>
          <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
            <Button
              type="button"
              className="h-12 w-full"
              disabled={busy || !quote.ok}
              onClick={() => document.getElementById("place-order")?.click()}
            >
              {busy ? "Placing order…" : quote.ok ? `Place order · ${moneyExact(quote.total)}` : "Place order"}
            </Button>
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-xl border bg-white p-5 lg:sticky lg:top-4">
        <h2 className="text-sm font-semibold tracking-[0.12em]">ORDER SUMMARY</h2>
        {!quote.ok ? (
          <p className="mt-4 text-sm text-[#4d6558]">{quote.error}</p>
        ) : (
          <>
            <ul className="mt-4 grid gap-3">
              {quote.lines.map((line) => {
                const match = getOption(line.sku);
                const saved = match ? packSavings(match.product, match.option) : null;
                return (
                  <li key={line.sku} className="flex justify-between gap-3 text-sm">
                    <span>
                      {line.name}
                      <span className="block text-[#4d6558]">
                        {line.size} · {line.pack} × {line.quantity}
                        {saved ? ` · Save ${moneyExact(saved)} vs single vials` : ""}
                      </span>
                    </span>
                    <span className="tabular-nums">{moneyExact(line.unitPrice * line.quantity)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 grid gap-2 border-t pt-4 text-sm">
              <Row label="Merchandise" value={moneyExact(quote.merchandise)} />
              {quote.promo > 0 && <Row label={`Promo ${quote.promoCode}`} value={`−${moneyExact(quote.promo)}`} />}
              {quote.paymentDiscount > 0 && (
                <Row label="Bank or crypto 8%" value={`−${moneyExact(quote.paymentDiscount)}`} />
              )}
              <Row label="Shipping" value={quote.shipping === 0 ? "Free" : moneyExact(quote.shipping)} />
              <p className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{moneyExact(quote.total)}</span>
              </p>
            </div>
          </>
        )}

        <fieldset className="mt-5 grid gap-2">
          <legend className="text-sm font-medium">Shipping method</legend>
          <p className="text-xs text-[#4d6558]">
            Free tracked shipping at {moneyExact(freeShippingThreshold)} of merchandise. Rates are provisional until the owner confirms them.
          </p>
          {shippingMethods.map((method) => (
            <label key={method.id} className="flex items-start gap-2 rounded-lg border px-3 py-2 text-sm">
              <input
                type="radio"
                name="shipping"
                className="mt-1"
                checked={shippingMethod === method.id}
                onChange={() => setShippingMethod(method.id)}
              />
              <span>
                {method.label}
                <span className="block text-xs text-[#4d6558]">{method.detail}</span>
              </span>
            </label>
          ))}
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
            const trial = quoteCart({ lines, shippingMethod, promoCode: next, paymentMethod });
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
  badge,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  detail: string;
  badge?: string;
}) {
  return (
    <label className={`flex cursor-pointer gap-3 rounded-lg border bg-white px-3 py-3 ${checked ? "border-[#14342f]" : ""}`}>
      <input type="radio" name="payment" className="mt-1" checked={checked} onChange={onSelect} />
      <span>
        <span className="flex flex-wrap items-center gap-2 font-medium">
          {title}
          {badge && <span className="rounded bg-[#14342f] px-2 py-0.5 text-xs text-white">{badge}</span>}
        </span>
        <span className="mt-1 block text-sm text-[#4d6558]">{detail}</span>
      </span>
    </label>
  );
}
