"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";

export function VerifyStatus({ status, email }: { status?: string; email?: string }) {
  const expired = status === "expired";
  const unavailable = status === "db";
  const [notice, setNotice] = useState("");
  const [verifyUrl, setVerifyUrl] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="mx-auto w-full min-w-0 max-w-xl px-4 py-10" data-testid="verify-status">
      <h1 className="text-4xl">{unavailable ? "Accounts are temporarily unavailable" : expired ? "This link has expired" : "This link does not work"}</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4d6558]">
        {unavailable
          ? "Accounts are temporarily unavailable while we finish setting up. You can still check out as a guest."
          : expired
          ? "Verification links expire after 24 hours and can be used once. Request another link."
          : "The link is missing, already used, or not valid."}
      </p>
      {expired && (
        <Button
          type="button"
          className="mt-4 h-11"
          disabled={busy || !email}
          onClick={async () => {
            setBusy(true);
            setNotice("");
            const response = await fetch("/api/auth/resend-verification/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email }),
            });
            const data = (await response.json().catch(() => ({}))) as { error?: string; verifyUrl?: string };
            setBusy(false);
            if (!response.ok) {
              setNotice(data.error || "The email could not be sent.");
              return;
            }
            if (data.verifyUrl) setVerifyUrl(data.verifyUrl);
            setNotice(data.verifyUrl ? "Email is not configured. Use the new link below." : "A new link was sent.");
          }}
        >
          {busy ? "Sending…" : "Resend verification email"}
        </Button>
      )}
      {notice && <p className="mt-3 text-sm">{notice}</p>}
      {verifyUrl && <a href={verifyUrl} className="mt-3 inline-flex min-h-11 items-center break-all underline">Verify email</a>}
    </div>
  );
}
