"use client";

import { useCart } from "@/components/cart-provider";
import { useCardSoldOut, useStock } from "@/components/stock-provider";
import { ProductCard } from "@/components/product-card";
import { ProductDossier } from "@/components/product-dossier";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/catalog";
import { catalog } from "@/data/catalog";
import { certificatesForSku } from "@/data/certificates";
import { BottleImage } from "@/components/bottle-image";
import { KitThumb } from "@/components/pack-visual";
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
  const [copied, setCopied] = useState(false);
  const [slide, setSlide] = useState(0);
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

  const sizeSingle = options.find((item) => item.size === option.size && vialCount(item.pack) === 1) ?? option;
  const sizePair = options.find((item) => item.size === option.size && vialCount(item.pack) === 2);
  const hiRes: Record<string, string> = {
    "PX-3-RT_10mg": "/images/w1080/PX-3-RT_10mg.webp",
    "PX-3-RT_30mg": "/images/w1080/PX-3-RT_30mg.webp",
    "PX-3-RT_10mg__x2": "/images/w1080/PX-3-RT_10mg_x2.webp",
  };
  const slides = [sizeSingle, ...(sizePair && hiRes[sizePair.sku] ? [sizePair] : [])].map((item) => ({
    src: hiRes[item.sku] ?? item.image,
    alt: `${product.name}, ${item.size}, ${item.pack}`,
  }));
  const compareDemo = process.env.NODE_ENV !== "production" && new URLSearchParams(search).get("compareDemo") === "1";
  function shownCompare(sku: string, price: number | null) {
    const saved = stock.compareAt(sku);
    if (saved != null) return saved;
    if (compareDemo && price != null) return Math.round((price * 100) / 0.75);
    return null;
  }

  const selling = listed(option.sku, option.price);
  const subscribed = selling != null && subscribe && canSubscribe(option.sku);
  const displayPrice = selling == null ? null : subscribed ? subscribeUnitPrice(selling) : selling;
  const compareCents = shownCompare(option.sku, selling);
  const compareDollars = compareCents != null ? compareCents / 100 : null;
  const saveDollars = displayPrice != null && compareDollars != null && compareDollars > displayPrice + 0.009 ? compareDollars - displayPrice : null;

  return (
    <article className="pdp-page bg-[#efeee9] pb-8 text-[#0d0d0d] md:pb-16">
      <div className="mx-auto grid w-full max-w-[1100px] items-start gap-4 px-4 pt-3 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-4 lg:px-8 lg:pt-8">
        <nav aria-label="Breadcrumb" className="order-1 flex flex-wrap items-center gap-2 text-sm text-[#4d6558] lg:order-none lg:col-start-2 lg:row-start-1">
          <Link href="/catalog/" className="underline underline-offset-4">Catalog</Link>
          <span aria-hidden="true">/</span>
          <span>{product.group}</span>
        </nav>

        <div className="order-2 max-lg:-mx-4 lg:order-none lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <div className="relative overflow-hidden border-y border-[#dcdcd8] bg-[#fafaf8] lg:rounded-[26px] lg:border">
            <div
              ref={galleryRef}
              className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              aria-label={`${product.name} photos`}
              onScroll={(event) => {
                const el = event.currentTarget;
                const next = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1));
                setSlide(next);
              }}
            >
              {slides.map((item, index) => (
                <div key={item.src} className="relative aspect-square w-full shrink-0 snap-center">
                  {item.src.includes("/images/w1080/") ? (
                    <img
                      src={item.src}
                      alt={index === 0 && comingSoon ? `${product.name}, ${option.size}. Bottle photo coming soon.` : item.alt}
                      width={1080}
                      height={1080}
                      decoding="async"
                      fetchPriority={index === 0 ? "high" : "auto"}
                      className="absolute inset-0 h-full w-full object-contain object-center"
                    />
                  ) : (
                    <BottleImage
                      src={item.src}
                      alt={index === 0 && comingSoon ? `${product.name}, ${option.size}. Bottle photo coming soon.` : item.alt}
                      sizes="(max-width: 1024px) 100vw, 540px"
                      priority={index === 0}
                      className="absolute inset-0 h-full w-full object-contain object-center"
                    />
                  )}
                </div>
              ))}
            </div>
            <span className="absolute top-4 left-4 rounded-full bg-[#2bf28a] px-3 py-1.5 font-mono text-[11px] font-bold tracking-[0.08em] text-[#031a0e] uppercase">99% Purity</span>
            <div className="absolute bottom-3 left-0 flex w-full justify-center gap-1.5" aria-hidden="true">
              {slides.map((item, index) => (
                <i key={item.src} className={`size-2 rounded-full ${index === slide ? "bg-[#087a43]" : "bg-[#b9b9b3]"}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="order-3 text-left lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-2">
          <h1 className="text-[3.25rem] leading-[0.9] font-black uppercase sm:text-6xl">{product.name}</h1>
          <p className="mt-2 font-mono text-xs font-bold tracking-[0.12em] text-[#2c2f2d] uppercase">8x tested · 99%+ · COA</p>
          <p className="mt-3 flex flex-nowrap items-baseline gap-2">
            {displayPrice == null ? (
              <span className="text-4xl font-black text-[#087a43]">Price to be confirmed</span>
            ) : (
              <>
                <b className="text-4xl font-black tracking-tight text-[#087a43]">{moneyExact(displayPrice)}</b>
                {saveDollars != null && compareDollars != null ? (
                  <>
                    <s className="text-base font-semibold text-[#55585a]">{moneyExact(compareDollars)}</s>
                    <em className="rounded-full bg-[#2bf28a] px-2 py-1 text-[11px] font-extrabold text-[#031a0e] not-italic">Save {moneyExact(saveDollars)}</em>
                  </>
                ) : null}
              </>
            )}
          </p>

          {sizes.length > 0 && (
            <div className="mt-4">
              <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#55585a] uppercase">Size</p>
              <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Vial size">
              {sizes.map((size) => {
                const match = options.find((item) => item.size === size && vialCount(item.pack) === 1);
                const current = option.size === size;
                const unavailable = Boolean(match && stock.outOfStock(match.sku));
                const each = match ? listed(match.sku, match.price) : null;
                return (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={current}
                    onClick={() => match && choose(match.sku)}
                    className={`flex min-h-[52px] flex-col items-center justify-center rounded-[14px] border bg-[#fafaf8] px-2 py-1.5 ${current ? "border-2 border-[#087a43] bg-[#2bf28a]/16" : "border-[#c9c9c3]"}`}
                  >
                    <b className="text-[17px] leading-tight font-extrabold">{size}</b>
                    <small className="text-[11.5px] text-[#55585a]">{each == null ? "Price to be confirmed" : `${moneyExact(each)} / vial`}</small>
                    {unavailable ? <span className="text-[11px] font-semibold text-[#8a3b32]">Out of stock</span> : null}
                  </button>
                );
              })}
              </div>
            </div>
          )}

          {countTiers.length > 0 && (
            <div className="mt-4">
              <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#55585a] uppercase">Quantity</p>
              <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Number of vials">
                {countTiers.map((item) => {
                  const vials = vialCount(item.pack);
                  const packTotal = listed(item.sku, item.price);
                  const singleTotal = sizeSingle.price == null ? null : (listed(sizeSingle.sku, sizeSingle.price) ?? 0) * vials;
                  const saved = packTotal != null && singleTotal != null ? singleTotal - packTotal : 0;
                  const current = item.sku === option.sku;
                  const per = packTotal == null ? null : packTotal / vials;
                  return (
                    <button
                      key={item.sku}
                      type="button"
                      aria-pressed={current}
                      onClick={() => choose(item.sku)}
                      className={`flex min-h-20 flex-col items-center justify-center rounded-[14px] border bg-[#fafaf8] px-1 py-2 text-center ${current ? "border-2 border-[#087a43] bg-[#2bf28a]/16" : "border-[#c9c9c3]"}`}
                    >
                      <b className="text-[13px] font-bold">{item.pack}</b>
                      <strong className={`text-[22px] leading-none font-black ${current ? "text-[#087a43]" : ""}`}>{per == null ? "—" : moneyExact(per)}</strong>
                      <small className="text-[11.5px] leading-tight text-[#55585a]">per vial{saved > 0.009 ? ` · save ${moneyExact(saved)}` : ""}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {selling != null && (
            <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Purchase type">
              <button type="button" aria-pressed={!subscribe} onClick={() => setSubscribe(false)} className={`flex min-h-[52px] items-center gap-2 rounded-[14px] border bg-[#fafaf8] px-2.5 py-2 text-left ${!subscribe ? "border-2 border-[#087a43] bg-[#2bf28a]/16" : "border-[#c9c9c3]"}`}>
                <span className={`size-5 shrink-0 rounded-full border-2 ${!subscribe ? "border-[#087a43] bg-[radial-gradient(circle,#087a43_45%,transparent_50%)]" : "border-[#c9c9c3]"}`} />
                <span><b className="block text-[13.5px] font-extrabold">One-time</b><small className="text-xs text-[#55585a]">{moneyExact(selling)}</small></span>
              </button>
              {canSubscribe(option.sku) ? (
                <button type="button" aria-pressed={subscribe} onClick={() => setSubscribe(true)} className={`relative flex min-h-[52px] items-center gap-2 rounded-[14px] border bg-[#fafaf8] px-2.5 py-2 text-left ${subscribe ? "border-2 border-[#087a43] bg-[#2bf28a]/16" : "border-[#c9c9c3]"}`}>
                  {selling - subscribeUnitPrice(selling) > 0.009 ? <i className="absolute -top-2 right-2 rounded-full bg-[#2bf28a] px-2 py-0.5 font-mono text-[9px] font-extrabold tracking-wide text-[#031a0e] not-italic">Save {moneyExact(selling - subscribeUnitPrice(selling))}</i> : null}
                  <span className={`size-5 shrink-0 rounded-full border-2 ${subscribe ? "border-[#087a43] bg-[radial-gradient(circle,#087a43_45%,transparent_50%)]" : "border-[#c9c9c3]"}`} />
                  <span className="min-w-0"><b className="block text-[13.5px] leading-tight font-extrabold">Subscribe & save</b><small className="text-xs text-[#55585a]">{moneyExact(subscribeUnitPrice(selling))} · {cadenceLabel(cadence).toLowerCase()}</small></span>
                </button>
              ) : null}
            </div>
          )}

          <button
            type="button"
            className="mt-2.5 flex min-h-[42px] w-full items-center gap-2 rounded-xl border-[1.5px] border-dashed border-[#087a43] bg-[#fafaf8] px-3 py-1 text-left"
            onClick={() => {
              navigator.clipboard?.writeText("2027").then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              }).catch(() => undefined);
            }}
          >
            <b className="font-black text-[#087a43]">25% OFF</b>
            <span className="min-w-0 truncate text-[12.5px] text-[#2c2f2d]">your entire order</span>
            <i className="ml-auto rounded-lg bg-[#2bf28a] px-2 py-1.5 font-mono text-[10px] font-extrabold tracking-wide text-[#031a0e] not-italic">{copied ? "Copied" : "Tap to copy · 2027"}</i>
          </button>
          <div className="mt-2.5">
            {displayPrice == null ? (
              <Button className="h-12 w-full rounded-2xl text-base" nativeButton={false} render={<Link href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} />}>
                Ask for price
              </Button>
            ) : (
              <BuyButton
                sku={option.sku}
                label={`Add to cart · ${moneyExact(displayPrice)}`}
                className="h-[58px] w-full rounded-2xl bg-[#2bf28a] text-[19px] font-extrabold text-[#031a0e]"
                onClick={() => (subscribed ? requestSubscribe(option.sku, cadence) : requestAdd(option.sku, 1))}
              />
            )}
            {stockNotice ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{stockNotice}</p> : null}
          </div>
          <ul className="mt-3 grid gap-1.5 text-sm font-semibold text-[#2c2f2d]">
            <li className="flex items-center gap-2"><span className="text-[#087a43]" aria-hidden="true">✓</span>Ships within 24 hours · Tracked</li>
            <li className="flex items-center gap-2"><span className="text-[#087a43]" aria-hidden="true">✓</span>COA for every product</li>
            <li className="flex items-center gap-2"><span className="text-[#087a43]" aria-hidden="true">✓</span>Secure checkout with Stripe</li>
          </ul>
          <p className="mt-2 font-mono text-[11px] tracking-[0.12em] text-[#55585a] uppercase">For research use only · 21+</p>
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
                  {tierQuote(box) && tierQuote(box)!.saved > 0.009 && (
                    <span className="mt-1 inline-block rounded-full bg-[#2bf28a] px-1.5 py-0.5 text-[10px] font-extrabold text-[#031a0e]">
                      Save {moneyExact(tierQuote(box)!.saved)}
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-2 text-sm leading-snug text-[#3e574c]">Same lot, one shipment, lower handling—case pricing passed directly to your lab.</p>
              <BuyButton sku={box.sku} label="Add box of 10" className="mt-3 h-12 w-full rounded-[6px] bg-[#184a3c] text-base font-semibold" onClick={() => requestAdd(box.sku, 1)} />
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1100px] px-4 pb-8 md:px-8">
      <section className="mt-8" aria-label="Certificate of Analysis illustration">
        <CoaReportCard />
        {lotReports.length > 0 ? (
          <a href={lotReports.length === 1 ? lotReports[0].file : `/documents/?q=${encodeURIComponent(lotReports[0]?.lot ?? product.name)}`} className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#2bf28a] px-6 text-base font-extrabold text-[#031a0e] md:w-auto">
            {lotReports.length === 1 && (lotReports[0].file === "/coas/px-3-rt.pdf" || lotReports[0].file === "/coas/px-2-tz.pdf") ? "Open the COA" : "Open the COA for this size"}
          </a>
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
            ["COA lot", lotReports.length === 1 ? lotReports[0].lot : lotReports.length > 1 ? "Lots on file" : "Not posted"],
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
