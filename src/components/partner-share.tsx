"use client";

import { useState } from "react";

export function ShareLink({ url, className = "border-[#184a3c] text-[#14342f]" }: { url: string; className?: string }) {
  const [toast, setToast] = useState("");

  function flash(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1600);
  }

  return (
    <>
      <button
        type="button"
        className={`flex h-12 w-full items-center justify-center rounded-full border text-base font-semibold ${className}`}
        onClick={() => {
          const payload = { title: "ResearchPX partner link", url, text: "Research use only." };
          if (typeof navigator.share === "function") {
            void navigator.share(payload).then(() => flash("Shared")).catch(() => undefined);
            return;
          }
          void navigator.clipboard.writeText(url).then(() => flash("Link copied"));
        }}
      >
        Share
      </button>
      {toast ? (
        <p role="status" className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#14342f] px-4 py-2 text-sm text-white md:bottom-6">
          {toast}
        </p>
      ) : null}
    </>
  );
}

export function PayoutStrip() {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <p className="flex min-h-11 items-center justify-between gap-3 rounded-xl bg-[#e7f3ea] px-3 text-sm">
      <span className="min-w-0">Add a payout method before a balance can be paid.</span>
      <button type="button" className="h-11 shrink-0 px-2 font-semibold" onClick={() => setOpen(false)}>Dismiss</button>
    </p>
  );
}
