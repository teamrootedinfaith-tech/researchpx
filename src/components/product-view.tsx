"use client";

import { useCart } from "@/components/cart-provider";
import { useCardSoldOut, useStock } from "@/components/stock-provider";
import { ProductCard } from "@/components/product-card";
import { ProductDossier } from "@/components/product-dossier";
import { Button } from "@/components/ui/button";
import type { Product } from "@/data/catalog";
import { catalog } from "@/data/catalog";
import type { CoaPeek } from "@/lib/coa-public";
import { BottleImage } from "@/components/bottle-image";
import { materialForm, moneyExact, vialCount } from "@/lib/catalog";
import { baseSku, sellableOptions } from "@/lib/packs";
import { cadenceLabel, canSubscribe, subscribeDiscount, subscribeUnitPrice, type Cadence } from "@/lib/subscribe";
import { locationSearch, locationSearchServer, replaceSearch, subscribeToLocation } from "@/lib/browser-location";
import { trackViewContent } from "@/lib/tiktok";
import { trackXContentView } from "@/lib/x-events";
import { stockLabel } from "@/lib/stock-label";
import { CoaPreview } from "@/components/coa-preview";
import { ComparePrice } from "@/components/compare-price";
import { VialArt, hasStudioVial, salePercentFor, vialPhoto } from "@/components/vial-art";
import { resolveCompareCents } from "@/lib/compare-at";
import { isStocked, stockedPurity } from "@/lib/stocked";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export function ProductView({ product, coaBySku = {} }: { product: Product; coaBySku?: Record<string, CoaPeek> }) {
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
  const [coaOpen, setCoaOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const [cadence] = useState<Cadence>("month");
  const galleryRef = useRef<HTMLDivElement>(null);
  const count = vialCount(option.pack);
  const peek = coaBySku[option.sku] ?? coaBySku[baseSku(option.sku)] ?? null;
  const comingSoon = option.image.endsWith("/image-coming-soon.webp");
  const related = catalog.filter((item) => {
    if (!isStocked(item.slug) || item.slug === product.slug || item.slug === "px-h20") return false;
    const sku = item.options.find((option) => vialCount(option.pack) === 1)?.sku;
    return sku ? !stock.outOfStock(sku) : false;
  }).slice(0, 4);
  const diluent = product.group === "Supplies" ? undefined : catalog.find((item) => item.slug === "px-h20");
  const countTiers = tiers.filter((item) => {
    const vials = vialCount(item.pack);
    return vials >= 1 && vials <= 3;
  });
  function choose(nextSku: string) {
    replaceSearch((params) => {
      params.set("sku", nextSku);
    });
  }

  useEffect(() => {
    const viewed = { slug: product.slug, name: product.name, price: listed(option.sku, option.price) };
    trackViewContent(viewed);
    trackXContentView(viewed);
  }, [option.price, option.sku, product.name, product.slug]);

  const sizeSingle = options.find((item) => item.size === option.size && vialCount(item.pack) === 1) ?? option;
  const sizePair = options.find((item) => item.size === option.size && vialCount(item.pack) === 2);
  const hiRes: Record<string, string> = {
    "PX-3-RT_10mg": "/images/w1080/PX-3-RT_10mg.webp",
    "PX-3-RT_30mg": "/images/w1080/PX-3-RT_30mg.webp",
    "PX-3-RT_10mg__x2": "/images/w1080/PX-3-RT_10mg_x2.webp",
  };
  const slides = hasStudioVial(product.slug)
    ? []
    : [sizeSingle, ...(sizePair && hiRes[sizePair.sku] ? [sizePair] : [])].map((item) => ({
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
  const base = baseSku(option.sku);
  const baseOption = options.find((item) => item.sku === base) ?? sizeSingle;
  const basePrice = listed(baseOption.sku, baseOption.price);
  const chargedCompare = selling == null ? null : resolveCompareCents({
    price: selling,
    compareAtCents: stock.compareAt(option.sku),
    basePrice,
    baseCompareAtCents: stock.compareAt(sizeSingle.sku),
    units: vialCount(option.pack),
  });
  const subscribed = selling != null && subscribe && canSubscribe(option.sku);
  const displayPrice = selling == null ? null : subscribed ? subscribeUnitPrice(selling) : selling;
  const compareCents = shownCompare(option.sku, selling);
  const compareDollars = compareCents != null ? compareCents / 100 : null;
  const saveDollars = displayPrice != null && compareDollars != null && compareDollars > displayPrice + 0.009 ? compareDollars - displayPrice : null;

  return (
    <article className="pdp-page bg-white pb-8 text-[#0e1712] md:pb-16">
      <div className="mx-auto grid w-full max-w-[1100px] items-start gap-4 px-4 pt-3 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-4 lg:px-8 lg:pt-8">
        <nav aria-label="Breadcrumb" className="order-1 flex flex-wrap items-center gap-2 text-sm text-[#4d6558] lg:order-none lg:col-start-2 lg:row-start-1">
          <Link href="/catalog/" className="underline underline-offset-4">Catalog</Link>
          <span aria-hidden="true">/</span>
          <span>{product.group}</span>
        </nav>

        <div className="order-2 max-lg:-mx-4 lg:order-none lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <div className="relative border-y border-[#e6e1d8] bg-[#e2f0e8] lg:border">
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
              <div className="relative aspect-square w-full shrink-0 snap-center">
                <VialArt
                  slug={product.slug}
                  src={vialPhoto(product.slug, sizeSingle.image)}
                  alt={product.slug === "px-h20" ? `${product.name} laboratory diluent. Ships from the USA.` : `${product.name} research vial. Ships from the USA.`}
                  purity={product.slug === "px-h20" ? null : (stockedPurity[product.slug] ?? peek?.purity ?? null)}
                  percent={salePercentFor(selling, chargedCompare)}
                  priority
                />
              </div>
              {slides.map((item, index) => (
                <div key={item.src} className="relative aspect-square w-full shrink-0 snap-center">
                  {item.src.includes("/images/w1080/") || item.src.includes("/images/info/") ? (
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
          </div>
          {slides.length > 0 ? (
            <div className="mt-2.5 flex justify-center gap-1.5" aria-hidden="true">
              {["art", ...slides.map((item) => item.src)].map((key, index) => (
                <i key={key} className={`size-2 rounded-full ${index === slide ? "bg-[#087a43]" : "bg-[#b9b9b3]"}`} />
              ))}
            </div>
          ) : null}
        </div>

        <div className="order-3 text-left lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-2">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-4xl leading-none font-extrabold tracking-tight lg:text-5xl">{product.name}</h1>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087a43]"><i className="size-2 rounded-full bg-[#087a43]" />{stock.ready && stock.outOfStock(option.sku) ? "Out of stock" : "In stock"}</span>
          </div>
          <p className="mt-2 text-sm text-[#56655c]">{materialForm(product)} · {option.size} vial · Research use only</p>
          <p className="mt-3 flex flex-nowrap items-baseline gap-2">
            {displayPrice == null ? (
              <span className="text-4xl font-black text-[#087a43]">Price to be confirmed</span>
            ) : (
              <ComparePrice price={displayPrice} compareCents={displayPrice === selling ? chargedCompare : (salePercentFor(selling, chargedCompare) ? Math.round((displayPrice * 100) / (1 - (salePercentFor(selling, chargedCompare) ?? 0) / 100)) : null)} className="text-[32px] lg:text-4xl" />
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
              <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#55585a] uppercase">Stock up &amp; save</p>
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
                      <strong className={`text-[22px] leading-none font-black ${current ? "text-[#087a43]" : ""}`}>{packTotal == null ? "—" : moneyExact(packTotal)}</strong>
                      <small className="text-[11.5px] leading-tight text-[#55585a]">{per == null ? "" : `${moneyExact(per)} / vial`}</small>
                      {saved > 0.009 ? <em className="text-[11px] font-bold text-[#087a43] not-italic">Save {moneyExact(saved)}</em> : null}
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

          <div className="mt-4">
            {displayPrice == null ? (
              <Button className="h-12 w-full rounded-2xl text-base" nativeButton={false} render={<Link href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} />}>
                Ask for price
              </Button>
            ) : (
              <BuyButton
                sku={option.sku}
                label={`Add to cart · ${moneyExact(displayPrice)}`}
                className="h-[60px] w-full rounded-[14px] bg-[#087a43] text-lg font-bold text-white"
                onClick={() => (subscribed ? requestSubscribe(option.sku, cadence) : requestAdd(option.sku, 1))}
              />
            )}
            {stockNotice ? <p className="mt-2 text-sm font-semibold text-[#8a3b32]">{stockNotice}</p> : null}
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-sm font-bold whitespace-nowrap text-[#131513] max-[380px]:text-[12px]">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#087a43" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
              <path d="M3 7h11v9H3z" />
              <path d="M14 10h4l3 3v3h-7z" />
              <circle cx="7" cy="17.5" r="1.7" />
              <circle cx="17.5" cy="17.5" r="1.7" />
            </svg>
            <span>Ships Within 24 Hours, Or Your Order&apos;s Free</span>
          </p>
          <p className="mt-2 text-center font-mono text-[11px] tracking-[0.12em] whitespace-nowrap text-[#55585a] uppercase">For research use only · 21+</p>
        </div>
      </div>

      {product.group !== "Supplies" && peek?.purity ? (
        <div className="mx-auto mt-6 flex max-w-[1100px] flex-wrap items-center justify-center gap-x-2 border-y border-[#e6e1d8] bg-[#faf8f5] px-4 py-3.5 text-sm">
          <b className="text-[#087a43]">{peek.purity.endsWith("%") ? peek.purity : `${peek.purity}%`}</b>
          <span>Purity · 3rd-party tested · {peek.lab}</span>
          <button type="button" className="font-semibold text-[#087a43]" onClick={() => setCoaOpen(true)}>View COA →</button>
        </div>
      ) : null}
      <CoaPreview
        open={coaOpen}
        onClose={() => setCoaOpen(false)}
        productName={product.name}
        purity={peek?.purity ?? null}
        lab={peek?.lab ?? null}
        date={peek?.date ?? null}
        lot={peek?.lot ?? null}
        file={peek ? `/coas/${product.slug}.pdf` : null}
        lotNote={product.slug === "px-3-rt" || product.slug === "px-2-tz" ? "30 mg lot" : null}
      />

      <div className="mx-auto w-full max-w-[1100px] px-4 pb-8 md:px-8">
      <ProductDossier product={product} option={option} peek={peek} />
      <section className="mt-10 border-t border-[#e6e1d8] pt-8">
        <h2 className="text-2xl font-bold tracking-tight">Why researchers choose ResearchPX</h2>
        <ul className="mt-4 grid gap-4 lg:grid-cols-3">
          <li><b className="block">{product.group === "Supplies" ? "Laboratory diluent" : `${peek?.purity ?? "Measured"} purity, 3rd-party tested`}</b><p className="text-sm text-[#56655c]">{product.group === "Supplies" ? "PX H20 is a laboratory diluent. It is not a tested peptide." : `${product.name} tested by ${peek?.lab ?? "an independent laboratory"}, with the COA available to view.`}</p></li>
          <li><b className="block">Ships within 24 hours</b><p className="text-sm text-[#56655c]">Or your order&apos;s free.</p></li>
          <li><b className="block">US support</b><p className="text-sm text-[#56655c]">Questions? Email contact@researchpx.com.</p></li>
        </ul>
      </section>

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
            ["COA", peek ? "Posted" : "Not on file"],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[0.68rem] tracking-[0.14em] text-[#48745e] uppercase">{label}</dt>
              <dd className="mt-1 font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </details>

      {related.length > 0 && (
        <section className="mt-10 border-t border-[#e6e1d8] pt-8" aria-labelledby="related">
          <h2 id="related" className="text-2xl font-bold tracking-tight">Frequently Researched Together</h2>
          <p className="mt-2 text-sm text-[#56655c]">Other vials you can add to this order.</p>
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related.map((item) => (
              <RelatedCard key={item.slug} product={item} />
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
          src={vialPhoto(diluent.slug, chosen.image)}
          alt=""
          width={1080}
          height={1080}
          className="aspect-square size-16 shrink-0 bg-[#e2f0e8] object-cover object-center"
          decoding="async"
          loading="lazy"
        />
        <div className="min-w-0">
          <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Also listed</p>
          <h2 className="mt-1 text-xl font-semibold">{diluent.name}</h2>
          <p className="mt-1 text-sm text-[#4d6558]">
            Laboratory diluent.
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
