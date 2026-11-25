"use client";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/catalog/", label: "Catalog" },
  { href: "/documents/", label: "Documents" },
  { href: "/shipping/", label: "Shipping" },
  { href: "/help/", label: "Help" },
];

export function SiteHeader() {
  const { count, setCartOpen } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b bg-[#f6f7f2]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1380px] items-center gap-4 px-5 py-3 md:px-10">
        <Link href="/" className="text-[1.7rem] leading-none font-semibold tracking-[-0.06em]">
          Research<span className="text-[#3d8a62]">PX</span>
        </Link>
        <nav aria-label="Primary" className="ml-6 hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" className="h-10 px-3" nativeButton={false} render={<Link href="/account/" />}>
            Account
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10 bg-white px-3"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
            onClick={() => setCartOpen(true)}
          >
            Cart ({count})
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-10 px-3 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </Button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="grid border-t px-5 py-2 md:hidden">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="py-3" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link href="/account/" className="py-3" onClick={() => setOpen(false)}>
            Account
          </Link>
        </nav>
      )}
    </header>
  );
}
