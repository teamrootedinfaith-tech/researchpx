"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/catalog/", label: "Catalog" },
  { href: "/membership/", label: "Membership" },
  { href: "/documents/", label: "COA library" },
  { href: "/shipping/", label: "Shipping" },
  { href: "/help/", label: "Help" },
  { href: "/blog/", label: "Blog" },
];

export function SiteHeader() {
  const { count, setCartOpen } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1380px] items-center gap-2 px-4 py-2 md:gap-4 md:px-10 md:py-3">
        <Link href="/" className="text-[29px] leading-none font-[750] tracking-[-2px]">
          Research<span className="text-[#438362]">PX</span>
        </Link>
        <nav aria-label="Primary" className="ml-6 hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" className="hidden h-11 px-3 md:inline-flex" nativeButton={false} render={<Link href="/account/" />}>
            Account
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 bg-white px-3"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
            onClick={() => setCartOpen(true)}
          >
            Cart ({count})
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-11 px-3 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </Button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="grid border-t px-4 py-1 md:hidden">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="flex min-h-12 items-center" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link href="/account/" className="flex min-h-12 items-center" onClick={() => setOpen(false)}>
            Account
          </Link>
        </nav>
      )}
    </header>
  );
}
