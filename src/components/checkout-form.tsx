"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { site } from "@/config";
import { getOption, money } from "@/lib/catalog";
import { createCheckoutSession, createOrderId, type OrderDraft } from "@/lib/payments";
import Link from "next/link";
import { useState } from "react";

const fields = [
  ["fullName", "Full name", "text", true],
  ["email", "Email", "email", true],
  ["organization", "Laboratory or organization (optional)", "text", false],
  ["phone", "Phone (optional)", "tel", false],
  ["address1", "Street address", "text", true],
  ["address2", "Apartment, suite, or lab (optional)", "text", false],
  ["city", "City", "text", true],
  ["region", "State or region", "text", true],
  ["postalCode", "Postal code", "text", true],
  ["country", "Country", "text", true],
] as const;

export function CheckoutForm() {
  const { bag, subtotal, clear } = useCart();
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const [error, setError] = useState("");
  const lines = Object.entries(bag)
    .map(([sku, quantity]) => {
      const match = getOption(sku);
      if (!match || match.option.price == null) return null;
      return {
        sku,
        name: match.product.name,
        size: match.option.size,
        pack: match.option.pack,
        unitPrice: match.option.price,
        quantity,
        image: match.option.image,
      };
    })
    .filter((line) => line !== null);

  if (lines.length === 0 && !draft) {
    return (
      <div className="rounded-xl border bg-white p-8">
        <h1 className="text-4xl tracking-tight">Checkout</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">Your bag is empty. Add a catalog entry before preparing an order request.</p>
        <Button className="mt-6 h-11 px-5" nativeButton={false} render={<Link href="/catalog/" />}>
          Browse the catalog
        </Button>
      </div>
    );
  }

  if (draft) {
    return (
      <div className="rounded-xl border bg-white p-6 md:p-8">
        <p className="font-mono text-xs tracking-[0.16em] text-[#3d8a62] uppercase">Saved on this device</p>
        <h1 className="mt-2 text-4xl tracking-tight">Order request {draft.id}</h1>
        <p className="mt-3 max-w-2xl leading-relaxed">
          No payment was taken and nothing was sent to ResearchPX. This reference exists only in your browser until you
          download it or clear site data.
        </p>
        <dl className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-medium">{money(draft.subtotal)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Payment</dt>
            <dd className="font-medium">Not connected</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="font-medium">Not calculated</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Buyer</dt>
            <dd className="font-medium">
              {draft.buyer.fullName}
              <br />
              {draft.buyer.email}
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            type="button"
            className="h-11 px-5"
            onClick={() => {
              const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `${draft.id}.json`;
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download order JSON
          </Button>
          <Button variant="outline" className="h-11 px-5" nativeButton={false} render={<Link href="/catalog/" />}>
            Return to catalog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
      <form
        className="rounded-xl border bg-white p-5 md:p-7"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          if (data.get("adult") !== "on" || data.get("research") !== "on") {
            setError("Confirm that you are 18 or older and purchasing for laboratory research only.");
            return;
          }
          const order: OrderDraft = {
            id: createOrderId(),
            createdAt: new Date().toISOString(),
            status: "draft_unpaid",
            currency: "USD",
            buyer: {
              fullName: String(data.get("fullName") ?? "").trim(),
              email: String(data.get("email") ?? "").trim(),
              organization: String(data.get("organization") ?? "").trim(),
              phone: String(data.get("phone") ?? "").trim(),
              address1: String(data.get("address1") ?? "").trim(),
              address2: String(data.get("address2") ?? "").trim(),
              city: String(data.get("city") ?? "").trim(),
              region: String(data.get("region") ?? "").trim(),
              postalCode: String(data.get("postalCode") ?? "").trim(),
              country: String(data.get("country") ?? "").trim(),
            },
            attestation: { adult: true, laboratoryResearchOnly: true },
            lines: lines.map(({ sku, name, size, pack, unitPrice, quantity }) => ({
              sku,
              name,
              size,
              pack,
              unitPrice,
              quantity,
            })),
            subtotal,
            shipping: null,
            tax: null,
            payment: { provider: null, status: "not_connected" },
          };
          const session = createCheckoutSession(order);
          if (!session.ok) {
            const stored = JSON.parse(localStorage.getItem("researchpx.orders") || "[]") as OrderDraft[];
            localStorage.setItem("researchpx.orders", JSON.stringify([order, ...stored].slice(0, 20)));
            clear();
            setDraft(order);
            setError("");
            return;
          }
          window.location.assign(session.url);
        }}
      >
        <h1 className="text-4xl tracking-tight">Checkout</h1>
        <p className="mt-3 rounded-lg bg-[#e7f0e4] px-3 py-2 text-sm" role="status">
          Payments are not live. This page saves an unpaid order request on this device. No card is charged.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, type, required]) => (
            <div key={name} className={`grid gap-2 ${name === "address1" || name === "email" || name === "fullName" ? "sm:col-span-2" : ""}`}>
              <Label htmlFor={name}>{label}</Label>
              <Input id={name} name={name} type={type} required={required} autoComplete={name === "fullName" ? "name" : name} className="h-11 bg-white" defaultValue={name === "country" ? "United States" : undefined} />
            </div>
          ))}
        </div>
        <fieldset className="mt-6 grid gap-3 border-t pt-4">
          <legend className="text-sm font-medium">Attestation</legend>
          <label className="flex items-start gap-3 text-sm">
            <input name="adult" type="checkbox" required className="mt-1 size-4 accent-[#1b4a38]" />
            <span>I am at least 18 years old.</span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input name="research" type="checkbox" required className="mt-1 size-4 accent-[#1b4a38]" />
            <span>I am purchasing for laboratory research only. These materials are not for human or veterinary use.</span>
          </label>
        </fieldset>
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="mt-6 h-12 w-full text-base" disabled={lines.length === 0}>
          Save unpaid order request
        </Button>
      </form>

      <aside className="grid content-start gap-4">
        <section className="rounded-xl border bg-white p-5">
          <h2 className="text-xl">Bag</h2>
          <ul className="mt-3 divide-y">
            {lines.map((line) => (
              <li key={line.sku} className="flex justify-between gap-3 py-3 text-sm">
                <span>
                  {line.name}
                  <span className="block text-muted-foreground">
                    {line.size} · {line.pack} · qty {line.quantity}
                  </span>
                </span>
                <span className="tabular-nums">{money(line.unitPrice * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t pt-3 font-medium">
            <span>Subtotal</span>
            <span className="tabular-nums">{money(subtotal)}</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Shipping and tax are not calculated while payments are offline.</p>
        </section>
        <section className="rounded-xl border border-dashed bg-white p-5">
          <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#3d8a62] uppercase">Placeholder</p>
          <h2 className="mt-2 text-xl">Payment processor</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Card numbers are not collected on this site. Connect a hosted checkout in{" "}
            <code className="text-foreground">src/lib/payments.ts</code>, then set <code>paymentsLive</code> in{" "}
            <code>src/config.ts</code>. {site.paymentsLive ? "Payments are marked live." : "The adapter currently returns not connected."}
          </p>
        </section>
      </aside>
    </div>
  );
}
