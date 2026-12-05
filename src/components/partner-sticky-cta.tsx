"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const label = "Become a ResearchPX partner";

export function PartnerStickyCta() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("partner-hero");
    const finalCta = document.getElementById("partner-final");
    const signup = document.getElementById("partner-signup");
    if (!hero) return;
    let heroOn = true;
    let finalOn = false;
    let signupOn = false;
    const update = () => setShow(!heroOn && !finalOn && !signupOn);
    const watch = (node: Element | null, set: (value: boolean) => void) => {
      if (!node) return undefined;
      const observer = new IntersectionObserver(([entry]) => {
        set(entry.isIntersecting);
        update();
      }, { threshold: 0.25 });
      observer.observe(node);
      return observer;
    };
    const observers = [watch(hero, (value) => { heroOn = value; }), watch(finalCta, (value) => { finalOn = value; }), watch(signup, (value) => { signupOn = value; })];
    return () => observers.forEach((observer) => observer?.disconnect());
  }, []);

  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#101412]/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <Link href="/partners/apply/" className="flex h-[52px] w-full items-center justify-center rounded-full bg-[#f4f6f4] text-base font-bold text-[#101412]">
        {label}
      </Link>
      <p className="mt-1 text-center text-xs text-[#d5ddd8]">Sign in. Your code is active immediately.</p>
    </div>
  );
}
