"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export function CheckEmail({ email }: { email: string }) {
  const [verifyUrl, setVerifyUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [wait, setWait] = useState(60);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setVerifyUrl(sessionStorage.getItem("rpx.verifyUrl") || "");
    const timer = window.setInterval(() => setWait((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto w-full min-w-0 max-w-xl px-4 py-10" data-testid="check-email">
      <h1 className="text-4xl">Check your email</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4d6558]">
        A one-time link for {email || "your email"} expires in 24 hours. Opening it signs you in and returns you to checkout. The cart stays in this browser.
      </p>
      {verifyUrl ? (
        <div className="mt-4 rounded-xl border bg-[#f4f7f5] p-4 text-sm" data-testid="email-not-configured">
          <p className="font-medium">Email is not configured.</p>
          <p className="mt-2 text-[#4d6558]">The verification link is shown here and written to the server log. It was not emailed.</p>
          <a href={verifyUrl} className="mt-3 inline-flex min-h-11 items-center break-all underline underline-offset-4">Verify email</a>
        </div>
      ) : (
        <p className="mt-4 text-sm text-[#4d6558]">If it is not in the inbox, check the spam folder, then resend.</p>
      )}
      {notice && <p className="mt-3 text-sm">{notice}</p>}
      <Button
        type="button"
        className="mt-4 h-11"
        disabled={busy || wait > 0 || !email}
        onClick={async () => {
          setBusy(true);
          setNotice("");
          const response = await fetch("/api/auth/resend-verification/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });
          const data = (await response.json().catch(() => ({}))) as { error?: string; verifyUrl?: string; retryAfterSeconds?: number };
          setBusy(false);
          if (!response.ok) {
            setNotice(data.error || "The email could not be sent.");
            if (data.retryAfterSeconds) setWait(data.retryAfterSeconds);
            return;
          }
          if (data.verifyUrl) {
            sessionStorage.setItem("rpx.verifyUrl", data.verifyUrl);
            setVerifyUrl(data.verifyUrl);
          }
          setWait(60);
          setNotice("A new link is ready.");
        }}
      >
        {wait > 0 ? `Resend in ${wait}s` : "Resend verification email"}
      </Button>
    </div>
  );
}
