"use client";

import { useState, type FormEvent } from "react";

export function RestockForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    const response = await fetch("/api/subscribe/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setStatus("error");
      setMessage(body?.error || "Could not save that email.");
      return;
    }
    setStatus("saved");
    setMessage("Saved. We’ll use it for restock notes. Certificates are available on request. No send schedule is promised.");
    setEmail("");
  }

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor="restock-email">
        Email
      </label>
      <input
        id="restock-email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Email address"
        className="h-12 flex-1 rounded-[6px] border border-[#cad3ca] bg-white px-3 text-base"
      />
      <button
        type="submit"
        disabled={status === "saving"}
        className="h-12 rounded-[6px] bg-[#184a3c] px-5 font-semibold text-white disabled:opacity-60"
      >
        {status === "saving" ? "Saving" : "Keep me posted"}
      </button>
      <p className="sr-only" role="status">
        {message}
      </p>
      {message && (
        <p className={`text-sm sm:basis-full ${status === "error" ? "text-[#8a2b2b]" : "text-[#3e574c]"}`}>{message}</p>
      )}
    </form>
  );
}
