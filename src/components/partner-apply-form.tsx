"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PartnerApplyForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [name, setName] = useState(defaultName);
  const [code, setCode] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [instagram, setInstagram] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function checkCode(value: string) {
    setCode(value);
    if (value.trim().length < 4) {
      setNote("");
      return;
    }
    const response = await fetch(`/api/partners/code/?code=${encodeURIComponent(value)}`);
    const body = (await response.json().catch(() => null)) as { available?: boolean; error?: string } | null;
    setNote(body?.available ? "That code is available." : body?.error || "That code is not available.");
  }

  return (
    <form
      className="mt-6 grid gap-3 rounded-2xl bg-white p-5 shadow-sm"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const response = await fetch("/api/partners/apply/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, code, tiktok, instagram, referredBy }),
        });
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setPending(false);
        if (!response.ok) {
          setError(body?.error || "The application was not saved.");
          return;
        }
        router.push("/partners/desk/");
      }}
    >
      <Field label="Name" value={name} onChange={setName} />
      <Field label="Code" value={code} onChange={(value) => void checkCode(value)} />
      <p className="text-sm text-[#4d6558]" aria-live="polite">{note}</p>
      <Field label="TikTok handle, optional" value={tiktok} onChange={setTiktok} />
      <Field label="Instagram handle, optional" value={instagram} onChange={setInstagram} />
      <Field label="Who referred you, optional" value={referredBy} onChange={setReferredBy} />
      {error ? <p className="text-sm text-[#8a3b32]">{error}</p> : null}
      <button type="submit" disabled={pending} className="h-12 rounded-full bg-[#14342f] font-bold text-white disabled:opacity-60">{pending ? "Saving" : "Create my code"}</button>
    </form>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="h-11 rounded-xl border border-[#d5e0da] px-3 font-normal" />
    </label>
  );
}
