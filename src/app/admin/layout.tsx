import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { AdminCrumb, AdminNav, ViewStore } from "@/app/admin/_components/admin-chrome";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

function initial(name: string, email: string) {
  const source = name || email || "?";
  return source.charAt(0).toUpperCase();
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const email = admin.email?.trim() || "";
  const name = admin.name?.trim() || "";
  return (
    <div className="admin-root fixed inset-0 z-[70] flex overflow-hidden bg-[#f6f8f7] text-[#14342f]">
      <aside className="hidden h-full w-60 shrink-0 flex-col bg-[#0f2622] text-[#c9dbd2] lg:flex">
        <div className="flex items-center gap-2 px-4 py-5">
          <p className="text-lg font-semibold tracking-tight text-white">
            Research<span className="text-[#5fd39b]">PX</span>
          </p>
          <span className="rounded-full bg-[#1d3d36] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[#c9dbd2]">Admin</span>
        </div>
        <AdminNav variant="sidebar" />
        <div className="mt-auto border-t border-[#1d3d36] p-3">
          <ViewStore />
          <p className="mt-2 truncate px-3 text-[12px] text-[#9fb7ac]">{email}</p>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#e3e8e5] bg-white px-4">
          <AdminCrumb />
          <div className="flex max-w-[220px] items-center gap-2 rounded-full border border-[#e3e8e5] py-1 pr-3 pl-1">
            <span className="flex size-7 items-center justify-center rounded-full bg-[#184a3c] text-xs text-white">{initial(name, email)}</span>
            <span className="truncate text-xs">{email}</span>
          </div>
        </header>
        <div className="shrink-0 border-b border-[#e3e8e5] bg-white lg:hidden">
          <AdminNav variant="tabs" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-4 py-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
