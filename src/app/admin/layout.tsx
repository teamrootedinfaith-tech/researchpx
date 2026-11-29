import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

const links = [
  { href: "/admin/orders/", label: "Orders" },
  { href: "/admin/customers/", label: "Customers" },
  { href: "/admin/sales/", label: "Sales" },
  { href: "/admin/inventory/", label: "Inventory" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <nav aria-label="Desk" className="mb-6 flex flex-wrap gap-x-5 gap-y-2 border-b border-[#d7e6de] pb-3 text-sm">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="font-medium text-[#14342f] underline-offset-4 hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
