"use client";

import { AuthDivider, GoogleButton } from "@/components/google-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { safeNextPath } from "@/lib/site-url";
import Link from "next/link";
import { useState } from "react";

export function SignInForm({ next, googleNotice, googleReady }: { next?: string; googleNotice?: string; googleReady: boolean }) {
  const destination = safeNextPath(next, "/account/");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="mx-auto w-full min-w-0 max-w-xl px-4 py-10">
      <h1 className="text-4xl">Sign in</h1>
      <p className="mt-3 text-sm text-[#4d6558]">The cart stays in this browser. An unverified email can still place a one-time order.</p>
      {googleNotice ? <p className="mt-3 text-sm text-destructive">{googleNotice}</p> : null}
      <div className="mt-4 grid gap-4">
        <GoogleButton next={destination} enabled={googleReady} />
        <AuthDivider label="or sign in with email" />
      </div>
      <form
        className="mt-6 grid gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError("");
          const response = await fetch("/api/auth/login/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          setBusy(false);
          if (!response.ok) {
            setError(data.error || "Sign-in failed.");
            return;
          }
          window.location.href = destination;
        }}
      >
        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 text-base" />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 text-base" />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="h-12" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
      <p className="mt-4 text-sm">
        New here? <Link className="underline" href={`/account/signup/?next=${encodeURIComponent(destination)}`}>Create an account</Link>
      </p>
    </div>
  );
}
