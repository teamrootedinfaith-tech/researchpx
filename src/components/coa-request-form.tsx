"use client";

import { useState } from "react";

export function CoaRequestForm({
  products,
  initialProduct = "",
}: {
  products: { slug: string; name: string }[];
  initialProduct?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [product, setProduct] = useState(products.some((item) => item.slug === initialProduct) ? initialProduct : "");
  const [orderNumber, setOrderNumber] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [mailto, setMailto] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (done) {
    return (
      <p className="rounded-2xl border border-[#dcdcd8] bg-white px-4 py-4 text-sm font-semibold text-[#087a43]" role="status">
        Request received. We will email the certificate to the address you entered.
      </p>
    );
  }

  return (
    <form
      className="grid gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");
        setMailto("");
        setBusy(true);
        const response = await fetch("/api/coa-request/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, product, orderNumber, company }),
        });
        const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; mailto?: string };
        setBusy(false);
        if (data.ok) {
          setDone(true);
          return;
        }
        if (data.mailto) setMailto(data.mailto);
        setError(data.error || "The request was not sent.");
      }}
    >
      <label className="grid gap-1 text-sm font-semibold">
        Name
        <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="h-12 rounded-lg border border-[#c9c9c3] bg-white px-3 text-base font-normal" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Email
        <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="h-12 rounded-lg border border-[#c9c9c3] bg-white px-3 text-base font-normal" />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Product
        <select required value={product} onChange={(event) => setProduct(event.target.value)} className="h-12 rounded-lg border border-[#c9c9c3] bg-white px-3 text-base font-normal">
          <option value="">Select a product</option>
          {products.map((item) => (
            <option key={item.slug} value={item.slug}>{item.name}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Order number <span className="font-normal text-[#55585a]">(optional)</span>
        <input value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} className="h-12 rounded-lg border border-[#c9c9c3] bg-white px-3 text-base font-normal" />
      </label>
      <label className="absolute left-[-9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        Company
        <input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
      </label>
      {error ? <p className="text-sm font-semibold text-[#8a3b32]">{error}</p> : null}
      {mailto ? (
        <a href={mailto} className="text-sm font-semibold text-[#087a43] underline underline-offset-4">
          Open your email to send this request
        </a>
      ) : null}
      <button type="submit" disabled={busy} className="h-12 rounded-full bg-[#2bf28a] text-base font-extrabold text-[#031a0e] disabled:opacity-60">
        {busy ? "Sending…" : "Request a COA"}
      </button>
    </form>
  );
}
