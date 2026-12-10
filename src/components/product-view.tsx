"use client";

import { useCart } from "@/components/cart-provider";
import { useCardSoldOut, useStock } from "@/components/stock-provider";
import { ProductCard } from "@/components/product-card";
import { ProductDossier } from "@/components/product-dossier";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/catalog";
import { catalog } from "@/data/catalog";
import { certificatesForSku, coaTestedLabel } from "@/data/certificates";
import { BottleImage } from "@/components/bottle-image";
import { KitThumb, PackVisual } from "@/components/pack-visual";
import { materialForm, moneyExact, relatedProducts, vialCount } from "@/lib/catalog";
import { baseSku, sellableOptions } from "@/lib/packs";
import { cadenceLabel, canSubscribe, subscribeDiscount, subscribeUnitPrice, type Cadence } from "@/lib/subscribe";
import { locationSearch, locationSearchServer, replaceSearch, subscribeToLocation } from "@/lib/browser-location";
import { trackViewContent } from "@/lib/tiktok";
import { stockLabel } from "@/lib/stock-label";
import { ComparePrice } from "@/components/compare-price";
import { CoaReportCard } from "@/components/coa-report-card";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export function ProductView({ product }: { product: Product }) {
  const { requestAdd, requestSubscribe, stockNotice } = useCart();
  const stock = useStock();
  const listed = (sku: string, code: number | null) => stock.priceOf(sku, code);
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
  const [subscribe, setSubscribe] = useState(false);
  const [cadence] = useState<Cadence>("month");
  const galleryRef = useRef<HTMLDivElement>(null);
  const count = vialCount(option.pack);
  const lotReports = certificatesForSku(option.sku).length
    ? certificatesForSku(option.sku)
    : certificatesForSku(baseSku(option.sku));
  const comingSoon = option.image.endsWith("/image-coming-soon.webp");
  const related = relatedProducts(product);
  const diluent = product.group === "Supplies" ? undefined : catalog.find((item) => item.slug === "px-h20");
  const singleTier = tiers.find((item) => vialCount(item.pack) === 1);
  const vialPhoto = singleTier?.image;
  const countTiers = tiers.filter((item) => {
    const vials = vialCount(item.pack);
    return vials >= 1 && vials <= 3;
  });
  const box = tiers.find((item) => vialCount(item.pack) === 10);

  function tierQuote(item: (typeof tiers)[number]) {
    if (singleTier?.price == null || item.price == null) return null;
    const singlePrice = listed(singleTier.sku, singleTier.price);
    const itemPrice = listed(item.sku, item.price);
    if (singlePrice == null || itemPrice == null) return null;
    const vials = vialCount(item.pack);
    const compare = singlePrice * vials;
    const saved = compare - itemPrice;
    if (saved <= 0.009) return { compare, saved: 0, percent: 0 };
    return { compare, saved, percent: Math.round((saved / compare) * 100) };
  }

  function choose(nextSku: string) {
    replaceSearch((params) => {
      params.set("sku", nextSku);
    });
  }

  useEffect(() => {
    trackViewContent({ slug: product.slug, name: product.name, price: listed(option.sku, option.price) });
  }, [option.price, option.sku, product.name, product.slug]);

  const popularCount = countTiers.some((item) => vialCount(item.pack) === 2) ? 2 : 3;
  const slides = [option.image];
  const compareDemo = process.env.NODE_ENV !== "production" && new URLSearchParams(search).get("compareDemo") === "1";
  function shownCompare(sku: string, price: number | null) {
    const saved = stock.compareAt(sku);
    if (saved != null) return saved;
    if (compareDemo && price != null) return Math.round((price * 100) / 0.75);
    return null;
  }

  return (
    <article className="pdp-page bg-[#0a0a0a] pb-8 text-white md:pb-16">
      <div className="mx-auto grid w-full max-w-[1100px] items-start gap-4 px-4 pt-3 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-4 lg:px-8 lg:pt-8">
        <nav aria-label="Breadcrumb" className="order-1 flex flex-wrap items-center gap-2 text-sm text-[#4d6558] lg:order-none lg:col-start-2 lg:row-start-1">
          <Link href="/catalog/" className="underline underline-offset-4">Catalog</Link>
          <span aria-hidden="true">/</span>
          <span>{product.group}</span>
        </nav>

        <div className="order-2 lg:order-none lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <div ref={galleryRef} className="flex snap-x snap-mandatory contain-paint gap-3 overflow-x-auto" aria-label={`${product.name} photos`}>
            {slides.map((src, index) => (
              <div key={index} className="w-full shrink-0 snap-center">
                <div className="gal-frame relative aspect-square w-full overflow-hidden rounded-[22px] border border-white/12 bg-[#141414]">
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
          <div className="gal-dots mt-2 flex justify-center gap-2" aria-hidden="true">
            {slides.map((_, index) => (
              <i key={index} className={`size-2 rounded-full ${index === 0 ? "bg-[#2bf28a]" : "bg-white/30"}`} />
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

        <header className="order-3 text-left lg:order-none lg:col-start-2 lg:row-start-2">
          <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#2bf28a] uppercase">{product.group}</p>
          <h1 className="mt-1 text-[3.25rem] leading-[0.9] font-black uppercase sm:text-6xl">{product.name}</h1>
          <p className="mt-2 font-mono text-xs font-bold tracking-[0.12em] text-[#a3a8a5] uppercase">8x tested · 99%+ · COA</p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3 text-4xl font-semibold tabular-nums">
            {option.price == null ? "Price to be confirmed" : <ComparePrice price={listed(option.sku, option.price) ?? option.price} compareCents={shownCompare(option.sku, listed(option.sku, option.price))} />}
            {option.price != null && (
              <span className="text-base font-normal text-[#a3a8a5]">{option.size} · {moneyExact((listed(option.sku, option.price) ?? option.price) / Math.max(count, 1))} / vial</span>
            )}
          </p>
        </header>

        <div className="order-4 lg:order-none lg:col-start-2 lg:row-start-3">
          {sizes.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#4d6558]">SELECT YOUR VIAL SIZE</p>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Vial size">
              {sizes.map((size) => {
                const match = options.find((item) => item.size === size && vialCount(item.pack) === 1);
                const current = option.size === size;
                const unavailable = Boolean(match && stock.outOfStock(match.sku));
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={current}
                    onClick={() => match && choose(match.sku)}
                    className={`min-h-11 rounded-[6px] border px-4 py-1 text-sm font-semibold ${current ? "border-2 border-[#214e3c] bg-[#e8f0e5]" : "border-[#bdcbbf] bg-white"}`}
                  >
                    {size}
                    {unavailable ? <span className="mt-0.5 block text-[11px] font-semibold text-[#8a3b32]">Out of stock</span> : null}
                  </button>
                );
              })}
              </div>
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
                      <span className="mt-1 block font-semibold tabular-nums">{item.price != null ? <ComparePrice price={listed(item.sku, item.price) ?? item.price} compareCents={shownCompare(item.sku, listed(item.sku, item.price))} /> : moneyExact(0)}</span>
                      {quote && quote.saved > 0 ? (
                        <>
                          <span className="block text-xs text-[#4d6558] line-through">{moneyExact(quote.compare)}</span>
                          <span className="block text-xs text-[#4d6558]">{moneyExact((listed(item.sku, item.price) ?? 0) / vials)} / vial</span>
                          <span className="mt-1 inline-block rounded-[6px] bg-[#184a3c] px-2 py-0.5 text-xs font-semibold text-white">Save {quote.percent}%</span>
                        </>
                      ) : (
                        <span className="block text-xs text-[#4d6558]">{moneyExact(listed(item.sku, item.price) ?? 0)} / vial</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {option.price != null && canSubscribe(option.sku) && (
            <label className={`mt-4 flex min-w-0 cursor-pointer items-center gap-3 rounded-[18px] border p-3 ${subscribe ? "border-[#184a3c] bg-[#e7f3ea]" : "border-[#d5e0da] bg-white"}`}>
              <input
                type="checkbox"
                className="size-4 shrink-0 accent-[#184a3c]"
                checked={subscribe}
                onChange={(event) => setSubscribe(event.target.checked)}
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">Subscribe & Save {Math.round(subscribeDiscount * 100)}%</span>
                <span className="block text-xs text-[#4d6558]">{cadenceLabel(cadence)}</span>
              </span>
              <span className="shrink-0 text-sm font-bold tabular-nums">{moneyExact(subscribeUnitPrice(listed(option.sku, option.price) ?? option.price))}</span>
            </label>
          )}

          <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#2bf28a] px-3 py-2 text-sm font-extrabold text-[#2bf28a]">
            <span>25% OFF <span className="font-semibold text-[#a3a8a5]">your entire order</span></span>
            <span className="font-mono text-xs tracking-[0.12em]">CODE “2027”</span>
          </p>
          <div className="mt-2">
            {option.price == null ? (
              <Button className="h-12 w-full rounded-full text-base" nativeButton={false} render={<Link href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} />}>
                Ask for price
              </Button>
            ) : (
              <BuyButton
                sku={option.sku}
                label={subscribe && canSubscribe(option.sku) ? `Subscribe · ${moneyExact(subscribeUnitPrice(listed(option.sku, option.price) ?? option.price))}` : `Add to cart · ${moneyExact(listed(option.sku, option.price) ?? option.price)}`}
                onClick={() => (subscribe && canSubscribe(option.sku) ? requestSubscribe(option.sku, cadence) : requestAdd(option.sku, 1))}
              />
            )}
            {stockNotice ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{stockNotice}</p> : null}
          </div>
          <ul className="clean-list mt-3 border-y border-white/12 text-[15px] font-semibold text-[#e6e8e7]">
            {[
              ["99%+", "purity"],
              ["8x", "tested"],
              ["COA", "for every product"],
              ["Ships within 24 hours", ""],
            ].map(([strong, rest]) => (
              <li key={strong} className="flex min-h-12 items-center gap-3 border-t border-white/12 px-1 first:border-t-0">
                <span className="text-[#2bf28a]" aria-hidden="true">✓</span>
                <span>{rest ? <><b className="font-extrabold text-white">{strong}</b> {rest}</> : <b className="font-extrabold text-white">{strong}</b>}</span>
              </li>
            ))}
          </ul>
          {box && box.price != null && vialPhoto && (
            <div className="mt-3 min-w-0 rounded-xl border border-[#d8ded5] bg-[#f6f7f5] p-3">
              <div className="flex min-w-0 items-center gap-3">
                <KitThumb src={vialPhoto} alt="" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    Box of 10
                    <span className="rounded-[6px] bg-[#184a3c] px-1.5 py-0.5 text-[10px] tracking-wide text-white">CASE PRICE</span>
                  </p>
                  <p className="mt-0.5 text-sm text-[#4d6558]">10 vials · {moneyExact((listed(box.sku, box.price) ?? box.price) / 10)} / vial</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xl font-semibold tabular-nums"><ComparePrice price={listed(box.sku, box.price) ?? box.price} compareCents={shownCompare(box.sku, listed(box.sku, box.price))} /></p>
                  {tierQuote(box) && tierQuote(box)!.saved > 0 && (
                    <span className="mt-1 inline-block rounded-[6px] bg-[#184a3c] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      Save {tierQuote(box)!.percent}%
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-2 text-sm leading-snug text-[#3e574c]">Same lot, one shipment, lower handling—case pricing passed directly to your lab.</p>
              <BuyButton sku={box.sku} label="Add box of 10" className="mt-3 h-12 w-full rounded-[6px] bg-[#184a3c] text-base font-semibold" onClick={() => requestAdd(box.sku, 1)} />
            </div>
          )}
          <ul className="desk-proof mt-4 grid-cols-1 gap-2 text-center text-sm font-semibold leading-tight md:grid-cols-3">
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
              For Research Use Only
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1100px] px-4 pb-8 md:px-8">
      <section className="mt-8" aria-label="Certificate of Analysis illustration">
        <CoaReportCard />
        {lotReports.length > 0 ? (
          <div className="mt-4">
            <a href={lotReports.length === 1 ? lotReports[0].file : `/documents/?q=${encodeURIComponent(lotReports[0]?.lot ?? product.name)}`} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#2bf28a] px-6 text-base font-extrabold text-[#031a0e] md:w-auto">
              {lotReports[0]?.testedSize ? "Open the COA" : "Open the COA for this size"}
            </a>
            {lotReports[0]?.testedSize ? <p className="mt-2 text-sm font-semibold text-[#d7dad8]">{coaTestedLabel(lotReports[0])}</p> : null}
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-white/25 px-4 py-3 text-sm font-semibold">COA: not on file</p>
        )}
      </section>
      <ProductDossier product={product} option={option} />

      <details className="group mt-8 border-y border-white/12">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between py-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
          Specs
          <span aria-hidden="true" className="text-[#48745e] group-open:hidden">+</span>
          <span aria-hidden="true" className="hidden text-[#48745e] group-open:inline">–</span>
        </summary>
        <dl className="grid gap-3 pb-4 text-sm sm:grid-cols-3">
          {[
            ["Form", materialForm(product)],
            ["Size", option.size],
            ["COA lot", lotReports.length === 1 ? (lotReports[0].testedSize ? coaTestedLabel(lotReports[0]) : lotReports[0].lot) : lotReports.length > 1 ? "Lots on file" : "Not posted"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[0.68rem] tracking-[0.14em] text-[#48745e] uppercase">{label}</dt>
              <dd className="mt-1 font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </details>

      {related.length > 0 && (
        <section className="mt-14 min-w-0 overflow-x-clip" aria-labelledby="related">
          <h2 id="related" className="text-2xl font-bold tracking-tight">Also in the catalog.</h2>
          <p className="mt-2 text-base text-[#a3a8a5]">Other vials you can add to this order.</p>
          <div className="mt-5 grid min-w-0 grid-cols-2 gap-3 md:flex md:snap-x md:gap-[14px] md:overflow-x-auto md:pb-3 lg:grid lg:grid-cols-4 lg:overflow-visible">
            {related.map((item) => (
              <div key={item.slug} className="min-w-0 md:w-[78vw] md:max-w-[300px] md:shrink-0 md:snap-start lg:w-auto lg:max-w-none">
                <RelatedCard product={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {diluent && <DiluentCard productName={product.name} diluent={diluent} />}
      </div>
    </article>
  );
}

function DiluentCard({ productName, diluent }: { productName: string; diluent: Product }) {
  const { requestAdd } = useCart();
  const stock = useStock();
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
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="PX H20 size">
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
              {item.size} · {moneyExact(stock.priceOf(item.sku, item.price) ?? 0)}
            </button>
          );
        })}
      </div>
      <BuyButton sku={chosen.sku} label={`Add to cart · ${moneyExact(stock.priceOf(chosen.sku, chosen.price) ?? chosen.price)}`} className="mt-3 h-12 w-full rounded-[6px] bg-[#184a3c] text-base font-semibold" onClick={() => requestAdd(chosen.sku, 1)} />
      <Link href={`/products/${diluent.slug}/`} className="mt-2 inline-flex min-h-11 items-center text-sm underline underline-offset-4">
        View details
      </Link>
    </aside>
  );
}

function BuyButton({ sku, label, onClick, className = "h-12 w-full rounded-full bg-[#184a3c] text-base font-bold" }: { sku: string; label: string; onClick: () => void; className?: string }) {
  const stock = useStock();
  const problem = stock.ready ? stock.issue([{ sku, quantity: 1, label: stockLabel(sku) }]) : null;
  const text = !stock.ready ? label : stock.outOfStock(sku) ? "Out of stock" : problem ? problem : label;
  return (
    <Button type="button" className={className} disabled={!stock.ready || problem != null} onClick={onClick}>
      {text}
    </Button>
  );
}

function RelatedCard({ product }: { product: Product }) {
  const soldOut = useCardSoldOut(product);
  const stock = useStock();
  return <ProductCard product={product} heading="h3" soldOut={soldOut} priceCents={stock.prices} compareAt={stock.compareMap} />;
}
