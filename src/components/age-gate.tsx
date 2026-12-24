"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const STORAGE_KEY = "rpx.ageUntil";
const COOKIE = "rpx_age_ok";
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

type Pending = { kind: "href"; href: string } | { kind: "click"; node: HTMLElement };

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

function normalize(pathname: string) {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

function legalPath(pathname: string) {
  const path = normalize(pathname);
  return path.startsWith("/terms/") || path.startsWith("/privacy/") || path.startsWith("/research-policy/");
}

function homePath(pathname: string) {
  return normalize(pathname) === "/";
}

function destination(href: string) {
  try {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return url.href;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return href;
  }
}

function staysOnHome(href: string) {
  const next = destination(href);
  if (next.startsWith("http")) return false;
  const path = next.split("?")[0]?.split("#")[0] || "/";
  return normalize(path) === "/" || legalPath(path);
}

export function AgeGate() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [age, setAge] = useState(false);
  const [research, setResearch] = useState(false);
  const [direct, setDirect] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef<Pending | null>(null);
  const pathRef = useRef(pathname);
  const ready = age && research;
  pathRef.current = pathname;

  useEffect(() => {
    if (readUntil() || legalPath(pathname)) {
      setOpen(false);
      setDirect(false);
      return;
    }
    if (!homePath(pathname)) {
      pendingRef.current = null;
      setDirect(true);
      setOpen(true);
      return;
    }
    if (!pendingRef.current) {
      setDirect(false);
      setOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (readUntil() || event.defaultPrevented || event.button !== 0) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".age-gate")) return;
      if (!homePath(pathRef.current) || legalPath(pathRef.current)) return;

      const control = target.closest("a[href], button");
      if (!(control instanceof HTMLElement)) return;
      if (control instanceof HTMLAnchorElement) {
        const href = control.getAttribute("href");
        if (!href || href.startsWith("#") || staysOnHome(href)) return;
        event.preventDefault();
        event.stopPropagation();
        pendingRef.current = { kind: "href", href: destination(href) };
      } else {
        event.preventDefault();
        event.stopPropagation();
        pendingRef.current = { kind: "click", node: control };
      }
      setDirect(false);
      setAge(false);
      setResearch(false);
      setOpen(true);
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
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
      if (event.key === "Escape") {
        event.preventDefault();
        decline();
        return;
      }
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
  }, [open, direct]);

  function decline() {
    pendingRef.current = null;
    setAge(false);
    setResearch(false);
    if (direct || !homePath(pathRef.current)) {
      setOpen(false);
      router.push("/");
      return;
    }
    setOpen(false);
  }

  function confirm() {
    if (!ready) return;
    remember();
    const pending = pendingRef.current;
    pendingRef.current = null;
    setOpen(false);
    setDirect(false);
    if (!pending) return;
    if (pending.kind === "href") {
      if (pending.href.startsWith("http")) window.location.assign(pending.href);
      else router.push(pending.href);
      return;
    }
    pending.node.click();
  }

  if (!open) return null;

  return (
    <div className="age-gate fixed inset-0 z-[80] grid place-items-end bg-[#0e1712]/45 p-0 sm:place-items-center sm:p-6" role="presentation">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="grid max-h-[100dvh] w-full max-w-[920px] overflow-y-auto rounded-t-[22px] bg-white text-[#0e1712] shadow-[0_24px_80px_rgba(7,61,36,0.28)] sm:max-h-[min(92dvh,760px)] sm:rounded-[22px] lg:grid-cols-[1.05fr_0.95fr] lg:overflow-hidden"
      >
        <div className="flex min-w-0 flex-col px-5 py-6 sm:px-8 sm:py-8">
          <p className="text-[1.2rem] font-extrabold tracking-[-0.04em]">
            Research<span className="text-[#087a43]">PX</span>
          </p>
          <p className="mt-5 text-xs font-bold tracking-[0.14em] text-[#087a43] uppercase">Researcher confirmation</p>
          <h2 id={titleId} className="mt-2 text-[2rem] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-[2.6rem]">
            Confirm you are a researcher.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#56655c]">
            ResearchPX supplies research compounds strictly for in-vitro laboratory research — not for human or veterinary consumption. Confirm you are at least 21 and agree to our{" "}
            <Link href="/terms/" className="font-semibold text-[#087a43] underline underline-offset-4">Terms</Link>
            ,{" "}
            <Link href="/research-policy/" className="font-semibold text-[#087a43] underline underline-offset-4">Research Use Only Policy</Link>
            , and{" "}
            <Link href="/privacy/" className="font-semibold text-[#087a43] underline underline-offset-4">Privacy Policy</Link>
            .
          </p>
          <div className="mt-5 grid gap-2.5">
            <CheckCard checked={age} onChange={setAge}>
              I am at least <strong className="font-semibold text-[#0e1712]">21 years of age.</strong>
            </CheckCard>
            <CheckCard checked={research} onChange={setResearch}>
              I confirm I am a <strong className="font-semibold text-[#0e1712]">qualified researcher</strong> purchasing for{" "}
              <strong className="font-semibold text-[#0e1712]">in vitro / laboratory research</strong> only — not for human or veterinary use.
            </CheckCard>
          </div>
          <button
            type="button"
            className={`mt-5 inline-flex h-12 w-full items-center justify-center rounded-[10px] px-6 text-base font-extrabold ${ready ? "bg-[#087a43] text-white hover:bg-[#066536]" : "cursor-not-allowed bg-[#087a43]/30 text-white"}`}
            disabled={!ready}
            onClick={confirm}
          >
            I Confirm — Enter
          </button>
          <p className="mt-3 text-xs leading-relaxed text-[#56655c]">
            By proceeding you affirm the statements above are true. Products are not for human or veterinary use, not for use in diagnostic procedures, and have not been evaluated by the U.S. Food and Drug Administration.
          </p>
          <button type="button" className="mt-4 self-start text-sm font-semibold text-[#087a43] underline underline-offset-4" onClick={decline}>
            {direct ? "Exit to homepage" : "Not now"}
          </button>
        </div>
        <div className="relative hidden min-h-[280px] bg-[#e2f0e8] lg:block">
          <Image
            src="/images/welcome-gate-vials.jpg"
            alt="A gloved hand holding ResearchPX BPC-157 10 mg and GHK-Cu 50 mg vials."
            fill
            sizes="420px"
            className="object-cover object-center"
          />
        </div>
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
      className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-sm leading-snug text-[#2c2f2d] transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#087a43] ${
        checked ? "border-[#087a43] bg-[#f4f9f6]" : "border-[#e6e1d8] hover:border-[#087a43]/40"
      }`}
    >
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="sr-only" />
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-[5px] border ${checked ? "border-[#087a43] bg-[#087a43] text-white" : "border-[#b7c4bc] bg-white"}`}
      >
        {checked && (
          <svg viewBox="0 0 16 16" className="size-3.5">
            <path d="M3.2 8.2 6.4 11.4 12.8 4.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="min-w-0">{children}</span>
    </label>
  );
}
