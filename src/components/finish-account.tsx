"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { phoneError } from "@/lib/phone";
import { researcherTypes } from "@/lib/researcher";
import { safeNextPath } from "@/lib/site-url";
import { useState } from "react";

export function FinishAccount({ next }: { next?: string }) {
  const destination = safeNextPath(next);
  const [phone, setPhone] = useState("");
  const [researcherType, setResearcherType] = useState("");
  const [company, setCompany] = useState("");
  const [ruo, setRuo] = useState(false);
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [emailOptIn, setEmailOptIn] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="grid min-w-0 gap-4"
      data-testid="finish-account"
      onSubmit={async (event) => {
        event.preventDefault();
        const invalidPhone = phoneError(phone);
        if (invalidPhone) {
          setPhoneMessage(invalidPhone);
          return;
        }
        setBusy(true);
        setError("");
        const response = await fetch("/api/auth/profile/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, researcherType, company, ruo, smsOptIn, emailOptIn }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string; code?: string };
        setBusy(false);
        if (!response.ok) {
          if (data.code === "INVALID_PHONE") setPhoneMessage(data.error || invalidPhone);
          setError(data.error || "The account could not be saved.");
          return;
        }
        window.location.href = destination;
      }}
    >
      <div className="grid gap-1.5">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" type="tel" required value={phone} onChange={(event) => { setPhone(event.target.value); setPhoneMessage(""); }} aria-invalid={Boolean(phoneMessage)} className="h-12 text-base" placeholder="(555) 123-4567" />
        {phoneMessage ? <p className="text-sm text-destructive">{phoneMessage}</p> : null}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="researcherType">Researcher type</Label>
        <select id="researcherType" required value={researcherType} onChange={(event) => setResearcherType(event.target.value)} className="h-12 w-full rounded-lg border bg-white px-3 text-base">
          <option value="">Select a researcher type</option>
          {researcherTypes.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="company">Company (optional)</Label>
        <Input id="company" value={company} onChange={(event) => setCompany(event.target.value)} className="h-12 text-base" />
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 size-5" checked={ruo} onChange={(event) => setRuo(event.target.checked)} required />
        <span>I am at least 21 and I confirm this account is for laboratory research only. Not for human or veterinary use.</span>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 size-5" checked={smsOptIn} onChange={(event) => setSmsOptIn(event.target.checked)} />
        <span>Send me SMS marketing. Optional, and off unless I check this.</span>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 size-5" checked={emailOptIn} onChange={(event) => setEmailOptIn(event.target.checked)} />
        <span>Send me email marketing. Optional, and off unless I check this.</span>
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" className="h-12" disabled={busy || !ruo}>{busy ? "Saving…" : "Save and continue"}</Button>
      <p className="text-xs leading-relaxed text-[#4d6558]">Research use only. Not for human or veterinary use. 21+.</p>
    </form>
  );
}
