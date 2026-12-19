"use client";

import { useCart, useCartHydrated } from "@/components/cart-provider";
import { getOption } from "@/lib/catalog";
import { subscribeUnitPrice } from "@/lib/subscribe";
import { flushTikTok, TIKTOK_PIXEL_ID, trackInitiateCheckout, trackTikTokPage } from "@/lib/tiktok";
import { trackXInitiateCheckout } from "@/lib/x-events";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";

let trackedPath: string | null = null;

const snippet = `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};ttq.load(${JSON.stringify(TIKTOK_PIXEL_ID)});ttq.page();}(window,document,"ttq");`;

export function TikTokPixel() {
  const pathname = usePathname();

  useEffect(() => {
    if (trackedPath === pathname) return;
    const first = trackedPath === null;
    trackedPath = pathname;
    if (first) return;
    trackTikTokPage();
  }, [pathname]);

  return (
    <Script id="tiktok-pixel" strategy="afterInteractive" onLoad={flushTikTok}>
      {snippet}
    </Script>
  );
}

/** Fires once the cart has hydrated on /checkout/. Does not read contact fields. */
export function useTikTokCheckout() {
  const { bag, subscriptions, subtotal } = useCart();
  const hydrated = useCartHydrated();
  const sent = useRef(false);

  useEffect(() => {
    if (!hydrated || sent.current) return;
    sent.current = true;
    const lines = [];
    for (const [sku, quantity] of Object.entries(bag)) {
      const match = getOption(sku);
      if (!match) continue;
      lines.push({ slug: match.product.slug, name: match.product.name, quantity, price: match.option.price });
    }
    for (const line of subscriptions) {
      const match = getOption(line.sku);
      if (!match || match.option.price == null) continue;
      lines.push({
        slug: match.product.slug,
        name: match.product.name,
        quantity: line.quantity,
        price: subscribeUnitPrice(match.option.price),
      });
    }
    trackInitiateCheckout(lines, subtotal);
    trackXInitiateCheckout(subtotal);
  }, [hydrated, bag, subscriptions, subtotal]);
}
