"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const label = "Claim your partner code";

export function PartnerStickyCta() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("partner-hero");
    const finalCta = document.getElementById("partner-final");
    if (!hero || !finalCta) return;
    const update = () => {
      const heroBottom = hero.getBoundingClientRect().bottom;
      const button = finalCta.querySelector("a") ?? finalCta;
      const box = button.getBoundingClientRect();
      const barTop = window.innerHeight - 120;
      const overlapsBar = box.bottom > barTop && box.top < window.innerHeight;
      const passed = box.bottom < 64;
      setShow(heroBottom < 72 && !overlapsBar && !passed);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#e3ebe6] bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgb(20_52_47/0.08)] backdrop-blur md:hidden">
      <Link href="/partners/apply/" className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white">
        {label}
      </Link>
      <p className="mt-1 text-center text-xs text-[#3e574c]">Sign in. Your code is active immediately.</p>
    </div>
  );
}
