"use client";

import { Boxes, ChartLine, Handshake, ShoppingBag, Store, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/orders/", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers/", label: "Customers", icon: Users },
  { href: "/admin/sales/", label: "Sales", icon: ChartLine },
  { href: "/admin/inventory/", label: "Inventory", icon: Boxes },
  { href: "/admin/partners/", label: "Partners", icon: Handshake },
  { href: "/admin/affiliates/", label: "Affiliates", icon: Handshake },
  { href: "/admin/costs/", label: "Costs", icon: Boxes },
];

function normalize(path: string) {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

function active(pathname: string, href: string) {
  return normalize(pathname).startsWith(href);
}

export function AdminNav({ variant }: { variant: "sidebar" | "tabs" }) {
  const pathname = usePathname();
  if (variant === "tabs") {
    return (
      <nav aria-label="Desk" className="flex gap-2 overflow-x-auto px-3 py-2">
        {links.map((link) => {
          const on = active(pathname, link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-sm ${on ? "bg-[#1d3d36] text-white" : "text-[#14342f]"}`}
            >
              <Icon className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <nav aria-label="Desk" className="grid gap-1 px-3">
      {links.map((link) => {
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

export function AdminCrumb() {
  const pathname = normalize(usePathname());
  const parts = pathname.split("/").filter(Boolean);
  const section = parts[1] ?? "";
  const detail = parts[2] ? decodeURIComponent(parts[2]) : "";
  const labels: Record<string, string> = {
    orders: "Orders",
    customers: "Customers",
    sales: "Sales",
    inventory: "Inventory",
    partners: "Partners",
    affiliates: "Affiliates",
    costs: "Costs",
  };
  const title = labels[section] ?? "Admin";
  if (!detail) return <p className="truncate text-sm font-medium">{title}</p>;
  const href = `/admin/${section}/`;
  return (
    <p className="truncate text-sm">
      <Link href={href} className="text-[#4d6558] hover:underline">
        {title}
      </Link>
      <span className="px-1.5 text-[#9fb7ac]">/</span>
      <span className="font-mono">{detail}</span>
    </p>
  );
}

export function ViewStore() {
  return (
    <Link href="/" className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm text-[#c9dbd2] hover:bg-[#1d3d36]">
      <Store className="size-4" />
      View store
    </Link>
  );
}
