"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

const STORAGE_KEY = "rpx.ageUntil";
const COOKIE = "rpx_age_ok";
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

function expiry() {
  return Date.now() + THIRTY_DAYS;
}

function readUntil() {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY) || "0");
    if (stored > Date.now()) return stored;
  } catch {
    /* private mode */
  }
  const match = document.cookie.match(/(?:^|; )rpx_age_ok=(\d+)/);
  const fromCookie = match ? Number(match[1]) : 0;
  return fromCookie > Date.now() ? fromCookie : 0;
}

function remember() {
  const until = expiry();
  try {
    localStorage.setItem(STORAGE_KEY, String(until));
  } catch {
    /* ignore */
  }
  document.cookie = `${COOKIE}=${until}; Max-Age=${THIRTY_DAYS / 1000}; Path=/; SameSite=Lax`;
}

export function AgeGate() {
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!readUntil()) setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    const padding = document.body.style.paddingRight;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;

    const focusable = () =>
      panelRef.current
        ? [...panelRef.current.querySelectorAll<HTMLElement>("a[href], button, input")].filter(
            (node) => !node.hasAttribute("disabled"),
          )
        : [];

    focusable()[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = padding;
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:items-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md rounded-2xl bg-white p-6 text-[#14342f] shadow-xl"
      >
        <p className="text-2xl font-semibold tracking-[-0.06em]">
          Research<span className="text-[#1a5c3a]">PX</span>
        </p>
        <h2 id={titleId} className="mt-4 text-3xl tracking-tight">
          Confirm before you enter.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#3e574c]">
          Confirm you are 21 or older. Products are for laboratory research use only, not for human or veterinary use.
        </p>
        <label className="mt-4 flex items-start gap-3 text-sm leading-snug">
          <input
            type="checkbox"
            className="mt-1 size-5 accent-[#1b4a38]"
            checked={agreed}
            onChange={(event) => {
              setAgreed(event.target.checked);
              setError("");
            }}
          />
          <span>
            I agree to the{" "}
            <Link href="/research-policy/" className="underline underline-offset-4">
              research-use terms
            </Link>
            .
          </span>
        </label>
        {error && (
          <p className="mt-2 text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className="h-12 rounded-lg bg-[#1b4a38] px-4 text-base font-semibold text-white"
            onClick={() => {
              if (!agreed) {
                setError("Agree to the research-use terms to enter.");
                return;
              }
              remember();
              setOpen(false);
            }}
          >
            I am 21+ — Enter
          </button>
          <button
            type="button"
            className="h-12 rounded-lg border bg-white px-4 text-base font-medium"
            onClick={() => {
              window.location.assign("https://www.google.com");
            }}
          >
            Exit
          </button>
        </div>
      </div>
    </div>
  );
}
