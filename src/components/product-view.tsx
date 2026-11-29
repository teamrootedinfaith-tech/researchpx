"use client";

import { useCart } from "@/components/cart-provider";
import { ProductCard } from "@/components/product-card";
import { ProductDossier } from "@/components/product-dossier";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/catalog";
import { catalog } from "@/data/catalog";
import { certificatesForSku } from "@/data/certificates";
import { BottleImage } from "@/components/bottle-image";
import { KitThumb, PackVisual } from "@/components/pack-visual";
import { materialForm, moneyExact, relatedProducts, vialCount } from "@/lib/catalog";
import { freeShippingThreshold } from "@/lib/commerce";
import { baseSku, sellableOptions } from "@/lib/packs";
import { cadences, canSubscribe, subscribeUnitPrice, type Cadence } from "@/lib/subscribe";
import { locationSearch, locationSearchServer, replaceSearch, subscribeToLocation } from "@/lib/browser-location";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export function ProductView({ product }: { product: Product }) {
  const { requestAdd, requestSubscribe } = useCart();
  const search = useSyncExternalStore(subscribeToLocation, locationSearch, locationSearchServer);
  const requested = new URLSearchParams(search).get("sku");
  const options = sellableOptions(product);
  const requestedOption = options.find((item) => item.sku === requested);
  const packChoices = options.filter((item) => {
    const vials = vialCount(item.pack);
    return item.price != null && vials >= 1 && vials <= 3;
  });
  const option =
    packChoices.find((item) => item.sku === requested) ??
    packChoices.find((item) => item.size === requestedOption?.size && vialCount(item.pack) === 1) ??
    packChoices[0] ??
    options[0];
  const sizes = [...new Set(options.map((item) => item.size))];
  const tiers = options.filter((item) => item.size === option.size && item.price != null);
  const [showSticky, setShowSticky] = useState(false);
  const [subscribe, setSubscribe] = useState(false);
  const [cadence, setCadence] = useState<Cadence>("month");
  const atcRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const count = vialCount(option.pack);
  const lotReports = certificatesForSku(option.sku).length
    ? certificatesForSku(option.sku)
    : certificatesForSku(baseSku(option.sku));
  const comingSoon = option.image.endsWith("/image-coming-soon.webp");
  const related = relatedProducts(product);
  const diluent = product.group === "Supplies" ? undefined : catalog.find((item) => item.slug === "bacteriostatic-water");
  const singleTier = tiers.find((item) => vialCount(item.pack) === 1);
  const vialPhoto = singleTier?.image;
  const countTiers = tiers.filter((item) => {
    const vials = vialCount(item.pack);
    return vials >= 1 && vials <= 3;
  });
  const box = tiers.find((item) => vialCount(item.pack) === 10);

  function tierQuote(item: (typeof tiers)[number]) {
    if (singleTier?.price == null || item.price == null) return null;
    const vials = vialCount(item.pack);
    const compare = singleTier.price * vials;
    const saved = compare - item.price;
    if (saved <= 0.009) return { compare, saved: 0, percent: 0 };
    return { compare, saved, percent: Math.round((saved / compare) * 100) };
  }

  function choose(nextSku: string) {
    replaceSearch((params) => {
      params.set("sku", nextSku);
    });
  }

  useEffect(() => {
    const node = atcRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting), { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [option.sku]);

  const lotFile = lotReports[0]?.file;
  const popularCount = countTiers.some((item) => vialCount(item.pack) === 2) ? 2 : 3;
  const slides = [option.image];

  return (
    <article className="bg-white pb-28 text-[#14342f] md:pb-16">
      <div className="mx-auto grid w-full max-w-[1100px] items-start gap-4 px-4 pt-3 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pt-8">
        <header className="lg:col-start-2">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#4d6558]">
            <Link href="/catalog/" className="underline underline-offset-4">Catalog</Link>
            <span aria-hidden="true">/</span>
            <span>{product.group}</span>
          </nav>
          <p className="mt-3 font-mono text-[0.68rem] tracking-[0.16em] text-[#48745e] uppercase">{product.group} · RUO · 21+</p>
          <h1 className="mt-1 text-[2.4rem] leading-[0.92] font-[750] tracking-[-0.06em] text-balance sm:text-5xl">{product.name}</h1>
          <p className="mt-2 text-4xl font-semibold tabular-nums">
            {option.price == null ? "Price to be confirmed" : moneyExact(option.price)}
            {option.price != null && count > 1 && (
              <span className="ml-2 text-base font-normal text-[#4d6558]">{moneyExact(option.price / count)} / vial</span>
            )}
          </p>
          <p className="mt-1 text-base text-[#3e574c]">{product.kind}</p>
        </header>

        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <div ref={galleryRef} className="flex snap-x snap-mandatory contain-paint gap-3 overflow-x-auto" aria-label={`${product.name} photos`}>
            {slides.map((src, index) => (
              <div key={index} className="w-full shrink-0 snap-center">
                <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-[#f6f7f5]">
                  <BottleImage
                    src={src}
                    alt={index === 0 ? (comingSoon ? `${product.name}, ${option.size}. Bottle photo coming soon.` : `${product.name}, ${option.size}`) : ""}
                    sizes="(max-width: 1024px) 92vw, 540px"
                    priority={index === 0}
                    className="absolute inset-0 h-full w-full object-contain object-center p-4 drop-shadow-[0_12px_16px_rgb(20_52_47/0.12)]"
                  />
                </div>
              </div>
            ))}
          </div>
          {slides.length > 1 && (
            <div className="mt-3 flex justify-center gap-2">
              {["Vial", "Label"].map((label, index) => (
                <button
                  key={label}
                  type="button"
                  className="h-11 rounded-[6px] border border-[#cad3ca] bg-white px-4 text-sm font-semibold"
                  onClick={() => {
                    const slide = galleryRef.current?.children[index] as HTMLElement | undefined;
                    slide?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", inline: "start", block: "nearest" });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-start-2">
          {sizes.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Vial size">
              {sizes.map((size) => {
                const match = options.find((item) => item.size === size && vialCount(item.pack) === 1);
                const current = option.size === size;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={current}
                    onClick={() => match && choose(match.sku)}
                    className={`h-11 rounded-[6px] border px-4 text-sm font-semibold ${current ? "border-2 border-[#214e3c] bg-[#e8f0e5]" : "border-[#bdcbbf] bg-white"}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          )}

          {countTiers.length > 0 && vialPhoto && (
            <div className="mt-4">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#4d6558]">MORE VIALS — TAP TO ADD</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {countTiers.map((item) => {
                  const vials = vialCount(item.pack) as 1 | 2 | 3;
                  const quote = tierQuote(item);
                  const current = item.sku === option.sku;
                  return (
                    <button
                      key={`${item.sku}-pack`}
                      type="button"
                      aria-pressed={current}
                      onClick={() => choose(item.sku)}
                      className={`relative flex h-full flex-col rounded-xl border bg-[#f6f7f5] px-1.5 pt-2 pb-3 text-center ${current ? "border-2 border-[#184a3c]" : "border-[#e4e8e4]"}`}
                    >
                      {vials === popularCount && (
                        <span className="absolute top-1.5 left-1/2 z-10 -translate-x-1/2 rounded-[6px] bg-[#184a3c] px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white">Most popular</span>
                      )}
                      <span className="block aspect-square w-full overflow-hidden">
                        <PackVisual src={vialPhoto} alt="" count={vials} />
                      </span>
                      <span className="mt-2 block text-sm">{item.pack}</span>
                      <span className="mt-1 block font-semibold tabular-nums">{moneyExact(item.price ?? 0)}</span>
                      {quote && quote.saved > 0 ? (
                        <>
                          <span className="block text-xs text-[#4d6558] line-through">{moneyExact(quote.compare)}</span>
                          <span className="block text-xs text-[#4d6558]">{moneyExact((item.price ?? 0) / vials)} / vial</span>
                          <span className="mt-1 inline-block rounded-[6px] bg-[#184a3c] px-2 py-0.5 text-xs font-semibold text-white">Save {quote.percent}%</span>
                        </>
                      ) : (
                        <span className="block text-xs text-[#4d6558]">{moneyExact(item.price ?? 0)} / vial</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {option.price != null && canSubscribe(option.sku) && (
            <div className={`mt-3 min-w-0 rounded-xl border p-3 transition-colors ${subscribe ? "border-[#14342f] bg-[#f4f8f6]" : "border-[#e4e8e4] bg-white"}`}>
              <label className="flex min-w-0 cursor-pointer items-center gap-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#14342f]">
                <input
                  type="checkbox"
                  checked={subscribe}
                  onChange={(event) => setSubscribe(event.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`grid size-[18px] shrink-0 place-items-center rounded-[5px] border ${subscribe ? "border-[#14342f] bg-[#14342f] text-white" : "border-[#14342f] bg-white"}`}
                >
                  {subscribe && (
                    <svg viewBox="0 0 16 16" className="size-3">
                      <path d="M3.2 8.2 6.4 11.4 12.8 4.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#14342f]">Subscribe & Save 10%</span>
                  <span className="mt-0.5 block text-xs text-[#4d6558]">Zero commitment, cancel anytime</span>
                </span>
                <span className="shrink-0 text-right leading-tight">
                  <span className="block text-xs text-[#8aa094] line-through tabular-nums">{moneyExact(option.price)}</span>
                  <span className="block text-sm font-semibold text-[#14342f] tabular-nums">{moneyExact(subscribeUnitPrice(option.price))}</span>
                </span>
              </label>
              {subscribe && (
                <div className="mt-2.5 grid grid-cols-3 gap-1.5" role="group" aria-label="Delivery cadence">
                  {cadences.map((item) => {
                    const current = item.id === cadence;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={current}
                        onClick={() => setCadence(item.id)}
                        className={`h-9 rounded-full border px-1 text-[11px] font-semibold whitespace-nowrap sm:text-sm ${current ? "border-[#14342f] bg-white text-[#14342f]" : "border-[#d5ddd8] bg-white/70 text-[#4d6558]"}`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div ref={atcRef} className="mt-4 grid gap-2">
            {option.price == null ? (
              <Button className="h-14 w-full text-base" nativeButton={false} render={<Link href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} />}>
                Ask for price
              </Button>
            ) : (
              <Button
                type="button"
                className="h-14 w-full rounded-[6px] bg-[#184a3c] text-base font-semibold"
                onClick={() => (subscribe && canSubscribe(option.sku) ? requestSubscribe(option.sku, cadence) : requestAdd(option.sku, 1))}
              >
                {subscribe && canSubscribe(option.sku) ? `Subscribe · ${moneyExact(subscribeUnitPrice(option.price))}` : `Add to cart ${moneyExact(option.price)}`}
              </Button>
            )}
          </div>
          {box && box.price != null && vialPhoto && (
            <div className="mt-3 min-w-0 rounded-xl border border-[#d8ded5] bg-[#f6f7f5] p-3">
              <div className="flex min-w-0 items-center gap-3">
                <KitThumb src={vialPhoto} alt="" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    Box of 10
                    <span className="rounded-[6px] bg-[#184a3c] px-1.5 py-0.5 text-[10px] tracking-wide text-white">CASE PRICE</span>
                  </p>
                  <p className="mt-0.5 text-sm text-[#4d6558]">10 vials · {moneyExact(box.price / 10)} / vial</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xl font-semibold tabular-nums">{moneyExact(box.price)}</p>
                  {tierQuote(box) && tierQuote(box)!.saved > 0 && (
                    <span className="mt-1 inline-block rounded-[6px] bg-[#184a3c] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      Save {tierQuote(box)!.percent}%
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-2 text-sm leading-snug text-[#3e574c]">Same lot, one shipment, lower handling—case pricing passed directly to your lab.</p>
              <Button
                type="button"
                className="mt-3 h-12 w-full rounded-[6px] bg-[#184a3c] text-base font-semibold"
                onClick={() => requestAdd(box.sku, 1)}
              >
                Add box of 10
              </Button>
            </div>
          )}
          <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-[0.7rem] font-semibold leading-tight text-[#14342f]">
            <li className="flex flex-col items-center gap-1 rounded-[6px] bg-[#f6f7f5] px-1 py-2">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-[#184a3c]"><path fill="none" stroke="currentColor" strokeWidth="1.7" d="M7 3.5h7.5L19 8v12.5H7zM14 3.5V8h5M9 13.5l1.8 1.8L15 11" /></svg>
              Third-party COA
            </li>
            <li className="flex flex-col items-center gap-1 rounded-[6px] bg-[#f6f7f5] px-1 py-2">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-[#184a3c]"><rect x="5" y="10.5" width="14" height="9.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path fill="none" stroke="currentColor" strokeWidth="1.7" d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></svg>
              Secure checkout
            </li>
            <li className="flex flex-col items-center gap-1 rounded-[6px] bg-[#f6f7f5] px-1 py-2">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 text-[#184a3c]"><path fill="none" stroke="currentColor" strokeWidth="1.7" d="M3.5 8.5 12 4l8.5 4.5L12 13zM3.5 8.5V16L12 20.5 20.5 16V8.5" /></svg>
              Discreet packs
            </li>
          </ul>
          <p className="mt-3 text-sm leading-snug text-[#3e574c]">
            Ships in 1 business day. Free Express 2-Day Shipping on orders {moneyExact(freeShippingThreshold)}+.{" "}
            <Link href="/shipping/" className="underline underline-offset-4">
              Shipping details
            </Link>
          </p>
          {lotFile ? (
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
              <a href={lotFile} className="inline-flex min-h-11 items-center underline underline-offset-4">
                COA for this lot{lotReports.length === 1 ? ` · ${lotReports[0].lot}` : ""}
              </a>
              <Link href={`/documents/?q=${encodeURIComponent(lotReports[0]?.lot ?? product.name)}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
                COA library
              </Link>
            </p>
          ) : (
            <p className="mt-3 text-sm text-[#4d6558]">No certificate posted for this size.</p>
          )}

          <p className="mt-4 text-sm text-[#4d6558]">Research use only. Not for human or veterinary use. 21+.</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1100px] px-4 pb-8 md:px-8">
      <details className="group mt-8 border-y border-[#d8ded5]">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
          Specs
          <span aria-hidden="true" className="text-[#48745e] group-open:hidden">+</span>
          <span aria-hidden="true" className="hidden text-[#48745e] group-open:inline">–</span>
        </summary>
        <dl className="grid gap-3 pb-4 text-sm sm:grid-cols-3">
          {[
            ["Form", materialForm(product)],
            ["Size", option.size],
            ["COA lot", lotReports.length === 1 ? lotReports[0].lot : lotReports.length > 1 ? "Lots on file" : "Not posted"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[0.68rem] tracking-[0.14em] text-[#48745e] uppercase">{label}</dt>
              <dd className="mt-1 font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </details>

      <ProductDossier product={product} option={option} />

      {diluent && <DiluentCard productName={product.name} diluent={diluent} />}

      {related.length > 0 && (
        <section className="mt-14 min-w-0 overflow-x-clip" aria-labelledby="related">
          <h2 id="related" className="text-[clamp(2rem,4vw,3.25rem)] font-[750] tracking-[-0.06em]">More in {product.group.toLowerCase()}</h2>
          <div className="mt-5 flex min-w-0 snap-x snap-mandatory contain-paint gap-[14px] overflow-x-auto pb-3 lg:grid lg:grid-cols-4 lg:overflow-visible">
            {related.map((item) => (
              <div key={item.slug} className="home-lift w-[78vw] max-w-[300px] shrink-0 snap-start lg:w-auto lg:max-w-none">
                <ProductCard product={item} heading="h3" />
              </div>
            ))}
          </div>
        </section>
      )}
      </div>

      {showSticky && (
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(16,40,32,0.08)] md:hidden">
        <div className="mx-auto flex max-w-[1260px] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-[#4d6558]">
              {option.size} · {option.pack}
            </p>
            <p className="font-semibold tabular-nums">
              {option.price == null ? "Price to be confirmed" : moneyExact(subscribe && canSubscribe(option.sku) ? subscribeUnitPrice(option.price) : option.price)}
            </p>
          </div>
          {option.price == null ? (
            <Button
              className="h-11 flex-1"
              nativeButton={false}
              render={
                <Link
                  href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(
                    `${product.name} · ${option.size}`,
                  )}#inquiry`}
                />
              }
            >
              Ask for price
            </Button>
          ) : (
            <Button
              type="button"
              className="h-12 flex-1"
              onClick={() => (subscribe && canSubscribe(option.sku) ? requestSubscribe(option.sku, cadence) : requestAdd(option.sku, 1))}
            >
              {subscribe && canSubscribe(option.sku) ? "Subscribe" : "Add to cart"}
            </Button>
          )}
        </div>
      </div>
      )}
    </article>
  );
}

function DiluentCard({ productName, diluent }: { productName: string; diluent: Product }) {
  const { requestAdd } = useCart();
  const sizes = diluent.options.filter((item) => item.price != null && vialCount(item.pack) === 1);
  const [sku, setSku] = useState(sizes[0]?.sku ?? "");
  const chosen = sizes.find((item) => item.sku === sku) ?? sizes[0];
  if (!chosen || chosen.price == null) return null;

  return (
    <aside className="mt-8 min-w-0 rounded-2xl border border-[#d8ded5] bg-white p-4">
      <div className="flex min-w-0 items-start gap-3">
        <img
          src={chosen.image.includes("/images/w720/") ? chosen.image : chosen.image.replace("/images/", "/images/w720/")}
          alt=""
          width={1080}
          height={1080}
          className="aspect-square size-16 shrink-0 bg-[#f6f7f5] object-contain object-center"
          decoding="async"
          loading="lazy"
        />
        <div className="min-w-0">
          <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Also listed</p>
          <h2 className="mt-1 text-xl font-semibold">{diluent.name}</h2>
          <p className="mt-1 text-sm text-[#4d6558]">
            A separate laboratory diluent. It is not a reconstitution volume for {productName}.
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Bacteriostatic water size">
        {sizes.map((item) => {
          const current = item.sku === chosen.sku;
          return (
            <button
              key={item.sku}
              type="button"
              aria-pressed={current}
              onClick={() => setSku(item.sku)}
              className={`h-11 rounded-[6px] border px-3 text-sm font-semibold ${current ? "border-2 border-[#214e3c] bg-[#e8f0e5]" : "border-[#bdcbbf] bg-white"}`}
            >
              {item.size} · {moneyExact(item.price ?? 0)}
            </button>
          );
        })}
      </div>
      <Button
        type="button"
        className="mt-3 h-12 w-full rounded-[6px] bg-[#184a3c] text-base font-semibold"
        onClick={() => requestAdd(chosen.sku, 1)}
      >
        Add to cart · {moneyExact(chosen.price)}
      </Button>
      <Link href={`/products/${diluent.slug}/`} className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">
        View details
      </Link>
    </aside>
  );
}
