"use client";

import { readTwclidParam, TWCLID_COOKIE, TWCLID_STORAGE } from "@/lib/x-click";
import { flushXEvents } from "@/lib/x-events";
import Script from "next/script";
import { useEffect } from "react";

const snippet = `!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');
twq('config','ro1qa');`;

export function XPixel() {
  return (
    <Script id="x-pixel" strategy="afterInteractive" onLoad={flushXEvents}>
      {snippet}
    </Script>
  );
}

/** Saves twclid from the landing URL so a later server conversion can send it. */
export function XClick() {
  useEffect(() => {
    const value = readTwclidParam(window.location.search);
    if (!value) return;
    try {
      localStorage.setItem(TWCLID_STORAGE, value);
    } catch {
      /* private mode */
    }
    document.cookie = `${TWCLID_COOKIE}=${encodeURIComponent(value)}; Path=/; Max-Age=2592000; SameSite=Lax`;
  }, []);
  return null;
}
