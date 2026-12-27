"use client";

import { usePathname } from "next/navigation";

export function PromoBanner() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin") || pathname.startsWith("/account") || pathname.startsWith("/partners")) return null;
  return (
    <div className="sale-announce">
      <span className="sale-announce-desk">
        <b>BUY 1, GET 3 FREE</b>
        <span>MIX & MATCH ANY 4 VIALS · NO CODE NEEDED · FREE EXPRESS SHIPPING OVER $200</span>
      </span>
      <span className="sale-announce-mob">
        <b>BUY 1, GET 3 FREE</b>
        <span>· MIX & MATCH ANY 4 VIALS</span>
      </span>
    </div>
  );
}
