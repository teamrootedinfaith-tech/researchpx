"use client";

import { GoogleButton } from "@/components/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useState } from "react";

export function SignInGate({ next = "/checkout/", note, googleReady, beforeLeave, account = false }: { next?: string; note?: string; googleReady: boolean; beforeLeave?: () => void; account?: boolean }) {
  const [mode, setMode] = useState<"phone" | "email" | "password">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [devNotice, setDevNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(url: string, payload: unknown) {
    setBusy(true);
    setError("");
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; devCode?: string; notice?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Something went wrong.");
      return null;
    }
    return data;
  }

  return (
    <div className="mx-auto grid w-full max-w-[1100px] gap-6 px-4 py-8 md:grid-cols-2 md:px-10">
      <section className={`rounded-2xl border border-[#dcdcd8] bg-[#fafaf8] p-8 text-[#0d0d0d] ${account ? "max-md:text-center" : ""}`}>
        <p className="text-[13px] font-medium tracking-[0.14em] text-[#087a43]">{account ? "Your account" : "ACCOUNT REQUIRED"}</p>
        <h1 className={`mt-2 text-balance text-[#0d0d0d] ${account ? "text-[34px] leading-[1.05] font-bold" : "text-4xl"}`}>{account ? "Sign in. Your orders stay with you." : "Sign in to check out."}</h1>
        <p className="mt-2 text-base leading-relaxed">
          {note ?? "Orders, COAs, and history stay on the account."}
        </p>
        <ul className="mt-6 grid gap-2 text-sm">
          <li>Track the order and its COA</li>
          <li>Research use only</li>
          <li>Not for human or veterinary use</li>
        </ul>
      </section>

      <section className="rounded-2xl border bg-white p-6 md:p-8">
        {mode === "phone" && (
          <form
            className="grid gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!codeSent) {
                const data = await submit("/api/auth/phone/start/", { phone });
                if (!data) return;
                setCodeSent(true);
                setDevNotice(data.devCode ? `${data.notice} Code: ${data.devCode}` : "");
                return;
              }
              const data = await submit("/api/auth/phone/verify/", { phone, code });
              if (data) window.location.href = next;
            }}
          >
            <h2 className={`text-2xl font-bold ${account ? "max-md:text-center" : ""}`}>Sign in or sign up.</h2>
            <p className={`text-base text-[#4d6558] ${account ? "max-md:text-center" : ""}`}>A 6-digit code. No password.</p>
            <div className="grid gap-2">
              <Label htmlFor="phone">Mobile number</Label>
              <Input id="phone" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" required className="h-12 text-base" placeholder="(555) 123-4567" />
            </div>
            {codeSent && (
              <div className="grid gap-2">
                <Label htmlFor="code">Verification code</Label>
                <Input id="code" inputMode="numeric" value={code} onChange={(event) => setCode(event.target.value)} required className="h-12 text-base" />
              </div>
            )}
            {devNotice && <p className="rounded-lg bg-[#e7f0e4] px-3 py-2 text-sm">{devNotice}</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className={account ? "h-[52px] w-full rounded-full text-base font-bold" : "h-12 text-base"} disabled={busy}>
              {codeSent ? "Verify" : "Text me a code"}
            </Button>
            <button type="button" className="text-sm underline" onClick={() => setMode("email")}>
              Use email instead
            </button>
          </form>
        )}

        {mode !== "phone" && (
          <form
            className="grid gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const data = await submit("/api/auth/login/", { email, password });
              if (data) window.location.href = next;
            }}
          >
            <h2 className="text-3xl">Sign in with email.</h2>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="h-12 text-base" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} className="h-12 text-base" />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="h-12 text-base" disabled={busy}>
              Sign in
            </Button>
            <Link href={`/account/signup/?next=${encodeURIComponent(next)}`} className="text-sm underline" onClick={beforeLeave}>
              New here? Create an account
            </Link>
            <button type="button" className="text-sm underline" onClick={() => setMode("phone")}>
              Use a mobile code instead
            </button>
          </form>
        )}

        <div className="mt-6 border-t pt-4">
          <GoogleButton next={next} enabled={googleReady} onClick={beforeLeave} className={account ? "h-[52px] rounded-full" : ""} />
          <p className="mt-3 text-xs text-[#4d6558]">
            <Link href="/terms/" className="underline">Terms</Link>
            {" · "}
            <Link href="/privacy/" className="underline">Privacy</Link>
            {" · "}
            <Link href="/research-policy/" className="underline">Research use</Link>
          </p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[#4d6558]">
          Research use only. Not for human or veterinary use. 21+.
        </p>
      </section>
    </div>
  );
}
