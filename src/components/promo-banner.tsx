"use client";

import { usePathname } from "next/navigation";

export function PromoBanner() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin") || pathname.startsWith("/account") || pathname.startsWith("/partners")) return null;
  return (
    <div className="sale-announce">
      <span className="sale-announce-desk">
        <span>
          <b>50% OFF</b> Storewide Sale
        </span>
        <span className="sale-announce-dot">•</span>
        <span>No Code Needed</span>
        <span className="sale-announce-dot">•</span>
        <span>Free Express Shipping Over $200</span>
      </span>
      <span className="sale-announce-mob">
        <b>50% OFF</b> Storewide · Free Express $200+
      </span>
    </div>
  );
}
