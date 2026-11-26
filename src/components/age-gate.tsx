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
  const [age, setAge] = useState(false);
  const [research, setResearch] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const ready = age && research;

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
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-[#10241f]/55 backdrop-blur-sm" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-md rounded-2xl bg-[#14342f] px-5 py-6 text-white shadow-xl sm:px-7 sm:py-8"
      >
        <p className="text-center text-2xl font-semibold tracking-[-0.06em]">
          Research<span className="text-[#8fbfa4]">PX</span>
        </p>
        <h2 id={titleId} className="mt-4 text-center text-3xl tracking-tight">
          Before you enter
        </h2>
        <p className="mt-3 text-center text-sm leading-relaxed text-white/85">
          This catalog is for researchers 21 and older. Products are for lawful laboratory research use only. Confirm both statements to continue.
        </p>
        <div className="mt-5 grid gap-1 rounded-xl border border-white/25 px-3 py-1">
          <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2 text-sm leading-snug">
            <input
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-[#8fbfa4]"
              checked={age}
              onChange={(event) => setAge(event.target.checked)}
            />
            <span>I confirm I am at least 21 years of age.</span>
          </label>
          <label className="flex min-h-12 cursor-pointer items-start gap-3 py-2 text-sm leading-snug">
            <input
              type="checkbox"
              className="mt-0.5 size-5 shrink-0 accent-[#8fbfa4]"
              checked={research}
              onChange={(event) => setResearch(event.target.checked)}
            />
            <span>I confirm I am a researcher and that products on this site are for research use only, not for human or veterinary use.</span>
          </label>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          <button
            type="button"
            className="h-12 rounded-lg border border-white/70 bg-transparent px-3 text-base font-medium"
            onClick={() => {
              window.location.assign("https://www.google.com");
            }}
          >
            I do not qualify
          </button>
          <button
            type="button"
            className="h-12 rounded-lg bg-white px-3 text-base font-semibold text-[#14342f] disabled:cursor-not-allowed disabled:bg-white/35 disabled:text-white/70"
            disabled={!ready}
            onClick={() => {
              if (!ready) return;
              remember();
              setOpen(false);
            }}
          >
            Enter site
          </button>
        </div>
        <p className="mt-4 text-center text-xs leading-relaxed text-white/75">
          By entering you agree to our{" "}
          <Link href="/terms/" className="underline underline-offset-4">
            Terms & Conditions
          </Link>
          {", "}
          <Link href="/privacy/" className="underline underline-offset-4">
            Privacy Policy
          </Link>
          {", and "}
          <Link href="/research-policy/" className="underline underline-offset-4">
            Research Use Only Policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
