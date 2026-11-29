"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthDivider, GoogleButton } from "@/components/google-button";
import { phoneError } from "@/lib/phone";
import { researcherTypes } from "@/lib/researcher";
import { safeNextPath } from "@/lib/site-url";
import Link from "next/link";
import { useState } from "react";

export function SignupForm({ email, next, googleReady }: { email?: string; next?: string; googleReady: boolean }) {
  const destination = safeNextPath(next, "/account/");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [researcherType, setResearcherType] = useState("");
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState(email ?? "");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [ruo, setRuo] = useState(false);
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [emailOptIn, setEmailOptIn] = useState(false);
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [phoneMessage, setPhoneMessage] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="grid min-w-0 gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const invalidPhone = phoneError(phone);
        if (invalidPhone) {
          setPhoneMessage(invalidPhone);
          return;
        }
        setBusy(true);
        setError("");
        setPhoneMessage("");
        const response = await fetch("/api/auth/register/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName,
            lastName,
            researcherType,
            company,
            email: address,
            phone,
            password,
            ruo,
            smsOptIn,
            emailOptIn,
          }),
        });
        const data = (await response.json().catch(() => ({}))) as { error?: string; code?: string; verifyUrl?: string; emailConfigured?: boolean };
        setBusy(false);
        if (!response.ok) {
          setErrorCode(data.code || "");
          setError(data.error || "The account could not be created.");
          if (data.code === "INVALID_PHONE" && data.error) setPhoneMessage(data.error);
          return;
        }
        if (data.verifyUrl) sessionStorage.setItem("rpx.verifyUrl", data.verifyUrl);
        else sessionStorage.removeItem("rpx.verifyUrl");
        sessionStorage.setItem("rpx.verifyEmail", address.trim().toLowerCase());
        window.location.href = `/account/check-email/?email=${encodeURIComponent(address.trim().toLowerCase())}&next=${encodeURIComponent(destination)}`;
      }}
    >
      <GoogleButton next={destination} enabled={googleReady} />
      <AuthDivider label="or sign up with email" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" required value={firstName} onChange={(event) => setFirstName(event.target.value)} className="h-12 text-base" autoComplete="given-name" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" required value={lastName} onChange={(event) => setLastName(event.target.value)} className="h-12 text-base" autoComplete="family-name" />
        </div>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="researcherType">Researcher type</Label>
        <select id="researcherType" required value={researcherType} onChange={(event) => setResearcherType(event.target.value)} className="h-12 w-full rounded-lg border bg-white px-3 text-base">
          <option value="">Select a researcher type</option>
          {researcherTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="company">Company (optional)</Label>
        <Input id="company" value={company} onChange={(event) => setCompany(event.target.value)} className="h-12 text-base" autoComplete="organization" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" required value={address} onChange={(event) => setAddress(event.target.value)} className="h-12 text-base" autoComplete="email" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" type="tel" required value={phone} onChange={(event) => { setPhone(event.target.value); setPhoneMessage(""); }} aria-invalid={Boolean(phoneMessage)} className="h-12 text-base" autoComplete="tel" placeholder="(555) 123-4567" />
        {phoneMessage ? <p className="text-sm text-destructive">{phoneMessage}</p> : null}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 text-base" autoComplete="new-password" />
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
      {errorCode === "EMAIL_IN_USE" ? (
        <p className="text-sm">
          <Link href={`/account/sign-in/?next=${encodeURIComponent(destination)}`} className="underline">Sign in</Link>
          {" · "}
          <Link href="/account/reset/" className="underline">Reset password</Link>
        </p>
      ) : null}
      <Button type="submit" className="h-12 text-base" disabled={busy || !ruo}>{busy ? "Creating account…" : "Create account"}</Button>
      <p className="text-sm">
        Already have an account? <Link href={`/account/sign-in/?next=${encodeURIComponent(destination)}`} className="underline">Sign in</Link>
      </p>
      <p className="text-xs leading-relaxed text-[#4d6558]">Research use only. Not for human or veterinary use. 21+.</p>
    </form>
  );
}
