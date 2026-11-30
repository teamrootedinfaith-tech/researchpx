"use client";

import { AccountProvider, accountLabel, type AccountUser } from "@/app/account/_components/account-data";
import { SignInGate } from "@/components/sign-in-gate";
import { useCart } from "@/components/cart-provider";
import { Home, LogOut, RefreshCw, ShoppingBag, Star, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const links = [
  { href: "/account/", label: "Overview", icon: Home },
  { href: "/account/orders/", label: "Orders", icon: ShoppingBag },
  { href: "/account/subscriptions/", label: "Subscriptions", icon: RefreshCw },
  { href: "/account/membership/", label: "Membership", icon: Star },
  { href: "/account/profile/", label: "Account", icon: UserRound },
];

function normalize(path: string) {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

function active(pathname: string, href: string) {
  const path = normalize(pathname);
  if (href === "/account/") return path === "/account/";
  return path.startsWith(href);
}

function titleFor(pathname: string) {
  const path = normalize(pathname);
  if (path.startsWith("/account/orders/")) {
    const number = path.split("/").filter(Boolean)[2];
    return number ? `Orders / ${decodeURIComponent(number)}` : "Orders";
  }
  if (path.startsWith("/account/subscriptions/")) return "Subscriptions";
  if (path.startsWith("/account/membership/")) return "Membership";
  if (path.startsWith("/account/profile/")) return "Account";
  return "Account";
}

function initial(user: AccountUser) {
  const source = user.name?.trim() || user.email || user.phone || "?";
  return source.charAt(0).toUpperCase();
}

export function AccountShell({ googleReady, children }: { googleReady: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<"loading" | "signed-out" | "ready">("loading");
  const [user, setUser] = useState<AccountUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me/")
      .then(async (response) => {
        if (!response.ok) {
          setState("signed-out");
          return;
        }
        const data = (await response.json()) as { user: (AccountUser & { emailVerified?: boolean }) | null };
        if (!data.user) {
          setState("signed-out");
          return;
        }
        setUser({
          email: data.user.email,
          phone: data.user.phone,
          name: data.user.name,
          firstName: data.user.firstName || "",
          emailVerified: Boolean(data.user.emailVerified),
        });
        setState("ready");
      })
      .catch(() => setState("signed-out"));
  }, []);

  if (state === "loading") return <p className="px-5 py-16 text-center">Loading your account…</p>;
  if (state === "signed-out" || !user) return <SignInGate next={pathname || "/account/"} googleReady={googleReady} />;

  return (
    <AccountProvider user={user}>
      <div className="fixed inset-0 z-[70] flex overflow-hidden bg-[#f6f8f7] text-[#14342f]">
        <aside className="hidden h-full w-60 shrink-0 flex-col bg-[#0f2622] text-[#c9dbd2] lg:flex">
          <div className="flex items-center gap-2 px-4 py-5">
            <p className="text-lg font-semibold tracking-tight text-white">
              Research<span className="text-[#5fd39b]">PX</span>
            </p>
            <span className="rounded-full bg-[#1d3d36] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#c9dbd2]">Account</span>
          </div>
          <p className="px-4 pb-2 text-[11px] tracking-[0.14em] text-[#9fb7ac]">YOUR ACCOUNT</p>
          <AccountNav variant="sidebar" />
          <div className="mt-auto border-t border-[#1d3d36] p-3">
            <Link href="/" className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm text-[#c9dbd2] hover:bg-[#1d3d36]">
              <Store className="size-4" />
              View store
            </Link>
            <SignOutButton className="flex h-10 w-full items-center gap-2 rounded-lg px-3 text-sm text-[#c9dbd2] hover:bg-[#1d3d36]" />
          </div>
        </aside>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="hidden h-14 shrink-0 items-center justify-between gap-3 border-b border-[#e3e8e5] bg-white px-4 lg:flex">
            <p className="truncate text-sm font-medium">{titleFor(pathname)}</p>
            <div className="flex items-center gap-2">
              <CartChip />
              <Link href="/account/profile/" className="flex max-w-[220px] items-center gap-2 rounded-full border border-[#e3e8e5] py-1 pr-3 pl-1">
                <span className="flex size-7 items-center justify-center rounded-full bg-[#184a3c] text-xs text-white">{initial(user)}</span>
                <span className="truncate text-xs">{accountLabel(user)}</span>
              </Link>
            </div>
          </header>
          <header className="flex shrink-0 items-center justify-between gap-3 bg-[#0f2622] px-4 py-3 text-white lg:hidden">
            <p className="text-lg font-semibold tracking-tight">
              Research<span className="text-[#5fd39b]">PX</span>
            </p>
            <span className="rounded-full bg-[#1d3d36] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#c9dbd2]">Account</span>
            <div className="ml-auto flex items-center gap-2">
              <CartChip light />
              <Link href="/account/profile/" className="flex size-8 items-center justify-center rounded-full bg-[#184a3c] text-xs" aria-label={accountLabel(user)}>
                {initial(user)}
              </Link>
            </div>
          </header>
          <div className="shrink-0 border-b border-[#e3e8e5] bg-white lg:hidden">
            <AccountNav variant="tabs" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-6xl px-4 py-6">
              {children}
              <p className="mt-8 text-sm text-[#4d6558]">Research use only. Not for human or veterinary use. 21+.</p>
            </div>
          </div>
        </div>
      </div>
    </AccountProvider>
  );
}

function AccountNav({ variant }: { variant: "sidebar" | "tabs" }) {
  const pathname = usePathname();
  const items = variant === "tabs" ? links.filter((link) => link.href !== "/account/profile/") : links;
  if (variant === "tabs") {
    return (
      <nav aria-label="Account" className="flex gap-2 overflow-x-auto px-3 py-2">
        {items.map((link) => {
          const on = active(pathname, link.href);
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} className={`flex h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm ${on ? "bg-[#1d3d36] text-white" : "text-[#14342f]"}`}>
              <Icon className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <nav aria-label="Account" className="grid gap-1 px-3">
      {items.map((link) => {
        const on = active(pathname, link.href);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex h-10 items-center gap-2 rounded-lg border-l-[3px] px-3 text-sm ${on ? "border-[#5fd39b] bg-[#1d3d36] text-white" : "border-transparent text-[#c9dbd2] hover:bg-[#17332e]"}`}
          >
            <Icon className="size-4" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function CartChip({ light = false }: { light?: boolean }) {
  const { count, setCartOpen } = useCart();
  return (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      className={`flex h-9 items-center gap-2 rounded-full border px-3 text-sm ${light ? "border-[#1d3d36] text-white" : "border-[#e3e8e5] bg-white"}`}
    >
      <ShoppingBag className="size-4" />
      Cart
      {count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#184a3c] px-1 text-[11px] text-white">{count}</span>}
    </button>
  );
}

function SignOutButton({ className }: { className: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await fetch("/api/auth/logout/", { method: "POST" });
        window.location.href = "/";
      }}
    >
      <LogOut className="size-4" />
      Sign out
    </button>
  );
}
