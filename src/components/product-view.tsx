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
import { baseSku, sellableOptions } from "@/lib/packs";
import { locationSearch, locationSearchServer, replaceSearch, subscribeToLocation } from "@/lib/browser-location";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

export function ProductView({ product }: { product: Product }) {
  const { requestAdd } = useCart();
  const search = useSyncExternalStore(subscribeToLocation, locationSearch, locationSearchServer);
  const requested = new URLSearchParams(search).get("sku");
  const options = sellableOptions(product);
  const option = options.find((item) => item.sku === requested) ?? options[0];
  const sizes = [...new Set(options.map((item) => item.size))];
  const tiers = options.filter((item) => item.size === option.size && item.price != null);
  const [quantity, setQuantity] = useState(1);
  const [closeup, setCloseup] = useState(false);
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
    setQuantity(1);
    setCloseup(false);
    replaceSearch((params) => {
      params.set("sku", nextSku);
    });
  }

  const ticker = ["GHK-Cu", "Third-party COA", "BPC-157", "Secure checkout", "Tirzepatide", "Discreet packs", "Wolverine", "Research use only", "GLOW", "NAD+", "TB-500", "Retatrutide"];
  const lotFile = lotReports[0]?.file;

  return (
    <article className="pb-28 md:pb-16">
      <section className="relative overflow-hidden bg-[#14342f] text-white">
        <div className="home-hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[1260px] px-4 pt-3 pb-6 md:px-10 md:pt-6 md:pb-12">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 py-3 text-sm text-white/70">
            <Link href="/catalog/" className="underline underline-offset-4">
              Catalog
            </Link>
            <span aria-hidden="true">/</span>
            <span>{product.group}</span>
            <span aria-hidden="true">/</span>
            <span className="text-white">{product.name}</span>
          </nav>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-10">
            <div>
              <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#8fbfa4] uppercase">{product.group} · RUO · 21+</p>
              <h1 className="mt-2 text-[2.35rem] leading-[0.92] font-[750] tracking-[-0.06em] text-balance text-white sm:text-[clamp(2.8rem,4.4vw,4.4rem)]">{product.name}</h1>
              <div className="relative mx-auto mt-2 h-[132px] w-full max-w-md sm:h-[220px] lg:mt-4 lg:h-[420px]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgb(67_131_98/0.55),transparent_58%)]" aria-hidden="true" />
                <div className="pointer-events-none absolute bottom-1 left-1/2 h-5 w-1/2 -translate-x-1/2 rounded-full bg-black/45 blur-md" aria-hidden="true" />
                <span className="absolute inset-x-0 bottom-0 flex h-full justify-center">
                  <BottleImage
                    src={option.image}
                    alt={comingSoon ? `${product.name}, ${option.size}. Bottle photo coming soon.` : `${product.name}, ${option.size}`}
                    sizes="(max-width: 1024px) 180px, 420px"
                    priority
                    className={`h-full w-auto object-contain object-bottom drop-shadow-[0_18px_14px_rgb(0_0_0/0.45)] ${closeup && !comingSoon ? "scale-150" : "home-float"}`}
                  />
                </span>
              </div>
              {!comingSoon && (
                <div className="mt-2 flex justify-center gap-2">
                  <button type="button" className={`h-11 rounded-[6px] border px-4 text-sm font-semibold ${closeup ? "border-white/40 text-white" : "border-white bg-white text-[#14342f]"}`} aria-pressed={!closeup} onClick={() => setCloseup(false)}>
                    Vial
                  </button>
                  <button type="button" className={`h-11 rounded-[6px] border px-4 text-sm font-semibold ${closeup ? "border-white bg-white text-[#14342f]" : "border-white/40 text-white"}`} aria-pressed={closeup} onClick={() => setCloseup(true)}>
                    Label
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-[12px] bg-white p-4 text-[#14342f] shadow-[0_18px_40px_rgb(0_0_0/0.28)] sm:p-6">
          <p className="mt-0 text-4xl font-semibold tabular-nums">
            {option.price == null ? "Price to be confirmed" : moneyExact(option.price)}
            {option.price != null && count > 1 && (
              <span className="ml-2 text-base font-normal text-[#4d6558]">{moneyExact(option.price / count)} / vial</span>
            )}
          </p>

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

          <div className="mt-4 flex gap-2">
            {option.price == null ? (
              <Button className="h-12 flex-1" nativeButton={false} render={<Link href={`/help/?topic=${encodeURIComponent("Product question")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} />}>
                Ask for price
              </Button>
            ) : (
              <>
                <div className="flex h-12 items-center rounded-lg border bg-white">
                  <button type="button" className="h-12 w-12 text-lg" aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
                  <output className="min-w-6 text-center tabular-nums" aria-live="polite">{quantity}</output>
                  <button type="button" className="h-12 w-12 text-lg" aria-label="Increase quantity" disabled={quantity === 99} onClick={() => setQuantity((value) => Math.min(99, value + 1))}>+</button>
                </div>
                <Button type="button" className="h-12 flex-1 rounded-[6px] text-base font-semibold" onClick={() => requestAdd(option.sku, quantity)}>
                  Add to cart {moneyExact(quantity * option.price)}
                </Button>
              </>
            )}
          </div>

          {countTiers.length > 0 && vialPhoto && (
            <div className="mt-5">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#4d6558]">MORE VIALS — TAP TO ADD</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {countTiers.map((item) => {
                  const vials = vialCount(item.pack) as 1 | 2 | 3;
                  const quote = tierQuote(item);
                  const current = item.sku === option.sku;
                  return (
                    <button
                      key={item.sku}
                      type="button"
                      aria-pressed={current}
                      onClick={() => choose(item.sku)}
                      className={`flex h-full flex-col rounded-xl border bg-[#f6f6f6] px-1.5 pt-2 pb-3 text-center ${current ? "border-[#14342f] ring-1 ring-[#14342f]" : "border-transparent"}`}
                    >
                      <span className="flex h-32 w-full items-end justify-center overflow-hidden sm:h-44">
                        <PackVisual src={vialPhoto} alt="" count={vials} />
                      </span>
                      <span className="mt-2 block text-sm">{item.pack}</span>
                      <span className="mt-1 block font-semibold tabular-nums">{moneyExact(item.price ?? 0)}</span>
                      {quote && quote.saved > 0 ? (
                        <>
                          <span className="block text-xs text-[#4d6558] line-through">{moneyExact(quote.compare)}</span>
                          <span className="block text-xs text-[#4d6558]">{moneyExact((item.price ?? 0) / vials)} / vial</span>
                          <span className="mt-1 inline-block rounded bg-[#e5f2e8] px-2 py-0.5 text-xs font-medium text-[#1a5c3a]">Save {quote.percent}%</span>
                        </>
                      ) : (
                        <span className="block text-xs text-[#4d6558]">{moneyExact(item.price ?? 0)} / vial</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {box && box.price != null && (
                <div className={`mt-2 flex items-center gap-3 rounded-xl bg-[#14342f] p-3 text-white ${option.sku === box.sku ? "ring-2 ring-[#1a5c3a] ring-offset-2" : ""}`}>
                  <button type="button" className="flex min-h-12 min-w-0 flex-1 items-center gap-3 text-left" aria-pressed={option.sku === box.sku} onClick={() => choose(box.sku)}>
                    <KitThumb src={vialPhoto} alt="" />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2 font-semibold">
                        Box of 10
                        <span className="rounded bg-white px-1.5 py-0.5 text-[10px] tracking-wide text-[#14342f]">CASE PRICE</span>
                      </span>
                      <span className="mt-0.5 block text-sm text-white/75">10 vials · {moneyExact(box.price / 10)} / vial</span>
                    </span>
                    <span className="ml-auto text-right">
                      <span className="block text-xl font-semibold tabular-nums">{moneyExact(box.price)}</span>
                      {tierQuote(box) && <span className="block text-sm text-white/60 line-through">{moneyExact(tierQuote(box)!.compare)}</span>}
                    </span>
                  </button>
                  <button type="button" className="grid size-11 shrink-0 place-items-center rounded-md border border-white/50 text-2xl" aria-label={`Add box of 10, ${product.name} ${box.size}`} onClick={() => requestAdd(box.sku, 1)}>
                    +
                  </button>
                </div>
              )}
            </div>
          )}

          <p className="mt-4 text-sm text-[#4d6558]">Research use only. Not for human or veterinary use. 21+.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="home-marquee bg-[#0e2420] py-3 text-sm font-semibold tracking-wide text-white">
        <p className="sr-only">{ticker.join(". ")}</p>
        <div className="home-marquee-track" aria-hidden="true">
          {[...ticker, ...ticker].map((item, index) => (
            <span key={`${item}-${index}`} className="px-4 whitespace-nowrap">
              {item}
              <span className="pl-4 text-[#438362]">/</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1260px] px-4 md:px-10">
      <dl className="mt-6 grid grid-cols-3 border-y text-sm">
        {[
          ["Form", materialForm(product)],
          ["Size", option.size],
          ["COA lot", lotReports.length === 1 ? lotReports[0].lot : lotReports.length > 1 ? "Lots on file" : "Not posted"],
        ].map(([label, value]) => (
          <div key={label} className="px-2 py-3 sm:px-4">
            <dt className="text-[0.68rem] tracking-[0.14em] text-[#1a5c3a] uppercase">{label}</dt>
            <dd className="mt-1 font-medium break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-8 overflow-hidden rounded-[9px] bg-[#070f0d] px-5 py-8 text-white sm:px-8" aria-labelledby="proof">
        <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#8fbfa4]">ON THE RECORD</p>
        <h2 id="proof" className="mt-2 text-[clamp(1.8rem,4vw,3rem)] font-[750] tracking-[-0.06em]">Proof, not promises.</h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/80">
          {lotReports.length
            ? `The posted certificate for ${product.name} names the compound, lot, laboratory, date, and tests. The words on the label are not that file.`
            : `No certificate is posted for ${product.name} at ${option.size}. A report for a different size is not treated as a match.`}
        </p>
        {lotFile ? (
          <a href={lotFile} className="mt-5 inline-flex h-12 items-center rounded-[6px] bg-white px-5 font-semibold text-[#14342f]">
            Open this lot
          </a>
        ) : (
          <Link href={`/help/?topic=${encodeURIComponent("Lot documentation")}&ref=${encodeURIComponent(`${product.name} · ${option.size}`)}#inquiry`} className="mt-5 inline-flex h-12 items-center rounded-[6px] border border-white/50 px-5 font-semibold">
            Ask for the file
          </Link>
        )}
      </section>

      <ProductDossier product={product} option={option} />

      {diluent && (
        <aside className="mt-10 grid items-center gap-4 rounded-2xl border bg-white p-5 sm:grid-cols-[auto_1fr_auto]">
          <img src={diluent.options[0].image} alt="" width={900} height={900} className="size-20 object-contain" />
          <div>
            <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#1a5c3a] uppercase">Also listed</p>
            <h2 className="mt-1 text-2xl">{diluent.name}</h2>
            <p className="mt-1 text-sm text-[#4d6558]">
              A separate laboratory diluent. It is not a reconstitution volume for {product.name}.
            </p>
          </div>
          <Link href={`/products/${diluent.slug}/`} className="underline underline-offset-4">
            View diluent
          </Link>
        </aside>
      )}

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

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(16,40,32,0.08)] md:hidden">
        <div className="mx-auto flex max-w-[1260px] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-[#4d6558]">
              {option.size} · {option.pack}
            </p>
            <p className="font-semibold tabular-nums">{option.price == null ? "Price to be confirmed" : moneyExact(option.price)}</p>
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
            <Button type="button" className="h-12 flex-1" onClick={() => requestAdd(option.sku, quantity)}>
              Add to cart
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
