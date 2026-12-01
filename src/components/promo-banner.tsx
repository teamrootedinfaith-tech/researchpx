"use client";

import { usePathname } from "next/navigation";

export function PromoBanner() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin") || pathname.startsWith("/account")) return null;
  return (
    <div className="overflow-x-hidden bg-[#e7f3ea] px-4 py-2 text-[#14342f]">
      <p className="mx-auto line-clamp-2 max-w-[1380px] text-center text-[13px] leading-snug font-semibold text-balance sm:text-sm">
        NEW YEAR, NEW YOU. 25% OFF YOUR ENTIRE ORDER. CODE{" "}
        <span className="inline-block rounded-full bg-[#184a3c] px-2 py-0.5 align-middle text-xs font-bold tracking-normal text-white">
          &quot;2027&quot;
        </span>
      </p>
    </div>
  );
}
