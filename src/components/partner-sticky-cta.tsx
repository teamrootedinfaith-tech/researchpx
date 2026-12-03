"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function PartnerStickyCta() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("partner-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setShow(!entry.isIntersecting), { threshold: 0.2 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#d5e0da] bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <Link href="/partners/apply/" className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white">
        Become a partner
      </Link>
      <p className="mt-1 text-center text-xs text-[#4d6558]">Free · Approved instantly</p>
    </div>
  );
}
