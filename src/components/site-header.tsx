"use client";

import { useCart } from "@/components/cart-provider";
import Link from "next/link";
import { useState, type ReactNode } from "react";

const links = [
  { href: "/catalog/", label: "Catalog" },
  { href: "/membership/", label: "Membership" },
  { href: "/lab-results/", label: "Lab results" },
  { href: "/shipping/", label: "Shipping" },
  { href: "/help/", label: "Help" },
  { href: "/blog/", label: "Blog" },
];

function IconButton({ label, href, onClick, children }: { label: string; href?: string; onClick?: () => void; children: ReactNode }) {
  const className = "relative inline-flex size-11 items-center justify-center rounded-full text-[#0d0d0d] hover:bg-black/5";
  if (href) {
    return (
      <Link href={href} aria-label={label} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      {children}
    </button>
  );
}

export function SiteHeader() {
  const { count, setCartOpen } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-[#e6e1d8] bg-white text-[#0e1712]">
      <div className="mx-auto grid h-[76px] w-full max-w-[1320px] grid-cols-[auto_1fr_auto] items-center gap-2 px-4 md:px-10">
        <Link href="/" className="flex items-center gap-2.5 text-[21px] leading-none font-extrabold tracking-[-0.03em]">
          <img src="/brand/px-mark.png" alt="" width={34} height={34} className="size-[34px] rounded-lg" />
          <span>Research<span className="text-[#087a43]">PX</span></span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center justify-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-[15px] font-semibold text-[#2c2f2d] hover:text-[#0d0d0d]">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center">
          <IconButton label="Search the catalog" href="/catalog/">
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16.5 20 20.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </IconButton>
          <IconButton label="Account" href="/account/">
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <circle cx="12" cy="8.5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M5.5 19.2c1.4-3 3.6-4.4 6.5-4.4s5.1 1.4 6.5 4.4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </IconButton>
          <IconButton label={`Cart, ${count} ${count === 1 ? "item" : "items"}`} onClick={() => setCartOpen(true)}>
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path d="M6 7h15l-1.6 8.2a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.6L5.2 4.8H3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="absolute top-1 right-1 grid min-h-[22px] min-w-[22px] place-items-center rounded-full bg-[#087a43] px-1 text-[12px] leading-4 font-extrabold text-white">
              {count}
            </span>
          </IconButton>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label="Menu"
            onClick={() => setOpen((value) => !value)}
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="grid border-t px-4 py-1 md:hidden">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="flex min-h-12 items-center font-semibold" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
