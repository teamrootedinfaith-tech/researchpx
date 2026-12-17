"use client";

import { usePathname } from "next/navigation";

export function PromoBanner() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin") || pathname.startsWith("/account") || pathname.startsWith("/partners")) return null;
  return (
    <div className="bg-[#087a43] px-3 py-2 text-center text-[12px] font-semibold text-white sm:text-[13px]">
      <p className="mx-auto max-w-[1240px] whitespace-nowrap">
        New Year <b className="mx-1 rounded-md bg-white/15 px-2 py-0.5 font-extrabold tracking-wide">50% OFF</b> Storewide Sale
        <span className="hidden sm:inline"><span className="mx-2 opacity-50">|</span>Free Priority shipping over $200</span>
      </p>
    </div>
  );
}
