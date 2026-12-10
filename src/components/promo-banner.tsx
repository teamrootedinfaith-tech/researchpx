"use client";

import { usePathname } from "next/navigation";

function CodePill() {
  return (
    <span className="inline-block rounded-full border-2 border-dashed border-[#031a0e] px-2 py-0.5 align-middle font-mono text-[11px] font-extrabold tracking-[0.12em] text-[#031a0e]">
      &quot;2027&quot;
    </span>
  );
}

export function PromoBanner() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin") || pathname.startsWith("/account") || pathname.startsWith("/partners")) return null;
  return (
    <div className="overflow-x-hidden bg-[#2bf28a] px-3 py-2 text-[#031a0e] sm:px-4">
      <p className="mx-auto max-w-[1380px] text-center text-[12px] leading-none font-semibold whitespace-nowrap sm:hidden">
        NEW YEAR, NEW YOU · 25% OFF · CODE <CodePill />
      </p>
      <p className="mx-auto hidden max-w-[1380px] text-center text-[13px] leading-snug font-semibold whitespace-nowrap sm:block sm:text-sm">
        NEW YEAR, NEW YOU. 25% OFF YOUR ENTIRE ORDER. CODE <CodePill />
      </p>
    </div>
  );
}
