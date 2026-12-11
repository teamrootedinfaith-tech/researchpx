"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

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

function legalPath(pathname: string) {
  return pathname.startsWith("/terms") || pathname.startsWith("/privacy") || pathname.startsWith("/research-policy");
}

export function AgeGate() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [age, setAge] = useState(false);
  const [research, setResearch] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const ready = age && research;
  const legal = legalPath(pathname);

  useEffect(() => {
    if (legal) {
      setOpen(false);
      return;
    }
    setOpen(!readUntil());
  }, [legal]);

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
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="age-gate fixed inset-0 z-[80] grid min-h-dvh min-w-0 grid-cols-1 overflow-x-hidden overflow-y-auto bg-[#0b1614] lg:h-dvh lg:grid-cols-2 lg:overflow-hidden"
    >
      <div className="flex min-w-0 flex-col justify-between px-5 py-6 text-white sm:px-10 sm:py-10 lg:overflow-y-auto lg:px-14 lg:py-12">
        <div className="mx-auto w-full max-w-[34rem]">
          <p className="text-[1.35rem] font-[750] tracking-[-0.05em]">
            Research<span className="text-[#2bf28a]">PX</span>
          </p>
          <h2 id={titleId} className="mt-8 text-[2.65rem] leading-[0.9] font-[750] tracking-[-0.055em] text-balance sm:mt-12 sm:text-6xl lg:text-[4.4rem]">
            Researcher
            <br />
            verification<span className="text-[#2bf28a]">.</span>
          </h2>
          <p className="mt-4 max-w-[36rem] text-sm leading-relaxed text-[#c5d0cb] sm:mt-6 sm:text-[0.95rem]">
            ResearchPX supplies research compounds strictly for in-vitro laboratory research — not for human or veterinary consumption. By entering you confirm you are at least 21 and agree to our{" "}
            <Link href="/terms/" className="text-white underline underline-offset-4">
              Terms
            </Link>
            ,{" "}
            <Link href="/research-policy/" className="text-white underline underline-offset-4">
              Research Use Only Policy
            </Link>
            , and{" "}
            <Link href="/privacy/" className="text-white underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-5 grid gap-2.5 sm:mt-8">
            <CheckCard checked={age} onChange={setAge}>
              I am at least <strong className="font-semibold text-white">21 years of age.</strong>
            </CheckCard>
            <CheckCard checked={research} onChange={setResearch}>
              I confirm I am a <strong className="font-semibold text-white">qualified researcher</strong> purchasing for{" "}
              <strong className="font-semibold text-white">in vitro / laboratory research</strong> only — not for human or veterinary use.
            </CheckCard>
          </div>
          <button
            type="button"
            className={`mt-5 inline-flex h-12 w-full items-center justify-center rounded-full px-6 text-base font-extrabold transition sm:mt-6 sm:w-auto sm:min-w-56 ${ready ? "bg-[#2bf28a] text-[#031a0e] hover:bg-[#5df6a6]" : "cursor-not-allowed bg-[#2bf28a]/35 text-[#031a0e]/45"}`}
            disabled={!ready}
            onClick={() => {
              if (!ready) return;
              remember();
              setOpen(false);
            }}
          >
            Enter ResearchPX →
          </button>
          <p className="mt-4 max-w-[34rem] text-xs leading-relaxed text-[#9aaba4]">
            By proceeding you affirm the statements above are true. Products are not for human or veterinary use, not for use in diagnostic procedures, and have not been evaluated by the U.S. Food and Drug Administration.
          </p>
          <p className="mt-5 text-sm text-[#c5d0cb]">
            Not a researcher?{" "}
            <a href="https://www.google.com" className="underline underline-offset-4">
              Exit
            </a>
          </p>
        </div>
      </div>
      <div className="relative aspect-[3/4] w-full min-w-0 bg-[#10211c] lg:aspect-auto lg:h-full lg:min-h-dvh">
        <Image
          src="/images/welcome-gate-vials.jpg"
          alt="A gloved hand holding ResearchPX BPC-157 10 mg and GHK-Cu 50 mg vials."
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-center"
        />
      </div>
    </div>
  );
}

function CheckCard({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label
      className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-sm leading-snug text-[#d5dfdb] transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#2bf28a] sm:px-4 sm:py-3.5 ${
        checked ? "border-[#2bf28a] bg-[#2bf28a]/12" : "border-[#ffffff14] hover:border-[#2bf28a40] hover:bg-white/[0.03]"
      }`}
    >
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5px] border ${checked ? "border-[#2bf28a] bg-[#2bf28a] text-[#031a0e]" : "border-white/35 bg-transparent"}`}
      >
        {checked && (
          <svg viewBox="0 0 16 16" className="size-3.5 text-[#031a0e]">
            <path d="M3.2 8.2 6.4 11.4 12.8 4.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="min-w-0">{children}</span>
    </label>
  );
}
